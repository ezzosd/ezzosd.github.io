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

// The whole English mirror stays out of the index: it is a translation of the Arabic source, and
// the Arabic page is the original work. English pages remain live and reachable, never indexed.
// The English mirror is out of the index, with one exception: the job hubs. They carry their own
// English copy (country and subject introductions, counts, cards from the schools' adverts) and
// they answer the English searches this site already gets, so they are indexed while the
// translated listing pages stay reachable-but-noindex.
const KEEP = [
  /^\/en\/jobs\/$/,
  /^\/en\/jobs\/[a-z-]+\/$/,
  /^\/en\/jobs\/subject\/$/,
  /^\/en\/jobs\/subject\/[a-z-]+\/$/,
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

// With the English mirror out of the index, the Arabic pages must not advertise it as an
// hreflang alternate: an alternate pointing at a noindex URL is a conflicting signal. The
// English pages themselves stay reachable and keep their own canonical.
async function walkAr(dir, out = []) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name === 'en' || e.name === 'preview' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walkAr(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
let hrefFixed = 0;
for (const file of await walkAr(ROOT)) {
  const html = await readFile(file, 'utf8');
  if (!html.includes('hreflang="en"')) continue;
  const next = html.replace(/[ \t]*<link[^>]*hreflang="en"[^>]*>\s*/gi, '');
  if (next !== html) { hrefFixed += 1; if (!DRY) await writeFile(file, next, 'utf8'); }
}
console.log('Arabic pages with an English hreflang alternate removed: ' + hrefFixed);

// The sitemap carries the same alternates inside each Arabic <url>; drop the English ones there
// too so the sitemap and the pages agree.
let smAlternates = 0;
{
  const sitemapFile = path.join(ROOT, 'sitemap.xml');
  const xml = await readFile(sitemapFile, 'utf8');
  const next = xml.replace(/<xhtml:link[^>]*hreflang="en"[^>]*\/>/g, '');
  if (next !== xml) { smAlternates = (xml.match(/hreflang="en"/g) || []).length; if (!DRY) await writeFile(sitemapFile, next, 'utf8'); }
}
console.log('Sitemap English alternates removed: ' + smAlternates);
