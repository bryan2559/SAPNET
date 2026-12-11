/**
 * GET /api/observations
 *
 * Pulls one or more SAPNET REDCap projects and returns a single tidy fact table.
 *
 * MULTIPLE PROJECTS ON ONE INSTANCE
 * Each REDCap project has its own API token, so a prospective and a retrospective
 * project are two tokens against the same REDCAP_URL. List them in REDCAP_SOURCES
 * and the function fetches both, detects each one's schema independently, tags every
 * observation with the dataset it came from, and merges them into one series.
 *
 *   REDCAP_SOURCES = PROSPECTIVE,RETROSPECTIVE
 *
 *   REDCAP_TOKEN_PROSPECTIVE    = <token>
 *   REDCAP_LABEL_PROSPECTIVE    = Prospective            (optional, display name)
 *   REDCAP_SCHEMA_PROSPECTIVE   = auto|grid|legacy|retrospective|v2  (optional)
 *   REDCAP_PRIORITY_PROSPECTIVE = 100                    (optional, higher wins a clash)
 *   REDCAP_FACTOR_PROSPECTIVE   = 0.72                   (optional, legacy/retro only)
 *   REDCAP_COUNTKIND_PROSPECTIVE= raw|concentration       (optional, retrospective only)
 *   REDCAP_URL_PROSPECTIVE      = <url>                  (optional, if not the same instance)
 *
 *   ...and the same set suffixed _RETROSPECTIVE.
 *
 * Where the same site and date appear in more than one project, the higher-priority
 * dataset wins and the clash is reported in /api/diagnostics. Values are never summed
 * across datasets — that would double-count a day recorded in both.
 *
 * Single-project setups still work unchanged: set REDCAP_TOKEN and omit REDCAP_SOURCES.
 *
 * Tokens live only in Netlify environment variables. They are never sent to the
 * browser and never appear in any response.
 *
 * Other environment variables
 *   REDCAP_URL              required, shared by all sources unless overridden
 *   MIN_RELEASE_STATUS      v2 only. 1 provisional, 2 verified, 3 final. Default 2.
 *   INCLUDE_FAILED_QC       v2 only. "true" to include qc_status = 3.
 *   CACHE_TTL_SECONDS       default 300
 *
 * Query parameters
 *   ?refresh=1              bypass the cache
 *   ?diagnostics=1          append the parse report
 */

// The conversion itself lives in lib/dispatch.js, shared with the browser, so a
// file loaded in the page and a record fetched through this function go through
// identical code and cannot produce different figures.
const {
  CATEGORY, V2_SITES, transformV2, transformRecords, mergeSources
} = require('./lib/dispatch.js');
const { parseCsv } = require('./lib/csv.js');

let cache = { at: 0, payload: null, diagnostics: null };

/* ---------------------------------------------------------------- config */
function readSources() {
  const list = String(process.env.REDCAP_SOURCES || '').split(',')
    .map(s => s.trim()).filter(Boolean);

  // Back-compatible single-project setup.
  if (!list.length) {
    if (!process.env.REDCAP_TOKEN) return [];
    return [{
      key: 'PRIMARY',
      label: process.env.REDCAP_LABEL || 'SAPNET',
      dataset: 'primary',
      url: process.env.REDCAP_URL,
      token: process.env.REDCAP_TOKEN,
      schema: String(process.env.REDCAP_SCHEMA || 'auto').toLowerCase(),
      priority: 100,
      factor: process.env.CONVERSION_FACTOR,
      countKind: process.env.COUNT_KIND,
      filterLogic: process.env.REDCAP_FILTER,
      forms: process.env.REDCAP_FORMS
    }];
  }

  return list.map((key, i) => {
    const K = key.toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    return {
      key: K,
      label: process.env[`REDCAP_LABEL_${K}`] ||
        K.charAt(0) + K.slice(1).toLowerCase(),
      dataset: K.toLowerCase(),
      url: process.env[`REDCAP_URL_${K}`] || process.env.REDCAP_URL,
      token: process.env[`REDCAP_TOKEN_${K}`],
      schema: String(process.env[`REDCAP_SCHEMA_${K}`] ||
        process.env.REDCAP_SCHEMA || 'auto').toLowerCase(),
      // Later entries in REDCAP_SOURCES lose a clash unless told otherwise, so the
      // order you list them in is a sensible default precedence.
      priority: Number(process.env[`REDCAP_PRIORITY_${K}`] ?? (100 - i)),
      factor: process.env[`REDCAP_FACTOR_${K}`] || process.env.CONVERSION_FACTOR,
      countKind: process.env[`REDCAP_COUNTKIND_${K}`] || process.env.COUNT_KIND,
      filterLogic: process.env[`REDCAP_FILTER_${K}`] || process.env.REDCAP_FILTER,
      forms: process.env[`REDCAP_FORMS_${K}`] || process.env.REDCAP_FORMS
    };
  });
}

