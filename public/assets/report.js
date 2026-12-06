/**
 * The weekly report.
 *
 * Reproduces the document the network already circulates: week number and dates,
 * a network summary, a paragraph per site, the site-by-category table of daily
 * means, and the reference ranges.
 *
 * The paragraphs are drafted from the data, not invented. Each one states the band
 * each category reached and lists the taxa actually recorded that week, in the
 * report's own form — common name first, scientific name in brackets. What a draft
 * cannot supply is the interpretation a palynologist adds ("probably due to heavy
 * rain", "the spore trap was set up this week"), so every paragraph is editable in
 * place and those edits are kept.
 */

import { BANDS, BANDNAME, REFERENCE_RANGES, bandOf } from './data.js';
import { CAT, fmt, catTotal, byCat, DAY } from './charts.js';

/**
 * SAPNET week numbering.
 *
 * Week 369 is 31 August to 6 September 2026, which places week 1 at Monday
 * 12 August 2019. The count is continuous — it does not restart each year — so it
 * cannot be derived from an ISO week number.
 */
export const WEEK1_START = Date.UTC(2019, 7, 12);

export function weekNumberOf(ts) {
  return Math.floor((mondayOf(ts) - WEEK1_START) / (7 * DAY)) + 1;
}

export function mondayOf(ts) {
  const d = new Date(ts);
  const dow = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow);
}

export function weekStartOf(n) {
  return WEEK1_START + (n - 1) * 7 * DAY;
}

const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

/** "31 August–6 September 2026", collapsing the parts the two dates share. */
export function weekRangeLabel(startTs) {
  const a = new Date(startTs), b = new Date(startTs + 6 * DAY);
  const am = MONTHS[a.getUTCMonth()], bm = MONTHS[b.getUTCMonth()];
  const ay = a.getUTCFullYear(), by = b.getUTCFullYear();
  if (ay !== by) return `${a.getUTCDate()} ${am} ${ay}–${b.getUTCDate()} ${bm} ${by}`;
  if (am !== bm) return `${a.getUTCDate()} ${am}–${b.getUTCDate()} ${bm} ${by}`;
  return `${a.getUTCDate()}–${b.getUTCDate()} ${bm} ${by}`;
}

/* ------------------------------------------------------------------ */

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The report's own wording for a band. */
const BAND_WORD = ['low', 'moderate', 'high', 'very high'];

/** "mulberry (Moraceae)" — the form used throughout the report. */
function taxonPhrase(t) {
  if (!t) return '';
  let common = (t.common || '').trim();
  // The report writes common names in lower case — "mulberry (Moraceae)" — but
  // keeps proper nouns capitalised, as in "Australian Pine (Casuarina)".
  if (common && /^[A-Z][a-z]/.test(common) && !/\s[A-Z]/.test(common)) {
    common = common.charAt(0).toLowerCase() + common.slice(1);
  }
  return common ? `${common} (${t.sci})` : t.sci;
}

/** "a, b and c" */
function sentenceList(items) {
  if (!items.length) return '';
  if (items.length === 1) return items[0];
  return items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
}

/** For the summary: name the leaders, count the rest rather than listing nine sites. */
function someOf(items, max = 3) {
  if (items.length <= max) return sentenceList(items);
  const rest = items.length - max;
  // Comma-join the named sites: sentenceList would give "X, Y and Z and 6 others".
  return `${items.slice(0, max).join(', ')} and ${rest} other site${rest === 1 ? '' : 's'}`;
}

/**
 * Everything the report needs for one site-week, computed once.
 *
 * Means are taken over valid days only. A week with no valid day returns null
 * rather than zero, because no sampling and nothing in the air are different things.
 */
export function siteWeek(days, T) {
  const valid = days.filter(d => d.status !== 3);
  if (!valid.length) {
    // Same shape as the full return: a site with no records at all is a normal case
    // in the report, and callers must not have to test for missing fields.
    const lost = days.filter(d => d.status === 3);
    return {
      valid: 0,
      total: days.length,
      lost: lost.length,
      pendingRead: days.filter(d => d.pendingRead).length,
      reasons: [...new Set(lost.map(d => d.reasonLabel).filter(Boolean))],
      means: null, taxa: null
    };
  }

  const sum = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const taxaSum = new Map();
  for (const d of valid) {
    const c = byCat(d, T);
    if (c) for (const k of [1, 2, 3, 4]) sum[k] += c[k];
    for (const code in d.counts) {
      taxaSum.set(+code, (taxaSum.get(+code) || 0) + d.counts[code]);
    }
  }

  const means = {};
  for (const k of [1, 2, 3, 4]) means[k] = sum[k] / valid.length;
  // "Overall pollen" in the report is trees + grass + weeds; moulds are reported apart.
  means.pollen = means[1] + means[2] + means[3];

  const taxa = { 1: [], 2: [], 3: [], 4: [], 5: [], 9: [] };
  for (const [code, s] of taxaSum) {
    const t = T.get(code);
    const cat = t ? t.category : Math.floor(code / 1000);
    if (!taxa[cat]) taxa[cat] = [];
    taxa[cat].push({ code, mean: s / valid.length, t });
  }
  // Alphabetical by scientific name, as the report lists them.
  for (const k of Object.keys(taxa)) {
    taxa[k].sort((a, b) => (a.t ? a.t.sci : '').localeCompare(b.t ? b.t.sci : ''));
  }

  const lost = days.filter(d => d.status === 3);
  return {
    valid: valid.length,
    total: days.length,
    lost: lost.length,
    pendingRead: days.filter(d => d.pendingRead).length,
    reasons: [...new Set(lost.map(d => d.reasonLabel).filter(Boolean))],
    means, taxa
  };
}

