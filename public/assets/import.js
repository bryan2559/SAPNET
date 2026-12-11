/**
 * Loading REDCap exports from a file, in the browser.
 *
 * WHY THIS EXISTS
 *
 * The API route has a long chain: Netlify builds the functions, the functions find
 * their tokens, REDCap answers, and the whole export finishes inside the platform's
 * time limit. Any one link can break, and when it does the dashboard has nothing to
 * show but demo numbers. Worse, from the page the three failures look identical.
 *
 * This is a second route with none of those links. REDCap's own Data Exports page
 * produces a CSV or JSON file for any project, which the user already has rights to
 * download. Dropping that file here converts it in the browser, using the same
 * adapters the serverless function uses, and the dashboard renders it.
 *
 * It needs no token, no serverless function, no environment variable, and no
 * deployment. It works from a file:// page and from a network drive. If the API
 * route is working, nothing here is needed — but it is the floor under it.
 *
 * ON PRIVACY
 *
 * The file is read with the FileReader API and converted in the page. Nothing is
 * uploaded: there is no request anywhere in this module. Exports taken by a user
 * whose REDCap rights exclude identifiers contain none to begin with, which is the
 * setup the README asks for. The converted result is kept in the browser's own
 * IndexedDB, on the reader's machine, and the Forget button deletes it.
 */

import { transformRecords, mergeSources, detectSchema } from
  '../../netlify/functions/lib/dispatch.js';
import { parseCsv } from '../../netlify/functions/lib/csv.js';

/* ------------------------------------------------------------ reading files */

/** FileReader, promisified, with a readable failure. */
function readText(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result || ''));
    fr.onerror = () => reject(new Error(
      `${file.name} could not be read. If it is on a network drive or in a ` +
      `cloud folder, copy it to the desktop first.`));
    fr.readAsText(file);
  });
}

/**
 * REDCap's exports come in two shapes and people rename them freely, so sniff the
 * content rather than trusting the extension.
 */
function parseRecords(text, name) {
  const head = text.slice(0, 2000).trim();
  if (!head) throw new Error(`${name} is empty.`);

  if (head[0] === '[' || head[0] === '{') {
    let json;
    try { json = JSON.parse(text); }
    catch (e) {
      throw new Error(
        `${name} starts like JSON but will not parse (${e.message}). If REDCap ` +
        `offered "JSON" and "CSV", take the CSV — it survives a partial download.`);
    }
    const records = Array.isArray(json) ? json
      : Array.isArray(json.records) ? json.records
      : Array.isArray(json.data) ? json.data : null;
    if (!records) {
      throw new Error(
        `${name} is JSON, but not a list of records. Export it from REDCap's ` +
        `Data Exports page rather than copying it out of the API playground.`);
    }
    return records;
  }

  // A REDCap CSV always carries a header row naming its fields.
  const records = parseCsv(text);
  if (!records.length) {
    throw new Error(
      `${name} has a header but no data rows. In REDCap's export dialog, check ` +
      `that a date range or filter is not excluding everything.`);
  }
  return records;
}

/* ------------------------------------------------- recognising the project */

/**
 * Which project is this, and how should it be merged?
 *
 * Priority decides which copy of a site-day survives when the two projects overlap.
 * The prospective project is the live record and wins; the retrospective archive is
 * the historical fill-in behind it. This matches the API route's ordering, so the
 * same two files merge the same way whichever route loaded them.
 */
const PROFILES = {
  grid: {
    dataset: 'prospective', label: 'Prospective (grid)', priority: 3,
    note: 'the current weekly grid instrument'
  },
  v2: {
    dataset: 'prospective', label: 'Prospective', priority: 3,
    note: 'the repeating daily-count design'
  },
  legacy: {
    dataset: 'legacy', label: 'Legacy seven-day', priority: 2,
    note: 'the superseded seven-day instrument'
  },
  retrospective: {
    dataset: 'retrospective', label: 'Retrospective archive', priority: 1,
    note: 'the historical archive'
  }
};

/**
 * Convert one file's records.
 *
 * `factor` is the raw-count-to-concentration conversion. It is passed explicitly and
 * identically for every file: the whole point of the uniform basis is that a figure
 * means the same thing whichever project it came from.
 */
function convertOne(records, fileName, factor) {
  const schema = detectSchema(records);
  const profile = PROFILES[schema];
  if (!profile) {
    throw new Error(
      `${fileName} does not look like any SAPNET instrument. Its columns are ` +
      `${Object.keys(records[0] || {}).slice(0, 6).join(', ')}…`);
  }

  const result = transformRecords(records, {
    ...profile, schema, factor,
    countKind: schema === 'retrospective' ? 'raw' : undefined
  });

  // Site-days with no taxon on any of them. The scaffolding of the instrument came
  // through and the counts did not — a labels export, or an export with some
  // instruments deselected. Left alone this loads "successfully" as a dataset of
  // zeroes, which is far worse than refusing it: every concentration reads Low.
  if (result.payload.observations.length && !result.payload.taxa.length) {
    throw new Error(
      `${fileName} was read as ${profile.note} and has ` +
      `${result.payload.observations.length} sampling days in it, but not one count. ` +
      `The export carried the day structure without the fields holding the counts. ` +
      `Re-export with every instrument ticked and "raw" rather than "label" values.`);
  }

  if (!result.payload.observations.length) {
    throw new Error(
      `${fileName} was read as ${profile.note} and parsed cleanly, but produced no ` +
      `site-days. Usually this means the export left out the fields carrying the ` +
      `counts — re-export with all instruments selected, raw values, not labels.`);
  }

  return { result, schema, profile };
}