/* ---------------------------------------------------------------- fetch */
/**
 * Netlify kills a synchronous function at its plan's limit — 10 seconds on the
 * default plan, 26 on others. The abort below must fire BEFORE that, or the function
 * is killed mid-request and returns a bare 502 with no explanation of its own.
 *
 * Sources are fetched in parallel, so this is the per-source deadline; FUNCTION_BUDGET_MS
 * below caps the call as a whole. The default is set for the 10-second plan, because a
 * function killed by the platform cannot tell anyone why. On a 26-second plan,
 * REDCAP_TIMEOUT_MS=22000 with FUNCTION_BUDGET_MS=23000 gives a slow export more room.
 */
const REDCAP_TIMEOUT_MS = Number(process.env.REDCAP_TIMEOUT_MS || 8500);

async function redcapExport(url, token, cfg = {}) {
  // CSV by default: on a 1,082-field instrument a JSON flat export repeats every
  // field name in every record, which is usually most of the payload.
  const format = String(process.env.REDCAP_FORMAT || 'csv').toLowerCase() === 'json'
    ? 'json' : 'csv';

  const params = {
    token, content: 'record', type: 'flat',
    format, returnFormat: 'json',
    rawOrLabel: 'raw', rawOrLabelHeaders: 'raw', exportCheckboxLabel: 'false',
    exportSurveyFields: 'false', exportDataAccessGroups: 'false'
  };
  // Optional server-side narrowing, e.g. REDCAP_FILTER_PROSPECTIVE=[wk_startdate]>'2023-01-01'
  if (cfg.filterLogic) params.filterLogic = cfg.filterLogic;
  if (cfg.forms) params['forms[0]'] = cfg.forms;

  // Ask REDCap for the columns the adapter actually reads. Narrowing at the source
  // is worth far more than anything done after the bytes arrive: the fields left
  // out are never serialised, never transferred and never parsed.
  if (Array.isArray(cfg.fields) && cfg.fields.length) {
    cfg.fields.forEach((f, i) => { params[`fields[${i}]`] = f; });
  }

  // A chunk: export these records only. This is how a project too large to export
  // in one call is read in several, each inside the function's time limit.
  if (Array.isArray(cfg.records) && cfg.records.length) {
    cfg.records.forEach((r, i) => { params[`records[${i}]`] = r; });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REDCAP_TIMEOUT_MS);
  const started = Date.now();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(params), signal: controller.signal
    });
    const text = await res.text();
    if (!res.ok) throw new Error(`REDCap responded ${res.status}: ${text.slice(0, 300)}`);

    // An error comes back as JSON whatever format was asked for.
    if (text.trimStart().startsWith('{')) {
      try {
        const j = JSON.parse(text);
        if (j && j.error) throw new Error(`REDCap error: ${j.error}`);
      } catch (e) { if (/REDCap error/.test(e.message)) throw e; }
    }

    let records;
    if (format === 'csv' && !text.trimStart().startsWith('[')) {
      records = parseCsv(text);
    } else if (format === 'csv') {
      // Asked for CSV and got a JSON array back. Some proxies and older REDCap
      // builds ignore the format parameter; read what actually arrived.
      records = JSON.parse(text);
    } else {
      let json;
      try { json = JSON.parse(text); }
      catch { throw new Error(`REDCap returned non-JSON: ${text.slice(0, 200)}`); }
      if (json && json.error) throw new Error(`REDCap error: ${json.error}`);
      if (!Array.isArray(json)) throw new Error('REDCap did not return a record array.');
      records = json;
    }
    records._meta = { bytes: text.length, ms: Date.now() - started, format };
    return records;
  } catch (e) {
    if (e.name === 'AbortError') {
      throw new Error(
        `REDCap did not respond within ${REDCAP_TIMEOUT_MS} ms: this project is too ` +
        `large to export in one request, so the whole-project route timed out. The ` +
        `dashboard reads a project this size in chunks instead — each chunk is a ` +
        `separate request well inside the limit. Nothing needs configuring for that; ` +
        `it happens automatically.`);
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}



/* ------------------------------------------------------- shape and chunking */

const { FIELDS: RETRO_FIELDS } = require('./lib/retrospective-adapter.js');

// One probe per source per warm instance. A project's field list does not change
// between two requests a few seconds apart.
const shapeCache = new Map();

/** A small POST that returns something other than a full record export. */
async function redcapMeta(url, token, params, ms = 6000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ token, returnFormat: 'json', ...params }),
      signal: ctl.signal
    });
    const text = await res.text();
    if (!res.ok) throw new Error(`REDCap responded ${res.status}: ${text.slice(0, 200)}`);
    return text;
  } finally { clearTimeout(timer); }
}

