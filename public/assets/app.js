import { loadData, BANDNAME, indexPayload, loadChunked } from './data.js';
import { importFiles, saveImported, loadImported, forgetImported } from './import.js';
import {
  DAY, CAT, STACK, fmt, catTotal, byCat, tape, tapeScale, stackedBars, lineByCat,
  longSeries, seasonalOverlay, calendarYears, taxonTable, seasonTable, ledger, legend
} from './charts.js';
import { bandOf } from './data.js';
import {
  renderReport, siteWeek, weekNumberOf, weekStartOf, mondayOf, weekRangeLabel,
  siteParagraph, summaryParagraph
} from './report.js';

let DB = null;
const state = {
  site: null, period: 'report', key: 'pollen', dataset: 'all',
  anchor: new Date(), theme: null
};

/** The reporting order used in the circulated document. */
const REPORT_ORDER = ['Cape Town', 'JHB Central', 'Pretoria', 'Bloemfontein',
  'Kimberley', 'Durban', 'Gqeberha', 'George', 'Potchefstroom'];

/**
 * Hand-written edits to the drafted paragraphs, per week.
 *
 * The draft states what the data shows; the interpretation a palynologist adds is
 * not in the data and never will be. Those edits are kept in this browser only —
 * localStorage reaches no other viewer and never returns to Claude — so the report
 * carries an export so a finished week can be saved or circulated.
 */
const NOTES_KEY = 'sapnet-report-notes';
function allNotes() {
  try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); }
  catch (e) { return {}; }
}
function notesFor(weekNo) { return allNotes()['w' + weekNo] || {}; }
function saveNote(weekNo, key, text) {
  try {
    const all = allNotes();
    const w = all['w' + weekNo] || (all['w' + weekNo] = {});
    w[key] = text;
    localStorage.setItem(NOTES_KEY, JSON.stringify(all));
    return true;
  } catch (e) { return false; }
}
const $ = id => document.getElementById(id);

