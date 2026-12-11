/**
 * Data layer.
 *
 * Resolution order, first success wins:
 *   1. /api/observations        — live REDCap via the Netlify function
 *   2. /data/observations.json  — a snapshot committed to the repo
 *   3. built-in demo generator  — so a fresh deploy always renders
 *
 * Every source returns the same shape:
 *   { source, schema, generatedAt, conversionFactor, conversionBasis, datasets[],
 *     sites[], taxa[{code,sci,common,category}],
 *     observations[{ site, date, dataset, datasetLabel, status, validHours,
 *                    reason, reasonLabel, pendingRead, methodVersion,
 *                    conversionFactor, raw{}, counts{} }] }
 *
 * status: 1 complete · 2 partial · 3 not collected · 4 invalidated
 */

/**
 * Risk bands: SAPNET's own published reference ranges, as printed at the foot of
 * the weekly report. Each entry is the upper bound of Low, Moderate and High;
 * anything above the third is Very high.
 *
 *   Grass    Low 0-5       Moderate 6-20        High 21-200
 *   Trees    Low 0-15      Moderate 16-90       High 91-1500
 *   Weeds    Low 0-10      Moderate 10-50       High 51-500
 *   Moulds   Low 0-900     Moderate 900-2500    High 2500-25000
 *
 * Units are particles per cubic metre.
 *
 * "pollen" and "all" are the dashboard's own composite filters, which the printed
 * ranges do not cover. Pollen uses the tree range, since trees dominate the total
 * at every site in practice; "all" uses the mould range for the same reason.
 * Neither is a published SAPNET figure — treat the per-category bands as the
 * authoritative ones.
 */
export const BANDS = {
  1: [15, 90, 1500],       // trees
  2: [5, 20, 200],         // grass
  3: [10, 50, 500],        // weeds
  4: [900, 2500, 25000],   // moulds
  pollen: [15, 90, 1500],
  all: [900, 2500, 25000]
};

/** The reference table printed at the foot of every weekly report. */
export const REFERENCE_RANGES = [
  { label: 'Grass',  low: '0–5',    moderate: '6–20',      high: '21–200' },
  { label: 'Trees',  low: '0–15',   moderate: '16–90',     high: '91–1500' },
  { label: 'Weeds',  low: '0–10',   moderate: '10–50',     high: '51–500' },
  { label: 'Moulds', low: '0–900',  moderate: '900–2500',  high: '2500–25000' }
];
export const BANDNAME = ['Low', 'Moderate', 'High', 'Very high'];

export const bandOf = (v, key) => {
  const t = BANDS[key] || BANDS.pollen;
  return v < t[0] ? 0 : v < t[1] ? 1 : v < t[2] ? 2 : 3;
};

/**
 * Every network call on this page goes through here.
 *
 * A bare `await fetch(...)` never settles if the other end accepts the connection
 * and then goes quiet — no error, no rejection, nothing in the console. The page
 * simply waits on its loading spinner for as long as the tab is open. A serverless
 * function killed mid-request does exactly that, and so can a proxy or a captive
 * portal. Nothing here is allowed to wait without a deadline.
 */
async function fetchWithTimeout(url, ms, init = {}) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Names for taxon codes, shipped with the site so any schema renders readable labels. */
async function taxonReference() {
  try {
    // Static file on the same origin, so it should be instant. It still gets a
    // deadline: this runs on every path, including the demo fallback, so a hang
    // here would freeze the page even when the live request timed out correctly.
    const r = await fetchWithTimeout('/data/taxa.json', 5000);
    if (r.ok) { const d = await r.json(); return new Map(d.taxa.map(t => [Number(t.code), t])); }
  } catch (e) { console.warn('taxa.json unavailable:', e.message); }
  return new Map();
}