/**
 * Which schema is this project, without exporting any records?
 *
 * The field names alone identify it, and asking for them costs almost nothing.
 * Knowing the schema BEFORE the export is what makes narrowing possible: the only
 * other way to find out is to export everything first, which is the problem.
 */
async function describeProject(cfg, probeMs) {
  const ck = `${cfg.url}|${cfg.key}`;
  if (shapeCache.has(ck)) {
    const held = shapeCache.get(ck);
    // A schema forced by configuration still wins, but the id field is a fact
    // about the project and is kept either way.
    return (cfg.schema && cfg.schema !== 'auto') ? { ...held, shape: cfg.schema } : held;
  }

  let out = { shape: 'auto', idField: 'record_id' };
  try {
    // Kept short on purpose. This probe runs BEFORE the export, so every second it
    // spends is a second the export does not get. A REDCap that will not answer a
    // field-name listing promptly is not going to serve a narrowed export either,
    // and going ahead unnarrowed is better than spending the budget asking.
    const text = await redcapMeta(cfg.url, cfg.token,
      { content: 'exportFieldNames', format: 'json' },
      probeMs || Number(process.env.SHAPE_PROBE_MS || 2500));
    const list = JSON.parse(text);
    const names = new Set(list.map(f => f.export_field_name || f.original_field_name));

    // REDCap's first field is the record identifier, whatever it is called. Only a
    // project created from the default template calls it record_id, and asking for
    // a field that does not exist makes the whole export fail.
    const first = list[0] && (list[0].original_field_name || list[0].export_field_name);

    out = {
      idField: first || 'record_id',
      shape: names.has('site_location') && names.has('classification') ? 'retrospective'
        : (names.has('wk_site') || [...names].some(n => /^wk_d\d+r\d+$/.test(n))) ? 'grid'
        : 'auto'
    };
  } catch (e) { /* a guess is not worth failing the export for */ }

  shapeCache.set(ck, out);
  return (cfg.schema && cfg.schema !== 'auto') ? { ...out, shape: cfg.schema } : out;
}

async function detectShape(cfg) {
  return (await describeProject(cfg)).shape;
}

/** What we already know about this project, without asking REDCap. */
function knownShape(cfg) {
  const held = shapeCache.get(`${cfg.url}|${cfg.key}`);
  if (!held) return null;
  return (cfg.schema && cfg.schema !== 'auto') ? { ...held, shape: cfg.schema } : held;
}

/**
 * Fill the cache for next time, off the critical path.
 *
 * Fire-and-forget, so a rejection here must not become an unhandled rejection that
 * takes down the function — the export it was meant to help is already running.
 */
function warmShapeCache(cfg) {
  describeProject(cfg).catch(() => {});
}

/**
 * The columns worth asking for, once the schema is known.
 *
 * Only the retrospective project benefits. The grid's 1,082 fields ARE its data —
 * every one of them carries a count — so narrowing it would drop the counts.
 */