/**
 * Draft the paragraph for one site, in the report's established phrasing.
 *
 * The dominant taxon is named only when it genuinely stands out — at least 40% of
 * the category and more than twice the next — because calling something dominant
 * when three taxa are level would be a claim the data does not support.
 */
export function siteParagraph(w) {
  if (!w.means) {
    return 'No valid sample this week' +
      (w.reasons.length ? ` (${w.reasons.join('; ').toLowerCase()})` : '') + '.';
  }

  const parts = [];
  const band = (k) => BAND_WORD[bandOf(w.means[k], String(k))];

  // Trees
  const trees = w.taxa[1] || [];
  if (trees.length) {
    const sorted = [...trees].sort((a, b) => b.mean - a.mean);
    const totalT = trees.reduce((a, b) => a + b.mean, 0);
    const dominant = sorted.length > 1 && sorted[0].mean >= 0.4 * totalT &&
      sorted[0].mean > 2 * sorted[1].mean ? sorted[0] : null;

    if (dominant) {
      // Name the dominant once, then the rest — repeating it in the list reads badly.
      const others = trees.filter(x => x.code !== dominant.code).map(x => taxonPhrase(x.t));
      parts.push(`Tree concentrations were ${band(1)}, dominated by ${taxonPhrase(dominant.t)}` +
        (others.length ? `, and also included ${sentenceList(others)}.` : '.'));
    } else {
      parts.push(`Tree concentrations were ${band(1)} and included ` +
        `${sentenceList(trees.map(x => taxonPhrase(x.t)))}.`);
    }
  } else {
    parts.push(`Tree concentrations were ${band(1)}.`);
  }

  // Grasses — named only when something beyond Poaceae was recorded.
  const grass = w.taxa[2] || [];
  const namedGrass = grass.filter(x => x.t && x.t.sci !== 'Poaceae');
  parts.push(namedGrass.length
    ? `Grasses were ${band(2)} and included ${sentenceList(namedGrass.map(x => taxonPhrase(x.t)))}.`
    : `Grasses were ${band(2)}.`);

  // Weeds
  const weeds = w.taxa[3] || [];
  parts.push(weeds.length
    ? `Weeds were ${band(3)} and included ${sentenceList(weeds.map(x => taxonPhrase(x.t)))}.`
    : `Weeds were ${band(3)}.`);

  // Other biological particles, which the report mentions when present.
  const other = (w.taxa[5] || []).filter(x => x.t);
  if (other.length) {
    parts.push(`${sentenceList(other.map(x => taxonPhrase(x.t)))} were also seen.`);
  }

  parts.push(`Moulds were ${band(4)}.`);

  if (w.lost) {
    parts.push(`${w.lost} of ${w.total} days had no valid sample` +
      (w.reasons.length ? ` (${w.reasons.join('; ').toLowerCase()})` : '') +
      `, so means are over the ${w.valid} day${w.valid === 1 ? ' that was' : 's that were'} counted.`);
  }
  return parts.join(' ');
}

/** The network-wide opening paragraph. */
export function summaryParagraph(rows) {
  const withData = rows.filter(r => r.w.means);
  if (!withData.length) return 'No site recorded a valid sample this week.';

  const sentences = [];
  const high = k => withData.filter(r => bandOf(r.w.means[k], String(k)) >= 2)
    .sort((a, b) => b.w.means[k] - a.w.means[k]);

  const hiTrees = high(1);
  if (hiTrees.length) {
    sentences.push(`Tree pollen was high or above at ${someOf(hiTrees.map(r => r.site))}` +
      `, peaking at ${fmt(hiTrees[0].w.means[1])} grains/m³ in ${hiTrees[0].site}.`);
  }

  // The single largest tree taxon across the network, if one stands out.
  const treeTotals = new Map();
  for (const r of withData) {
    for (const x of r.w.taxa[1] || []) {
      if (!x.t) continue;
      const prev = treeTotals.get(x.t.sci);
      treeTotals.set(x.t.sci, { t: x.t, sum: (prev ? prev.sum : 0) + x.mean });
    }
  }
  const topTree = [...treeTotals.values()].sort((a, b) => b.sum - a.sum)[0];
  if (topTree) {
    // Same name form as the site paragraphs: "Olive (Oleaceae)", not a bare family.
    const phrase = taxonPhrase(topTree.t);
    sentences.push(`${phrase.charAt(0).toUpperCase()}${phrase.slice(1)} was the most abundant tree across the network.`);
  }

  const hiGrass = high(2), hiWeed = high(3), hiMould = high(4);
  if (hiGrass.length) sentences.push(`Grasses reached ${BAND_WORD[bandOf(hiGrass[0].w.means[2], '2')]} levels at ${someOf(hiGrass.map(r => r.site))}.`);
  if (hiWeed.length) sentences.push(`A weed peak was seen at ${someOf(hiWeed.map(r => r.site))}.`);
  if (hiMould.length) sentences.push(`Moulds were ${BAND_WORD[bandOf(hiMould[0].w.means[4], '4')]} at ${someOf(hiMould.map(r => r.site))}.`);

  if (sentences.length <= 1) {
    sentences.push('Concentrations were low to moderate across the rest of the network.');
  }
  return sentences.join(' ');
}

