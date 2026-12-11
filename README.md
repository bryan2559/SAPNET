# SAPNET aerobiology dashboard

Weekly → monthly → quarterly → annual reporting of airborne pollen and fungal spore
concentrations across the SAPNET monitoring network. Static site, deployable to Netlify,
with an optional serverless function that reads live data from REDCap.

Ships with a synthetic dataset, so it renders correctly the moment you deploy it —
before any REDCap connection exists.

---

## Deploy

### Option A — drag and drop (fastest, no Git)

1. Zip this folder, or use the supplied `sapnet-dashboard.zip`.
2. Go to <https://app.netlify.com/drop> and drop it in.
3. The site is live in about thirty seconds, showing demo data.

Netlify reads `netlify.toml`, so the publish directory and function routes are already correct.

### Option B — Git (recommended for anything ongoing)

```bash
git init && git add . && git commit -m "SAPNET dashboard"
git remote add origin git@github.com:YOUR-ORG/sapnet-dashboard.git
git push -u origin main
```

Then in Netlify: **Add new site → Import an existing project**, pick the repo, and accept
the detected settings. Every push redeploys.

### Option C — CLI

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

---

## Two ways to get data in

There are two routes, and they produce identical figures because they run the same
conversion code (`netlify/functions/lib/dispatch.js`):

| | **Load a file** | **The API** |
|---|---|---|
| What you do | Download an export from REDCap, press **Load REDCap export…** | Set tokens in Netlify |
| Needs a deployment | No | Yes |
| Needs a token in Netlify | No | Yes |
| Needs the export to be fast | No | Yes — it must finish in ~9 s |
| Works offline / from the one-file build | Yes | No |
| Updates on its own | No — reload the file | Yes, on **Refresh** |

**Start with the file route.** It has no moving parts, so if the dashboard will not
show your data, it tells you whether the problem is your REDCap export or your
Netlify configuration — and in the meantime you have a working dashboard.

### Loading an export from a file

1. In REDCap, open the project and go to **Data Exports, Reports, and Stats**.
2. Export **All data**, as **CSV / Microsoft Excel (raw data)**. Raw, not labels:
   the adapters read REDCap's codes, and a labelled export loses them.
3. Do the same for the other project.
4. In the dashboard, press **Load REDCap export…** and select both files at once.

The dashboard works out which project each file is from its columns, converts it,
and merges them — prospective data wins wherever the two overlap, exactly as the API
route merges them. It then reports what each file contributed:

> prospective-export.csv (5 KB) → Prospective (grid): 168 site-days across 3 sites,
> 2026-07-06 to 2026-08-30.
> retrospective-export.csv (812 KB) → Retrospective archive: 2 240 site-days across
> 4 sites, 2019-08-12 to 2021-02-21.

Read that line before trusting the figures. It is there to catch a file silently
read as the wrong instrument, or covering half the range you expected.

Nothing is uploaded: the file is read in the browser with the `FileReader` API and
there is no request anywhere in `public/assets/import.js`. The converted result is
kept in the browser's IndexedDB so it survives a refresh, on that machine and in that
browser only; **Forget loaded files** deletes it and puts the dashboard back on the
API. Export as a user whose REDCap rights exclude identifiers and nothing identifying
is in the file to begin with.

If a file is refused, the message says why — the usual causes are a labelled export
instead of a raw one, and an export with some instruments deselected, which produces
sampling days with no counts on them. One bad file among several does not block the
others: the good ones load and the bad one is listed as not used.

This route also makes `SAPNET-dashboard-standalone.html` a real dashboard rather than
a demo. One file on a laptop, two exports, no server, no deployment, no network.

## Connect it to REDCap

The dashboard reads **both** SAPNET schemas and detects which one it is talking to
from the exported field names:

| Schema | What it is | Status |
|---|---|---|
| `grid` | One `weekly_pollen_count_grid` form: one record per site-week, a 50-row × 7-day grid | **The prospective project today** |
| `retrospective` | One record per observation, all identifying columns free text | The retrospective archive |
| `legacy` | The superseded seven copied day-forms with twenty fixed slots | Historical exports only |
| `v2` | The repeating-instrument redesign | If the project is migrated again |

### The prospective grid

The prospective instrument was rebuilt as a single form and it fixed most of what made
the old shape hard to read: one instrument instead of seven copies, 50 taxon rows instead
of 20, day dates derived from the week start with `@CALCDATE` rather than typed seven
times, an explicit per-day *sampled and read?* flag with a coded reason, and raw counts
validated to 0–10000.

Two consequences for the dashboard:

- A day that was sampled, with a taxon row present but that day's checkbox unticked, is a
  **searched-for absence** — a true zero, not missing data. The adapter reads it that way
  and reports the count as `notFoundTreatedAsZero`.
- The reason code *Slide not yet read* is work outstanding, not data lost. Those days are
  counted separately as `daysPendingRead` and shown in amber on the tape and ledger,
  so a backlog of unread slides never looks like equipment failure.

The grid still hard-codes `round([wk_dNrM]*0.72,0)`, so there is no measured flow rate or
proportion of slide analysed behind it, and no record of valid sampling hours. Output is
provisional by construction and the dashboard says so.