function fieldsFor(shape, idField) {
  if (shape !== 'retrospective') return null;
  // The record identifier has to be in any narrowed export, and it is not always
  // called record_id.
  return RETRO_FIELDS.includes(idField)
    ? RETRO_FIELDS : [idField, ...RETRO_FIELDS.filter(f => f !== 'record_id')];
}

/**
 * The record ids of a project, and nothing else.
 *
 * One column is the cheapest thing REDCap will export, and it is enough to split a
 * project into slices that each fit inside a function call.
 */
async function recordIds(cfg) {
  const { idField } = await describeProject(cfg);
  const text = await redcapMeta(cfg.url, cfg.token, {
    content: 'record', format: 'csv', type: 'flat',
    rawOrLabel: 'raw', 'fields[0]': idField
  }, Number(process.env.REDCAP_IDS_TIMEOUT_MS || 15000));

  const rows = parseCsv(text);
  const seen = new Set();
  for (const r of rows) {
    const v = r[idField] !== undefined ? r[idField] : r[Object.keys(r)[0]];
    if (v !== undefined && v !== null && String(v).trim() !== '') seen.add(String(v).trim());
  }
  return { ids: [...seen], idField };
}

const CHUNK_SIZE = Number(process.env.REDCAP_CHUNK_SIZE || 1200);

/**
 * The plan for reading a project in pieces: how many ids there are, how they split,
 * and the ids themselves so each later call can ask for exactly its own slice.
 *
 * Returned to the browser, which then requests the chunks. Keeping the plan on the
 * client rather than in the function means no state has to survive between calls —
 * serverless instances are not guaranteed to be the same one twice.
 */
async function buildPlan(cfg) {
  const { ids, idField } = await recordIds(cfg);
  const chunks = [];
  for (let i = 0; i < ids.length; i += CHUNK_SIZE) chunks.push(ids.slice(i, i + CHUNK_SIZE));
  return {
    source: cfg.key, dataset: cfg.dataset, label: cfg.label, idField,
    records: ids.length, chunkSize: CHUNK_SIZE, chunks: chunks.length,
    ids
  };
}

/* ------------------------------------------------------------ chunk entry */

/** Find one configured source by key, or throw something the browser can read. */
function sourceByKey(key) {
  const sources = readSources();
  const want = String(key || '').toUpperCase();
  const cfg = sources.find(s => s.key === want);
  if (!cfg) {
    const err = new Error(
      `No source named "${key}". REDCAP_SOURCES lists ${sources.map(s => s.key).join(', ') ||
      'nothing'}.`);
    err.code = 'not_configured';
    throw err;
  }
  return cfg;
}

/** ?plan=1&source=KEY — the id list and how it splits. No records exported. */
async function planFor(key) {
  const cfg = sourceByKey(key);
  const started = Date.now();
  const plan = await buildPlan(cfg);
  plan.ms = Date.now() - started;
  plan.schema = await detectShape(cfg);
  return plan;
}

/**
 * ?source=KEY&ids=a,b,c — export and convert exactly these records.
 *
 * Each call is a complete, self-contained slice: it comes back as a payload in the
 * same shape as a whole-project export, so the browser can merge chunks with the
 * same code that merges sources.
 */
async function chunkFor(key, ids) {
  const cfg = sourceByKey(key);
  const { shape, idField } = await describeProject(cfg);
  const started = Date.now();

  const records = await redcapExport(cfg.url, cfg.token, {
    ...cfg,
    fields: fieldsFor(shape, idField),
    records: ids
  });

  const result = transformRecords(records, {
    ...cfg,
    schema: shape === 'auto' ? 'auto' : shape,
    uniform: String(process.env.UNIFORM_CONVERSION || 'true') !== 'false',
    minRelease: Number(process.env.MIN_RELEASE_STATUS || 2),
    includeFailed: String(process.env.INCLUDE_FAILED_QC || 'false') === 'true'
  });

  const payload = mergeSources([{ payload: result.payload, config: cfg }]);
  delete payload._conflicts;
  payload.chunk = {
    source: cfg.key, requested: ids.length,
    recordsReturned: records.length, siteDays: payload.observations.length,
    ms: Date.now() - started
  };
  return payload;
}