/**
 * Deadlines, chosen so that the three of them in sequence still finish inside the
 * watchdog in app.js. The graceful fallback should always win that race; the
 * watchdog is there for bugs, not for slow networks.
 *
 *   live 20s + archive 10s + taxa 5s = 35s worst case, against a 40s watchdog.
 *
 * This deadline must always OUTLIVE the function's own. It did not: the browser gave
 * up at 15s while the function was still working to its 20s budget, so the user saw
 * "no response" instead of the function's own account of which project was slow. The
 * function now stops itself at 9s and answers with whatever it has, and the browser
 * waits long enough to hear it — including through a cold start.
 */
const LIVE_TIMEOUT_MS = 20000;

// The plan is one small export of a single column; a chunk is a slice sized to come
// back well inside the function's budget. Both are generous against their expected
// cost, because a retry costs more than waiting.
const PLAN_TIMEOUT_MS = 25000;
const CHUNK_TIMEOUT_MS = 25000;

export async function loadData(onStatus = () => {}, opts = {}) {
  onStatus('Contacting REDCap…');
  const started = Date.now();
  let liveError = null;

  const slow = setTimeout(
    () => onStatus('REDCap is taking a while — a full export of a wide instrument is slow…'),
    6000);

  let live = null;
  try {
    // refresh=1 tells the function to bypass its five-minute cache and re-export
    // from REDCap. cache: 'no-store' stops the browser serving its own copy.
    const url = '/api/observations' + (opts.force ? '?refresh=1' : '');
    const r = await fetchWithTimeout(url, LIVE_TIMEOUT_MS,
      { headers: { Accept: 'application/json' }, cache: opts.force ? 'no-store' : 'default' });
    if (r.ok) {
      onStatus('Reading response…');
      const d = await r.json();
      if (d.observations && d.observations.length) live = d;
      else liveError = 'REDCap returned no observations.';
    } else if (r.status === 501) {
      liveError = null;                         // simply not configured yet
    } else {
      const e = await r.json().catch(() => ({}));
      liveError = e.message || `API returned ${r.status}`;
    }
  } catch (e) {
    liveError = e.name === 'AbortError'
      ? `No response from /api/observations within ${LIVE_TIMEOUT_MS / 1000}s.`
      : e.message;
  }
  clearTimeout(slow);

  // The historical archive, if one has been published alongside the site.
  //
  // The retrospective project holds one record per observation across years, which
  // is far too large to export from REDCap inside a function's few seconds. It is
  // also finished: those counts do not change. Publishing it as a static file lets
  // the API carry only the current project — small, fast, and genuinely live — while
  // the dashboard still shows the whole record.
  onStatus('Loading the historical archive…');
  const archive = await loadArchive();

  // Index outside the request's deadline: building the lookups is local work and
  // must not be cut short by a timer meant for the network.
  if (live) {
    const merged = archive ? mergeSources(archive, live) : live;
    const db = await index(merged);
    db.archiveUsed = Boolean(archive);
    // The function answered, but not every project got back in time. Real data, with
    // a hole in it — the dashboard has to say which project is missing.
    if (live.partial) db.partialSources = live.sourcesMissing || [];
    return db;
  }
  if (liveError) console.warn('Live data unavailable:', liveError);

  // Live failed, but an archive on its own is still real data and far better than
  // demo numbers. Say clearly that the current project is missing from it.
  if (archive) {
    const db = await index(archive);
    db.liveError = liveError;
    db.archiveOnly = true;
    return db;
  }

  onStatus('Falling back to the committed snapshot…');
  try {
    const r = await fetchWithTimeout('/data/observations.json', 5000);
    if (r.ok) {
      const d = await r.json();
      if (d.observations && d.observations.length) {
        const db = await index({ ...d, source: 'file' });
        db.liveError = liveError;
        return db;
      }
    }
  } catch (e) { /* fall through to demo */ }

  onStatus('Using the built-in demo dataset…');
  const db = await index(demoDataset());
  db.liveError = liveError;
  db.liveElapsedMs = Date.now() - started;
  return db;
}