/* ============================================================ theme */
function applyTheme(t) {
  state.theme = t;
  if (t) document.documentElement.setAttribute('data-theme', t);
  else document.documentElement.removeAttribute('data-theme');
  const btn = $('theme');
  if (btn) {
    // Light is the default; dark happens only when the viewer has asked for it.
    const dark = t === 'dark';
    btn.textContent = dark ? '☀' : '☾';
    btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  try { if (t) localStorage.setItem('sapnet-theme', t); else localStorage.removeItem('sapnet-theme'); }
  catch (e) { /* private window or blocked storage — the toggle still works for this visit */ }
}

/* ============================================================ tooltip */
function initTooltip() {
  const tip = $('tip');
  let raf = null;

  document.addEventListener('mousemove', e => {
    const el = e.target.closest ? e.target.closest('[data-tt]') : null;
    if (!el) {
      tip.style.opacity = '0';
      document.querySelectorAll('svg .xhair').forEach(l => l.setAttribute('opacity', '0'));
      return;
    }
    const parts = el.getAttribute('data-tt').split('¦');
    const head = parts.shift();
    tip.innerHTML = `<div class="tt-h">${head}</div>` + parts.map(p => {
      const [label, color, value] = p.split('∷');
      return `<div class="tt-r"><span class="tt-l">${color && color !== 'transparent'
        ? `<i style="background:${color}"></i>` : '<i style="background:transparent"></i>'}${label}</span><b>${value ?? ''}</b></div>`;
    }).join('');
    tip.style.opacity = '1';

    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = tip.getBoundingClientRect();
      let x = e.clientX + 14, y = e.clientY + 14;
      if (x + r.width > window.innerWidth - 8) x = e.clientX - r.width - 14;
      if (y + r.height > window.innerHeight - 8) y = e.clientY - r.height - 14;
      tip.style.left = Math.max(8, x) + 'px';
      tip.style.top = Math.max(8, y) + 'px';
    });

    // Crosshair follows the hovered column on line and area charts.
    const svg = el.closest('svg.xh');
    if (svg) {
      const line = svg.querySelector('.xhair');
      const dx = el.getAttribute('data-x');
      if (line && dx) {
        line.setAttribute('x1', dx); line.setAttribute('x2', dx);
        line.setAttribute('opacity', '1');
      }
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => { tip.style.opacity = '0'; }, true);
  document.addEventListener('scroll', () => { tip.style.opacity = '0'; }, { passive: true });
}

/* ============================================================ selection */
/** Every observation for the current site and dataset filter, full record. */
function allDays() {
  let a = DB.bySite.get(state.site) || [];
  if (state.dataset !== 'all') a = a.filter(d => (d.dataset || 'primary') === state.dataset);
  return a;
}

function windowDays() {
  const a = state.anchor, y = a.getUTCFullYear(), all = allDays();
  let from, to, label;
  if (state.period === 'report') {
    // The report covers the whole network, so the site filter does not apply here.
    const startTs = mondayOf(a.getTime());
    from = new Date(startTs); to = new Date(startTs + 6 * DAY);
    label = `Week ${weekNumberOf(startTs)} · ${weekRangeLabel(startTs)}`;
    return { from, to, label, days: all.filter(d => d.ts >= startTs && d.ts <= startTs + 6 * DAY) };
  }
  if (state.period === 'overview') {
    if (!all.length) return { from: a, to: a, label: 'Full record', days: [] };
    from = new Date(all[0].ts); to = new Date(all[all.length - 1].ts);
    label = `${all[0].date.slice(0, 4)} – ${all[all.length - 1].date.slice(0, 4)}`;
    return { from, to, label, days: all };
  }
  if (state.period === 'week') {
    const dow = (a.getUTCDay() + 6) % 7;
    from = new Date(Date.UTC(y, a.getUTCMonth(), a.getUTCDate() - dow));
    to = new Date(from.getTime() + 6 * DAY);
    label = `${from.toUTCString().slice(5, 11)} – ${to.toUTCString().slice(5, 16)}`;
  } else if (state.period === 'month') {
    from = new Date(Date.UTC(y, a.getUTCMonth(), 1));
    to = new Date(Date.UTC(y, a.getUTCMonth() + 1, 0));
    label = from.toLocaleString('en-ZA', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  } else if (state.period === 'quarter') {
    const q = Math.floor(a.getUTCMonth() / 3);
    from = new Date(Date.UTC(y, q * 3, 1)); to = new Date(Date.UTC(y, q * 3 + 3, 0));
    label = `Q${q + 1} ${y}`;
  } else {
    from = new Date(Date.UTC(y, 0, 1)); to = new Date(Date.UTC(y, 11, 31)); label = String(y);
  }
  return { from, to, label, days: all.filter(d => d.ts >= from.getTime() && d.ts <= to.getTime()) };
}

function span(site) {
  const arrs = site ? [DB.bySite.get(site) || []] : [...DB.bySite.values()];
  let lo = null, hi = null;
  for (const arr of arrs) for (const o of arr) {
    if (state.dataset !== 'all' && (o.dataset || 'primary') !== state.dataset) continue;
    if (lo === null || o.ts < lo) lo = o.ts;
    if (hi === null || o.ts > hi) hi = o.ts;
  }
  return { lo, hi };
}

/* ============================================================ tiles */
function completenessKnownFor(days) {
  const unknown = new Set((DB.datasets || []).filter(d => d.completenessKnown === false).map(d => d.dataset));
  return !days.length || !days.every(d => unknown.has(d.dataset));
}

function tiles(days, key) {
  const T = DB.taxaByCode;
  const valid = days.filter(d => d.status !== 3);
  const vals = valid.map(d => catTotal(d, key, T));
  const mean = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
  const peak = vals.length ? Math.max(...vals) : 0;
  const peakDay = valid[vals.indexOf(peak)];
  const hi = vals.filter(v => bandOf(v, key) >= 2).length;
  const spMean = valid.map(d => catTotal(d, '4', T)).reduce((a, b) => a + b, 0) / Math.max(1, valid.length);
  const comp = 100 * valid.length / Math.max(1, days.length);
  const pending = days.filter(d => d.pendingRead).length;
  const known = completenessKnownFor(days);
  const b = bandOf(mean, key), pb = bandOf(peak, key);

  $('tiles').innerHTML = `
    <div class="tile"><div class="k">Mean daily load</div><div class="v">${fmt(mean)}</div>
      <div class="u"><span class="pill b${b}">${BANDNAME[b]}</span> particles/m³</div></div>
    <div class="tile"><div class="k">Peak day</div><div class="v">${fmt(peak)}</div>
      <div class="u">${peakDay ? peakDay.date : '—'} <span class="pill b${pb}">${BANDNAME[pb]}</span></div></div>
    <div class="tile"><div class="k">Days high or above</div><div class="v">${hi}</div>
      <div class="u">of ${valid.length.toLocaleString('en-ZA')} valid days</div></div>
    <div class="tile"><div class="k">Mean fungal spores</div><div class="v">${fmt(spMean)}</div>
      <div class="u">spores/m³</div></div>
    ${known
      ? `<div class="tile${comp < 90 ? ' alert' : ''}"><div class="k">Data completeness</div>
          <div class="v">${comp.toFixed(0)}%</div>
          <div class="u">${days.length - valid.length} lost${pending ? ` · ${pending} awaiting read` : ''}</div></div>`
      : `<div class="tile"><div class="k">Data completeness</div>
          <div class="v sm">not recorded</div>
          <div class="u">${days.length.toLocaleString('en-ZA')} days held in the archive</div></div>`}`;
}

/* ============================================================ shared blocks */
function siteCompare(from, to, key) {
  const T = DB.taxaByCode;
  const rows = DB.sites.map(s => {
    let all = (DB.bySite.get(s) || []).filter(x => x.ts >= from.getTime() && x.ts <= to.getTime());
    if (state.dataset !== 'all') all = all.filter(x => (x.dataset || 'primary') === state.dataset);
    const valid = all.filter(x => x.status !== 3);
    return { s, m: valid.reduce((a, b) => a + catTotal(b, key, T), 0) / Math.max(1, valid.length),
      comp: 100 * valid.length / Math.max(1, all.length), n: all.length };
  }).filter(r => r.n).sort((a, b) => b.m - a.m);
  if (!rows.length) return `<p class="hint">No sites with data in this period.</p>`;
  const max = Math.max(1, ...rows.map(r => r.m));
  return `<table><thead><tr><th>Site</th><th style="text-align:right">mean /m³</th>
    <th style="width:38%"></th><th style="text-align:right">complete</th></tr></thead><tbody>` +
    rows.map(r => `<tr${r.s === state.site ? ' style="font-weight:600"' : ''}><td>${r.s}</td>
      <td class="n">${fmt(r.m)}</td>
      <td><div class="meter"><i style="width:${(100 * r.m / max).toFixed(1)}%;background:${r.s === state.site ? 'var(--seq-500)' : 'var(--rule-strong)'}"></i></div></td>
      <td class="n" style="color:${r.comp < 90 ? 'var(--critical)' : 'var(--ink-3)'}">${r.comp.toFixed(0)}%</td></tr>`).join('') +
    `</tbody></table>`;
}

function bandBreakdown(days, key) {
  const T = DB.taxaByCode;
  const valid = days.filter(d => d.status !== 3);
  const c = [0, 0, 0, 0];
  valid.forEach(d => c[bandOf(catTotal(d, key, T), key)]++);
  const tot = Math.max(1, valid.length);
  return `<table><tbody>` + c.map((n, i) =>
    `<tr><td><span class="pill b${i}">${BANDNAME[i]}</span></td><td class="n">${n} d</td>
     <td><div class="meter"><i style="width:${(100 * n / tot).toFixed(1)}%;background:${
       ['var(--good)','var(--warning)','var(--serious)','var(--critical)'][i]}"></i></div></td>
     <td class="n">${(100 * n / tot).toFixed(0)}%</td></tr>`).join('') + `</tbody></table>`;
}

function yearTable() {
  const T = DB.taxaByCode;
  const all = allDays();
  const years = [...new Set(all.map(d => d.date.slice(0, 4)))].sort();
  if (!years.length) return '';
  const rows = years.map(y => {
    const d = all.filter(x => x.date.startsWith(y));
    const valid = d.filter(x => x.status !== 3);
    return { y, sum: valid.reduce((a, b) => a + catTotal(b, state.key, T), 0),
      mean: valid.reduce((a, b) => a + catTotal(b, state.key, T), 0) / Math.max(1, valid.length),
      comp: 100 * valid.length / Math.max(1, d.length), n: d.length,
      ds: [...new Set(d.map(x => x.datasetLabel))].join(', ') };
  });
  const max = Math.max(1, ...rows.map(r => r.sum));
  return `<table><thead><tr><th>Year</th><th style="text-align:right">integral</th><th style="width:26%"></th>
    <th style="text-align:right">mean</th><th style="text-align:right">days held</th>
    <th style="text-align:right">of year</th></tr></thead><tbody>` +
    rows.map(r => {
      // Integrals are only comparable where coverage is, so coverage sits beside each one.
      const yearDays = (+r.y % 4 === 0) ? 366 : 365;
      const thisYear = r.y === String(new Date().getUTCFullYear());
      const elapsed = thisYear
        ? Math.ceil((Date.now() - Date.UTC(+r.y, 0, 1)) / 864e5) : yearDays;
      const cov = 100 * r.n / Math.max(1, elapsed);
      return `<tr><td>${r.y}${thisYear ? ' <span class="muted">to date</span>' : ''}</td>
      <td class="n">${fmt(r.sum)}</td>
      <td><div class="meter"><i style="width:${(100 * r.sum / max).toFixed(1)}%;background:var(--seq-500)"></i></div></td>
      <td class="n">${fmt(r.mean)}</td><td class="n">${r.n}</td>
      <td class="n" style="color:${cov < 85 ? 'var(--serious)' : 'var(--ink-3)'}">${cov.toFixed(0)}%</td></tr>`;
    }).join('') + `</tbody></table>`;
}

/**
 * A series assembled from two projects can contain a step change at the join that is
 * purely methodological. Say so whenever the visible window spans more than one
 * dataset or more than one method.
 */
function joinNotice(days) {
  const el = $('joinWarn');
  const sets = [...new Set(days.map(d => d.datasetLabel).filter(Boolean))];
  const methods = [...new Set(days.map(d => d.methodVersion).filter(Boolean))];
  const unknown = new Set((DB.datasets || []).filter(d => d.completenessKnown === false).map(d => d.label));
  if (sets.length < 2 && methods.length < 2 && !sets.some(l => unknown.has(l))) { el.hidden = true; return; }
  const parts = [];
  if (sets.some(l => unknown.has(l))) {
    parts.push(`Completeness cannot be computed for ${sets.filter(l => unknown.has(l))
      .map(l => `<b>${l}</b>`).join(' and ')}: days absent from the archive are unknown rather than lost.`);
  }
  if (sets.length > 1) {
    const firstOf = l => days.find(d => d.datasetLabel === l).date;
    parts.push(`This view spans ${sets.length} datasets (${sets.map(l => `<b>${l}</b> from ${firstOf(l)}`).join(', ')}).`);
  }
  if (methods.length > 1) parts.push(`It also spans ${methods.length} counting methods.`);
  parts.push('A change in level at the join may be methodological rather than real.');
  el.innerHTML = parts.join(' ');
  el.className = 'callout warn';
  el.hidden = false;
}

/* ============================================================ render */
function render() {
  const T = DB.taxaByCode;
  const { from, to, label, days } = windowDays();
  $('periodLbl').textContent = label;
  const j = $('jump'); if (j) j.value = from.toISOString().slice(0, 10);

  const isReport = state.period === 'report';
  const overview = state.period === 'overview';

  // The .doc download writes the weekly report; it has nothing to produce elsewhere.
  const doc = $('reportDoc'); if (doc) doc.hidden = !isReport;

  if (isReport) {
    renderReportView(from.getTime());
    return;
  }

  $('navgroup').querySelectorAll('.step').forEach(b => b.hidden = overview);

  joinNotice(days);

  if (!days.length) {
    $('tiles').innerHTML = '';
    $('tapewrap').hidden = true;
    const { lo, hi } = span(state.site);
    if (lo === null) {
      $('views').innerHTML = `<div class="empty"><p>No data for <b>${state.site}</b>${
        state.dataset !== 'all' ? ' in this dataset' : ''}.</p></div>`;
    } else {
      const loS = new Date(lo).toISOString().slice(0, 10), hiS = new Date(hi).toISOString().slice(0, 10);
      $('views').innerHTML = `<div class="empty">
        <p>No sampling recorded for <b>${state.site}</b> in ${label}.<br>
        Available for this site: <b>${loS}</b> to <b>${hiS}</b>.</p>
        <button class="btn" data-goto="${loS}">Go to ${loS.slice(0, 4)}</button>
        <button class="btn" data-goto="${hiS}">Go to ${hiS.slice(0, 4)}</button></div>`;
      $('views').querySelectorAll('[data-goto]').forEach(b =>
        b.onclick = () => { state.anchor = new Date(b.dataset.goto + 'T00:00:00Z'); render(); });
    }
    return;
  }

  tiles(days, state.key);

  // The tape is a week-to-quarter device; over eight years the calendar replaces it.
  const showTape = !overview && days.length <= 400;
  $('tapewrap').hidden = !showTape;
  if (showTape) {
    $('tapeSvg').innerHTML = tape(days, state.key, T);
    const miss = days.filter(d => d.status === 3).length;
    const pend = days.filter(d => d.pendingRead).length;
    $('tapeMeta').textContent = `${days.length} day segments · ${days.length - miss} valid · ${miss} lost${pend ? ` · ${pend} awaiting read` : ''}`;
    $('tapeScale').innerHTML = tapeScale(state.key);
  }

  const V = $('views');

  if (overview) {
    const yearsN = new Set(days.map(d => d.date.slice(0, 4))).size;
    V.innerHTML = `
    <div class="panel">
      <header><div><h3>The whole record</h3>
        <p class="hint">Monthly mean concentration by category across every year held for ${state.site},
        stacked. Each month averages its valid days only, so an outage lowers confidence rather than the value.</p></div></header>
      ${longSeries(days, T, state.key)}${legend(state.key)}
    </div>

    <div class="grid g32">
      <div class="panel">
        <header><div><h3>Season shape, year on year</h3>
          <p class="hint">Every year overlaid on a common calendar, 15-day rolling mean. This is where a season
          arriving early or running long becomes visible; the most recent year is drawn heaviest.</p></div></header>
        ${(() => { const o = seasonalOverlay(days, state.key, T); return o.svg + o.legend; })()}
      </div>
      <div class="panel">
        <header><div><h3>Year by year</h3>
          <p class="hint">Annual integral for the selected load, with the project each year came from.</p></div></header>
        ${yearTable()}
      </div>
    </div>

    <div class="panel">
      <header><div><h3>Every day, ${yearsN} years</h3>
        <p class="hint">One cell per day. Grey is a day with no record at all, red a day recorded as lost —
        the difference matters, and the pattern shows whether outages are random or structural.</p></div></header>
      ${calendarYears(days, state.key, T)}
      <div class="legend"><span><i style="background:var(--surface-2);border:1px solid var(--rule)"></i>no record</span>
        <span><i style="background:var(--critical);opacity:.45"></i>recorded as lost</span>
        <span style="gap:3px">${tapeScale()}</span></div>
    </div>

    <div class="grid g2">
      <div class="panel">
        <header><div><h3>Taxa across the record</h3>
          <p class="hint">Ranked by total contribution. The shape column is each taxon's own series over the whole period.</p></div></header>
        ${taxonTable(days, T, state.key, 14, 'mean /m³')}
      </div>
      <div class="panel">
        <header><div><h3>Network, whole record</h3>
          <p class="hint">Every site over the same span, with completeness alongside each mean.</p></div></header>
        ${siteCompare(from, to, state.key)}
        <h3 style="margin:22px 0 10px;font-size:15px">Days by risk band</h3>
        ${bandBreakdown(days, state.key)}
      </div>
    </div>`;
  }

  else if (state.period === 'week') {
    V.innerHTML = `
    <div class="grid g32">
      <div class="panel"><header><div><h3>Daily load by category</h3>
        <p class="hint">Stacked concentrations for each day of the drum rotation. A pale red column is a lost day, not a zero.</p></div></header>
        ${stackedBars(days, T, state.key)}${legend(state.key)}</div>
      <div class="panel"><header><div><h3>Day ledger</h3>
        <p class="hint">Coded status for every day, feeding the completeness figure above.</p></div></header>
        ${ledger(days)}</div>
    </div>
    <div class="grid g2">
      <div class="panel"><header><div><h3>Taxa this week</h3>
        <p class="hint">Ranked by contribution to the week's total.</p></div></header>${taxonTable(days, T, state.key, 10)}</div>
      <div class="panel"><header><div><h3>All sites, this week</h3>
        <p class="hint">The same window across the network.</p></div></header>${siteCompare(from, to, state.key)}</div>
    </div>`;
  }

  else if (state.period === 'month') {
    V.innerHTML = `
    <div class="panel"><header><div><h3>Daily concentration through the month</h3>
      <p class="hint">Three-day rolling mean per category. Lines break at lost days rather than bridging them.</p></div></header>
      ${lineByCat(days, T, state.key, 3)}${legend(state.key, true)}</div>
    <div class="grid g2">
      <div class="panel"><header><div><h3>Taxa this month</h3>
        <p class="hint">Monthly mean over valid days only, so an outage does not depress the average.</p></div></header>
        ${taxonTable(days, T, state.key, 12, 'monthly mean /m³')}</div>
      <div class="panel"><header><div><h3>Network comparison</h3>
        <p class="hint">Monthly means across all sites.</p></div></header>${siteCompare(from, to, state.key)}
        <h3 style="margin:22px 0 10px;font-size:15px">Days by risk band</h3>${bandBreakdown(days, state.key)}</div>
    </div>`;
  }

  else if (state.period === 'quarter') {
    V.innerHTML = `
    <div class="panel"><header><div><h3>Quarter at daily resolution</h3>
      <p class="hint">Seven-day rolling mean per category — the shape of the season rather than day-to-day weather noise.</p></div></header>
      ${lineByCat(days, T, state.key, 7, 270)}${legend(state.key, true)}</div>
    <div class="grid g2">
      <div class="panel"><header><div><h3>Quarterly taxon integrals</h3>
        <p class="hint">Sum of daily concentrations, the standard measure of seasonal exposure.</p></div></header>
        ${taxonTable(days, T, state.key, 12, 'quarterly mean /m³')}</div>
      <div class="panel"><header><div><h3>Network comparison</h3>
        <p class="hint">Quarterly means, reporting site highlighted.</p></div></header>${siteCompare(from, to, state.key)}
        <h3 style="margin:22px 0 10px;font-size:15px">Days by risk band</h3>${bandBreakdown(days, state.key)}</div>
    </div>`;
  }

  else {
    V.innerHTML = `
    <div class="panel"><header><div><h3>The year, day by day</h3>
      <p class="hint">One cell per day. Grey is no record, red a recorded loss.</p></div></header>
      ${calendarYears(days, state.key, T)}</div>
    <div class="panel"><header><div><h3>Season descriptors by taxon</h3>
      <p class="hint">Main pollen season by the 95% cumulative method: start at 2.5% of the annual integral,
      end at 97.5%. Integrals are only comparable between years when completeness is, so both are reported together.</p></div></header>
      ${seasonTable(days, T, state.key)}</div>
    <div class="grid g2">
      <div class="panel"><header><div><h3>Year on year</h3>
        <p class="hint">Annual integral for this site across the available record.</p></div></header>${yearTable()}</div>
      <div class="panel"><header><div><h3>Network annual means</h3>
        <p class="hint">Completeness is reported next to every number, never separately from it.</p></div></header>
        ${siteCompare(from, to, state.key)}</div>
    </div>`;
  }
}

/**
 * The weekly report: one page covering the whole network for one SAPNET week.
 *
 * Every site in the reporting order appears, including those with no data, because
 * a site missing from the table reads as "nothing in the air" when it means
 * "nothing was recorded" — and the difference matters to anyone acting on it.
 */
function renderReportView(startTs) {
  const T = DB.taxaByCode;
  const weekNo = weekNumberOf(startTs);
  const endTs = startTs + 6 * DAY;

  const known = new Set(DB.sites);
  const order = [...REPORT_ORDER.filter(s => known.has(s)),
                 ...DB.sites.filter(s => !REPORT_ORDER.includes(s))];

  const rows = order.map(site => {
    let days = (DB.bySite.get(site) || []).filter(d => d.ts >= startTs && d.ts <= endTs);
    if (state.dataset !== 'all') days = days.filter(d => (d.dataset || 'primary') === state.dataset);
    return { site, w: siteWeek(days, T) };
  });

  $('tapewrap').hidden = true;
  $('tiles').innerHTML = '';
  joinNotice(rows.flatMap(r => (DB.bySite.get(r.site) || [])
    .filter(d => d.ts >= startTs && d.ts <= endTs)));

  const withData = rows.filter(r => r.w.means).length;
  if (!withData) {
    const { lo, hi } = span(null);
    $('views').innerHTML = `<div class="empty">
      <p>No site recorded a sample in <b>week ${weekNo}</b> (${weekRangeLabel(startTs)}).</p>
      ${lo === null ? '' : `<p class="muted">Data available ${new Date(lo).toISOString().slice(0, 10)}
        to ${new Date(hi).toISOString().slice(0, 10)}.</p>
        <button class="btn" data-goto="${new Date(hi).toISOString().slice(0, 10)}">Go to the latest week</button>`}
    </div>`;
    const b = $('views').querySelector('[data-goto]');
    if (b) b.onclick = () => { state.anchor = new Date(b.dataset.goto + 'T00:00:00Z'); render(); };
    return;
  }

  $('views').innerHTML = renderReport(rows, weekNo, startTs, notesFor(weekNo));

  // Paragraph edits are saved when focus leaves; a reset puts the draft back.
  $('views').querySelectorAll('.rtext[contenteditable]').forEach(el => {
    el.addEventListener('blur', () => {
      const key = el.dataset.site;
      const text = el.textContent.trim();
      const row = rows.find(r => r.site === key);
      const drafted = key === 'summary' ? summaryParagraph(rows) : siteParagraph(row.w);
      if (text === drafted) return;              // unchanged: keep the live draft
      if (!saveNote(weekNo, key, text)) {
        console.warn('Could not save the edit; this browser blocks local storage.');
      }
    });
  });
}

/** The badge, the timestamp and the failure banner. Called on load and after a refresh. */
/**
 * Pull in any project that was too large to export in one request.
 *
 * The current week is what people open the dashboard for, and it comes from the
 * small live project in under a second. Years of history are worth waiting for but
 * not worth waiting on, so they arrive afterwards and the page updates in place —
 * rather than the whole dashboard blocking on the slowest thing it needs.
 */
async function fillInChunkedSources() {
  const pending = (DB.partialSources || []).filter(s => s.chunkable && s.key);
  if (!pending.length) return;

  const note = $('srcNote');
  const base = note ? note.textContent : '';

  for (const src of pending) {
    try {
      const { payload, chunks, failed } = await loadChunked(src.key, (done, total) => {
        if (note) {
          note.textContent = `${base} · loading ${src.label || src.key}: ` +
            `${done} of ${total}`;
        }
      });

      // Merge into what is already on screen. The chunked project is history, so it
      // fills gaps rather than replacing the live project: a site-day that exists in
      // both is the live one, which is the same precedence the function applies.
      const merged = mergeIntoDB(payload);
      DB = await indexPayload(merged);
      DB.partialSources = (DB.partialSources || [])
        .filter(s => s.key !== src.key);

      if (failed) {
        DB.chunkWarning = `${failed} of ${chunks} pieces of ${src.label || src.key} ` +
          `did not load, so its history has gaps. Refresh to try those pieces again.`;
      }

      restateAfterImport({ keepView: true });
      if (note) note.textContent = base;
    } catch (e) {
      console.warn(`Could not load ${src.key} in chunks:`, e);
      if (note) note.textContent = base;
      const w = $('srcWarn');
      if (w) {
        w.hidden = false;
        w.className = 'callout warn';
        w.innerHTML = `<b>${esc(src.label || src.key)} could not be loaded.</b> ` +
          `Reading it in pieces failed: <code>${esc(e.message || e)}</code>`;
      }
    }
  }
}

/**
 * Fold a newly arrived payload into the dataset on screen, without losing what is
 * already there. Existing site-days win, because they came from the live project.
 */
function mergeIntoDB(incoming) {
  const byKey = new Map();
  for (const o of incoming.observations) byKey.set(`${o.site}|${o.date}`, o);
  for (const arr of DB.bySite.values()) {
    for (const o of arr) byKey.set(`${o.site}|${o.date}`, o);     // live wins
  }

  const taxa = new Map();
  for (const t of [...(incoming.taxa || []), ...(DB.taxa || [])]) {
    if (!taxa.has(Number(t.code))) taxa.set(Number(t.code), t);
  }

  const datasets = [...(DB.datasets || [])];
  for (const d of incoming.datasets || []) {
    if (!datasets.some(x => x.dataset === d.dataset)) datasets.push(d);
  }

  const observations = [...byKey.values()]
    .sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));

  return {
    source: 'redcap',
    schema: 'mixed',
    generatedAt: DB.generatedAt || new Date().toISOString(),
    conversionFactor: DB.conversionFactor ?? incoming.conversionFactor ?? null,
    conversionFactorsInUse: DB.conversionFactorsInUse || incoming.conversionFactorsInUse || [],
    conversionBasis: DB.conversionBasis || incoming.conversionBasis || null,
    provisional: Boolean(DB.provisional || incoming.provisional),
    provisionalReason: [DB.provisionalReason, incoming.provisionalReason]
      .filter(Boolean).join(' ') || null,
    datasets,
    boundaries: [...(DB.boundaries || []), ...(incoming.boundaries || [])],
    sites: [...new Set(observations.map(o => o.site))].sort(),
    categories: DB.categories || incoming.categories,
    taxa: [...taxa.values()].sort((a, b) => a.code - b.code),
    observations
  };
}