Regenerate the field map after any change to the instrument:

```bash
npm run grid-map -- SAPNETPollenCountProspective_DataDictionary.csv
```

You do not have to migrate before deploying. Point it at the live project and it works.

### Two projects on one instance

A prospective and a retrospective project are two REDCap projects, so two tokens against
the same `REDCAP_URL`. List the keys in `REDCAP_SOURCES` and give each one a token:

| Variable | Value |
|---|---|
| `REDCAP_URL` | your API endpoint, shared by both, e.g. `https://redcap.uct.ac.za/api/` |
| `REDCAP_SOURCES` | `PROSPECTIVE,RETROSPECTIVE` |
| `REDCAP_TOKEN_PROSPECTIVE` | token for the prospective project |
| `REDCAP_TOKEN_RETROSPECTIVE` | token for the retrospective project |
| `REDCAP_LABEL_PROSPECTIVE` | `Prospective` — what appears in the dataset selector |
| `REDCAP_LABEL_RETROSPECTIVE` | `Retrospective archive` |
| `REDCAP_PRIORITY_PROSPECTIVE` | `100` — wins where the two projects overlap |
| `REDCAP_PRIORITY_RETROSPECTIVE` | `50` |

Each project's schema is detected **independently**, so the legacy prospective grid and the
free-text retrospective archive work side by side. Add `REDCAP_URL_<KEY>` only if a project
lives on a different server.

### The retrospective archive needs an audit first

The archive is already long format — one record per observation — which is the shape the
dashboard wants. But every identifying column is free text with `@READONLY`, because it was
bulk-imported from spreadsheets rather than typed into REDCap. There are no choice codes,
so site and taxon names have to be resolved by matching.

**Run the audit before connecting it.** Export the archive (Data Exports → All data → JSON,
raw values), then:

```bash
npm run audit-retro -- retro-export.json
```

It prints match tiers, unresolved taxa, unrecognised site strings, genus-level matches and
same-day duplicates, with paste-ready entries for
`netlify/functions/lib/retrospective-map.json`. Anything listed as unresolved is data that
would otherwise be skipped.

Taxa resolve in this order, and the tier is recorded so it can be audited:

1. explicit entry in `taxonOverrides`
2. exact match on normalised scientific name
3. exact match on normalised common name
4. genus match — `Quercus robur` resolves to `Quercus`, **discarding infra-generic detail**
5. unresolved — counted, listed, skipped

Sites normalise by case and spacing, so `Cape Town`, `cape town` and `CPT` become one
series rather than three. Aliases for the obvious variants (`PE` → Gqeberha, `JHB` →
Johannesburg Central) ship in the map; add any others the audit reports.

### What the archive cannot tell us

Three things, all surfaced rather than assumed:

- **Whether `count` is raw or already converted.** The dictionary does not say. The default
  treats it as raw and applies `0.72`. Set `REDCAP_COUNTKIND_RETROSPECTIVE=concentration`
  if the values were already converted, or the whole archive will be out by that factor.
- **No flow rate and no proportion of slide analysed**, so no real conversion factor exists
  for this data. It is provisional by construction.
- **Which days were sampled but empty.** Days absent from the archive are unknown, not zero
  and not lost. The dashboard therefore shows **"not recorded"** instead of a completeness
  percentage for archive-only windows — a 100% there would be a fiction. The audit reports
  `calendarGapDays` so you can see how much of the span has no data at all.

One note on the dictionary itself: the `retrospective_fungal_data` instrument contains a
single descriptive field and no data fields. Fungal spore observations are read from the
pollen instrument via `new_group` / `classification`. If fungal data was meant to live in
that second instrument, it is not currently being captured anywhere.

A single-project setup still works unchanged: set `REDCAP_TOKEN` and omit `REDCAP_SOURCES`.

**Overlaps are resolved, never summed.** If the same site and date appear in both projects,
the higher-priority dataset wins and the clash is listed in `/api/diagnostics` under
`overlapExamples`. Summing them would double-count a single physical day of sampling.

**Joins are flagged.** Where one site's series switches from one project to the other, the
dashboard shows a note naming both datasets and both counting methods. A retrospective
archive counted under the fixed 0.72 and a prospective series counted under a measured
conversion factor are not the same measurement, and a step change at the join is more
likely methodological than real. Do not publish a long-term trend across that boundary
without reconciling the methods first.

**One project failing does not take down the dashboard.** If a token expires, the surviving
project still renders and the failure is reported in the diagnostics.

### Set the environment variables (single project)


In Netlify: **Site configuration → Environment variables**.

| Variable | Value |
|---|---|
| `REDCAP_URL` | your REDCap API endpoint, e.g. `https://redcap.uct.ac.za/api/` |
| `REDCAP_TOKEN` | project API token with **Export** permission only |
| `REDCAP_SCHEMA` | `auto` — or force `legacy` / `v2` |
| `CONVERSION_FACTOR` | legacy only; overrides the hard-coded `0.72` |
| `MIN_RELEASE_STATUS` | v2 only; `2` publishes verified and final, holds back provisional |

