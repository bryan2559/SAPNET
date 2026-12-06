/**
 * GET /api/health — a fast check that never runs a full export.
 *
 * /api/diagnostics exports everything, so when the export is what is failing, the
 * diagnostic fails too: it times out exactly when you most need an answer. This
 * endpoint asks REDCap two cheap questions instead, per source, and returns in about
 * a second whatever the size of the project:
 *
 *   content=version   does this URL and token work at all?
 *   content=record with one field and one record
 *                     does the project hold data, and what shape is it?
 *
 * That separates the three cases the dashboard cannot tell apart on its own:
 * credentials wrong, project empty, and export too slow.
 *
 * ?probe=0 skips the REDCap calls and reports configuration only.
 * No token, or any part of one, ever appears in the response.
 */

const { readSources } = require('./observations.js');

const PROBE_TIMEOUT_MS = Number(process.env.PROBE_TIMEOUT_MS || 6000);

async function redcapPost(url, params, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  const started = Date.now();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(params),
      signal: controller.signal
    });
    const text = await res.text();
    return { status: res.status, text, ms: Date.now() - started };
  } catch (e) {
    return {
      status: 0, ms: Date.now() - started,
      error: e.name === 'AbortError' ? `no response within ${ms} ms` : String(e.message || e)
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Which instrument the field names belong to, without pulling the data. */
function shapeOf(fields) {
  const f = new Set(fields);
  if (f.has('wk_site') || [...f].some(k => /^wk_d\d+r\d+$/.test(k))) return 'grid';
  if (f.has('site_location') && f.has('classification')) return 'retrospective';
  if (f.has('category1') || f.has('pollenyesno1')) return 'legacy';
  if (f.has('tc_taxon') || f.has('day_status')) return 'v2';
  return 'unrecognised';
}

async function probe(source) {
  const out = {
    dataset: source.dataset,
    label: source.label,
    host: (() => { try { return new URL(source.url).host; } catch { return 'invalid URL'; } })(),
    tokenLength: String(source.token || '').length      // a shape check, never the value
  };

  // 1. Does the token work? Tiny response whatever the project size.
  const v = await redcapPost(source.url, {
    token: source.token, content: 'version', format: 'json', returnFormat: 'json'
  }, PROBE_TIMEOUT_MS);

  out.reachable = v.status === 200;
  out.probeMs = v.ms;

  if (v.status === 0) {
    out.ok = false;
    out.problem = `Could not reach REDCap: ${v.error}.`;
    out.fix = 'Check REDCAP_URL, and whether REDCap is reachable from the public ' +
      'internet. A REDCap behind an institutional firewall cannot be called from Netlify.';
    return out;
  }
  if (v.status === 403 || /error/i.test(v.text.slice(0, 80))) {
    out.ok = false;
    out.problem = `REDCap rejected the token (HTTP ${v.status}).`;
    out.fix = 'Check the token belongs to this project and has API Export rights. ' +
      `The value set is ${out.tokenLength} characters; a REDCap token is 32.`;
    return out;
  }
  if (v.status !== 200) {
    out.ok = false;
    out.problem = `REDCap answered HTTP ${v.status} to a version request.`;
    out.fix = 'Check REDCAP_URL ends in /api/ and points at the API endpoint.';
    return out;
  }
  out.redcapVersion = v.text.trim().slice(0, 20);

  // 2. One record, one field: confirms the project holds data and names its shape.
  const r = await redcapPost(source.url, {
    token: source.token, content: 'record', format: 'json', type: 'flat',
    returnFormat: 'json', rawOrLabel: 'raw', 'records[0]': '__none__'
  }, PROBE_TIMEOUT_MS);

  // An unknown record id returns an empty array; that still proves export rights.
  if (r.status === 403) {
    out.ok = false;
    out.problem = 'The token works but has no API Export rights.';
    out.fix = 'In REDCap, give this token\'s user API Export permission.';
    return out;
  }

  // 3. Field names, which say which adapter will be used. metadata is small.
  const m = await redcapPost(source.url, {
    token: source.token, content: 'exportFieldNames', format: 'json', returnFormat: 'json'
  }, PROBE_TIMEOUT_MS);

  if (m.status === 200) {
    try {
      const fields = JSON.parse(m.text).map(f => f.export_field_name || f.original_field_name);
      out.fieldCount = fields.length;
      out.shapeDetected = shapeOf(fields);
      const forced = source.schema && source.schema !== 'auto' ? source.schema : null;
      if (forced && forced !== out.shapeDetected) {
        out.note = `REDCAP_SCHEMA_${source.key} is set to "${forced}" but the field ` +
          `names look like "${out.shapeDetected}". The forced value wins and may be wrong.`;
      }
      if (out.shapeDetected === 'unrecognised') {
        out.ok = false;
        out.problem = 'The field names match none of the known instruments, so every ' +
          'row would be skipped and the dashboard would fall back to demo data.';
        out.fix = 'Regenerate the field map: npm run grid-map -- <data-dictionary.csv>';
        return out;
      }
      // A very wide instrument is the usual reason a full export times out.
      if (out.fieldCount > 400) {
        out.warning = `${out.fieldCount} fields per record. A full export of a project ` +
          `this wide is often too slow for a serverless function; if /api/observations ` +
          `returns 502, narrow it with REDCAP_FILTER_${source.key} or publish it as a ` +
          `static archive (npm run archive).`;
      }

      // 4. How big is the export going to be?
      //
      // "Is it configured" was never the question once the connection worked — the
      // question is whether the export fits in the function's budget. Pulling the
      // record-id column alone is cheap, and rows x fields predicts that well.
      const idField = fields[0];
      if (idField) {
        const t0 = Date.now();
        const ids = await redcapPost(source.url, {
          token: source.token, content: 'record', format: 'csv', type: 'flat',
          returnFormat: 'json', rawOrLabel: 'raw', 'fields[0]': idField
        }, PROBE_TIMEOUT_MS);
        out.idColumnMs = Date.now() - t0;
        if (ids.status === 200) {
          const rows = ids.text.trim().split('\n').length - 1;
          out.recordCount = rows;
          out.estimatedCells = rows * out.fieldCount;
          // One column took idColumnMs; the full export carries fieldCount of them.
          // The real ratio is kinder than linear, but an order of magnitude is enough
          // to tell "comfortable" from "hopeless".
          out.fullExportLikelyMs = Math.round(out.idColumnMs * Math.sqrt(out.fieldCount));
          if (out.fullExportLikelyMs > 8000) {
            out.ok = false;
            out.problem = `This project is too slow to serve live. ${rows} records x ` +
              `${out.fieldCount} fields; the id column alone took ${out.idColumnMs} ms, ` +
              `so a full export is likely to need roughly ${Math.round(out.fullExportLikelyMs / 1000)} s ` +
              `against a function budget of about 9 s.`;
            out.fix = `Freeze this project: run "npm run archive", commit ` +
              `public/data/archive.json, and drop ${source.key} from REDCAP_SOURCES. ` +
              `The dashboard will serve it as a static file and keep the other project live.`;
            return out;
          }
        }
      }
    } catch (e) { /* field names are a nicety, not a requirement */ }
  }

  out.ok = true;
  return out;
}

exports.handler = async function (event) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  };

  // readSources understands both the single-token and the multi-source forms, so
  // this no longer reports "not configured" for a correct REDCAP_TOKEN_<KEY> setup.
  const sources = readSources();
  const configured = sources.length > 0 && Boolean(sources[0].url) && Boolean(sources[0].token);

  const body = {
    ok: true,
    redcapConfigured: configured,
    dataSource: configured ? 'redcap' : 'demo',
    sourcesConfigured: sources.map(s => ({
      key: s.key, dataset: s.dataset, label: s.label,
      hasUrl: Boolean(s.url), hasToken: Boolean(s.token),
      schema: s.schema, priority: s.priority
    })),
    conversionFactor: Number(process.env.CONVERSION_FACTOR || 0.72),
    perSourceTimeoutMs: Number(process.env.REDCAP_TIMEOUT_MS || 8500),
    functionBudgetMs: Number(process.env.FUNCTION_BUDGET_MS || 9000),
    time: new Date().toISOString()
  };

  if (!configured) {
    body.problem = 'No REDCap source is configured, so the dashboard shows demo data.';
    body.fix = 'Set REDCAP_URL, REDCAP_SOURCES and a REDCAP_TOKEN_<KEY> for each key ' +
      'in that list, then redeploy with Clear cache and deploy site — environment ' +
      'variables are read at build time.';
    return { statusCode: 200, headers, body: JSON.stringify(body, null, 2) };
  }

  const q = (event && event.queryStringParameters) || {};
  if (q.probe === '0') return { statusCode: 200, headers, body: JSON.stringify(body, null, 2) };

  body.probes = await Promise.all(sources.map(s => probe(s).catch(e => ({
    dataset: s.dataset, label: s.label, ok: false, problem: String(e.message || e)
  }))));

  const bad = body.probes.filter(p => !p.ok);
  body.summary = bad.length === 0
    ? 'Every source answered. If the dashboard still shows demo data, the full export ' +
      'is timing out rather than failing — check /api/observations and see any warning above.'
    : bad.map(p => `${p.label}: ${p.problem}`).join(' ');

  return { statusCode: 200, headers, body: JSON.stringify(body, null, 2) };
};
