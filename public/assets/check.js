/**
 * Connection check — a classic script with no imports and no modern syntax, so it
 * runs even when the dashboard's own modules do not.
 *
 * Tests each piece of the site independently and reports what loaded, what did not,
 * and how long each took. The point is to separate "the code never ran" from "the
 * code ran and REDCap was slow", which look identical from the dashboard itself.
 */
(function () {
  var rows = [];
  var out = document.getElementById('out');
  var raw = {};                 // raw endpoint bodies, for the copyable report

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function paint() {
    var html = '<table><thead><tr><th>Check</th><th>Result</th>' +
      '<th style="text-align:right">Time</th><th>Detail</th></tr></thead><tbody>';
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var cls = r.state === 'pass' ? 'ok' : r.state === 'fail' ? 'bad' : 'wait';
      var mark = r.state === 'pass' ? 'PASS' : r.state === 'fail' ? 'FAIL' :
                 r.state === 'warn' ? 'NOTE' : '…';
      html += '<tr><td>' + esc(r.name) + '</td>' +
        '<td><span class="pill ' + cls + '">' + mark + '</span></td>' +
        '<td class="n">' + (r.ms === null ? '' : r.ms + ' ms') + '</td>' +
        '<td class="detail">' + (r.detail || '') + '</td></tr>';
    }
    html += '</tbody></table>';
    out.innerHTML = html;
  }

  function add(name) {
    var r = { name: name, state: 'run', ms: null, detail: '' };
    rows.push(r); paint(); return r;
  }

  function finish(r, state, detail, ms) {
    r.state = state; r.detail = detail; r.ms = ms === undefined ? r.ms : ms; paint();
  }

  /** fetch with a deadline; never leaves a check pending forever. */
  function get(url, ms, cb) {
    var t0 = Date.now();
    var done = false;
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (done) return;
      done = true;
      if (ctl) ctl.abort();
      cb({ timeout: true }, null, Date.now() - t0);
    }, ms);

    var opts = ctl ? { signal: ctl.signal, cache: 'no-store' } : { cache: 'no-store' };
    fetch(url, opts).then(function (res) {
      return res.text().then(function (body) {
        if (done) return;
        done = true; clearTimeout(timer);
        cb(null, { status: res.status, ok: res.ok, body: body,
                   type: res.headers.get('content-type') || '' }, Date.now() - t0);
      });
    }).catch(function (e) {
      if (done) return;
      done = true; clearTimeout(timer);
      cb({ error: e.message || String(e) }, null, Date.now() - t0);
    });
  }

  /* ---- 1. static assets ---- */
  function checkAsset(path, label, next) {
    var r = add(label);
    get(path, 8000, function (err, res, ms) {
      if (err) {
        finish(r, 'fail', err.timeout ? 'No response within 8 s.' :
          'Request failed: ' + esc(err.error), ms);
      } else if (!res.ok) {
        finish(r, 'fail', 'HTTP ' + res.status +
          (res.status === 404 ? ' — this file is not in the deployed build.' : ''), ms);
      } else if (/\.js$/.test(path) && res.type.indexOf('javascript') === -1) {
        // A wrong MIME type is the classic cause of a module that silently refuses
        // to execute: the browser blocks it and the page never starts.
        finish(r, 'fail', 'Served as <code>' + esc(res.type) +
          '</code> instead of JavaScript — the browser will refuse to run it.', ms);
      } else {
        finish(r, 'pass', (res.body.length / 1024).toFixed(0) + ' KB &middot; ' +
          esc(res.type.split(';')[0]), ms);
      }
      next();
    });
  }

  /* ---- 2. does the dashboard's module actually parse and run? ---- */
  function checkModule(next) {
    var r = add('Dashboard module runs');
    var done = false;
    var t0 = Date.now();
    var timer = setTimeout(function () {
      if (done) return;
      done = true;
      finish(r, 'fail',
        'The module did not execute. This is the failure that leaves the dashboard ' +
        'on its spinner: none of its data timeouts live outside it. The browser ' +
        'console will name the file and the reason.', Date.now() - t0);
      next();
    }, 10000);

    // Import the real data module. If it parses and evaluates, the dashboard's own
    // code is fine and the problem is further along, in the data itself.
    var s = document.createElement('script');
    s.type = 'module';
    s.textContent =
      "import('/assets/data.js').then(function(m){window.__modOk=!!m.loadData;})" +
      ".catch(function(e){window.__modErr=e.message||String(e);});";
    // CSP blocks inline module text, so load a tiny probe file instead.
    s.textContent = '';
    s.src = '/assets/probe.js';
    s.onerror = function () {
      if (done) return;
      done = true; clearTimeout(timer);
      finish(r, 'fail', 'The probe module could not be loaded at all.', Date.now() - t0);
      next();
    };
    document.head.appendChild(s);

    var poll = setInterval(function () {
      if (done) return;
      if (window.__modOk) {
        done = true; clearInterval(poll); clearTimeout(timer);
        finish(r, 'pass', 'data.js parses and evaluates.', Date.now() - t0);
        next();
      } else if (window.__modErr) {
        done = true; clearInterval(poll); clearTimeout(timer);
        finish(r, 'fail', '<code>' + esc(window.__modErr) + '</code>', Date.now() - t0);
        next();
      }
    }, 120);
  }

  /* ---- 3. the deployment itself ---- */

  /**
   * The function at its real address, with no redirect in front of it.
   *
   * Testing only /api/health conflates two different faults: a missing function and
   * a missing redirect. They need opposite fixes, and the difference is visible only
   * by asking for the function directly.
   */
  function checkDirectFunction(next) {
    var r = add('/.netlify/functions/health (no redirect)');
    get('/.netlify/functions/health?probe=0', 10000, function (err, res, ms) {
      if (err) {
        finish(r, 'fail', err.timeout ? 'No answer within 10 s.'
          : 'No answer: <code>' + esc(err.message || 'request failed') + '</code>', ms);
        return next();
      }
      if (res.status === 404) {
        finish(r, 'fail', 'HTTP 404 — there is no function deployed at all. The build ' +
          'that bundles the functions did not run. A drag-and-drop deploy does exactly ' +
          'this: it uploads files and runs nothing.', ms);
        return next();
      }
      var json = null;
      try { json = JSON.parse(res.body); } catch (e) { /* not the function */ }
      if (!json) {
        finish(r, 'warn', 'HTTP ' + res.status + ', but the body is not JSON — this is ' +
          'the dashboard page being served for an unknown path, not the function.', ms);
        return next();
      }
      window.__directFnOk = true;
      finish(r, 'pass', 'The function itself is deployed and answers.', ms);
      next();
    });
  }

  /**
   * netlify.toml must not be downloadable. If it is, the publish directory is the
   * repository root, which also means the build never ran.
   */
  function checkConfigExposed(next) {
    var r = add('/netlify.toml must NOT be public');
    get('/netlify.toml', 8000, function (err, res, ms) {
      if (err) {
        finish(r, 'pass', err.timeout ? 'No answer — not served as a file.'
          : 'Not reachable, as it should be.', ms);
        return next();
      }
      var body = res.body || '';
      var real = res.status === 200 && !/^\s*(<!doctype|<html)/i.test(body) &&
        /publish\s*=|\[\[redirects\]\]/.test(body);
      if (real) {
        window.__configExposed = true;
        finish(r, 'fail', '<b>The config file is being served as a web page.</b> ' +
          'The publish directory is the repository root instead of <code>public</code>, ' +
          'so the whole repository is public and the build never ran. Set <b>Base ' +
          'directory</b> to the folder holding <code>netlify.toml</code> and clear ' +
          '<b>Publish directory</b> and <b>Build command</b>.', ms);
      } else {
        finish(r, 'pass', 'Not served as a file.', ms);
      }
      next();
    });
  }

  /* ---- 4. the API ---- */
  function checkHealth(next) {
    var r = add('/api/health');
    get('/api/health', 12000, function (err, res, ms) {
      if (err) {
        finish(r, 'fail', err.timeout
          ? 'No response within 12 s. If this times out, the functions are not ' +
            'running at all — the data endpoint cannot work either.'
          : 'Request failed: ' + esc(err.error), ms);
        return next();
      }
      if (res.status === 404) {
        // The direct probe ran first, so say which of the two faults this is rather
        // than guessing at the more common one.
        finish(r, 'fail', window.__directFnOk
          ? 'HTTP 404, but the function itself answered on the row above. So the ' +
            'function is fine and the <code>/api/</code> path is missing: ' +
            '<code>netlify.toml</code> is not being read. See the verdict at the top.'
          : 'HTTP 404 — and the function does not answer at its own address either, ' +
            'so nothing is deployed behind this path. See the verdict at the top.', ms);
        return next();
      }
      raw.health = res.body;
      var j = null;
      try { j = JSON.parse(res.body); } catch (e) { /* ignore */ }
      // Reaching the function through /api/ is what the verdict turns on, whatever
      // the function then reports about tokens.
      if (j) window.__healthOk = true;
      if (!j) {
        finish(r, 'fail', 'Did not return JSON: <code>' +
          esc(res.body.slice(0, 120)) + '</code>', ms);
      } else if (j.redcapConfigured) {
        // Being configured was never the question once the connection worked. Say
        // which project cannot be served live, because that is the decision.
        var slow = (j.sources || []).filter(function (s) { return s.problem; });
        if (slow.length) {
          finish(r, 'fail', 'Connected, but ' + slow.map(function (s) {
            return '<b>' + esc(s.label || s.key) + '</b>' +
              (s.fullExportLikelyMs
                ? ' needs about ' + Math.round(s.fullExportLikelyMs / 1000) + ' s to export'
                : '');
          }).join(', ') + ' — too slow for a function. ' +
            'Freeze it: <code>npm run archive</code>, then drop it from ' +
            '<code>REDCAP_SOURCES</code>.', ms);
        } else {
          finish(r, 'pass', 'Tokens are configured &middot; source <b>' +
            esc(j.dataSource) + '</b>', ms);
        }
      } else {
        finish(r, 'warn', 'Functions work, but no REDCap tokens are set — the ' +
          'dashboard will show demo data. Add them under Site configuration &rarr; ' +
          'Environment variables, then redeploy.', ms);
      }
      next();
    });
  }

  function checkObservations(next) {
    var r = add('/api/observations');
    get('/api/observations', 40000, function (err, res, ms) {
      if (err) {
        finish(r, 'fail', err.timeout
          ? 'No response within 40 s. The export is too slow for a serverless ' +
            'function. <code>/api/health</code> probes each project without exporting ' +
            'and will say which one. Then narrow it with ' +
            '<code>REDCAP_FILTER_&lt;KEY&gt;</code>, or publish it as a static archive.'
          : 'Request failed: ' + esc(err.error), ms);
        return next();
      }
      raw.observations = 'HTTP ' + res.status + ' · ' + ms + ' ms · ' +
        (res.body.length / 1024).toFixed(0) + ' KB';
      var j = null;
      try { j = JSON.parse(res.body); } catch (e) { /* ignore */ }
      // The body can be megabytes of counts; only the failure text is diagnostic.
      if (!res.ok) raw.observations += '\n' + res.body.slice(0, 600);
      if (res.status === 501) {
        finish(r, 'warn', 'Not configured yet — the dashboard falls back to demo data.', ms);
      } else if (res.status === 404) {
        finish(r, 'fail', 'HTTP 404 — nothing answers at this path, so the dashboard ' +
          'cannot load live data. The verdict at the top says why.', ms);
      } else if (!res.ok) {
        finish(r, 'fail', 'HTTP ' + res.status + ' &middot; <code>' +
          esc(j ? j.message : res.body.replace(/<[^>]*>/g, ' ')
            .replace(/\s+/g, ' ').trim().slice(0, 160)) + '</code>', ms);
      } else if (j && j.observations) {
        finish(r, 'pass', j.observations.length.toLocaleString() + ' site-days &middot; ' +
          (j.sites ? j.sites.length : 0) + ' sites &middot; schema <b>' +
          esc(j.schema) + '</b> &middot; ' + (res.body.length / 1024).toFixed(0) + ' KB', ms);
      } else {
        finish(r, 'fail', 'Returned JSON with no observations.', ms);
      }
      next();
    });
  }

  /* ---- run in sequence ---- */
  var queue = [
    function (n) { checkAsset('/assets/styles.css', 'styles.css', n); },
    function (n) { checkAsset('/assets/bundle.js', 'bundle.js (the dashboard code)', n); },
    function (n) { checkAsset('/data/taxa.json', 'taxa.json', n); },
    checkModule,
    checkDirectFunction,
    checkConfigExposed,
    checkHealth,
    checkObservations
  ];
  var i = 0;
  function next() {
    if (i >= queue.length) {
      verdict();
      document.getElementById('done').hidden = false;
      wireCopy();
      return;
    }
    queue[i++](next);
  }

  /**
   * The single sentence the whole page exists to produce, placed above the table.
   *
   * A list of six checks still leaves the reader to work out what it means. The
   * three deployment probes together identify the fault exactly, so say it.
   */
  function verdict() {
    var box = document.getElementById('verdict');
    if (!box) return;
    var apiOk = window.__healthOk, directOk = window.__directFnOk,
        exposed = window.__configExposed;

    var title, body;
    if (exposed) {
      title = 'Netlify is publishing your whole repository as the website.';
      body = 'The build that creates the serverless functions never ran, and the ' +
        'repository contents are public. In <b>Site configuration → Build &amp; ' +
        'deploy → Build settings</b>: set <b>Base directory</b> to the folder that ' +
        'contains <code>netlify.toml</code>, clear <b>Publish directory</b> and ' +
        '<b>Build command</b> so that file supplies them, then <b>Clear cache and ' +
        'deploy site</b>.';
    } else if (!apiOk && directOk) {
      title = 'The functions work. <code>netlify.toml</code> is being ignored.';
      body = 'The function answers at its own address but <code>/api/health</code> ' +
        'does not, and that path exists only because <code>netlify.toml</code> ' +
        'creates it. Netlify reads that file from the site\'s <b>base directory</b> ' +
        'only. If the project sits in a subfolder of the repository and the base ' +
        'directory is blank, the file is never read. Set <b>Base directory</b> to ' +
        'the folder holding <code>netlify.toml</code>, then <b>Clear cache and ' +
        'deploy site</b>.';
    } else if (!apiOk && !directOk) {
      title = 'No serverless functions are deployed on this site.';
      body = 'The static files are served correctly, so the deploy published the ' +
        '<code>public</code> folder without running the build that bundles the ' +
        'functions. The site must be connected to the Git repository rather than ' +
        'uploaded by hand. Check the deploy log for <code>Packaging Functions from ' +
        'netlify/functions</code> — if that line is missing, Netlify never saw them.';
    } else {
      title = 'The deployment is correct.';
      body = 'The functions are deployed and reachable through <code>/api/</code>. ' +
        'Anything still wrong is the REDCap tokens or the export itself, and the ' +
        '<code>/api/health</code> row above says which.';
    }
    box.hidden = false;
    box.className = (title === 'The deployment is correct.') ? 'verdict ok' : 'verdict bad';
    box.innerHTML = '<h2>' + title + '</h2><p>' + body + '</p>';
  }

  /**
   * One button that puts the whole result on the clipboard.
   *
   * Reading a page of checks back to someone over chat is work, and it is the step
   * where the detail that matters gets left out. This hands over everything at once.
   *
   * Nothing here should ever contain a token — /api/health is written not to echo
   * one — but a report meant to be pasted into a chat window gets a belt-and-braces
   * pass anyway: any long run of token-shaped characters is masked before it leaves
   * the page.
   */
  /** The details are written as HTML; the report is read as text. */
  function plain(s) {
    var d = document.createElement('div');
    d.innerHTML = String(s || '');
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function redact(s) {
    return String(s)
      .replace(/[A-Fa-f0-9]{24,}/g, '[redacted]')
      .replace(/("?token"?\s*[:=]\s*")[^"]*"/gi, '$1[redacted]"');
  }

  function reportText() {
    var lines = ['SAPNET connection check', location.origin, new Date().toISOString(), ''];
    for (var k = 0; k < rows.length; k++) {
      var r = rows[k];
      lines.push(
        (r.state === 'pass' ? 'PASS' : r.state === 'fail' ? 'FAIL' :
         r.state === 'warn' ? 'NOTE' : '....') + '  ' +
        r.name + '  ' + (r.ms === null ? '' : r.ms + ' ms') + '  ' + plain(r.detail));
    }
    if (raw.health) lines.push('', '--- /api/health ---', raw.health);
    if (raw.observations) lines.push('', '--- /api/observations ---', raw.observations);
    return redact(lines.join('\n'));
  }

  function wireCopy() {
    var btn = document.getElementById('copy');
    var box = document.getElementById('report');
    if (!btn || !box) return;
    box.value = reportText();
    btn.hidden = false;
    box.hidden = false;
    btn.onclick = function () {
      var text = box.value;
      var done = function () { btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy report'; }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          box.select(); done();
        });
      } else {
        box.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* select is enough */ }
      }
    };
  }

  next();
})();
