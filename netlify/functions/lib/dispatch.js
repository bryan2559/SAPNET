/**
 * Turning REDCap records into the dashboard's payload.
 *
 * This used to live inside the serverless function, which meant the browser could
 * only ever see converted data by asking that function for it. When the function
 * could not run — not deployed, no token, an export too slow to finish — there was
 * no other way in, and the dashboard fell back to demo numbers.
 *
 * It lives here instead so that a REDCap export loaded from a file in the browser
 * goes through EXACTLY the same conversion as one fetched through the API. Two
 * routes to the same figures, one implementation: a file-loaded week and an
 * API-loaded week cannot disagree.
 *
 * CommonJS on purpose. The functions runtime requires it, and esbuild folds it into
 * the browser bundle without complaint.
 */
'use strict';

const { conversionFactor, toConcentration, methodLabel } = require('./conversion.js');
const { transformGrid, looksGrid } = require('./grid-adapter.js');
const { transformLegacy, looksLegacy } = require('./legacy-adapter.js');
const { transformRetrospective, looksRetrospective } = require('./retrospective-adapter.js');


const CATEGORY = {
  1: 'Tree pollen', 2: 'Grass pollen', 3: 'Weed and herb pollen',
  4: 'Fungal spore', 5: 'Other biological particle', 9: 'Unidentified'
};

/**
 * Site codes in the v2 dictionary, preserved EXACTLY from the legacy instrument.
 * Do not renumber: codes 1 and 2 are Cape Town and Bloemfontein, not alphabetical.
 * Renumbering a live codelist silently swaps entire time series between sites.
 */
const V2_SITES = {
  1: 'Cape Town', 2: 'Bloemfontein', 3: 'Durban', 4: 'George',
  5: 'Gqeberha', 6: 'JHB Central', 7: 'Kimberley', 8: 'Pretoria'
};