/** Fetch the published historical archive, if the site has one. */
async function loadArchive() {
  try {
    const r = await fetchWithTimeout('/data/archive.json', 10000);
    if (!r.ok) return null;                      // 404 simply means none was published
    const d = await r.json();
    if (d.observations && d.observations.length) return d;
  } catch (e) { console.warn('archive.json unavailable:', e.message); }
  return null;
}

/**
 * Combine the archive with the live export.
 *
 * Where a site-day appears in both, the live record wins: it comes from the project
 * still being edited, so it is the more current of the two. Values are never summed —
 * one physical day of sampling recorded twice is still one day.
 */
function mergeSources(archive, live) {
  const byKey = new Map();
  for (const o of archive.observations) byKey.set(`${o.site}|${o.date}`, o);
  let overlaps = 0;
  for (const o of live.observations) {
    const k = `${o.site}|${o.date}`;
    if (byKey.has(k)) overlaps++;
    byKey.set(k, o);
  }

  const taxa = new Map();
  for (const t of [...(archive.taxa || []), ...(live.taxa || [])]) {
    if (!taxa.has(Number(t.code))) taxa.set(Number(t.code), t);
  }

  const datasets = [...(live.datasets || [])];
  for (const d of archive.datasets || []) {
    if (!datasets.some(x => x.dataset === d.dataset)) datasets.push(d);
  }

  const observations = [...byKey.values()]
    .sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));

  return {
    ...live,
    datasets,
    taxa: [...taxa.values()].sort((a, b) => a.code - b.code),
    observations,
    sites: [...new Set(observations.map(o => o.site))].sort(),
    archiveOverlaps: overlaps,
    archiveGeneratedAt: archive.generatedAt || null
  };
}

/** Add the lookups the views need, without changing the wire format. */
/**
 * Read a project that is too large to export in one request.
 *
 * The function hands back a plan — the record ids and how they split — and then one
 * request per chunk. Each chunk converts to a payload in the ordinary shape, so the
 * pieces merge with the same code that merges projects.
 *
 * Chunks are fetched a few at a time. All of them at once would open sixteen
 * connections to a shared institutional REDCap, which is rude and tends to be
 * throttled; one at a time wastes the latency. Three is a compromise that keeps a
 * 16-chunk project to about six rounds.
 *
 * `onProgress` is called after each chunk so the page can fill in as it arrives: a
 * history that takes twenty seconds is fine as long as nothing is waiting on it.
 */
export async function loadChunked(sourceKey, onProgress = () => {}, opts = {}) {
  const concurrency = opts.concurrency || 3;

  const planRes = await fetchWithTimeout(
    `/api/observations?plan=1&source=${encodeURIComponent(sourceKey)}`,
    PLAN_TIMEOUT_MS, { headers: { Accept: 'application/json' } });
  if (!planRes.ok) {
    const e = await planRes.json().catch(() => ({}));
    throw new Error(e.message || `Could not plan the export: HTTP ${planRes.status}`);
  }
  const plan = await planRes.json();
  if (!plan.ids || !plan.ids.length) throw new Error(`${sourceKey} has no records.`);

  const slices = [];
  for (let i = 0; i < plan.ids.length; i += plan.chunkSize) {
    slices.push(plan.ids.slice(i, i + plan.chunkSize));
  }

  const payloads = [];
  let done = 0;
  let failed = 0;

  async function worker(queue) {
    while (queue.length) {
      const ids = queue.shift();
      try {
        const res = await fetchWithTimeout('/api/observations', CHUNK_TIMEOUT_MS, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ source: sourceKey, ids })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        payloads.push(await res.json());
      } catch (e) {
        // One failed chunk is a hole in the history, not a failure of the load.
        // Report it and keep going: 15 of 16 chunks is worth having.
        failed++;
        console.warn(`Chunk failed for ${sourceKey}:`, e.message);
      }
      onProgress(++done, slices.length, failed);
    }
  }

  const queue = slices.slice();
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) },
    () => worker(queue)));

  if (!payloads.length) throw new Error(`Every chunk of ${sourceKey} failed.`);
  return { payload: combineChunks(payloads), chunks: slices.length, failed };
}

