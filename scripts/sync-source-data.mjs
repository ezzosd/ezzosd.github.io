// Pulls the live listings out of Supabase and writes them into the repo.
//
// This is the only script that talks to the database. Everything else — every page generator, the
// sitemap, the feed, the browser — reads the files this writes:
//
//   data/jobs.json         the whole jobs table, closed listings included
//   data/scholarships.json the whole scholarships table
//   data/settings.json     site settings (social links)
//
// Run by .github/workflows/sync-data.yml once a day and as the first step of the sitemap build.
// The admin panel keeps writing to Supabase exactly as before; this pulls what it wrote.
//
// A database that refuses — over its egress quota (HTTP 402), paused, rate-limited, unreachable —
// must never fail a build. In that case the script prints why, keeps the files it already has and
// exits 0. Pass --strict to make a failed pull an error instead (for a manual check).
//
// Usage: node scripts/sync-source-data.mjs [--strict]

import { readDataFile, writeTable } from './lib/source.mjs';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dutpuwqybdzhjbiwrvcc.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_oB9EVKpBUfRJMKMtF60D4Q_cDFKwtFk';
const PAGE_SIZE = 500;
const TIMEOUT_MS = Number(process.env.SYNC_TIMEOUT_MS || 25000);
const STRICT = process.argv.includes('--strict');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function requestPage(url, from, size) {
  let lastError = null;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: 'Bearer ' + SUPABASE_KEY,
          Range: from + '-' + (from + size - 1),
          'Range-Unit': 'items',
        },
        signal: controller.signal,
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        let detail = body;
        try { detail = (JSON.parse(body) || {}).message || body; } catch { /* plain text */ }
        const error = new Error('HTTP ' + res.status + (detail ? ': ' + String(detail).slice(0, 200) : ''));
        error.status = res.status;
        // 402 over quota, 401/403 bad key: retrying changes nothing.
        if (res.status >= 400 && res.status < 500 && res.status !== 429) throw Object.assign(error, { fatal: true });
        throw error;
      }
      const rows = await res.json();
      if (!Array.isArray(rows)) throw new Error('unexpected response (not a row list)');
      return rows;
    } catch (e) {
      lastError = e;
      if (e.fatal) break;
      if (attempt < 3) await sleep(1500 * attempt);
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error('request failed');
}

async function fetchTable(table, order) {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const url = SUPABASE_URL + '/rest/v1/' + table + '?select=*' + (order ? '&order=' + order : '');
    const page = await requestPage(url, from, PAGE_SIZE);
    rows.push(...page);
    if (page.length < PAGE_SIZE) break;
  }
  return rows;
}

// The corrections the build has always applied on top of the raw rows. They live here now so the
// snapshot itself is right: the browser, the tools and the generators all read the same corrected
// row, instead of each pass remembering to re-apply an override.
async function enrichJobs(rows) {
  const titles = (await readDataFile('job-titles', {})).jobs || {};
  const deadlines = (await readDataFile('job-deadlines', {})).jobs || {};
  const slugs = (await readDataFile('school-slugs', {})).map || {};
  let titled = 0; let dated = 0;
  for (const row of rows) {
    const id = String(row.id);
    const title = titles[id];
    if (typeof title === 'string' && title.trim()) { row.title = title.trim(); titled += 1; }
    const deadline = deadlines[id];
    if (typeof deadline === 'string' && deadline.trim()) { row.deadline = deadline.trim(); dated += 1; }
    if (slugs[id]) row.school = slugs[id];
  }
  return { rows, note: (titled ? titled + ' corrected titles, ' : '') + (dated ? dated + ' source closing dates' : '') };
}

async function enrichScholarships(rows) {
  const featured = new Set(((await readDataFile('featured', {})).scholarships || []).map(String));
  let marked = 0;
  for (const row of rows) if (featured.has(String(row.id))) { row.featured = true; marked += 1; }
  return { rows, note: marked ? marked + ' paid listings marked featured' : '' };
}

// Same corrections the build applies to the settings rows (data/settings.json), so the daily pull
// and the build write the same bytes and the file cannot flip back and forth in two commits a day.
const SETTINGS_FIX = {
  fb: 'https://www.facebook.com/teachgrant.tech',
  tw: 'https://x.com/Teachgrn',
};
const SETTINGS_DROP = new Set(['li', 'ig']);

async function cleanSettings(rows) {
  const kept = rows
    .filter((row) => row && row.key && !SETTINGS_DROP.has(String(row.key)))
    .map((row) => ({ key: row.key, value: SETTINGS_FIX[String(row.key)] || row.value }));
  return { rows: kept, note: '' };
}

// A table that suddenly answers with almost nothing is treated as a bad pull, not as a reason to
// wipe the site: RLS, a filter or a half-migrated project must not empty data/jobs.json.
const FLOOR = { jobs: 500, scholarships: 50, settings: 1 };

async function pull(name, order, enrich, previousRows) {
  const started = Date.now();
  const rows = await fetchTable(name, order);
  if (rows.length < FLOOR[name]) {
    throw new Error('only ' + rows.length + ' rows came back (floor ' + FLOOR[name] + ')');
  }
  const { rows: finalRows, note } = enrich ? await enrich(rows) : { rows, note: '' };
  const ordered = finalRows;
  await writeTable(name, ordered);
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log('[sync] ' + name + ': ' + ordered.length + ' rows written to data/' + name + '.json in ' + seconds + 's' + (note ? ' (' + note + ')' : '') +
    (previousRows !== null && previousRows !== undefined && previousRows !== ordered.length ? ' [was ' + previousRows + ']' : ''));
  return ordered.length;
}

async function main() {
  const previous = {};
  for (const name of ['jobs', 'scholarships', 'settings']) {
    const rows = await readDataFile(name, null);
    previous[name] = rows && Array.isArray(rows.rows) ? rows.rows.length : null;
  }
  const plan = [
    ['jobs', 'created_at.desc,id.desc', enrichJobs],
    ['scholarships', 'created_at.desc', enrichScholarships],
    ['settings', '', cleanSettings],
  ];
  const results = [];
  for (const [name, order, enrich] of plan) {
    try {
      results.push({ name, ok: true, count: await pull(name, order, enrich, previous[name]) });
    } catch (e) {
      results.push({ name, ok: false, error: e.message });
      console.log('[sync] ' + name + ': database unavailable (' + e.message + '); keeping data/' + name + '.json' +
        (previous[name] === null ? ' — which does not exist yet' : ' (' + previous[name] + ' rows)'));
    }
  }
  const failed = results.filter((r) => !r.ok);
  if (!failed.length) {
    console.log('[sync] done: files refreshed from the database.');
    return 0;
  }
  const missing = failed.filter((r) => previous[r.name] === null);
  if (missing.length) {
    console.error('[sync] no snapshot on disk for: ' + missing.map((r) => r.name).join(', ') + '. The build cannot run without them.');
    return 1;
  }
  if (STRICT) {
    console.error('[sync] --strict: ' + failed.length + ' table(s) could not be refreshed.');
    return 1;
  }
  console.log('[sync] done: ' + failed.length + ' table(s) kept their existing snapshot. The build continues from the files.');
  return 0;
}

process.exitCode = await main();
