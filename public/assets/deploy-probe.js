/**
 * Working out WHY the API is not answering.
 *
 * Every failure of the live connection has looked the same from the dashboard:
 * demo data, and a message saying REDCap could not be reached. That is useless,
 * because the causes need completely different fixes and only one of them is
 * anything to do with REDCap.
 *
 * Three cheap requests separate them. The trick is to test the redirect layer and
 * the function layer independently, instead of only testing /api/health, which
 * fails identically whether the redirect is missing or the function is.
 *
 *   /api/health                  the friendly path, created by netlify.toml
 *   /.netlify/functions/health   the function's real address, no redirect involved
 *   /netlify.toml                must NOT be downloadable from a correct deploy
 *
 * The combinations:
 *
 *   api 404, direct 200   The function is deployed; the redirect is not. Netlify is
 *                         not reading netlify.toml — almost always because the site's
 *                         base directory does not contain it.
 *   api 404, direct 404   No functions at all. The build never ran, or it ran
 *                         somewhere that has no netlify/functions directory.
 *   both 200              The plumbing is correct; whatever is wrong is the tokens
 *                         or the REDCap export itself, and health says which.
 *   netlify.toml 200      The publish directory is the repository root. Netlify is
 *                         serving the whole repo as a website — the config file, the
 *                         function source, and anything else in it.
 *
 * Nothing here needs a token and nothing here is slow: each probe is a HEAD-like GET
 * against an endpoint that answers immediately.
 */

const PROBE_MS = 8000;

async function probe(url) {
  const started = Date.now();
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => ctl && ctl.abort(), PROBE_MS);
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { accept: 'application/json' },
      signal: ctl ? ctl.signal : undefined
    });
    const text = (await res.text()).slice(0, 4000);
    return { url, status: res.status, ms: Date.now() - started, text,
      type: res.headers.get('content-type') || '' };
  } catch (e) {
    return { url, status: 0, ms: Date.now() - started,
      error: e && e.name === 'AbortError' ? `no answer within ${PROBE_MS / 1000}s`
                                          : String((e && e.message) || e) };
  } finally { clearTimeout(timer); }
}

/** Did this response come from the function, or from the catch-all serving index.html? */
function isFunction(r) {
  if (!r || r.status !== 200) return false;
  if (/text\/html/i.test(r.type)) return false;     // the SPA fallback, not the function
  try { JSON.parse(r.text); return true; } catch (e) { return false; }
}

export async function runDeployProbes() {
  const [api, direct, toml] = await Promise.all([
    probe('/api/health?probe=0'),
    probe('/.netlify/functions/health?probe=0'),
    probe('/netlify.toml')
  ]);
  return { api, direct, toml, verdict: verdictFor(api, direct, toml) };
}

/**
 * One finding, one fix, in the words of the Netlify interface the person is looking
 * at. No "check your configuration": the point of the probes is to be able to name
 * the setting.
 */