/* ---------------------------------------------------------------- v2 schema */
function transformV2(records, opts) {
  const { minRelease, includeFailed } = opts;
  const uniform = opts.uniform !== false;
  const factor = conversionFactor(opts.conversionFactor);
  const dataset = opts.dataset || 'primary';
  const datasetLabel = opts.datasetLabel || dataset;
  const diagnostics = {
    dataset, datasetLabel, schema: 'v2', recordsSeen: 0, dayInstances: 0,
    taxonInstances: 0, withheldByReleaseStatus: 0, withheldByFailedQc: 0, rowsMissingDate: 0,
    uniformConversion: uniform, conversionFactorUsed: uniform ? factor : null,
    projectFactorsSeen: {}
  };

  const meta = new Map();
  for (const r of records) {
    if (r.redcap_repeat_instrument) continue;
    diagnostics.recordsSeen++;
    const m = meta.get(r.record_id) || {};
    if (r.site) m.site = V2_SITES[Number(r.site)] || String(r.site);
    if (r.conversion_factor) m.conversionFactor = Number(r.conversion_factor);
    if (r.method_version) m.methodVersion = String(r.method_version);
    if (r.qc_status) m.qcStatus = Number(r.qc_status);
    if (r.release_status) m.releaseStatus = Number(r.release_status);
    meta.set(r.record_id, m);
  }

  const days = new Map();
  for (const r of records) {
    if (r.redcap_repeat_instrument !== 'daily_sample_status' || !r.day_date) continue;
    diagnostics.dayInstances++;
    days.set(`${r.record_id}|${r.day_date}`, {
      status: Number(r.day_status || 1),
      validHours: r.valid_hours === '' || r.valid_hours == null ? 24 : Number(r.valid_hours),
      reason: r.day_reason ? Number(r.day_reason) : null
    });
  }

  const out = new Map();
  const taxaSeen = new Map();
  const ensure = (site, date, day, m) => {
    const key = `${site}|${date}`;
    if (!out.has(key)) {
      out.set(key, {
        site, date, dataset, datasetLabel,
        status: day.status, validHours: day.validHours, reason: day.reason ?? null,
        methodVersion: uniform ? methodLabel('prospective v2', factor) : (m.methodVersion ?? null),
        conversionFactor: uniform ? factor : (m.conversionFactor ?? null),
        qcStatus: m.qcStatus ?? null,
        releaseStatus: m.releaseStatus ?? null, counts: {}, raw: {}
      });
    }
    return out.get(key);
  };

  for (const r of records) {
    if (r.redcap_repeat_instrument !== 'taxon_count') continue;
    diagnostics.taxonInstances++;
    const m = meta.get(r.record_id) || {};
    if (m.releaseStatus && m.releaseStatus < minRelease) { diagnostics.withheldByReleaseStatus++; continue; }
    if (!includeFailed && m.qcStatus === 3) { diagnostics.withheldByFailedQc++; continue; }
    if (!r.tc_date || !r.tc_taxon) { diagnostics.rowsMissingDate++; continue; }

    const day = days.get(`${r.record_id}|${r.tc_date}`) || { status: 1, validHours: 24, reason: null };
    const obs = ensure(m.site || 'Unknown', r.tc_date, day, m);
    const code = Number(r.tc_taxon);
    const rawCount = Number(r.tc_raw_count || 0);

    // Uniform basis: every source reports raw count x the network factor, so a v2 day
    // and an archive day sit on one scale. The project's own measured factor is kept in
    // diagnostics for comparison, and this can be switched off once v2 carries real
    // flow-rate data everywhere and the network decides to report on that basis instead.
    const conc = uniform
      ? toConcentration(rawCount, factor)
      : (r.tc_concentration !== '' && r.tc_concentration != null
          ? Number(r.tc_concentration)
          : rawCount * (m.conversionFactor || 0) * (24 / Math.max(1, day.validHours)));

    if (uniform && m.conversionFactor) {
      diagnostics.projectFactorsSeen[m.conversionFactor] =
        (diagnostics.projectFactorsSeen[m.conversionFactor] || 0) + 1;
    }

    obs.counts[code] = (obs.counts[code] || 0) + (Number.isFinite(conc) ? conc : 0);
    obs.raw[code] = (obs.raw[code] || 0) + (Number.isFinite(rawCount) ? rawCount : 0);
    if (!taxaSeen.has(code)) {
      taxaSeen.set(code, { code, sci: String(code), common: '', category: Math.floor(code / 1000) });
    }
  }

  for (const [k, d] of days) {
    const [recordId, date] = k.split('|');
    const m = meta.get(recordId) || {};
    if (m.releaseStatus && m.releaseStatus < minRelease) continue;
    ensure(m.site || 'Unknown', date, d, m);
  }

  const observations = [...out.values()]
    .sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));
  diagnostics.siteDaysProduced = observations.length;

  return {
    payload: {
      source: 'redcap', dataset, datasetLabel, schema: 'v2',
      generatedAt: new Date().toISOString(),
      minReleaseStatus: minRelease, provisional: minRelease < 2,
      conversionFactor: uniform ? factor : null,
      sites: [...new Set(observations.map(o => o.site))].sort(),
      categories: CATEGORY,
      taxa: [...taxaSeen.values()].sort((a, b) => a.code - b.code),
      observations
    },
    diagnostics
  };
}

/* ------------------------------------------------------- schema detection */
/**
 * Four shapes have been in use: the current prospective grid, the retrospective
 * archive, the superseded seven-day instrument, and the v2 repeating design.
 * Order matters — the most specific signature has to be tested first.
 */
function detectSchema(records) {
  return looksGrid(records) ? 'grid'
    : looksRetrospective(records) ? 'retrospective'
    : looksLegacy(records) ? 'legacy' : 'v2';
}

/** Records in, payload out, whichever shape they arrived in. */
function transformRecords(records, config) {
  const schema = (!config.schema || config.schema === 'auto')
    ? detectSchema(records) : config.schema;
  const common = { dataset: config.dataset, datasetLabel: config.label };

  const result =
    schema === 'grid'
      ? transformGrid(records, { ...common, conversionFactor: config.factor })
    : schema === 'retrospective'
      ? transformRetrospective(records, {
          ...common, countKind: config.countKind, conversionFactor: config.factor })
    : schema === 'legacy'
      ? transformLegacy(records, { ...common, conversionFactor: config.factor })
      : transformV2(records, {
          ...common,
          conversionFactor: config.factor,
          uniform: config.uniform !== false,
          minRelease: config.minRelease == null ? 2 : config.minRelease,
          includeFailed: Boolean(config.includeFailed)
        });

  result.diagnostics.schemaForced =
    (config.schema && config.schema !== 'auto') ? config.schema : null;
  result.diagnostics.rawRecordsReturned = records.length;
  result.diagnostics.export = records._meta || null;
  result.diagnostics.priority = config.priority;
  return result;
}