Then **Deploys → Trigger deploy → Clear cache and deploy site**.

The token lives only in the Netlify function environment. It is never sent to the browser,
never appears in the bundle, and is not in this repository. Do not move the REDCap call into
client-side JavaScript for any reason — a token in browser code is a published token.

Two things to check on the REDCap side:

- The token must belong to a user whose export rights **exclude identifiers**, so nothing
  under POPIA leaves the server.
- If REDCap sits behind an institutional firewall, Netlify's egress will not reach it.
  Use the snapshot path below instead.

### The page loads one bundled script, not a module graph

`public/assets/bundle.js` is the dashboard's code: the three modules bundled into one
classic script and transpiled to ES2015. It is committed, and `npm run build`
regenerates it.

Two reasons it exists, both learned the hard way.

**Browser reach.** The source uses `??` and `?.`, which are *syntax*. A browser that
does not know them cannot parse the file at all — so the module never executes, and
the page dies before any of its own error handling can run. That is indistinguishable
from a deploy problem from the outside. Targeting ES2015 removes the whole class of
failure, and `.at()` was replaced with index arithmetic for the same reason.

**Fragility.** A module graph needs every file published and served with a JavaScript
content type. One file does not.

The modules under `public/assets/` remain the source of truth; edit those, then run
`npm run build`. If esbuild is unavailable, the build keeps the committed bundle and
says so.

### A missing asset must 404, not return the index page

`netlify.toml` gives `/assets/*` and `/data/*` an explicit 404 rule ahead of the
single-page catch-all. Without them, a request for a file the deploy did not publish
falls through to `/index.html` and answers **HTTP 200 with an HTML body**. Nothing
reports an error — the status says success — but the browser cannot parse HTML as a
module, so the dashboard's code never runs and the page dies silently.

Netlify serves an existing static file before it consults any redirect, so these rules
only ever apply when the file genuinely is not there.

The boot guard tests for this case directly: when the module has not started, it
fetches each module file and reports the status and content type of each, so a file
answering 200-with-HTML is named on the page rather than left in the console.

### Deploying: use Git, not drag-and-drop

**Netlify's drag-and-drop (app.netlify.com/drop) does not run a build.** It publishes
the folder exactly as dropped. That matters here for two reasons: `npm run build` never
runs, and the serverless functions in `netlify/functions` are not bundled — so
`/api/observations` returns 404 and the dashboard can never show live data, however
correct the tokens are.

Drag-and-drop is fine for the one-file build. For the live dashboard, connect a Git
repository so Netlify reads `netlify.toml`, runs the build and bundles the functions.

To confirm a deploy really produced functions, open `/api/health` on the deployed site.
It answers instantly, never touches REDCap, and a 404 there means the functions are not
deployed.

### The one-file build

```bash
npm run standalone
```

Writes `SAPNET-dashboard-standalone.html`: the whole dashboard in a single file, with
the CSS, all three scripts and the taxon names inlined, and no ES modules. It opens by
double-clicking and it also deploys as a one-file drag-and-drop site.

It carries the demo dataset and **cannot reach REDCap**, so it is for proving the
dashboard works and for sending the interface to someone, never for live reporting.
Its header says so on every view.

Use it when the deployed site will not start: if the single file works and the
deployed site does not, the dashboard's code is fine and the problem is in the deploy
or the cache, not the dashboard.

### First stop when something is wrong: `/check.html`

Open `https://your-site/check.html`. It tests each asset, the dashboard's own module,
and both API endpoints, reporting what loaded and how long each took. It uses no
modules and no imports, so **it still reports when the dashboard itself will not
start** — which is the case the dashboard cannot diagnose for itself.

What the result means:

| Result | Meaning |
|---|---|
| An asset shows **FAIL 404** | That file is not in the deployed build. Check Netlify is building from the folder containing `netlify.toml`, then redeploy with **Clear cache and deploy site** |
| **Dashboard module runs** shows FAIL | The dashboard's code never executes. This is what leaves it on its loading spinner, and no amount of data-layer timeout can help, because they all live inside that module |
| **/api/health** shows FAIL 404 | The serverless functions are not deployed, so live data can never load |
| **/api/health** passes, **/api/observations** times out | The code is fine; the REDCap export is too slow. Narrow it with `REDCAP_FILTER_<KEY>` or publish a snapshot |
| Everything passes | The dashboard should load. If it does not, the browser is holding a stale cached page — hard-refresh |

The dashboard also carries a **boot guard** (`assets/boot.js`), a plain script loaded
before the modules. If a module fails to load or parse, it replaces the spinner with
the reason instead of leaving the page to hang. It must be a separate file rather than
an inline script, because the site's CSP is `script-src 'self'`.

### Which build is live?

The footer reads `Build <date>`, and the console logs `SAPNET dashboard build <date>`
on load. If that date is older than the zip you deployed, the browser or the CDN is
still serving old assets — hard-refresh, and redeploy with **Clear cache and deploy
site**.

`/api/health` answers instantly and without touching REDCap, so it is the fastest way
to tell a configuration problem from a slow export:

```json
{ "ok": true, "redcapConfigured": true, "dataSource": "redcap" }
```