/* --------------------------------------------------------------- the entry */

/**
 * Take a list of File objects and return a payload shaped exactly like the one
 * /api/observations returns, so every caller downstream is indifferent to which
 * route the data arrived by.
 *
 * One bad file does not sink the others: each is reported on its own, and whatever
 * converted is still returned. A user with a good prospective export and a mangled
 * retrospective one should see their prospective data, not an error page.
 */
export async function importFiles(files, opts = {}) {
  const factor = opts.factor == null ? 0.72 : opts.factor;
  const list = Array.from(files || []);
  if (!list.length) throw new Error('No file was chosen.');

  const converted = [];
  const problems = [];
  const accepted = [];

  for (const file of list) {
    try {
      const text = await readText(file);
      const records = parseRecords(text, file.name);
      const { result, schema, profile } = convertOne(records, file.name, factor);
      converted.push({
        payload: result.payload,
        config: { ...profile, priority: profile.priority }
      });
      accepted.push({
        file: file.name,
        bytes: file.size,
        schema,
        label: profile.label,
        records: records.length,
        siteDays: result.payload.observations.length,
        sites: result.payload.sites.length,
        from: result.payload.observations[0].date,
        to: result.payload.observations[result.payload.observations.length - 1].date
      });
    } catch (e) {
      problems.push({ file: file.name, error: String(e.message || e) });
    }
  }

  if (!converted.length) {
    const err = new Error(problems.map(p => `${p.file}: ${p.error}`).join('\n'));
    err.problems = problems;
    throw err;
  }

  // Two files of the same project would merge by priority and silently discard one
  // of them. That is nearly always a mistake — the same export chosen twice, or a
  // part file — so say so rather than quietly dropping half the selection.
  const seen = new Map();
  for (const a of accepted) {
    if (seen.has(a.label)) {
      problems.push({
        file: a.file,
        error: `Read as "${a.label}", the same project as ${seen.get(a.label)}. ` +
          `Overlapping days were taken from one file only. If these are two parts ` +
          `of one export, combine them in REDCap instead.`
      });
    } else seen.set(a.label, a.file);
  }

  const payload = mergeSources(converted);
  delete payload._conflicts;

  // Not 'file' — that already means the committed snapshot in public/data, and the
  // badge has to tell a reader which of the two they are looking at.
  payload.source = 'import';
  payload.importedAt = new Date().toISOString();
  payload.importedFiles = accepted;
  payload.importProblems = problems;
  return payload;
}

/* --------------------------------------------------------- staying loaded */

/**
 * A full retrospective export is tens of megabytes once converted, which rules out
 * localStorage (a few MB, and it throws when full). IndexedDB holds it, keeps it
 * across a restart, and stores the object without serialising it by hand.
 */
const DB_NAME = 'sapnet';
const STORE = 'imported';
const KEY = 'payload';

function withStore(mode) {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('This browser has no IndexedDB, so an import cannot be kept.'));
      return;
    }
    const open = indexedDB.open(DB_NAME, 1);
    open.onupgradeneeded = () => {
      if (!open.result.objectStoreNames.contains(STORE)) open.result.createObjectStore(STORE);
    };
    open.onerror = () => reject(open.error || new Error('IndexedDB would not open.'));
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(STORE, mode);
      resolve({ store: tx.objectStore(STORE), done: tx, db });
    };
  });
}

function request(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB rejected the write.'));
  });
}

export async function saveImported(payload) {
  const { store, db } = await withStore('readwrite');
  try {
    await request(store.put(payload, KEY));
  } catch (e) {
    // Quota, private browsing, or a locked profile. The data is already in memory
    // and on screen; only its survival across a refresh is lost, so say that and
    // carry on rather than throwing away a working import.
    throw new Error(
      `The data is loaded and showing, but the browser would not keep it for next ` +
      `time (${e.message}). It will need loading again after a refresh.`);
  } finally { db.close(); }
}

export async function loadImported() {
  try {
    const { store, db } = await withStore('readonly');
    try { return (await request(store.get(KEY))) || null; }
    finally { db.close(); }
  } catch (e) {
    return null;                 // never let a storage problem stop the page loading
  }
}

export async function forgetImported() {
  const { store, db } = await withStore('readwrite');
  try { await request(store.delete(KEY)); }
  finally { db.close(); }
}
