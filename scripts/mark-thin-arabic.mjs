// Flags Arabic listing and school pages whose own text is too thin to index.
//
// A listing page carries a lot of shared furniture (breadcrumb, facts, FAQ, related jobs). What
// makes it worth indexing is the words that are not shared with the other listings, so this
// script measures each page against the boilerplate its own page type repeats: 5-word sequences
// that appear on 15% or more of that type are template, everything else counts as the page's own
// text. Pages under 300 own words get "noindex,follow" and leave sitemap.xml.
//
// Runs after the Arabic generators, before the workflow commits. Idempotent.
//
// Usage: node scripts/mark-thin-arabic.mjs [--dry]

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://teachgrant.tech';
const MIN_OWN_WORDS = 300;
const DRY = process.argv.includes('--dry');

async function pagesIn(dirName) {
  const dir = path.join(ROOT, dirName);
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const out = [];
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    const file = path.join(dir, e.name, 'index.html');
    try { out.push({ rel: '/' + dirName + '/' + e.name + '/', file, html: await readFile(file, 'utf8') }); } catch {}
  }
  return out;
}

function tokens(html) {
  let s = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const m = s.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (m) s = m[1];
  s = s.replace(/<[^>]+>/g, ' ');
  return (s.match(/[\p{L}\p{N}]+/gu) || []);
}

function ownWordCount(pages) {
  const df = new Map();
  const gramsPerPage = [];
  for (const p of pages) {
    const w = tokens(p.html);
    const set = new Set();
    for (let i = 0; i + 5 <= w.length; i += 1) set.add(w.slice(i, i + 5).join('\u0001'));
    gramsPerPage.push({ words: w, grams: set });
    for (const g of set) df.set(g, (df.get(g) || 0) + 1);
  }
  const threshold = Math.max(3, Math.floor(pages.length * 0.15));
  const boiler = new Set();
  for (const [g, c] of df) if (c >= threshold) boiler.add(g);
  return gramsPerPage.map(({ words }) => {
    let own = 0;
    for (let i = 0; i < words.length; i += 1) {
      const gram = words.slice(Math.min(i, Math.max(0, words.length - 5)), Math.min(i, Math.max(0, words.length - 5)) + 5).join('\u0001');
      if (!boiler.has(gram)) own += 1;
    }
    return own;
  });
}

function setRobots(html, noindex) {
  const want = noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large';
  if (/<meta\s+name=["']robots["'][^>]*>/i.test(html)) {
    return html.replace(/<meta\s+name=["']robots["'][^>]*>/i, '<meta name="robots" content="' + want + '">');
  }
  return html.replace(/<\/head>/i, '<meta name="robots" content="' + want + '">\n</head>');
}

const blocked = new Set();
// Schools added by hand (data/schools-extra.json) carry a short, sourced introduction and no
// listings yet. They answer a real search today and grow as roles are added, so they stay
// indexable instead of being filed as thin.
const EXTRA_SCHOOLS = new Set(
  ((await readFile(path.join(ROOT, 'data', 'schools-extra.json'), 'utf8').then(JSON.parse).catch(() => ({}))).schools || [])
    .map((school) => '/school/' + school.slug + '/'),
);
// Job pages someone has decided must stay indexable even though their own text is short: live
// adverts with a real deadline whose whole description is a few lines. Kept in one data file so a
// refresh cannot flip them back, and so the decision is visible instead of buried in a run log.
const ALLOW_JOBS = new Set(
  await readFile(path.join(ROOT, 'data', 'index-allow-jobs.json'), 'utf8')
    .then((raw) => (JSON.parse(raw).jobs || []).map((id) => String(id).trim()))
    .catch(() => []),
);
let changed = 0;
for (const type of ['job', 'scholarship', 'school']) {
  const pages = await pagesIn(type);
  const own = ownWordCount(pages);
  pages.forEach(async (p, i) => {});
  for (let i = 0; i < pages.length; i += 1) {
    // School pages are the generator's call alone: one rule, the length of the school's own profile
    // in data/schools-info.json, the same for the Arabic and the English page. Measuring the rendered
    // page here would overrule it, because a school with a full profile can still render few of its
    // own words. Hand-added schools are covered by the same rule.
    if (type === 'school') continue;
    // Job pages are re-measured on every run. The generator alone decides the noindex state of a
    // page that is not a live advert (expired, closed, or a merged stub): those carry no
    // JobPosting and are left exactly as generated. Everything else is measured here, so a page
    // that grows past the line comes back into the index instead of being stuck for good, and the
    // pages listed in data/index-allow-jobs.json stay in regardless of their word count.
    if (type === 'job') {
      if (!/"@type"\s*:\s*"JobPosting"/.test(pages[i].html)) continue;
      const jobId = pages[i].rel.split('/')[2];
      const excluded = /data-tg-excluded=["']egypt["']/i.test(pages[i].html);
      const thin = ALLOW_JOBS.has(jobId) ? false : (excluded || own[i] < MIN_OWN_WORDS);
      if (thin) blocked.add(pages[i].rel);
      const next = setRobots(pages[i].html, thin);
      if (next !== pages[i].html) {
        changed += 1;
        if (!DRY) await writeFile(pages[i].file, next, 'utf8');
      }
      continue;
    }
    // A school page the generator already marked noindex (an empty school) stays that way: the
    // thin pass must not put it back in the index.
    if (/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(pages[i].html)) continue;
    const excluded = /data-tg-excluded=["']egypt["']/i.test(pages[i].html);
    const thin = excluded || own[i] < MIN_OWN_WORDS;
    if (thin) blocked.add(pages[i].rel);
    const next = setRobots(pages[i].html, thin);
    if (next !== pages[i].html) {
      changed += 1;
      if (!DRY) await writeFile(pages[i].file, next, 'utf8');
    }
  }
  console.log(type + ': pages ' + pages.length + ', under ' + MIN_OWN_WORDS + ' own words: ' + own.filter((n) => n < MIN_OWN_WORDS).length);
}

const sitemapPath = path.join(ROOT, 'sitemap.xml');
let sitemap = await readFile(sitemapPath, 'utf8');
let removed = 0;
sitemap = sitemap.replace(/<url>([\s\S]*?)<\/url>\s*/g, (block, inner) => {
  const loc = (inner.match(/<loc>([^<]+)<\/loc>/) || [])[1] || '';
  const rel = loc.slice(SITE.length).split('?')[0];
  if (blocked.has(rel)) { removed += 1; return ''; }
  return block;
});
if (!DRY && removed) await writeFile(sitemapPath, sitemap, 'utf8');
console.log('meta changed: ' + changed + ', sitemap entries removed: ' + removed + ', sitemap URLs now: ' + (sitemap.match(/<loc>/g) || []).length);