### `/api/health` — the fast probe

`/api/diagnostics` runs a full export, so when the export is what is failing, the
diagnostic fails with it. `/api/health` asks REDCap three cheap questions per source
instead and answers in about a second whatever the project's size:

- `content=version` — does this URL and token work at all?
- a one-record export — does the token have API Export rights?
- `content=exportFieldNames` — which instrument is this, and how wide?

It separates the cases the dashboard cannot tell apart on its own, and each failure
carries the fix:

| What it reports | Meaning |
|---|---|
| `redcapConfigured: false` | No source configured. Set the variables and redeploy with **Clear cache and deploy site** |
| `REDCap rejected the token` | Wrong token, or no API Export rights. It also reports the length set, against the 32 a REDCap token has |
| `Could not reach REDCap` | Wrong URL, or REDCap is behind a firewall Netlify cannot reach |
| `field names match none of the known instruments` | Every row would be skipped. Regenerate the field map |
| every source `ok: true`, dashboard still on demo data | Nothing is broken — the export is too slow. See below |

A source with more than 400 fields per record carries a warning, because that is the
usual reason a full export does not finish in time.

No token, or any part of one, appears in the response.

### The API returns 404 or demo data: find out which fault it is

Open **`/check.html`** on the deployed site. The top of that page now names the fault
outright, because three cheap requests separate causes that used to look identical:

| `/api/health` | `/.netlify/functions/health` | `/netlify.toml` | What it means |
|---|---|---|---|
| 404 | **200** | page | The functions work; `netlify.toml` is not being read |
| 404 | 404 | page | No functions were ever built |
| 200 | 200 | page | The deployment is fine; it is the tokens or the export |
| any | any | **the real file** | The publish directory is the repository root |

The dashboard runs the same three probes by itself whenever live data fails, and
prints the verdict under **About this data** — so the answer is on the screen without
anyone having to open a second page.

**The commonest cause, by a long way: the base directory.** Netlify reads
`netlify.toml` from the site's *base directory* and nowhere else. If the repository
looks like this —

```
your-repo/
  sapnet-dashboard/
    netlify.toml
    public/
    netlify/functions/
```

— and the base directory is blank, Netlify never sees `netlify.toml`. No build
command, no functions directory, no `/api/*` redirects. You can still get a working-
looking site by setting the publish directory to `sapnet-dashboard/public` in the
Netlify interface, and that is the trap: **the dashboard loads perfectly and the API
does not exist.** Demo data, for ever, with nothing obviously broken.

The fix is one field. In **Site configuration → Build & deploy → Build settings**:

- **Base directory** = `sapnet-dashboard` (whatever folder holds `netlify.toml`)
- **Build command** and **Publish directory** — leave blank, so `netlify.toml` supplies them
- Then **Deploys → Trigger deploy → Clear cache and deploy site**

The deploy log is the proof. A correct one contains:

```
Packaging Functions from netlify/functions directory:
 - diagnostics.js
 - health.js
 - observations.js
```

If that block is missing, the functions were never deployed, whatever else the log says.

### Which project is too slow? `/api/health` now measures it

Before changing anything, open `/api/health`. As well as checking the connection, it
exports the record-id column of each project on its own and times it. From that and
the field count it estimates how long a full export would need:

```json
{ "key": "RETRO", "recordCount": 18549, "fieldCount": 1082,
  "idColumnMs": 2900, "fullExportLikelyMs": 95000,
  "problem": "This project is too slow to serve live. …",
  "fix": "Freeze this project: run \"npm run archive\" …" }
```

A `fullExportLikelyMs` over about 8000 means that project cannot be served live on any
plan, and the archive split below is the answer rather than a larger timeout.

### A project too large to export in one request

This is the normal state of the retrospective archive, and it no longer needs an
archive file or any configuration. Put both projects in `REDCAP_SOURCES` and leave
the rest alone.

What happens on a page load:

1. **Narrowing, but never on the critical path.** The function asks REDCap for the
   project's field names to identify its schema, so the retrospective export can
   request the ten columns its adapter reads instead of every column. That probe is
   **never awaited before an export**: on a cold start the export goes out at once,
   unnarrowed, while the probe fills a cache for the requests that follow. An
   earlier version did await it, which spent two seconds of a nine-second budget
   before the export began and broke a prospective export that had been finishing
   at eight. If a narrowed export ever returns records but no site-days, the field
   list is discarded and the next request exports every column.
2. **First answer wins.** The function returns as soon as any project has finished
   and a short grace period (`FIRST_ANSWER_MS`, 2500) has passed. The current week
   is on screen in about a second; it is never held back by a project that is going
   to spend the whole budget failing.
3. **The large project is read in pieces.** It comes back flagged `chunkable`. The
   dashboard then asks `/api/observations?plan=1&source=<KEY>` for the record ids
   and how they split, and POSTs one request per chunk, three at a time. Each chunk
   is a complete payload in the ordinary shape, so chunks merge with the same code
   that merges projects.
4. **The page fills in behind you.** Each chunk is merged and rendered as it lands,
   with progress beside the source badge. Your selected site and week are left
   alone — history arriving must not snatch the page away from someone reading it.

