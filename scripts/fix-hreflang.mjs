// One hreflang set per page, and only between pages that both exist.
//
// Three things were wrong before this pass. The Arabic hubs carried two alternates for the same
// language plus a second x-default, because the English pass appended its own set without looking
// at what the page already had. The country hubs carried an Arabic alternate with no English one,
// even where the English page existed. And a page whose twin does not exist still claimed one.
//
// The rule here: read the page, work out its twin from the file tree, and write exactly three tags
// — the page's own language, the twin's, and x-default pointing at the Arabic page. A page with no
// twin carries no alternates at all.
//
// Runs after the generators and the thin passes (which decide what is indexable) and before the
// sitemap, which repeats the same pairs. Idempotent.
//
// Usage:  node scripts/fix-hreflang.mjs [--dry]

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://teachgrant.tech';
const DRY = process.argv.includes('--dry');

// The folders that hold pages. Anything else (fonts, icons, assets) is left alone.
const PAGE_DIRS = ['', 'about', 'contact', 'privacy-policy', 'terms', 'services', 'schools', 'jobs', 'scholarships',
  'teacher-tools', 'teacher-supplies', 'success-stories', 'for-schools', 'guides',
  'job', 'scholarship', 'school', 'en'];

async function pages(dir, out = []) {
  let entries;
  try { entries = await readdir(path.join(ROOT, dir), { withFileTypes: true }); } catch { return out; }
  for (const entry of entries) {
    const rel = dir ? dir + '/' + entry.name : entry.name;
    if (entry.isDirectory()) {
      if (entry.name === 'page' && dir === 'jobs') {
        // /jobs/page/N/ is Arabic only: no twin, so the pass removes any alternate it finds.
        const numbered = await readdir(path.join(ROOT, rel), { withFileTypes: true }).catch(() => []);
        for (const sub of numbered) if (sub.isDirectory()) out.push(rel + '/' + sub.name + '/index.html');
        continue;
      }
      if (entry.name === 'subject' || entry.name === 'page') { await pages(rel, out); continue; }
      await pages(rel, out);
    } else if (entry.name === 'index.html') {
      out.push(rel);
    }
  }
  return out;
}

const files = [];
for (const dir of PAGE_DIRS) await pages(dir, files);
// The home page is index.html at the root, not <dir>/index.html: normalise it to '' so it is read
// from the right file instead of being skipped as a missing one.
const unique = [...new Set(files.map((f) => (f === 'index.html' ? '' : f.replace(/\/index\.html$/, ''))))];

// A page is a twin only when it exists, is indexable and is not a forwarding stub.
const meta = new Map();
for (const rel of unique) {
  const html = await readFile(path.join(ROOT, rel, 'index.html'), 'utf8').catch(() => '');
  const noindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);
  const stub = /This (?:page|listing) has moved/.test(html);
  meta.set(rel, { html, usable: Boolean(html) && !noindex && !stub });
}

const twinOf = (rel) => {
  if (rel === 'en') return '';
  if (rel.startsWith('en/')) return rel.slice(3);
  return 'en' + (rel ? '/' + rel : '');
};
const urlOf = (rel) => SITE + '/' + (rel ? rel + '/' : '');

const changes = [];
for (const rel of unique) {
  const self = meta.get(rel);
  if (!self || !self.html) continue;
  const isEn = rel === 'en' || rel.startsWith('en/');
  const twinRel = twinOf(rel);
  const twin = meta.get(twinRel);
  const hasTwin = Boolean(twin && twin.usable);

  const tags = [];
  if (self.usable) {
    const arUrl = isEn ? (hasTwin ? urlOf(twinRel) : '') : urlOf(rel);
    const enUrl = isEn ? urlOf(rel) : (hasTwin ? urlOf(twinRel) : '');
    if (arUrl) tags.push('<link rel="alternate" hreflang="ar" href="' + arUrl + '">');
    if (enUrl) tags.push('<link rel="alternate" hreflang="en" href="' + enUrl + '">');
    if (arUrl) tags.push('<link rel="alternate" hreflang="x-default" href="' + arUrl + '">');
  }

  // Only a page whose alternates are actually wrong gets rewritten: stripping and re-adding the
  // same three tags would touch every page on the site for a whitespace change.
  const current = [...self.html.matchAll(/<link[^>]+rel=["']alternate["'][^>]*hreflang=["']([a-z-]+)["'][^>]*href=["']([^"']+)["'][^>]*>/gi)]
    .map((m) => m[1] + ' ' + m[2]).sort().join('|');
  const wanted = tags.map((tag) => {
    const m = tag.match(/hreflang="([a-z-]+)" href="([^"]+)"/);
    return m[1] + ' ' + m[2];
  }).sort().join('|');
  if (current === wanted) continue;

  const stripped = self.html.replace(/[ \t]*<link[^>]+rel=["']alternate["'][^>]*hreflang=[^>]*>\s*/gi, '');
  const next = tags.length ? stripped.replace(/<\/head>/i, tags.join('') + '</head>') : stripped;
  if (next === self.html) continue;
  changes.push(rel);
  if (!DRY) await writeFile(path.join(ROOT, rel, 'index.html'), next, 'utf8');
}

console.log('hreflang: ' + unique.length + ' pages checked, ' + changes.length + ' rewritten' + (DRY ? ' (dry run)' : '') + '.');
if (changes.length) console.log('  ' + changes.slice(0, 8).join(', ') + (changes.length > 8 ? ', …' : ''));
