// Keeps the English mirror honest.
//
// Every /en/ detail page is a translation of the Arabic source. The Arabic page is the original
// work, so the translated mirror stays reachable for English visitors but is kept out of the
// index: only the English pages that are written for English readers (home, about, contact,
// privacy, terms, the jobs and scholarships hubs and the schools directory) stay indexable.
// Non-indexable English pages are also dropped from sitemap.xml.
//
// Runs after the English generators, the head optimiser and the schema injector, before the
// workflow commits. Idempotent.
//
// Usage: node scripts/mark-thin-english.mjs [--dry]

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://teachgrant.tech';
const DRY = process.argv.includes('--dry');

// English pages written for English readers, kept indexable.
const KEEP = [
  /^\/en\/$/,
  /^\/en\/about\/$/,
  /^\/en\/contact\/$/,
  /^\/en\/privacy-policy\/$/,
  /^\/en\/terms\/$/,
  /^\/en\/schools\/$/,
  /^\/en\/jobs\/$/,
  /^\/en\/jobs\/[^/]+\/$/,
  /^\/en\/scholarships\/$/,
  /^\/en\/scholarships\/[^/]+\/$/,
];

async function walk(dir, out = []) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

function setRobots(html, noindex) {
  const want = noindex ? 'noindex,follow' : 'index,follow';
  if (/<meta\s+name=["']robots["'][^>]*>/i.test(html)) {
    return html.replace(/<meta\s+name=["']robots["'][^>]*>/i, '<meta name="robots" content="' + want + '">');
  }
  return html.replace(/<\/head>/i, '<meta name="robots" content="' + want + '">\n</head>');
}

const files = await walk(path.join(ROOT, 'en'));
const blocked = new Set();
let changed = 0;
for (const file of files) {
  const rel = '/' + path.relative(ROOT, file).split(path.sep).join('/').replace(/index\.html$/, '');
  const keep = KEEP.some((re) => re.test(rel));
  if (!keep) blocked.add(rel);
  const html = await readFile(file, 'utf8');
  const next = setRobots(html, !keep);
  if (next !== html) { changed += 1; if (!DRY) await writeFile(file, next, 'utf8'); }
}

const sitemapPath = path.join(ROOT, 'sitemap.xml');
let sitemap = await readFile(sitemapPath, 'utf8');
let removed = 0;
sitemap = sitemap.replace(/<url>([\s\S]*?)<\/url>\s*/g, (block, inner) => {
  const loc = (inner.match(/<loc>([^<]+)<\/loc>/) || [])[1] || '';
  if (!loc.startsWith(SITE + '/en/')) return block;
  const rel = loc.slice(SITE.length).split('?')[0];
  if (blocked.has(rel)) { removed += 1; return ''; }
  return block;
});
if (!DRY && removed) await writeFile(sitemapPath, sitemap, 'utf8');
console.log('English pages: ' + files.length + ', kept indexable: ' + (files.length - blocked.size) +
  ', set noindex: ' + blocked.size + ', meta changed: ' + changed +
  ', sitemap entries removed: ' + removed + ', sitemap URLs now: ' + (sitemap.match(/<loc>/g) || []).length);