Measured against a project of 18 500 records across 15 fields, where a whole-project
export times out at 8.5 s: the plan takes 1.8 s, each of the 16 chunks about 1.1 s,
and the reconstructed dataset is identical to the one the whole-project export would
have produced — 3 700 site-days either way.

A chunk that fails is a gap, not a failure: the others still load and the dashboard
says *"1 of 14 pieces did not load, so its history has gaps"* rather than quietly
showing a short series.

| Setting | Default | What it does |
|---|---|---|
| `REDCAP_CHUNK_SIZE` | 1200 | Records per chunk. Lower it if a chunk times out |
| `FIRST_ANSWER_MS` | 2500 | Grace period before answering with whatever has arrived |
| `SHAPE_PROBE_MS` | 2500 | Cap on the field-name probe, also capped at a third of the budget |
| `REDCAP_IDS_TIMEOUT_MS` | 15000 | Deadline for the record-id export behind `?plan=1` |

The record identifier is discovered from the project rather than assumed to be
`record_id`, because REDCap lets a project name its first field anything and asking
for a field that does not exist fails the whole export.

### A 502 from /api/observations: the export is too slow

A 502 after twenty-odd seconds — or "No response from /api/observations" in the
browser — means the functions are deployed and working, reached REDCap, and ran out of
time. Three things address it.

**Sources are now fetched in parallel.** They used to run one after another, so two
sources with an 8.5-second deadline each failed after 22 seconds without either being
especially slow. In parallel each gets the full budget.

**The function now stops itself and answers with what it has.** Netlify kills a
synchronous function at 10 seconds on the entry plan and 26 on the plans above it, and
when the platform does the killing you get a bare 502 that explains nothing. So the
function keeps its own wall-clock budget, `FUNCTION_BUDGET_MS` (default 9000), returns
whatever came back inside it, and flags the response `partial` with the name of the
project that did not make it. One slow project no longer takes down a fast one, and
the dashboard says on the page which project is missing from the figures rather than
showing a hole as though it were the whole record.

Three deadlines have to stay in this order, or a failure gets hidden behind a
less informative one:

| | Default | Must be |
|---|---|---|
| `REDCAP_TIMEOUT_MS` | 8500 | under the function budget |
| `FUNCTION_BUDGET_MS` | 9000 | under the platform's function limit |
| browser deadline (`LIVE_TIMEOUT_MS`, `data.js`) | 20000 | **over** the function budget |

The browser's was 15 s against a 20 s function budget, so it gave up while the
function was still working and reported "no response" instead of the function's own
account of which project was slow. If your plan allows 26-second functions, raising
`REDCAP_TIMEOUT_MS` to 22000 and `FUNCTION_BUDGET_MS` to 23000 gives a slow export
more room without touching anything else.

**Publish the archive as a static file.** The retrospective project holds one record
per observation across several years. That is too much for REDCap to export inside a
function's few seconds, and it is also finished data — those counts do not change.
Export it once and publish it:

```bash
npm run archive -- retro-export.json      # Data Exports -> All data -> JSON, raw values
git add public/data/archive.json && git commit -m "Historical archive" && git push
```

Then drop the retrospective project from `REDCAP_SOURCES`, leaving only the current
project:

```
REDCAP_SOURCES = PROSPECTIVE
```

The dashboard loads `archive.json` as a static file, fetches the live API, and merges
them into one series. Where a site-day appears in both, the live record wins, because
it comes from the project still being edited; values are never summed. The result:

- the whole record still shows, from 2019 to today
- the API carries only the current project, so it answers quickly
- **Refresh** re-exports just that project, which is what actually changes
- a REDCap outage leaves the archive on screen rather than demo data, and says so

Re-run `npm run archive` only when the archive itself changes, which should be rarely.

### If the dashboard sits on its loading spinner

That means the request to `/api/observations` never answered. The usual cause is the
size of the prospective export: 1,082 fields across every record is a lot to move
inside a serverless function's time budget.

Three settings control this, all in the environment:

| Variable | Default | What it does |
|---|---|---|
| `REDCAP_FORMAT` | `csv` | CSV is ~12× smaller than JSON here, because `format=json` repeats all 1,082 field names on every record |
| `REDCAP_TIMEOUT_MS` | `8500` | Must stay **below** your Netlify plan's function limit (10 s on the default plan). Above it, the function is killed mid-request and the browser waits on a connection that never answers |
| `REDCAP_FILTER_<KEY>` | unset | REDCap filter logic to narrow the export server-side, e.g. `[wk_startdate]>'2024-01-01'` |

Every request on the page now carries its own deadline — 15 s for the live API, 5 s
each for the snapshot and the taxon names — and a 30 s watchdog sits above all of them.
A request that accepts the connection and then goes quiet can no longer leave the page
on its spinner: the page falls back to the snapshot or the demo data and shows a banner
saying the live load failed and why.

If filtering still is not enough, use the snapshot path: export once by hand, run it
through `scripts/build-data.mjs`, and commit the result. A weekly snapshot is a
legitimate answer for a network that publishes weekly.

### Check it worked