/**
 * When the live connection fails, find out why and say so on the page.
 *
 * "Open /api/health and read it" has been asked for several times and has not
 * happened, which is fair: it is a request to go and do diagnostics by hand. The
 * page can run them itself in about a second, and a verdict printed here can be
 * photographed and sent, which is how people actually report what they are seeing.
 *
 * Never fires in a preview build, where there is no server to diagnose.
 */
async function showDeployVerdict() {
  if (typeof window !== 'undefined' && window.__SAPNET_PREVIEW__) return;
  const el = $('deployVerdict');
  if (!el) return;

  let r;
  try {
    const { runDeployProbes } = await import('./deploy-probe.js');
    r = await runDeployProbes();
  } catch (e) {
    return;                       // diagnosis is a bonus; never break the page for it
  }
  if (DB.source === 'redcap' || DB.source === 'import') return;   // fixed meanwhile

  const v = r.verdict;
  el.hidden = false;
  el.className = v.cause === 'working' ? 'callout ok' : 'callout warn';
  el.innerHTML =
    `<b>${esc(v.title)}</b>` +
    `<p style="margin:8px 0 0">${esc(v.detail)}</p>` +
    `<p style="margin:12px 0 4px"><b>To fix it</b></p>` +
    `<ol style="margin:0;padding-left:20px">` +
    v.fix.map(f => `<li style="margin-bottom:4px">${esc(f)}</li>`).join('') +
    `</ol>` +
    `<p class="muted" style="margin:12px 0 0;font-size:12px">Probe results — ` +
    `<code>/api/health</code> ${probeWord(r.api)}, ` +
    `<code>/.netlify/functions/health</code> ${probeWord(r.direct)}, ` +
    `<code>/netlify.toml</code> ${probeWord(r.toml)}.</p>`;

  $('about').hidden = false;
  $('aboutToggle').setAttribute('aria-expanded', 'true');
}