/** Fold chunk payloads into one. Chunks never overlap, so there is nothing to resolve. */
function combineChunks(payloads) {
  const base = payloads[0];
  const observations = [];
  const taxa = new Map();
  for (const p of payloads) {
    observations.push(...p.observations);
    for (const t of p.taxa || []) if (!taxa.has(Number(t.code))) taxa.set(Number(t.code), t);
  }
  observations.sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));

  const siteDays = observations.length;
  return {
    ...base,
    observations,
    taxa: [...taxa.values()].sort((a, b) => a.code - b.code),
    sites: [...new Set(observations.map(o => o.site))].sort(),
    datasets: (base.datasets || []).map(d => ({ ...d, siteDays })),
    chunk: undefined
  };
}

/**
 * Index a payload that did not come from loadData — one converted from a file in
 * the browser. Same indexing, same shape out, so nothing downstream can tell the
 * difference between a file-loaded dataset and an API-loaded one.
 */
export async function indexPayload(payload) {
  const db = await index(payload);
  db.source = payload.source;
  db.importedFiles = payload.importedFiles || null;
  db.importProblems = payload.importProblems || null;
  db.importedAt = payload.importedAt || null;
  return db;
}

async function index(d) {
  const ref = await taxonReference();
  const taxaByCode = new Map(d.taxa.map(t => {
    const code = Number(t.code);
    const known = ref.get(code);
    return [code, {
      code,
      sci: (known && known.sci) || t.sci || String(code),
      common: (known && known.common) || t.common || '',
      category: t.category ?? (known && known.category) ?? Math.floor(code / 1000)
    }];
  }));

  const bySite = new Map();
  for (const o of d.observations) {
    if (!bySite.has(o.site)) bySite.set(o.site, []);
    bySite.get(o.site).push(o);
  }
  for (const arr of bySite.values()) {
    arr.sort((a, b) => a.date.localeCompare(b.date));
    for (const o of arr) o.ts = Date.parse(o.date + 'T00:00:00Z');
  }

  const datasets = d.datasets ||
    [...new Set(d.observations.map(o => o.datasetLabel).filter(Boolean))]
      .map(label => ({ label, dataset: label, completenessKnown: true }));

  return { ...d, taxaByCode, bySite, datasets, sites: [...bySite.keys()].sort() };
}

/* ------------------------------------------------------------------ *
 * Demo dataset — seeded, identical on every load. Southern-hemisphere
 * seasonality, split across a retrospective archive and the prospective
 * grid so the join behaviour is visible. Delete once live.
 * ------------------------------------------------------------------ */
const DEMO_TAXA = [
  [1016, 'Cupressaceae', 'Cypress', 1, 200, 38, 120],
  [1041, 'Platanus', 'Plane', 1, 255, 26, 180],
  [1045, 'Quercus', 'Oak', 1, 268, 25, 95],
  [1038, 'Oleaceae', 'Olive family', 1, 288, 30, 140],
  [1034, 'Moraceae', 'Mulberry family', 1, 240, 24, 70],
  [1040, 'Pinus', 'Pine', 1, 272, 34, 60],
  [2001, 'Poaceae', 'Grass', 2, 330, 72, 105],
  [2002, 'Zea mays', 'Maize', 2, 20, 28, 14],
  [3009, 'Asteraceae', 'Daisy family', 3, 80, 55, 26],
  [3015, 'Chenopodiaceae', 'Goosefoot', 3, 60, 48, 22],
  [3034, 'Plantaginaceae', 'Plantain', 3, 330, 60, 18],
  [3007, 'Artemisia', 'Mugwort', 3, 95, 34, 12],
  [4012, 'Cladosporium', '', 4, 80, 120, 2600],
  [4001, 'Alternaria', '', 4, 70, 70, 220],
  [4004, 'Ascospores', '', 4, 120, 95, 700],
  [4006, 'Basidiospores', '', 4, 110, 100, 540],
  [4014, 'Epicoccum', '', 4, 95, 60, 90]
];
const DEMO_SITES = {
  'Cape Town': [1.15, .85, 1.05, .8], 'Bloemfontein': [.75, 1.25, .95, .55],
  'Durban': [.7, 1.05, .8, 1.7], 'George': [.95, 1.0, .85, 1.25],
  'Gqeberha': [.9, 1.1, 1.0, .95], 'JHB Central': [1.25, 1.15, 1.05, .85],
  'Kimberley': [.6, 1.1, 1.2, .5], 'Pretoria': [1.35, 1.05, 1.0, .9],
  'Potchefstroom': [1.6, .9, .95, .8]
};
const REASONS = { 1: 'Trap or equipment failure', 2: 'Power outage', 3: 'Slide damaged or lost',
  4: 'No staff available', 5: 'Slide not yet read', 6: 'Other (see notes)' };
