// Arabic copy fixes that must survive every rebuild.
//
// Two things the audit found on 22 Dec 2026 and the owner asked to fix:
//  1. The footer's country links still said "وظائف معلمين في الإمارات 2026" while every page title
//     says 2027. The year is written here, so a new footer copy cannot bring the old one back.
//  2. The brand line "More Learning. Brighter Futures." sat in Arabic pages (footer and the hub
//     eyebrow), leaving an English word inside an Arabic list. Arabic pages get the Arabic line;
//     the English pages keep the English one.
//
// Walks the Arabic pages only (/en/ is left alone) and is idempotent.
//
// Usage: node scripts/fix-arabic-copy.mjs [--dry]

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');

const TAGLINE_EN = 'More Learning. Brighter Futures.';
const TAGLINE_AR = 'تعلّم أكثر. مستقبل أكثر إشراقًا.';
// "وظائف معلمين في <country> 2026" -> 2027, whatever the country word is.
const YEAR_RE = /(وظائف معلمين في [^<]{0,40}?) 2026/g;

async function walk(dir, out = []) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name === 'en' || e.name === 'preview' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = await walk(ROOT);
let yearFixed = 0;
let taglineFixed = 0;
for (const file of files) {
  const html = await readFile(file, 'utf8');
  let next = html;
  const years = (next.match(YEAR_RE) || []).length;
  if (years) next = next.replace(YEAR_RE, '$1 2027');
  let taglines = 0;
  if (next.includes(TAGLINE_EN)) {
    taglines = next.split(TAGLINE_EN).length - 1;
    next = next.split(TAGLINE_EN).join(TAGLINE_AR);
  }
  if (next === html) continue;
  if (years) yearFixed += 1;
  if (taglines) taglineFixed += 1;
  if (!DRY) await writeFile(file, next, 'utf8');
}
console.log('Arabic pages: ' + files.length + ', footer years moved to 2027: ' + yearFixed +
  ', brand line Arabised: ' + taglineFixed);