const probeWord = p => p.status === 0 ? `no answer (${esc(p.error || 'failed')})`
  : `HTTP ${p.status}${p.ms ? ` in ${p.ms} ms` : ''}`;

/**
 * The conversion basis and the provisional caveat. Both describe the dataset in
 * view, so both have to be rewritten when the dataset changes — after an import
 * they were still describing the demo data, including the word "Demonstration".
 */
function basisNotes() {
  const basis = $('basisNote');
  if (DB.conversionBasis) {
    basis.hidden = false;
    basis.textContent = DB.conversionBasis;
    basis.className = (DB.conversionFactorsInUse || []).length > 1
      ? 'callout warn' : 'callout ok';
  } else basis.hidden = true;

  // Its own element: srcWarn carries the connection status, and the two used to
  // overwrite each other, so whichever ran last silently won.
  const prov = $('provNote');
  if (DB.provisional && DB.provisionalReason) {
    prov.hidden = false;
    prov.textContent = DB.provisionalReason;
  } else prov.hidden = true;
}

/**
 * Coverage line: a series that is loaded but out of view must not look like a
 * failure. It has to be recomputed whenever DB changes, not only at startup — after
 * an import it was still describing the demo data it replaced.
 */
function coverageLine() {
  const per = new Map();
  for (const arr of DB.bySite.values()) for (const o of arr) {
    const k = o.datasetLabel || 'Data';
    const e = per.get(k) || { lo: o.ts, hi: o.ts, n: 0 };
    e.lo = Math.min(e.lo, o.ts); e.hi = Math.max(e.hi, o.ts); e.n++;
    per.set(k, e);
  }
  $('spanNote').innerHTML = per.size ? '· ' + [...per.entries()].map(([k, e]) =>
    `${k} ${new Date(e.lo).toISOString().slice(0, 4)}–${new Date(e.hi).toISOString().slice(0, 4)} ` +
    `(${e.n.toLocaleString('en-ZA')} site-days)`).join(' · ') : '';
}