/* ---------------------------------------------------------------- merge */
/**
 * Combine the per-source fact tables. Values are never summed across datasets: a
 * site-day present in two projects is one physical day of sampling, and adding the
 * two would double it. Highest priority wins; the clash is reported.
 */
function mergeSources(results) {
  const byKey = new Map();
  const conflicts = [];
  const taxa = new Map();

  for (const { payload, config } of results) {
    for (const t of payload.taxa) if (!taxa.has(t.code)) taxa.set(t.code, t);

    for (const o of payload.observations) {
      const key = `${o.site}|${o.date}`;
      const held = byKey.get(key);
      if (!held) { byKey.set(key, { obs: o, priority: config.priority }); continue; }

      conflicts.push({
        site: o.site, date: o.date,
        datasets: [held.obs.datasetLabel, o.datasetLabel],
        kept: held.priority >= config.priority ? held.obs.datasetLabel : o.datasetLabel,
        taxaInKept: Object.keys(held.priority >= config.priority ? held.obs.counts : o.counts).length,
        taxaInDropped: Object.keys(held.priority >= config.priority ? o.counts : held.obs.counts).length
      });

      if (config.priority > held.priority) byKey.set(key, { obs: o, priority: config.priority });
    }
  }

  const observations = [...byKey.values()].map(v => v.obs)
    .sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));

  // Where one site's series is assembled from more than one project, the join is a
  // potential step change in method. Surface it rather than letting it look continuous.
  const boundaries = [];
  const bySite = new Map();
  for (const o of observations) {
    if (!bySite.has(o.site)) bySite.set(o.site, []);
    bySite.get(o.site).push(o);
  }
  for (const [site, arr] of bySite) {
    for (let i = 1; i < arr.length; i++) {
      if (arr[i].dataset !== arr[i - 1].dataset) {
        boundaries.push({
          site, date: arr[i].date,
          from: arr[i - 1].datasetLabel, to: arr[i].datasetLabel,
          fromMethod: arr[i - 1].methodVersion, toMethod: arr[i].methodVersion
        });
      }
    }
  }

  const datasets = results.map(r => ({
    dataset: r.payload.dataset,
    label: r.payload.datasetLabel,
    schema: r.payload.schema,
    priority: r.config.priority,
    siteDays: r.payload.observations.length,
    conversionFactor: r.payload.conversionFactor ?? null,
    provisional: Boolean(r.payload.provisional),
    completenessKnown: r.payload.completenessKnown !== false,
    provisionalReason: r.payload.provisionalReason || null
  }));

  const anyProvisional = results.some(r => r.payload.provisional);
  const factors = [...new Set(results.map(r => r.payload.conversionFactor).filter(Boolean))];

  return {
    source: 'redcap',
    schema: results.length === 1 ? results[0].payload.schema : 'mixed',
    generatedAt: new Date().toISOString(),
    // One basis across every source: converted count = raw count x factor.
    conversionFactor: factors.length === 1 ? factors[0] : null,
    conversionFactorsInUse: factors,
    conversionBasis: factors.length === 1
      ? `All values are converted counts, derived as raw count x ${factors[0]}.`
      : `Warning: sources are using different conversion factors (${factors.join(', ')}). ` +
        `Values are not comparable until this is reconciled.`,
    datasets,
    boundaries,
    provisional: anyProvisional,
    provisionalReason: anyProvisional
      ? results.filter(r => r.payload.provisional)
          // The adapters already name themselves, so prefixing unconditionally
          // produced "Prospective (grid): Prospective (grid): …".
          .map(r => `${String(r.payload.provisionalReason || '')
              .startsWith(r.payload.datasetLabel) ? '' : r.payload.datasetLabel + ': '}` +
            `${r.payload.provisionalReason ||
            'method details unavailable, treat concentrations as provisional.'}`)
          .join(' ')
      : null,
    sites: [...new Set(observations.map(o => o.site))].sort(),
    categories: CATEGORY,
    taxa: [...taxa.values()].sort((a, b) => a.code - b.code),
    observations,
    _conflicts: conflicts
  };
}

module.exports = {
  CATEGORY, V2_SITES,
  transformV2, detectSchema, transformRecords, mergeSources
};