/* ---------------------------------------------------------------- entry */
async function build() {
  const sources = readSources();
  if (!sources.length || !sources[0].url) {
    const err = new Error(
      'No REDCap source configured. Set REDCAP_URL and REDCAP_TOKEN, or set ' +
      'REDCAP_SOURCES plus a REDCAP_TOKEN_<KEY> for each project. The dashboard ' +
      'will use its built-in demo dataset until then.');
    err.code = 'not_configured';
    throw err;
  }

  const missing = sources.filter(s => !s.token || !s.url).map(s => s.key);
  if (missing.length) {
    const err = new Error(
      `REDCAP_SOURCES lists ${missing.join(', ')} but no token or URL was found for ` +
      `${missing.length > 1 ? 'those' : 'that'} key. Expected REDCAP_TOKEN_${missing[0]}.`);
    err.code = 'not_configured';
    throw err;
  }

  const perSource = [];
  const sourceDiagnostics = [];

  // Fetch every source at once.
  //
  // These ran one after another, to be gentle on a shared institutional server. But
  // the function's whole budget is a handful of seconds, and two slow exports in
  // sequence spend it twice over: with a 8.5 s deadline each, two sources failed
  // after 22 s without either of them being especially slow. In parallel each source
  // gets the full budget, and one slow project no longer starves the other.
  // Set REDCAP_SEQUENTIAL=true to go back to one at a time if REDCap rate-limits.
  const sequential = String(process.env.REDCAP_SEQUENTIAL || 'false') === 'true';

  // A wall-clock budget for the whole function, separate from each source's own
  // deadline.
  //
  // Netlify kills a synchronous function at 10 s on the entry plan and 26 s above
  // it. When that happens the platform returns a bare 502 and nothing we know about
  // the failure reaches the browser. So we stop ourselves first, with whatever has
  // come back by then: one slow project no longer takes down a fast one, and a
  // partial answer with real data beats a 502 and demo numbers.
  const budgetMs = Number(process.env.FUNCTION_BUDGET_MS || 9000);
  const buildStarted = Date.now();

  // Narrow each export to the columns its adapter reads. The schema probe is a
  // field-name listing, which costs a fraction of a second and is cached per warm
  // instance, and it turns a whole-project export into a much smaller one.
  // Never wait for the probe before exporting.
  //
  // This was a bug, and an expensive one: awaiting the field-name listing spent two
  // seconds of a nine-second budget before the export began, which broke a
  // prospective export that had been finishing at eight seconds. An optimisation
  // that makes the common case fail is not an optimisation.
  //
  // So narrowing applies only when the shape is already known — cached from an
  // earlier request on this instance. On a cold start the export goes out
  // immediately and unnarrowed, exactly as it did before, while the probe runs in
  // the background to populate the cache for the requests that follow.
  const narrowed = sources.map(config => {
    const known = knownShape(config);
    if (!known) {
      warmShapeCache(config);          // deliberately not awaited
      return { ...config };
    }
    return {
      ...config,
      fields: fieldsFor(known.shape, known.idField),
      detectedShape: known.shape
    };
  });

  const tooSlow = budgetMs =>
    new Error(
      `Still exporting when the function's ${budgetMs} ms budget ran out. This ` +
      `project is too large to export in one request. The dashboard can read it ` +
      `in chunks instead — see /api/observations?plan=1&source=<KEY>.`);

  const fetched = [];
  if (sequential) {
    const deadline = Date.now() + budgetMs;
    for (const config of narrowed) {
      if (Date.now() >= deadline) {
        fetched.push({ config, error: new Error(`Not attempted: the ${budgetMs} ms budget was already spent.`) });
        continue;
      }
      try { fetched.push({ config, records: await redcapExport(config.url, config.token, config) }); }
      catch (e) { fetched.push({ config, error: e }); }
    }
  } else {
    // Return as soon as there is something worth showing.
    //
    // Waiting for every source means the current week — which exports in under a
    // second — appears only after the multi-year project has spent the whole budget
    // failing. That is the slowest source setting the speed of the dashboard, for
    // data the reader can already be looking at. So once any source has succeeded
    // and FIRST_ANSWER_MS has passed, answer with what is in hand; a source still
    // running is reported as chunkable and the browser goes and reads it in pieces.
    const firstAnswerMs = Number(process.env.FIRST_ANSWER_MS || 2500);
    const slots = narrowed.map(config => ({ config, done: false, records: null, error: null }));

    const running = slots.map((slot, i) =>
      redcapExport(slot.config.url, slot.config.token, slot.config)
        .then(records => { slots[i].records = records; slots[i].done = true; })
        .catch(error => { slots[i].error = error; slots[i].done = true; }));

    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const allDone = Promise.all(running).then(() => 'all');

    // Whichever comes first: everything finishes, the early cut-off with at least
    // one success behind it, or the hard budget.
    // Polled from the start rather than after a fixed sleep: a source that finishes
    // in a second should not be held back by a timer waiting to be allowed to look.
    // The cut-off is a grace period for the others, not a minimum response time.
    const earlyCut = (async () => {
      while (Date.now() - buildStarted < budgetMs) {
        if (slots.every(s => s.done)) return 'all';
        if (Date.now() - buildStarted >= firstAnswerMs &&
            slots.some(s => s.done && s.records)) return 'early';
        await sleep(100);
      }
      return 'budget';
    })();

    const outcome = await Promise.race([allDone, earlyCut, sleep(budgetMs).then(() => 'budget')]);

    for (const slot of slots) {
      if (slot.records) fetched.push({ config: slot.config, records: slot.records });
      else if (slot.error) fetched.push({ config: slot.config, error: slot.error });
      else fetched.push({
        config: slot.config,
        error: outcome === 'early'
          ? new Error(
              `Still exporting after ${firstAnswerMs} ms. This project is too large to ` +
              `export in one request; the dashboard reads it in chunks instead.`)
          : tooSlow(budgetMs)
      });
    }
    // The abandoned exports are left to finish or time out on their own. Their
    // rejections are already handled above, so nothing goes unhandled.
  }

  for (const item of fetched) {
    const config = item.config;
    if (item.error) {
      // One project failing must not take out the whole dashboard.
      sourceDiagnostics.push({
        dataset: config.dataset, datasetLabel: config.label, key: config.key,
        error: String(item.error.message || item.error), siteDaysProduced: 0
      });
      continue;
    }
    const records = item.records;

    let result = transformRecords(records, {
      ...config,
      uniform: String(process.env.UNIFORM_CONVERSION || 'true') !== 'false',
      minRelease: Number(process.env.MIN_RELEASE_STATUS || 2),
      includeFailed: String(process.env.INCLUDE_FAILED_QC || 'false') === 'true'
    });

    // Records came back and not one of them produced a site-day. The likeliest
    // explanation is that narrowing asked for the wrong columns — a schema guessed
    // wrong strips the very fields carrying the counts — and the result would be a
    // dataset of nothing presented as a successful load. Forget the guess and say so.
    if (records.length && !result.payload.observations.length && config.fields) {
      shapeCache.delete(`${config.url}|${config.key}`);
      result.diagnostics.narrowingSuspected =
        `Exported ${records.length} records with a narrowed field list and produced ` +
        `no site-days. The field list has been discarded; the next request exports ` +
        `every column.`;
    }
    sourceDiagnostics.push(result.diagnostics);
    perSource.push({ payload: result.payload, config });
  }

  if (!perSource.length) {
    // Surface the first real reason rather than a generic failure: this message is
    // what the dashboard shows the user and what you read in the browser console.
    const why = sourceDiagnostics.map(s => `${s.datasetLabel}: ${s.error}`).join(' | ');
    const err = new Error(
      `Every configured REDCap source failed. ${why}`);
    err.code = 'redcap_unavailable';
    err.sources = sourceDiagnostics;
    throw err;
  }

  const merged = mergeSources(perSource);
  const conflicts = merged._conflicts;
  delete merged._conflicts;

  return {
    payload: merged,
    partial: perSource.length < sources.length,
    // A source that ran out of time is not simply missing: it can be read in
    // chunks. Saying so here is what lets the dashboard go and fetch it rather
    // than reporting a hole and stopping.
    sourcesMissing: sourceDiagnostics
      .filter(s => s.error)
      .map(s => ({
        dataset: s.dataset, label: s.datasetLabel, error: s.error,
        key: s.key || null,
        // Every way an export can run out of time, including the per-source
        // deadline, the function's own budget, and an aborted fetch.
        chunkable: /budget ran out|too large to export|did not respond within|abort|timed? ?out/i
          .test(String(s.error))
      })),
    diagnostics: {
      sourcesConfigured: sources.length,
      sourcesRead: perSource.length,
      sources: sourceDiagnostics,
      mergedSiteDays: merged.observations.length,
      overlappingSiteDays: conflicts.length,
      overlapExamples: conflicts.slice(0, 25),
      datasetBoundaries: merged.boundaries
    }
  };
}