/* ----------------------------------------------- loading REDCap from a file */

const KB = n => n < 1024 * 1024
  ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`;

/**
 * Report what each file turned into.
 *
 * "Loaded 2 files" is not enough to trust a dataset with. A person checking this
 * needs to see that the retrospective file really did come in as the retrospective
 * archive, covering the years they expect — a file silently read as the wrong
 * instrument, or covering half the range, is exactly the failure this has to catch.
 */
function importSummary(db) {
  const files = db.importedFiles || [];
  const rows = files.map(f =>
    `<li><b>${esc(f.file)}</b> (${KB(f.bytes)}) → ${esc(f.label)}: ` +
    `${f.siteDays.toLocaleString('en-ZA')} site-days across ${f.sites} site` +
    `${f.sites === 1 ? '' : 's'}, ${esc(f.from)} to ${esc(f.to)}.</li>`).join('');
  const bad = (db.importProblems || []).map(p =>
    `<li><b>${esc(p.file)}</b> — ${esc(p.error)}</li>`).join('');
  return `<b>Showing data you loaded from ${files.length} file${files.length === 1 ? '' : 's'}.</b>` +
    `<ul style="margin:8px 0 0;padding-left:20px">${rows}</ul>` +
    (bad ? `<p style="margin:10px 0 0"><b>Not used:</b></p>` +
           `<ul style="margin:6px 0 0;padding-left:20px">${bad}</ul>` : '') +
    `<p style="margin:10px 0 0">This is kept in this browser only. ` +
    `<b>Forget loaded files</b> removes it and puts the dashboard back on the API.</p>`;
}

function wireImport() {
  const input = $('fileInput');
  const open = $('loadFiles');
  const forget = $('forgetFiles');
  if (!input || !open) return;

  const loaded = Boolean(DB && DB.importedFiles);
  if (forget) forget.hidden = !loaded;
  // Refresh re-exports from REDCap; against a loaded file there is nothing for it
  // to do, and leaving it live would suggest the file could go stale on its own.
  // Also hidden in a build with no server behind it, where it could never work.
  const refresh = $('refresh');
  if (refresh) {
    refresh.hidden = loaded ||
      (typeof window !== 'undefined' && Boolean(window.__SAPNET_PREVIEW__));
  }
  if (loaded) {
    $('importNote').hidden = false;
    $('importNote').className = 'callout ok';
    $('importNote').innerHTML = importSummary(DB);
    $('about').hidden = false;
    $('aboutToggle').setAttribute('aria-expanded', 'true');
  }

  open.onclick = () => input.click();
  input.onchange = async () => {
    const files = Array.from(input.files || []);
    input.value = '';                       // so the same file can be chosen again
    if (!files.length) return;

    const note = $('importNote');
    note.hidden = false;
    note.className = 'callout';
    note.textContent = `Reading ${files.length} file${files.length === 1 ? '' : 's'}…`;
    $('about').hidden = false;
    $('aboutToggle').setAttribute('aria-expanded', 'true');

    try {
      // Converting tens of thousands of records blocks the thread; let the browser
      // paint the message above before it stops responding.
      await new Promise(r => setTimeout(r, 30));
      const payload = await importFiles(files, { factor: DB && DB.conversionFactor });
      const db = await indexPayload(payload);

      let keptWarning = '';
      try { await saveImported(payload); }
      catch (e) { keptWarning = String(e.message || e); }

      DB = db;
      restateAfterImport();
      if (keptWarning) {
        note.className = 'callout warn';
        note.innerHTML = importSummary(DB) + `<p style="margin:10px 0 0">${esc(keptWarning)}</p>`;
      }
    } catch (e) {
      note.className = 'callout warn';
      note.innerHTML = `<b>Nothing could be read from ` +
        `${files.length === 1 ? 'that file' : 'those files'}.</b>` +
        `<ul style="margin:8px 0 0;padding-left:20px">` +
        String(e.message || e).split('\n').map(l => `<li>${esc(l)}</li>`).join('') +
        `</ul><p style="margin:10px 0 0">In REDCap: <b>Data Exports, Reports, and ` +
        `Stats</b> → <b>All data</b> → export as <b>CSV (raw data)</b>. ` +
        `Labels instead of raw values is the usual cause.</p>`;
    }
  };

  if (forget) forget.onclick = async () => {
    forget.disabled = true;
    try { await forgetImported(); } catch (e) { /* removing it is best-effort */ }
    location.reload();
  };
}

/**
 * After an import the whole dataset has changed underneath the page: different
 * sites, a different date range, and an anchor that may now point outside the data.
 * Re-seed the controls rather than re-render against stale state.
 */
function restateAfterImport(opts = {}) {
  // keepView: the dataset grew underneath someone who is reading it. Moving their
  // week or their site would be the dashboard snatching the page away, so history
  // arriving in the background leaves the view exactly where they left it.
  const keep = Boolean(opts.keepView);

  const sel = $('siteSel');
  const wantSite = keep && DB.sites.includes(state.site) ? state.site : DB.sites[0];
  sel.innerHTML = '';
  DB.sites.forEach(s => {
    const o = document.createElement('option'); o.value = o.textContent = s; sel.append(o);
  });
  state.site = wantSite;
  sel.value = state.site;

  if (!keep) {
    let newest = null;
    for (const arr of DB.bySite.values()) {
      const l = arr.length ? arr[arr.length - 1] : null;
      if (l && (!newest || l.ts > newest)) newest = l.ts;
    }
    state.anchor = new Date(newest || Date.now());
  }

  const dsSel = $('dsSel');
  if (dsSel) {
    const wantDs = keep ? state.dataset : 'all';
    dsSel.innerHTML = '<option value="all">All</option>';
    for (const d of (DB.datasets || [])) {
      const o = document.createElement('option');
      o.value = d.dataset; o.textContent = d.label; dsSel.append(o);
    }
    $('dsField').hidden = !(DB.datasets && DB.datasets.length > 1);
    const exists = [...dsSel.options].some(o => o.value === wantDs);
    state.dataset = exists ? wantDs : 'all';
    dsSel.value = state.dataset;
  }

  wireImport();
  coverageLine();
  basisNotes();
  sourceLine();
  render();
}

/** Server-supplied text goes through here before it reaches innerHTML. */
const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function sourceLine() {
  const badge = $('srcBadge');
  if (DB.source === 'redcap') {
    badge.className = 'badge live';
    badge.textContent = DB.datasets && DB.datasets.length > 1
      ? `Live REDCap · ${DB.datasets.length} projects`
      : `Live REDCap · ${DB.schema} schema`;
  } else if (DB.source === 'import') {
    // Real REDCap data that arrived by file rather than by API. It must not read as
    // "demo", and it must not read as "live" either — it is as current as the export.
    badge.className = 'badge live';
    badge.textContent = `REDCap export · ${(DB.importedFiles || []).length} file` +
      `${(DB.importedFiles || []).length === 1 ? '' : 's'}`;
  } else if (DB.source === 'file') {
    badge.className = 'badge'; badge.textContent = 'Committed dataset';
  } else {
    badge.className = 'badge demo'; badge.textContent = 'Demo data';
  }

  $('srcNote').textContent = DB.source === 'redcap'
    ? `Refreshed ${new Date(DB.generatedAt).toLocaleString('en-ZA')}`
    : DB.source === 'import'
      ? `Loaded ${new Date(DB.importedAt).toLocaleString('en-ZA')} — as current as the export.`
    : DB.source === 'file' ? 'Committed snapshot.'
    : 'No REDCap connection configured — showing synthetic data.';

  // A copy with no backend — the hosted preview, or the one-file build opened from
  // disk. It is demo data by construction, so say that, and do not send the viewer
  // off to configure a Netlify site that this page is not served from.
  if (typeof window !== 'undefined' && window.__SAPNET_PREVIEW__ && DB.source !== 'import') {
    $('srcWarn').hidden = false;
    $('srcWarn').className = 'callout info';
    $('srcWarn').innerHTML =
      '<b>This is a preview copy, showing demonstration data.</b> There is no server ' +
      'behind this page, so it cannot call the REDCap API. ' +
      '<b>It can still show your real data:</b> press <b>Load REDCap export…</b> and ' +
      'choose the CSV files you downloaded from REDCap\'s Data Exports page. They are ' +
      'read in this browser and go nowhere. For the API connection instead, use your ' +
      'deployed Netlify site.';
    $('about').hidden = false;
    $('aboutToggle').setAttribute('aria-expanded', 'true');
    return;
  }

  // If a live connection was attempted and failed, say so rather than quietly
  // presenting demo numbers as though nothing had gone wrong.
  if (DB.liveError) {
    $('srcWarn').hidden = false;
    $('srcWarn').innerHTML = `<b>Live REDCap data could not be loaded, so this is not your data.</b> ` +
      `${esc(DB.liveError)}. <span class="muted">Working out why…</span>`;
    $('about').hidden = false;
    $('aboutToggle').setAttribute('aria-expanded', 'true');
    showDeployVerdict();
  } else if (DB.source === 'demo') {
    showDeployVerdict();
    // The API answered "not configured". That is not an error, so it gets no red
    // banner — but saying only "showing synthetic data" leaves the viewer with
    // nothing to act on. Name the variables that are missing.
    $('srcWarn').hidden = false;
    $('srcWarn').className = 'callout info';
    $('srcWarn').innerHTML =
      '<b>These are demonstration figures, not SAPNET data.</b> The site has no REDCap ' +
      'connection configured. In Netlify, under Site configuration &rarr; Environment ' +
      'variables, set <code>REDCAP_URL</code>, <code>REDCAP_SOURCES</code> and a ' +
      '<code>REDCAP_TOKEN_&lt;KEY&gt;</code> for each project, then redeploy with ' +
      '<b>Clear cache and deploy site</b> — environment variables are read at build time, ' +
      'so an existing deploy will not pick them up. <code>/api/health</code> confirms ' +
      'whether they arrived.';
    $('about').hidden = false;
    $('aboutToggle').setAttribute('aria-expanded', 'true');
  } else if (DB.chunkWarning) {
    // Some pieces of the history did not arrive. The data on screen is real but
    // incomplete, and that is exactly the case that must not pass silently.
    $('srcWarn').hidden = false;
    $('srcWarn').className = 'callout warn';
    $('srcWarn').innerHTML = `<b>Part of the history is missing.</b> ${esc(DB.chunkWarning)}`;
    $('about').hidden = false;
    $('aboutToggle').setAttribute('aria-expanded', 'true');
  } else if (DB.partialSources && DB.partialSources.length) {
    // Live data arrived, but a project is missing from it. Showing this quietly
    // would be the worst outcome: real figures that look complete and are not.
    const names = DB.partialSources.map(s => s.label || s.dataset).join(', ');
    const chunkable = DB.partialSources.filter(s => s.chunkable && s.key);
    $('srcWarn').hidden = false;
    $('srcWarn').className = 'callout warn';
    $('srcWarn').innerHTML = chunkable.length
      ? `<b>Showing ${names} as it loads.</b> That project is too large to export in ` +
        `one request, so it is being read in pieces. The figures below exclude it ` +
        `until it finishes, and the count beside the badge shows how far along it is.`
      : `<b>Showing live data without ${names}.</b> That project did not finish exporting ` +
        `inside the function's budget, so everything below excludes it. ` +
        `<code>${esc(DB.partialSources[0].error || '')}</code>`;
    $('about').hidden = false;
    $('aboutToggle').setAttribute('aria-expanded', 'true');
  } else {
    $('srcWarn').hidden = true;
    $('srcWarn').className = 'callout warn';
  }
}

