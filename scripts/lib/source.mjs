// The listing data the build works from.
//
// Since 30 Dec 2026 the build reads the listings from files in the repo — data/jobs.json,
// data/scholarships.json, data/settings.json — and never from the database. Those files are the
// single source: scripts/sync-source-data.mjs is the only code that talks to Supabase, and all it
// does is write them. So a database that is over quota, paused or gone cannot fail a build, and
// there is never a second, quieter answer to "what is published?".
//
// The files hold the whole table, closed listings included, because a listing that has ended still
// has a page: the generator reads the row to write "انتهى التقديم" on it instead of leaving the old
// advert with its apply button.

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const cache = new Map();

// Listings added by hand while the database is unreachable live in data/<name>-extra.json, in the
// same row shape. jobs-en takes the same treatment so a hand-added listing keeps its English page. The sync only ever writes data/<name>.json, so a successful pull replaces the
// snapshot and leaves these alone; the build reads both. A row whose advert is already in the
// snapshot is skipped, so the same advert can be hand-added and later pulled without a double page.
const EXTRA_TABLES = new Set(['jobs', 'scholarships', 'jobs-en', 'scholarships-en']);
const linkKey = (row) => String(row && (row.apply_link || row.link) || '').trim().toLowerCase().replace(/\/+$/, '');

async function readExtra(name) {
  let parsed;
  try {
    parsed = JSON.parse(await readFile(path.join(ROOT, 'data', name + '-extra.json'), 'utf8'));
  } catch {
    return [];
  }
  const rows = Array.isArray(parsed) ? parsed : parsed && parsed.rows;
  return Array.isArray(rows) ? rows : [];
}

// Newest first. The synced snapshot arrives sorted newest-first, but the hand-added rows in
// data/<table>-extra.json are appended after that sort, so a plain merge leaves a brand-new
// advert at the bottom of every listing, country page and search result. Sorting after the merge
// puts it where its own date says it belongs. Ties keep the incoming order (Array#sort is stable).
function newestFirst(rows) {
  return rows.slice().sort((a, b) => String((b && b.created_at) || '').localeCompare(String((a && a.created_at) || '')));
}

function mergeExtra(base, extra) {
  if (!extra.length) return base;
  const ids = new Set(base.map((row) => String(row && row.id)));
  const links = new Set(base.map(linkKey).filter(Boolean));
  const merged = base.slice();
  for (const row of extra) {
    if (!row || typeof row !== 'object') continue;
    const id = String(row.id == null ? '' : row.id);
    const link = linkKey(row);
    if (!id || ids.has(id) || (link && links.has(link))) continue;
    ids.add(id);
    if (link) links.add(link);
    merged.push(row);
  }
  return merged;
}

// Fields an advert states in its own words while the database row left them empty
// (data/scholarship-eligibility.json). Applied after the merge and only where the row is empty, so a
// later re-sync cannot drop them and a value the database carries always wins.
async function applyScholarshipEligibility(rows) {
  const map = await readFile(path.join(ROOT, 'data', 'scholarship-eligibility.json'), 'utf8')
    .then((raw) => JSON.parse(raw).scholarships || {})
    .catch(() => ({}));
  for (const row of rows) {
    const fix = map[String(row && row.id)];
    if (!fix) continue;
    const hasCountries = Array.isArray(row.eligible_countries) && row.eligible_countries.filter(Boolean).length;
    if (!hasCountries && Array.isArray(fix.eligible_countries) && fix.eligible_countries.length) {
      row.eligible_countries = fix.eligible_countries.slice();
    }
    if (!row.study_level && fix.study_level) row.study_level = fix.study_level;
  }
  return rows;
}

// Reads data/<name>.json and returns its rows array. Every snapshot is {rows:[...]}; a bare array
// is accepted too so a hand-edited file cannot break the build.
export async function readTable(name) {
  if (cache.has(name)) return cache.get(name);
  const file = path.join(ROOT, 'data', name + '.json');
  let raw;
  try {
    raw = await readFile(file, 'utf8');
  } catch (e) {
    throw new Error('data/' + name + '.json is missing: the build reads its listings from the repo (run scripts/sync-source-data.mjs to fill it from the database).');
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    throw new Error('data/' + name + '.json is not valid JSON: ' + e.message);
  }
  const rows = Array.isArray(parsed) ? parsed : parsed && parsed.rows;
  if (!Array.isArray(rows)) throw new Error('data/' + name + '.json holds no rows array.');
  const all = EXTRA_TABLES.has(name) ? newestFirst(mergeExtra(rows, await readExtra(name))) : rows;
  if (name === 'scholarships') await applyScholarshipEligibility(all);
  cache.set(name, all);
  return all;
}

// Writes the snapshot back in the same shape. No timestamp: a file that changes on every run makes
// every scheduled build commit and redeploy a 3,400-page site for nothing (decision of 13 Dec 2026).
export async function writeTable(name, rows) {
  await writeFile(path.join(ROOT, 'data', name + '.json'), JSON.stringify({ rows }), 'utf8');
  cache.set(name, rows);
}

// Any other data/*.json helper the build already used.
export async function readDataFile(name, fallback = null) {
  try {
    return JSON.parse(await readFile(path.join(ROOT, 'data', name + '.json'), 'utf8'));
  } catch {
    return fallback;
  }
}

// Drops the cache so one process can read a snapshot again after it was rewritten.
export function forget(name) {
  if (name) cache.delete(name); else cache.clear();
}