function verdictFor(api, direct, toml) {
  const apiOk = isFunction(api);
  const directOk = isFunction(direct);
  // A correct deploy answers /netlify.toml with 200 as well — the catch-all rule
  // returns index.html for anything unknown. So 200 means nothing on its own; what
  // matters is whether the body is actually the config file rather than the page.
  const tomlServed = toml.status === 200 &&
    !/text\/html/i.test(toml.type || '') &&
    /^\s*(#|\[build\])/m.test(toml.text || '') &&
    /\[\[redirects\]\]|publish\s*=/.test(toml.text || '');

  if (tomlServed) {
    return {
      cause: 'publish-directory',
      title: 'Netlify is publishing your whole repository as the website.',
      detail:
        'netlify.toml can be downloaded from the live site, which should never be ' +
        'possible. The publish directory is set to the repository root instead of ' +
        'the public folder, so the config file and the function source are being ' +
        'served as static files — and the build that creates the functions is not ' +
        'running.',
      fix: [
        'Netlify → Site configuration → Build & deploy → Build settings.',
        'Set Base directory to the folder that contains netlify.toml ' +
          '(blank if netlify.toml is at the top of the repository).',
        'Clear Publish directory and Build command so netlify.toml provides them.',
        'Deploys → Trigger deploy → Clear cache and deploy site.'
      ]
    };
  }

  if (!apiOk && directOk) {
    return {
      cause: 'redirects-missing',
      title: 'The functions are deployed, but netlify.toml is being ignored.',
      detail:
        '/.netlify/functions/health answers, so the functions built and work. ' +
        '/api/health does not, and that path exists only because netlify.toml ' +
        'creates it. Netlify looks for netlify.toml in the site\'s base directory ' +
        'only — if the project sits in a subfolder of the repository and the base ' +
        'directory is blank, the file is never read.',
      fix: [
        'Netlify → Site configuration → Build & deploy → Build settings.',
        'Set Base directory to the folder holding netlify.toml — if your repository ' +
          'contains a sapnet-dashboard folder, that is the value.',
        'Deploys → Trigger deploy → Clear cache and deploy site.'
      ]
    };
  }

  if (!apiOk && !directOk) {
    return {
      cause: 'no-functions',
      title: 'No serverless functions are deployed on this site.',
      detail:
        'Neither /api/health nor /.netlify/functions/health exists, so there is ' +
        'nothing behind either path. The dashboard\'s static files are being served ' +
        'correctly, which means the deploy published the public folder without ever ' +
        'running the build that bundles the functions. A drag-and-drop deploy does ' +
        'exactly this: it uploads files and runs nothing.',
      fix: [
        'The site must be connected to the Git repository, not uploaded by hand.',
        'Netlify → Site configuration → Build & deploy → Build settings: ' +
          'Base directory = the folder holding netlify.toml, Build command = npm run build, ' +
          'Publish directory = public, Functions directory = netlify/functions.',
        'Check the deploy log for "Packaging Functions from netlify/functions" — ' +
          'if that line is absent, Netlify never saw the functions.',
        'Deploys → Trigger deploy → Clear cache and deploy site.'
      ]
    };
  }

  // Both answer. The plumbing is fine, so the function itself can say what is wrong.
  let parsed = null;
  try { parsed = JSON.parse(api.text); } catch (e) { /* fall through */ }

  if (parsed && parsed.redcapConfigured === false) {
    return {
      cause: 'no-tokens',
      title: 'The functions are working. REDCap tokens are not reaching them.',
      detail:
        '/api/health answers and reports that no token is configured. Netlify passes ' +
        'environment variables to functions at deploy time, so a variable added after ' +
        'the last deploy is not there yet.',
      fix: [
        'Netlify → Site configuration → Environment variables.',
        'REDCAP_URL, REDCAP_SOURCES, and a REDCAP_TOKEN_<KEY> for each project.',
        'Scope must include Functions. A variable scoped to Builds only is invisible here.',
        'Deploys → Trigger deploy → Clear cache and deploy site: new values need a deploy.'
      ]
    };
  }

  const slow = parsed && (parsed.sources || []).filter(s => s.problem);
  if (slow && slow.length) {
    return {
      cause: 'export-too-slow',
      title: `${slow.map(s => s.label || s.key).join(' and ')} cannot be exported in time.`,
      detail:
        'The functions work and REDCap answers, but a full export of this project ' +
        'takes longer than a serverless function is allowed to run. ' +
        slow.map(s => s.problem).join(' '),
      fix: [
        'Freeze the slow project: run "npm run archive" locally against its export file.',
        'Commit public/data/archive.json.',
        'Remove that project\'s key from REDCAP_SOURCES, leaving the fast one live.',
        'The dashboard then serves the history as a static file and keeps the current ' +
          'project on the API, with Refresh re-exporting only what changes.'
      ]
    };
  }

  return {
    cause: 'working',
    title: 'The API plumbing is working.',
    detail: 'Both /api/health and the function behind it answer, and health reports ' +
      'no problem. If the dashboard is still showing demo data, the failure is in ' +
      '/api/observations rather than in the deployment.',
    fix: ['Open /api/observations directly and read what it returns.']
  };
}