/**
 * Pull fresh data from REDCap on demand.
 *
 * The function caches its REDCap export for a few minutes so that ordinary page
 * loads do not re-run a slow export. This asks it to skip that cache, which is what
 * makes the button meaningful rather than cosmetic: without it, a "refresh" could
 * return the same cached numbers and look like nothing had changed.
 */
async function refreshNow() {
  const btn = $('refresh');
  if (btn.disabled) return;
  const label = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '\u21bb Refreshing…';

  try {
    const fresh = await loadData(msg => { btn.innerHTML = '\u21bb ' + msg; }, { force: true });
    if (fresh.source === 'redcap') {
      DB = fresh;
      // Keep the viewer where they were; only the numbers change.
      if (!DB.sites.includes(state.site)) state.site = DB.sites[0];
      sourceLine();
      render();
      btn.innerHTML = '\u2713 Updated';
    } else {
      // Do not silently swap live figures for demo ones.
      btn.innerHTML = '\u21bb Not updated';
      $('srcWarn').hidden = false;
      $('srcWarn').innerHTML = '<b>Refresh did not reach REDCap, so the figures below are unchanged.</b> ' +
        (fresh.liveError ? fresh.liveError : 'No live connection is configured.') +
        ' Check <code>/api/diagnostics</code> for the reason.';
      $('about').hidden = false;
    }
  } catch (e) {
    btn.innerHTML = '\u21bb Failed';
    console.error('Refresh failed:', e);
  }
  setTimeout(() => { btn.disabled = false; btn.innerHTML = label; }, 2500);
}

