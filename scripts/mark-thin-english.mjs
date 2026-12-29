// Keeps the English mirror's robots tags in one place.
//
// The English mirror was kept out of the index for months (the AdSense review read it as thin
// next to the Arabic pages). On 22 Dec 2026 the site owner reversed that: the English pages are
// indexed again, Arabic and English side by side, each with its own canonical and its reciprocal
// hreflang. This pass now writes index,follow onto every English page instead of noindex, so a
// page can never be left behind with a stale directive, and a partial run cannot quietly put the
// mirror back out of the index.
//
// The two files at the root of /en/ are not pages: job.html and scholarship.html are the client
// side templates that fill themselves from the database, so they keep noindex,follow.
//
// School slugs that changed and merged job listings keep a forwarding page at the old address
// ("This page has moved" / "This listing has moved"):
// a canonical to the live school page plus an instant meta refresh. Those are duplicate
// forwarding stubs, not content, so they stay noindex,follow even though every real English
// page is now indexable. Real school pages are not decided here: each one copies the robots
// directive of its Arabic twin, so the school index rule (the 300-word profile in
// data/schools-info.json) is the same in both languages.
//
// Runs after the English generators, the head optimiser and the schema injector, before the
// workflow commits. Idempotent.
//
// Usage: node scripts/mark-thin-english.mjs [--dry]

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');

// Pages that must stay out of the index: the empty client-side templates at /en/ root.
const KEEP_NOINDEX = new Set(['/en/job.html', '/en/scholarship.html']);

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
  const want = noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large';
  if (/<meta\s+name=["']robots["'][^>]*>/i.test(html)) {
    return html.replace(/<meta\s+name=["']robots["'][^>]*>/i, '<meta name="robots" content="' + want + '">');
  }
  return html.replace(/<\/head>/i, '<meta name="robots" content="' + want + '">\n</head>');
}

const files = await walk(path.join(ROOT, 'en'));
const translationData = JSON.parse(await readFile(path.join(ROOT, 'data', 'translations.json'), 'utf8'));
const translatedJobs = translationData.jobs || {};
const translatedScholarships = translationData.scholarships || {};
let changed = 0;
let indexed = 0;
let kept = 0;
let forwarding = 0;
let thinNoindex = 0;
for (const file of files) {
  const rel = '/' + path.relative(ROOT, file).split(path.sep).join('/');
  const html = await readFile(file, 'utf8');
  const isForwarding = /This (?:page|listing) has moved/.test(html);
  const jobPair = /^\/en\/job\/(\d+)\/index\.html$/.exec(rel);
  const scholarshipPair = /^\/en\/scholarship\/(\d+)\/index\.html$/.exec(rel);
  const translation = jobPair
    ? (translatedJobs[jobPair[1]] || {})
    : scholarshipPair ? (translatedScholarships[scholarshipPair[1]] || {}) : {};
  // A title and a short card summary alone are not enough for an indexable detail page.
  // Keep the English URL available to visitors, but leave it out of Google's index until
  // a verified English description or requirements section exists.
  const thinEnglishDetail = Boolean(jobPair || scholarshipPair) &&
    !String(translation.description_en || '').trim() &&
    !String(translation.requirements_en || '').trim();
  // A scholarship that has closed is out of the index in both languages: the English page follows
  // whatever the Arabic page of the same id says, so the two can never disagree.
  let closedScholarship = false;
  if (scholarshipPair) {
    try {
      const ar = await readFile(path.join(ROOT, 'scholarship', scholarshipPair[1], 'index.html'), 'utf8');
      closedScholarship = /<meta\s+name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(ar);
    } catch { /* No Arabic page: leave the English one indexed. */ }
  }
  // A school page is one rule in both languages: the Arabic page of the same slug carries the
  // decision the generator made from the profile in data/schools-info.json (300 words or more),
  // and the English page follows it instead of being indexed on its own. A merged-away slug is a
  // forwarding stub on both sides, so it stays out of the index here too.
  let schoolMirror = null;
  const schoolPair = /^\/en\/school\/([^/]+)\/index\.html$/.exec(rel);
  if (schoolPair) {
    try {
      const ar = await readFile(path.join(ROOT, 'school', schoolPair[1], 'index.html'), 'utf8');
      const arRobots = /<meta\s+name=["']robots["'][^>]*content=["']([^"']*)["']/i.exec(ar);
      if (arRobots) schoolMirror = /noindex/i.test(arRobots[1]);
    } catch { /* No Arabic twin: leave the page as it is. */ }
  }
  const noindex = KEEP_NOINDEX.has(rel) || isForwarding || closedScholarship || thinEnglishDetail ||
    schoolMirror === true;
  if (noindex) kept += 1; else indexed += 1;
  if (isForwarding) forwarding += 1;
  if (thinEnglishDetail) thinNoindex += 1;
  if (schoolMirror === true && !isForwarding) thinNoindex += 1;
  const next = setRobots(html, noindex);
  if (next !== html) { changed += 1; if (!DRY) await writeFile(file, next, 'utf8'); }
}
console.log('English pages: ' + files.length + ', set indexable: ' + indexed +
  ', kept noindex (templates, forwarding stubs and thin detail pages): ' + kept +
  ' (forwarding stubs: ' + forwarding + ', thin detail pages: ' + thinNoindex +
  '), meta changed: ' + changed);

// The Arabic pages keep the reciprocal hreflang="en" alternate now that the English page is
// indexable again. The generators write it on the pages they build; this pass restores it on the
// hand-written hub pages that only link to /en/ from their language switch.
const PAIRS = [
  ['index.html', 'en/index.html'],
  ['about/index.html', 'en/about/index.html'],
  ['contact/index.html', 'en/contact/index.html'],
  ['privacy-policy/index.html', 'en/privacy-policy/index.html'],
  ['terms/index.html', 'en/terms/index.html'],
  ['services/index.html', 'en/services/index.html'],
  ['schools/index.html', 'en/schools/index.html'],
  ['jobs/index.html', 'en/jobs/index.html'],
  ['scholarships/index.html', 'en/scholarships/index.html'],
];
const SITE = 'https://teachgrant.tech';
let hrefFixed = 0;
for (const [arRel, enRel] of PAIRS) {
  const arFile = path.join(ROOT, arRel);
  let html;
  try { html = await readFile(arFile, 'utf8'); } catch { continue; }
  if (/hreflang="en"/i.test(html)) continue;
  const arUrl = SITE + '/' + arRel.replace(/index\.html$/, '');
  const enUrl = SITE + '/' + enRel.replace(/index\.html$/, '');
  const tag = '<link rel="alternate" hreflang="ar" href="' + arUrl + '"><link rel="alternate" hreflang="en" href="' + enUrl + '"><link rel="alternate" hreflang="x-default" href="' + arUrl + '">';
  const next = html.replace(/<\/head>/i, tag + '</head>');
  if (next !== html) { hrefFixed += 1; if (!DRY) await writeFile(arFile, next, 'utf8'); }
}
console.log('Arabic hub pages given their English hreflang alternate: ' + hrefFixed);
