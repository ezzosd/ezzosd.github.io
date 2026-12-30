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
  cache.set(name, rows);
  return rows;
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