const FACTOR = 0.72;

function demoDataset() {
  let seed = 20261101;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const DAY = 864e5;
  const start = Date.UTC(2019, 0, 7);
  const now = new Date();
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const cutover = Date.UTC(2026, 0, 5);   // archive ends, prospective grid begins
  const doy = d => Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / DAY);
  const observations = [];

  for (const [site, mod] of Object.entries(DEMO_SITES)) {
    for (let t = start; t <= end; t += DAY) {
      const d = new Date(t), k = doy(d);
      const retro = t < cutover;
      // The archive holds only days that were digitised; roughly a fifth are absent.
      if (retro && rnd() < 0.2) continue;

      let status = 1, validHours = 24, reason = null, pendingRead = false;
      if (!retro) {
        const r = rnd();
        if (r < 0.03) { status = 3; validHours = 0; reason = 1 + Math.floor(rnd() * 4); }
        else if (r < 0.045) { status = 3; validHours = 0; reason = 5; pendingRead = true; }
      }

      const raw = {}, counts = {};
      if (status !== 3) {
        for (const [code, , , cat, peak, spread, amp] of DEMO_TAXA) {
          let dist = Math.abs(k - peak); dist = Math.min(dist, 365 - dist);
          let v = amp * Math.exp(-(dist * dist) / (2 * spread * spread)) * mod[cat - 1];
          v *= 0.45 + 1.35 * rnd();
          if (rnd() < 0.10) v *= 2.3;
          // A gentle upward drift so the year-on-year overlay has something to show.
          v *= 1 + 0.035 * (d.getUTCFullYear() - 2019);
          const rc = Math.round(v);
          if (rc > 0) { raw[code] = rc; counts[code] = rc * FACTOR; }
        }
      }

      observations.push({
        site, date: new Date(t).toISOString().slice(0, 10),
        dataset: retro ? 'retrospective' : 'prospective',
        datasetLabel: retro ? 'Retrospective archive' : 'Prospective',
        status, validHours, reason,
        reasonLabel: reason ? REASONS[reason] : null,
        pendingRead,
        methodVersion: `${retro ? 'retrospective archive' : 'prospective grid'}, converted count = raw x ${FACTOR}`,
        conversionFactor: FACTOR,
        raw, counts
      });
    }
  }

  return {
    source: 'demo', schema: 'mixed',
    generatedAt: new Date().toISOString(),
    conversionFactor: FACTOR,
    conversionFactorsInUse: [FACTOR],
    conversionBasis: `All values are converted counts, derived as raw count x ${FACTOR}.`,
    provisional: true,
    provisionalReason: 'Demonstration data. Neither project records measured flow rate or valid ' +
      'sampling hours, so the conversion factor is a network convention rather than a measured value.',
    datasets: [
      { dataset: 'prospective', label: 'Prospective', schema: 'grid', completenessKnown: true },
      { dataset: 'retrospective', label: 'Retrospective archive', schema: 'retrospective', completenessKnown: false }
    ],
    sites: Object.keys(DEMO_SITES).sort(),
    taxa: DEMO_TAXA.map(([code, sci, common, category]) => ({ code, sci, common, category })),
    observations
  };
}