Visit **`/api/diagnostics`** on your deployed site. It reports which schema was detected,
how many day-forms and slots were read, the date range, completeness, and every row that
was skipped and why. It returns counts and field names only — never record values, never
the token.

With two projects connected, `coverage.byDataset` breaks the numbers down per project,
and `parse.overlappingSiteDays` and `parse.datasetBoundaries` tell you where they meet.

A healthy legacy connection looks roughly like this:

```json
{
  "schemaDetected": "legacy",
  "provisional": true,
  "coverage": { "sites": ["Cape Town", "Pretoria"], "siteDays": 1204,
                "validDays": 1161, "completenessPct": 96.4 },
  "parse": { "dayFormsRead": 1204, "slotsRead": 8433,
             "usedStoredConvertedCount": 8433, "derivedFromRawCount": 0,
             "unmappedTaxonCodes": [], "duplicateTaxonSameDay": [] }
}
```

Things worth acting on in that report:

- **`unmappedTaxonCodes`** — a taxon exists in REDCap that the crosswalk does not know.
  Those rows are skipped. Add them to `legacyTaxonToV2` in
  `netlify/functions/lib/legacy-schema.json` and to the v2 taxon reference.
- **`duplicateTaxonSameDay`** — the same taxon entered in two slots on one day. The adapter
  pools them rather than letting one overwrite the other, but the underlying entries should
  be corrected in REDCap.
- **`rowsMissingCount`** — a taxon was selected but no count entered.

### What the legacy path cannot give you

Concentrations from the legacy schema are **provisional by construction**, and the dashboard
says so in a banner on every view. Two reasons:

1. The instrument stores a single hard-coded conversion factor of `0.72` for every site and
   every day, so measured flow rate never enters the calculation.
2. It records no valid sampling hours, so a six-hour day is reported as if it were a
   full 24 — understating the true concentration roughly fourfold.

The adapter uses the stored `ccount` where present and falls back to `count × factor`
otherwise. Both are reported in the diagnostics so you can see which path your data took.
Neither can be made verifiable without the metadata the v2 schema adds.

### When the instrument changes

The adapter is driven entirely by `netlify/functions/lib/legacy-schema.json`, generated from
your real data dictionary — no field names are guessed. Regenerate it after any change to
the instrument:

```bash
npm run legacy-map -- SAPNETPollenCountProspective_DataDictionary.csv
```

It preserves the existing taxon crosswalk and warns loudly about any new code that has no
v2 mapping yet.

### Site codes — do not renumber

Legacy site codes are **not alphabetical**: `1` is Cape Town and `2` is Bloemfontein.
The v2 dictionary preserves these codes exactly. Renumbering a live codelist would swap
two cities' entire time series with no error anywhere.

### Snapshot instead of a live connection

Export from REDCap (**Data Exports → All data → JSON**, raw values), then:

```bash
node scripts/build-data.mjs redcap-export.json > public/data/observations.json
git add public/data/observations.json && git commit -m "Data through 2026-08-23" && git push
```

`public/data/observations.json` is in `.gitignore` by default — remove that line if you
intend to commit snapshots. This path suits a network that would rather publish a reviewed
weekly snapshot than expose a live API.

## Local development

```bash
npm install -g netlify-cli
cp .env.example .env      # add your token if you have one
netlify dev               # http://localhost:8888, functions included
```

Without the CLI, any static server over `public/` works, but `/api/*` will 404 and the
dashboard will fall back to demo data — which is the correct behaviour.

```bash
npm run check             # parse-check every module and function
```

---

## The views

| Tab | What it answers |
|---|---|
| **Weekly report** | The circulated report, generated from the data — the default page |
| **Overview** | The whole record at once — monthly stacked area across every year, a year-on-year seasonal overlay on a common calendar, a day-by-day calendar heatmap, and taxon rankings with sparklines |
| **Week** | One drum rotation: the tape, stacked daily bars, the day ledger, the network that week |
| **Month** | 3-day rolling mean by category, taxon ranking, risk-band breakdown |
| **Quarter** | 7-day rolling mean — season shape rather than weather noise |
| **Year** | Calendar heatmap, season descriptors by the 95% cumulative method, year-on-year integrals |

### The weekly report

The report is the page the dashboard opens on, because it is the thing the network
actually circulates. It reproduces the format of the Word report, one week at a time,
built from whatever data is loaded:

- **Week number** follows SAPNET's continuous numbering — week 1 is the week beginning
  Monday 12 August 2019 — so the heading matches the circulated document. 31 August 2026
  is week 369, as it is in the file you sent.
- **Site paragraphs** are generated, not templated: the band word comes from the
  published reference ranges, and the taxa named are those actually seen that week, with
  the dominant tree named once and the rest listed after it.
- **Sites with no data appear anyway**, saying so. A week with no valid sampling day
  reports no mean, because no sampling and nothing in the air are different things.
- **Every paragraph is editable in place.** Click into it and type; edits are kept in
  that browser per week, so a reviewer's wording survives a refresh and a week change.
  They are not sent anywhere — clearing site data clears them.
- **Download .doc** hands back the week's report as a Word-openable file named
  `SAPNET_Week_<n>_<date>.doc`, with the edits in it.