/* ------------------------------------------------------------------ rendering */

function bandCell(value, key) {
  if (value === null) return '<td class="n muted">—</td>';
  const b = bandOf(value, key);
  return `<td class="n"><span class="rb rb${b}" title="${BANDNAME[b]}"></span>${fmt(value)}</td>`;
}

/** The site-by-category table of daily means. */
export function reportTable(rows) {
  return `<table class="report-table"><thead><tr>
      <th>Sampling site</th>
      <th style="text-align:right">Overall pollen<br><span class="sub">daily mean</span></th>
      <th style="text-align:right">Tree<br><span class="sub">daily mean</span></th>
      <th style="text-align:right">Grass<br><span class="sub">daily mean</span></th>
      <th style="text-align:right">Weed<br><span class="sub">daily mean</span></th>
      <th style="text-align:right">Overall mould<br><span class="sub">daily mean</span></th>
      <th style="text-align:right">Days</th>
    </tr></thead><tbody>` +
    rows.map(r => {
      const w = r.w;
      if (!w.means) {
        return `<tr><td>${esc(r.site)}</td>` +
          `<td class="n muted" colspan="5">No valid sample</td>` +
          `<td class="n muted">0/${w.total}</td></tr>`;
      }
      return `<tr><td>${esc(r.site)}</td>` +
        bandCell(w.means.pollen, 'pollen') +
        bandCell(w.means[1], '1') +
        bandCell(w.means[2], '2') +
        bandCell(w.means[3], '3') +
        bandCell(w.means[4], '4') +
        `<td class="n${w.valid < w.total ? ' warnnum' : ''}">${w.valid}/${w.total}</td></tr>`;
    }).join('') +
    `</tbody></table>`;
}

export function referenceTable() {
  return `<table class="ref-table"><thead><tr><th></th><th>Low</th><th>Moderate</th><th>High</th></tr></thead><tbody>` +
    REFERENCE_RANGES.map(r =>
      `<tr><td><b>${r.label}</b></td><td class="n">${r.low}</td><td class="n">${r.moderate}</td><td class="n">${r.high}</td></tr>`
    ).join('') +
    `</tbody></table><p class="unit">Unit: particles per cubic metre of air.</p>`;
}

/**
 * The whole report for one week.
 *
 * @param rows   [{ site, w }] in the network's reporting order
 * @param weekNo SAPNET week number
 * @param startTs Monday of that week
 * @param notes  { summary, [site]: text } — edits the user has made, which win
 */
export function renderReport(rows, weekNo, startTs, notes = {}) {
  const summary = notes.summary !== undefined ? notes.summary : summaryParagraph(rows);

  const sites = rows.map(r => {
    const drafted = siteParagraph(r.w);
    const text = notes[r.site] !== undefined ? notes[r.site] : drafted;
    const edited = notes[r.site] !== undefined && notes[r.site] !== drafted;
    return `<section class="rsite">
      <h3>${esc(r.site)}${edited ? '<span class="edited" title="Edited by hand">edited</span>' : ''}</h3>
      <p class="rtext" contenteditable="true" spellcheck="true"
         data-site="${esc(r.site)}">${esc(text)}</p>
    </section>`;
  }).join('');

  return `
  <article class="report">
    <header class="rhead">
      <div>
        <div class="rweek">Week ${weekNo}</div>
        <div class="rdate">${weekRangeLabel(startTs)}</div>
      </div>
      <div class="rbrand">SAPNET<span>.</span><br><span class="rsub">Pollen and spore report</span></div>
    </header>

    <section class="rsummary">
      <h3>Summary</h3>
      <p class="rtext" contenteditable="true" spellcheck="true" data-site="summary">${esc(summary)}</p>
    </section>

    ${sites}

    <section class="rtablewrap">
      <h3>Daily means by site</h3>
      ${reportTable(rows)}
    </section>

    <section class="rrefwrap">
      <h3>Reference range</h3>
      ${referenceTable()}
    </section>
  </article>`;
}