exports.handler = async function (event) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  };
  if (process.env.ALLOWED_ORIGIN) headers['Access-Control-Allow-Origin'] = process.env.ALLOWED_ORIGIN;

  // POST carries a chunk request. A chunk names up to a couple of thousand record
  // ids, which is far more than fits in a query string on most servers, so the ids
  // travel in the body. Nothing is written: this is a read with a long argument.
  if (event.httpMethod !== 'GET' && event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const q = event.queryStringParameters || {};
  if (event.httpMethod === 'POST') {
    let body;
    try { body = JSON.parse(event.body || '{}'); }
    catch (e) {
      return { statusCode: 400, headers,
        body: JSON.stringify({ error: 'bad_request', message: 'Body was not JSON.' }) };
    }
    const ids = Array.isArray(body.ids) ? body.ids.map(String).filter(Boolean) : [];
    if (!ids.length) {
      return { statusCode: 400, headers,
        body: JSON.stringify({ error: 'bad_request', message: 'ids must be a non-empty array.' }) };
    }
    try {
      const payload = await chunkFor(body.source, ids);
      return { statusCode: 200, headers, body: JSON.stringify(payload) };
    } catch (err) {
      return { statusCode: err.code === 'not_configured' ? 501 : 502, headers,
        body: JSON.stringify({ error: err.code || 'chunk_failed',
          message: String(err.message || err) }) };
    }
  }
  const ttl = Number(process.env.CACHE_TTL_SECONDS || 300) * 1000;

  // A partial answer is held briefly, not for the full five minutes: the missing
  // project may simply have been slow this once, and caching the hole would mean a
  // refresh could not heal it.
  const effectiveTtl = cache.partial ? Math.min(ttl, 30000) : ttl;

  try {
    // Chunked reading. Both routes are deliberately outside the whole-project cache:
    // they are small, specific requests, and caching them would hold megabytes per
    // instance to save a request the browser makes once.
    if (q.plan === '1') {
      const plan = await planFor(q.source);
      return { statusCode: 200, headers, body: JSON.stringify(plan) };
    }
    if (q.ids) {
      const ids = String(q.ids).split(',').map(s => s.trim()).filter(Boolean);
      if (!ids.length) {
        return { statusCode: 400, headers,
          body: JSON.stringify({ error: 'bad_request', message: 'ids was empty.' }) };
      }
      const payload = await chunkFor(q.source, ids);
      return { statusCode: 200, headers, body: JSON.stringify(payload) };
    }

    if (!cache.payload || Date.now() - cache.at > effectiveTtl || q.refresh === '1') {
      const { payload, diagnostics, partial, sourcesMissing } = await build();
      cache = { at: Date.now(), payload, diagnostics, partial, sourcesMissing };
    }
    // partial travels with the data, not only with ?diagnostics=1: the dashboard has
    // to be able to say which project is missing from what it is showing.
    const body = {
      ...cache.payload,
      ...(cache.partial ? { partial: true, sourcesMissing: cache.sourcesMissing } : {}),
      ...(q.diagnostics === '1' ? { diagnostics: cache.diagnostics } : {})
    };
    return { statusCode: 200, headers, body: JSON.stringify(body) };
  } catch (err) {
    const notConfigured = err.code === 'not_configured';
    return {
      statusCode: notConfigured ? 501 : 502,
      headers,
      body: JSON.stringify({
        error: notConfigured ? 'not_configured' : 'redcap_unavailable',
        message: String(err.message || err)
      })
    };
  }
};

exports.build = build;
exports.readSources = readSources;
exports.mergeSources = mergeSources;
exports.transformV2 = transformV2;
exports.transform = transformV2;   // kept for scripts/build-data.mjs