- The **daily means table** and the **reference range table** carry band markers and the
  unit note, in the same order as the circulated report.

Reference ranges used (particles per cubic metre of air, daily mean):

| | Low | Moderate | High |
|---|---|---|---|
| Grass | 0–5 | 6–20 | 21–200 |
| Trees | 0–15 | 16–90 | 91–1500 |
| Weeds | 0–10 | 10–50 | 51–500 |
| Moulds | 0–900 | 900–2500 | 2500–25000 |

These are the network's own published ranges, taken from the circulated report. They
drive the band word in every view, not only the report, so changing them in
`public/assets/data.js` (`BANDS` and `REFERENCE_RANGES`) changes the whole dashboard.

The tab lives in the URL hash (`/#quarter`), so a particular view can be linked or
bookmarked. **Jump to** moves to any date in the record; `|←` and `→|` go to the earliest
and latest data. The **Load shown** filter is honoured by every chart and table on the
page, not only the headline figures.

Colour follows the data's job: categories use a fixed, never-cycled order validated for
colour-vision deficiency in both light and dark modes; magnitude (the tape, the calendar)
uses a single-hue sequential ramp; risk bands use reserved status colours and always carry
the word, never colour alone.

**Light is the default**, whatever the viewer's operating system is set to. Dark mode is
available from the theme button and is remembered per browser; it is a selected set of
steps validated against the dark surface, not an automatic inversion. To make dark the
default instead, set `localStorage.sapnet-theme = 'dark'`, or stamp
`data-theme="dark"` on `<html>` in `public/index.html`.

The tape's shading is anchored to the risk thresholds rather than to each window's own
maximum, so a quiet week and a peak week do not come out the same shade and the colour
means the same thing in every view.

## One conversion basis across both projects

The network reports **converted counts only**. Raw counts are what the analyst records at
the microscope and what the dashboard models from; the converted count is derived, on the
same basis, for every source:

```
converted count = raw count x CONVERSION_FACTOR      (default 0.72)
```

A day from the retrospective archive and a day from the prospective project with the same
raw count produce the same converted value, so the two sit in one series without a scale
break at the join.

**The stored `ccount` field is deliberately not used as the value.** REDCap computes it as
`round([count]*0.72,0)` — rounded to a whole number, per row. A raw count of 7 becomes 5
instead of 5.04, and rounding twenty rows before summing accumulates error that is worst at
the low counts which set season start and end dates. The dashboard derives from the raw
count instead and carries the result unrounded, rounding only for display.
`/api/diagnostics` reports `storedVsDerivedMeanAbsDiff`, which quantifies how much the
stored field differs from the precise value across your actual data.

Rows with no raw count are not discarded. The raw value is recovered from the stored one by
dividing, so the whole series stays on one basis, and the count of such rows is reported as
`backDerivedFromStoredCount`.

Both bases travel together. Every observation carries `raw` alongside `counts`, and the CSV
export has `raw_count`, `converted_count_per_m3` and `conversion_factor` columns, so any
published figure can be traced back to the count it came from and the factor applied.

Changing the factor is a one-line change in `CONVERSION_FACTOR` and re-deploys every number
consistently. The factor in force appears in a banner on the dashboard, in the diagnostics,
and in every export.

## Data contract

Whatever the source, the dashboard consumes one shape:

```jsonc
{
  "source": "redcap" | "file" | "demo",
  "generatedAt": "2026-08-23T06:00:00.000Z",
  "sites": ["Cape Town", "Durban"],
  "taxa": [{ "code": 2001, "sci": "Poaceae", "common": "Grass", "category": 2 }],
  "conversionFactor": 0.72,
  "conversionBasis": "All values are converted counts, derived as raw count x 0.72.",
  "observations": [{
    "site": "Cape Town",
    "date": "2026-08-17",
    "dataset": "prospective",
    "methodVersion": "prospective, converted count = raw x 0.72",
    "conversionFactor": 0.72,
    "status": 1,          // 1 complete · 2 partial · 3 not collected · 4 invalidated
    "validHours": 24,
    "reason": null,       // coded outage reason when status is not 1
    "raw":    { "2001": 16 },    // taxon code -> grains counted
    "counts": { "2001": 11.52 }  // taxon code -> converted, particles/m³, unrounded
  }]
}
```

Taxon codes follow the v2 reference: 1000s trees, 2000s grass, 3000s weeds,
4000s fungal spores, 5000s other biological particles, 9000s unidentified. The category
is recoverable from the code alone, so a taxon can never contradict its category.

`See SAPNET_taxon_reference_v2.csv` for the full list.

---

## Two rules the dashboard enforces

**Lost days are never counted as zero.** Every mean is taken over valid days only.
A day with `status: 3` is excluded from the denominator and drawn as a gap on the tape strip.

**Completeness travels with the number.** An annual integral from 78 % coverage is not
comparable to one from 97 % coverage, so the two are always shown together.

These are why the four reporting levels reconcile with each other. Weekly, monthly,
quarterly and annual figures are all `GROUP BY` operations over the same rows.

---

## Before public release