/**
 * Download the week's report as a Word document.
 *
 * Word opens HTML saved as .doc, which keeps the headings, paragraphs and tables
 * editable — the point being that this slots into the existing routine, where the
 * report is circulated as a Word file, rather than asking anyone to change it.
 */
function downloadReport() {
  const art = document.querySelector('.report');
  if (!art) return;
  const { from } = windowDays();
  const weekNo = weekNumberOf(from.getTime());

  const style = `
    body{font-family:Georgia,serif;font-size:11pt;line-height:1.5;color:#000}
    h1{font-size:18pt;margin:0 0 2pt} h2{font-size:11pt;margin:14pt 0 3pt}
    .meta{font-size:10pt;color:#444;margin:0 0 14pt}
    p{margin:0 0 9pt}
    table{border-collapse:collapse;width:100%;font-size:10pt;margin-top:6pt}
    th,td{border:1px solid #999;padding:4pt 6pt;text-align:left}
    th{background:#eee} td.n,th.n{text-align:right}
    .unit{font-size:9pt;color:#444}`;

  const paras = [...art.querySelectorAll('.rsummary, .rsite')].map(sec => {
    const h = sec.querySelector('h3');
    const t = sec.querySelector('.rtext');
    return `<h2>${h ? h.childNodes[0].textContent.trim() : ''}</h2>` +
           `<p>${t ? t.textContent.trim() : ''}</p>`;
  }).join('');

  const tables = [...art.querySelectorAll('.rtablewrap, .rrefwrap')].map(sec => {
    const h = sec.querySelector('h3');
    const tbl = sec.querySelector('table');
    const unit = sec.querySelector('.unit');
    return `<h2>${h ? h.textContent.trim() : ''}</h2>` +
      (tbl ? tbl.outerHTML.replace(/<span class="rb[^"]*"[^>]*><\/span>/g, '') : '') +
      (unit ? `<p class="unit">${unit.textContent}</p>` : '');
  }).join('');

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
    <title>SAPNET week ${weekNo}</title><style>${style}</style></head><body>
    <h1>SAPNET pollen and spore report</h1>
    <p class="meta">Week ${weekNo} &middot; ${weekRangeLabel(from.getTime())}</p>
    ${paras}${tables}
    </body></html>`;

  const name = `SAPNET_Week_${weekNo}_${from.toISOString().slice(0, 10)}.doc`;
  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ============================================================ export */
function exportCsv() {
  const { days, label } = windowDays();
  const T = DB.taxaByCode;
  const head = ['site', 'date', 'dataset', 'method_version', 'conversion_factor', 'day_status',
    'status_reason', 'valid_hours', 'taxon_code', 'scientific_name', 'category',
    'raw_count', 'converted_count_per_m3'];
  const STATUS = { 1: 'complete', 2: 'partial', 3: 'not_collected', 4: 'invalidated' };
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [head.join(',')];
  for (const d of days) {
    const base = [d.site, d.date, q(d.datasetLabel), q(d.methodVersion), d.conversionFactor ?? '',
      STATUS[d.status], q(d.reasonLabel || ''), d.validHours];
    const codes = Object.keys(d.counts);
    if (!codes.length) { rows.push([...base, '', '', '', '', ''].join(',')); continue; }
    for (const c of codes) {
      const t = T.get(+c) || { sci: '', category: Math.floor(+c / 1000) };
      rows.push([...base, c, q(t.sci), q((CAT[t.category] || CAT[9]).n),
        d.raw && d.raw[c] !== undefined ? d.raw[c] : '', d.counts[c].toFixed(3)].join(','));
    }
  }
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `sapnet_${state.site.replace(/\s+/g, '-')}_${label.replace(/[^\w]+/g, '-')}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ============================================================ wiring */
function shift(dir) {
  const a = state.anchor, y = a.getUTCFullYear(), m = a.getUTCMonth();
  if (state.period === 'report' || state.period === 'week')
    state.anchor = new Date(a.getTime() + dir * 7 * DAY);
  else if (state.period === 'month') state.anchor = new Date(Date.UTC(y, m + dir, 15));
  else if (state.period === 'quarter') state.anchor = new Date(Date.UTC(y, m + dir * 3, 15));
  else if (state.period === 'year') state.anchor = new Date(Date.UTC(y + dir, 6, 1));
  render();
}

/** Build identity, so it is always possible to tell which version is actually live. */
const BUILD = '2026-12-10';

async function init() {
  // Tell the boot guard the module is alive, so it stops waiting to report a
  // failure that did not happen.
  window.__sapnetStarted = Date.now();
  try { applyTheme(localStorage.getItem('sapnet-theme')); } catch (e) { applyTheme(null); }
  initTooltip();
  console.info(`SAPNET dashboard build ${BUILD}`);

  // Last line of defence. Every individual request has its own deadline, but a bug
  // in any one of them must not be able to leave the page on its spinner: whatever
  // happens, something renders and says what went wrong. It must sit outside the sum
  // of the deadlines in data.js (20 + 10 + 5), or it fires on a slow network and
  // hides the real answer.
  const watchdog = new Promise(resolve => setTimeout(
    () => resolve({ __watchdog: true }), 40000));

  // A REDCap export loaded from a file beats everything else. It is the one source
  // the user chose deliberately, it needs no network, and it is the way out when the
  // API route cannot be made to work. The Forget button puts the page back on the
  // API.
  const kept = await loadImported();
  if (kept) {
    const el = $('loading');
    if (el) el.innerHTML = '<span class="spin"></span>Reading the data you loaded…';
    try {
      DB = await indexPayload(kept);
    } catch (e) {
      console.warn('The kept import would not index; falling back.', e);
      DB = null;
    }
  }

  if (!DB) {
    DB = await Promise.race([
      loadData(msg => {
        const el = $('loading');
        if (el) el.innerHTML = `<span class="spin"></span>${msg}`;
      }),
      watchdog
    ]);
  }

  if (DB && DB.__watchdog) {
    $('loading').innerHTML =
      `<p style="max-width:52ch;margin:0 auto;text-align:left;line-height:1.6">
         <b>Loading did not finish within 30 seconds.</b><br><br>
         Something the page requested accepted the connection and never answered.
         Open the browser console and the Network tab, reload, and look for the
         request that stays pending — that is the one to chase.<br><br>
         <code>/api/health</code> answers instantly and will say whether the REDCap
         tokens are configured at all.<br><br>
         Build ${BUILD}.
       </p>`;
    return;
  }
  state.site = DB.sites[0];
  // Array.prototype.at is ES2022; index arithmetic works in every browser.
  const siteDays = DB.bySite.get(state.site) || [];
  const last = siteDays.length ? siteDays[siteDays.length - 1] : null;
  // Open on the most recent week anywhere in the network, so the report that
  // appears first is the one most likely to be wanted.
  let newest = null;
  for (const arr of DB.bySite.values()) {
    const l = arr.length ? arr[arr.length - 1] : null;
    if (l && (!newest || l.ts > newest)) newest = l.ts;
  }
  state.anchor = new Date(newest || (last ? last.ts : Date.now()));

  const sel = $('siteSel');
  DB.sites.forEach(s => { const o = document.createElement('option'); o.value = o.textContent = s; sel.append(o); });
  sel.value = state.site;

  const dsSel = $('dsSel');
  if (DB.datasets && DB.datasets.length > 1) {
    const all = document.createElement('option');
    all.value = 'all'; all.textContent = 'All datasets'; dsSel.append(all);
    for (const d of DB.datasets) {
      const o = document.createElement('option'); o.value = d.dataset; o.textContent = d.label; dsSel.append(o);
    }
    $('dsField').hidden = false;
    dsSel.onchange = e => { state.dataset = e.target.value; render(); };
  }

  coverageLine();
  sourceLine();

  basisNotes();

  wireImport();
  fillInChunkedSources();

  // The view lives in the URL hash, so a particular tab can be linked or bookmarked.
  const PERIODS = ['report', 'overview', 'week', 'month', 'quarter', 'year'];
  function setPeriod(p, push = true) {
    if (!PERIODS.includes(p)) p = 'report';
    state.period = p;
    document.querySelectorAll('.tab').forEach(x =>
      x.setAttribute('aria-selected', String(x.dataset.p === p)));
    if (push && location.hash.slice(1) !== p) location.hash = p;
    render();
  }
  document.querySelectorAll('.tab').forEach(t => t.onclick = () => setPeriod(t.dataset.p));
  window.addEventListener('hashchange', () => setPeriod(location.hash.slice(1), false));
  sel.onchange = e => { state.site = e.target.value; render(); };
  $('catSel').onchange = e => { state.key = e.target.value; render(); };
  $('prev').onclick = () => shift(-1);
  $('next').onclick = () => shift(1);
  $('refresh').onclick = refreshNow;
  $('reportDoc').onclick = downloadReport;
  $('csv').onclick = exportCsv;
  $('print').onclick = () => window.print();
  $('aboutToggle').onclick = e => {
    const open = $('about').hidden;
    $('about').hidden = !open;
    e.currentTarget.setAttribute('aria-expanded', String(open));
  };
  $('theme').onclick = () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    render();
  };

  const { lo, hi } = span(null);
  const jump = $('jump');
  if (lo !== null) {
    jump.min = new Date(lo).toISOString().slice(0, 10);
    jump.max = new Date(hi).toISOString().slice(0, 10);
  }
  jump.onchange = e => {
    if (!e.target.value) return;
    state.anchor = new Date(e.target.value + 'T00:00:00Z');
    // Jumping to a date from the whole-record view only makes sense at a shorter period.
    if (state.period === 'overview') { setPeriod('month'); return; }
    render();
  };
  $('first').onclick = () => { const { lo } = span(state.site); if (lo !== null) { state.anchor = new Date(lo); render(); } };
  $('last').onclick = () => { const { hi } = span(state.site); if (hi !== null) { state.anchor = new Date(hi); render(); } };

  const stamp = document.querySelector('footer .stamp');
  if (stamp) stamp.textContent = `Build ${BUILD} · check release status before citing`;

  $('loading').remove();
  $('app').hidden = false;
  setPeriod(location.hash.slice(1) || 'report', false);
}

init().catch(err => {
  $('loading').innerHTML = `Could not start the dashboard.<br><br>
    <span style="color:var(--critical)">${err.message}</span>`;
  console.error(err);
});