- [ ] **Risk band thresholds.** The values in `public/assets/data.js` (`BANDS`) are
      placeholders. Your clinical advisory group must set them.
- [ ] **Confirm `/api/diagnostics` shows zero `unmappedTaxonCodes`.**
- [ ] **Review `overlapExamples`** and decide whether the overlap is intended duplication
      or a data-entry error to fix in REDCap.
- [ ] **Run `npm run audit-retro`** and clear every unresolved taxon before publishing
      anything from the archive.
- [ ] **Confirm the archive's `count` is a raw count** (the default). If it was imported
      already converted, set `REDCAP_COUNTKIND_RETROSPECTIVE=concentration` or the archive
      will be out by the factor.
- [ ] **Agree the conversion factor.** 0.72 is the value inherited from the prospective
      instrument, not a measured one. It is a network convention until flow rate and
      traverse geometry are captured.
- [ ] **Reconcile methods across `datasetBoundaries`** before publishing any trend that
      crosses from the retrospective archive into the prospective series.
- [ ] **Remove the demo generator** from `data.js` once live, so a REDCap outage produces
      a visible failure rather than plausible fiction.
- [ ] **Season descriptor method.** Currently the 95 % cumulative method (2.5 % to 97.5 %).
      Confirm this is what the network reports.
- [ ] **Minimum completeness for publication.** Decide the threshold below which a
      site-period is suppressed rather than published.
- [ ] **Access control.** `noindex` is set, but the site is public. For internal-only
      deployment add Netlify password protection or Identity (paid tiers), or deploy
      behind your institutional SSO.
- [ ] **Attribution and licence** for the data, and a citation statement.

---

## Maintaining the taxon list

The taxon reference exists in **two** generated copies, both derived from
`SAPNET_taxon_reference_v2.csv`:

| File | Read by |
|---|---|
| `netlify/functions/lib/taxon-reference.json` | the retrospective adapter, to resolve free-text names |
| `public/data/taxa.json` | the browser, to render codes as readable labels |

Adding or renaming a taxon means regenerating **both**. Regenerate one only and the
dashboard will resolve a code it cannot then name, or name a code it cannot resolve.

```bash
npm run taxa -- SAPNET_taxon_reference_v2.csv
```

## Files

```
netlify.toml                     publish dir, function routes, headers, CSP
package.json                     scripts only; no build step, no dependencies
public/index.html                entry point
public/assets/styles.css         design tokens, layout, print rules for PDF reports
public/assets/data.js            source resolution, risk bands, demo generator
public/assets/charts.js          SVG charts and tables, no charting library
public/assets/app.js             state, period windows, rendering, CSV export
public/assets/report.js          the weekly report: week numbering, prose, tables
public/assets/boot.js            loads the bundle, reports a failure in plain words
public/assets/bundle.js          generated — the modules above, transpiled to ES2015
public/data/observations.sample.json   worked example of the data contract
public/data/taxa.json            taxon names, so any schema renders readable labels
netlify/functions/observations.js       REDCap proxy, schema detection, v2 transform
netlify/functions/lib/legacy-adapter.js legacy seven-day instrument reader
netlify/functions/lib/legacy-schema.json field map generated from the real dictionary
netlify/functions/diagnostics.js        parse report for the live connection
netlify/functions/health.js             configuration check, leaks no secrets
scripts/build-data.mjs           offline ETL for the snapshot path
netlify/functions/lib/grid-adapter.js    weekly_pollen_count_grid reader
netlify/functions/lib/grid-schema.json   field map generated from the real dictionary
netlify/functions/lib/conversion.js      the single conversion policy
netlify/functions/lib/retrospective-adapter.js  free-text archive reader
netlify/functions/lib/retrospective-map.json    editable site and taxon crosswalk
netlify/functions/lib/taxon-reference.json      145 taxa, server-side copy
scripts/build-grid-map.mjs       regenerates the prospective grid field map
scripts/build-taxa.mjs           regenerates both taxon reference copies
scripts/build-legacy-map.mjs     regenerates the superseded legacy field map
scripts/audit-retrospective.mjs  audits the archive's free-text columns
scripts/build-bundle.mjs         bundles the modules to ES2015 (npm run build)
scripts/build-archive.mjs        freezes the retrospective export to public/data
scripts/build-standalone.mjs     the one-file offline build
scripts/build-artifact.mjs       the same, minus downloads and printing
```

The only build dependency is esbuild, which bundles the ES modules down to ES2015 so the
page runs on older browsers — this was the cause of the blank-screen problem, and the
bundle is what fixed it. No charting library and no runtime dependencies: every chart is
hand-rolled SVG, so there is nothing to patch when a transitive dependency is deprecated,
and the site is a handful of files a future maintainer can read.

Run `npm run build` after changing anything under `public/assets/`, and commit the
regenerated `bundle.js` — Netlify runs the build too, but committing it keeps the
one-file builds in step.

---

## Notes

`Print report` produces a clean PDF via the browser's print dialogue — controls and
navigation are hidden, panels avoid page breaks. Use it for the monthly, quarterly and
annual reporting cycle.

`Export CSV` downloads the current window as a tidy long table, one row per taxon-day,
ready for analysis in R or Python.
