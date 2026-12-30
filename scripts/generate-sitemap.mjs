// Regenerates the job / scholarship detail URLs in sitemap.xml from Supabase.
//
// - Static entries (home, about, country pages, ...) are kept exactly as they are.
// - Only "/job.html?id=" and "/scholarship.html?id=" entries are rebuilt.
// - Scholarships follow the same rule as scholarship.html: verified, eligibility
//   confirmed, status "open" and deadline not passed. Anything else would be a
//   soft 404 for Google.
// - If Supabase fails or returns suspiciously little data, the file is left untouched.
//
// Usage:  node scripts/generate-sitemap.mjs
// Test:   SITEMAP_FIXTURE=path/to/data.json node scripts/generate-sitemap.mjs
//         (fixture format: { "jobs": [...], "scholarships": [...] })

import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'node:module';
import { computeCounts } from './lib/counts.mjs';
import { readTable } from './lib/source.mjs';
const TGFilters = createRequire(import.meta.url)('../tg-filters.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITEMAP = path.join(ROOT, 'sitemap.xml');
const SITE = 'https://teachgrant.tech';

// Public (publishable) values, the same ones already shipped in index.html.

const ID_ENTRY = /\/(job|scholarship)\.html\?id=|\/(job|scholarship)\/\d+\//;

function fail(message) {
  console.error('ERROR: ' + message);
  process.exit(1);
}

// Listings come from the repo snapshot, not the database (see scripts/sync-source-data.mjs).
// The projection is kept so the caller asks for the same shape it always did.
async function fetchAll(table, columns = '*') {
  const rows = await readTable(table);
  if (columns === '*') return rows;
  const keys = columns.split(',').map((key) => key.trim()).filter(Boolean);
  return rows.map((row) => Object.fromEntries(keys.map((key) => [key, row[key]])));
}

async function loadData() {
  if (process.env.SITEMAP_FIXTURE) {
    const fixture = JSON.parse(await readFile(process.env.SITEMAP_FIXTURE, 'utf8'));
    return { jobs: fixture.jobs || [], scholarships: fixture.scholarships || [] };
  }
  const [jobs, scholarships] = await Promise.all([
    fetchAll('jobs', 'id,created_at,deadline,location'),
    // country/location are read only for the home page's "countries and destinations" tile.
    fetchAll('scholarships', 'id,created_at,is_verified,eligibility_confirmed,status,deadline,country,location'),
  ]);
  return { jobs, scholarships };
}

function todayLocal() {
  // Match the site's primary audience timezone so deadline visibility does not
  // shift around midnight because GitHub Actions runs in UTC.
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isPublicScholarship(s) {
  if (s.is_verified !== true || s.eligibility_confirmed !== true || s.status !== 'open') return false;
  return !s.deadline || String(s.deadline).slice(0, 10) >= todayLocal();
}

// hreflang alternates live in the sitemap as well as on the page, so a search engine that only
// reads the sitemap still learns that the Arabic and English pages are the same opportunity.
function alternates(arUrl, enUrl) {
  return `<xhtml:link rel="alternate" hreflang="ar" href="${arUrl}"/><xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/><xhtml:link rel="alternate" hreflang="x-default" href="${arUrl}"/>`;
}

function entry(kind, row, priority, enUrl) {
  const id = encodeURIComponent(String(row.id));
  const date = row.created_at ? String(row.created_at).slice(0, 10) : '';
  const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(date) ? `<lastmod>${date}</lastmod>` : '';
  const loc = `${SITE}/${kind}/${id}/`;
  const links = enUrl ? alternates(loc, enUrl) : '';
  return `  <url><loc>${loc}</loc>${links}${lastmod}<changefreq>weekly</changefreq><priority>${priority}</priority></url>`;
}

// The English page for the same listing, listed on its own line with the same alternates.
function englishEntry(kind, id, enUrl, priority) {
  return `  <url><loc>${enUrl}</loc>${alternates(`${SITE}/${kind}/${id}/`, enUrl)}<changefreq>weekly</changefreq><priority>${priority}</priority></url>`;
}

const xml = await readFile(SITEMAP, 'utf8');
// sitemap.xml is now an index; the entries live in the per-type child sitemaps.
const isIndex = /<sitemapindex/.test(xml);
const readChild = async (name) => {
  try { return await readFile(path.join(ROOT, name), 'utf8'); } catch { return ''; }
};
const entries = (source) => source.match(/^[ \t]*<url>[\s\S]*?<\/url>[ \t]*$/gm) || [];
const urlBlocks = entries(isIndex ? await readChild('sitemap-pages.xml') : xml);
if (urlBlocks.length === 0) fail('No <url> entries found in the pages sitemap.');
const oldDetailBlocks = isIndex
  ? entries(await readChild('sitemap-jobs.xml')).concat(entries(await readChild('sitemap-scholarships.xml')))
  : urlBlocks;

// Detail templates without an id are not individual opportunities and should not be indexed.
const TEMPLATE_ENTRY = /<loc>https:\/\/teachgrant\.tech\/(?:en\/)?(?:job|scholarship)\.html<\/loc>/;
// School pages are rebuilt from the generated folders below, so old copies are dropped here.
const SCHOOL_ENTRY = /<loc>https:\/\/teachgrant\.tech\/(?:en\/)?schools?\//;
// Merged ids keep a forwarding page for old links but must never be listed here.
const REDIRECTS = await readFile(path.join(ROOT, 'data', 'redirects.json'), 'utf8')
  .then((raw) => JSON.parse(raw)).catch(() => ({}));
const redirectPaths = Object.entries(REDIRECTS)
  .filter(([kind]) => kind === 'job' || kind === 'scholarship')
  .flatMap(([kind, map]) => Object.keys(map || {}).map((id) => '/' + kind + '/' + String(id).trim() + '/'));
const isRedirect = (block) => redirectPaths.some((p) => block.includes(p));
// Hub URLs are rebuilt from the folders below, so a copy already in the file is dropped here.
const HUB_ENTRY = /<loc>https:\/\/teachgrant\.tech\/jobs\/[a-z-]+\/<\/loc>/;
const guideEntry = /<loc>https:\/\/teachgrant\.tech\/guides\//;
const staticCandidates = urlBlocks.filter((b) => !ID_ENTRY.test(b) && !TEMPLATE_ENTRY.test(b) && !SCHOOL_ENTRY.test(b) && !HUB_ENTRY.test(b) && !guideEntry.test(b) && !isRedirect(b));
const oldIdCount = oldDetailBlocks.filter((b) => ID_ENTRY.test(b)).length;

const { jobs, scholarships } = await loadData();
const mergedIds = (kind) => new Set(Object.keys(REDIRECTS[kind] || {}).map((id) => String(id)));
const mergedJobIds = mergedIds('jobs');
const mergedScholarshipIds = mergedIds('scholarships');
const publicScholarships = scholarships.filter(isPublicScholarship).filter((s) => !mergedScholarshipIds.has(String(s.id)));
// Closed jobs (deadline before today) keep their page but leave the sitemap. No deadline means open.
// Merged ids forward to their survivor, so they never get their own sitemap entry.
const openJobs = jobs.filter((j) => !mergedJobIds.has(String(j.id))).filter((j) => !j.deadline || String(j.deadline).slice(0, 10) >= todayLocal());

// A page goes into the sitemap only when the page itself is indexable. The thin-content pass
// writes noindex,follow into every page it keeps out of the index, so reading the page's own
// robots tag keeps the sitemap in step with that decision whatever order the pipeline runs in
// (the previous behaviour listed pages the site had already told Google to ignore).
async function isIndexable(rel) {
  try {
    const html = await readFile(path.join(ROOT, rel, 'index.html'), 'utf8');
    return !/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);
  } catch {
    return false;
  }
}

async function indexableDirs(dirName) {
  const names = await listSchools(path.join(ROOT, dirName));
  const keep = [];
  for (const name of names) {
    if (await isIndexable(dirName + '/' + name)) keep.push(name);
  }
  return keep;
}

// School pages come from the folders the page generator just wrote, so the sitemap can never
// list a school page that does not exist.
async function listSchools(base) {
  try {
    const names = await readdir(base, { withFileTypes: true });
    return names.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  } catch {
    return [];
  }
}
// Detail pages are listed only when the page generator actually wrote them, so the sitemap can
// never point at a /job/<id>/ that does not exist (job 590 was listed while its page was missing).
const jobPages = await indexableDirs('job');
const scholarshipPages = await indexableDirs('scholarship');
const hasPage = (dirs) => (dirs.length ? (id) => dirs.includes(String(id)) : () => true);
const arSchools = await indexableDirs('school');
// Country hubs (/jobs/<country>/) are folders the page generator writes; they are listed from
// the folder list so the sitemap follows the site instead of the previous copy of itself.
const jobHubs = await indexableDirs('jobs');
const enSchools = await indexableDirs('en/school');
// English scholarship pages come from the folders scripts/generate-english-scholarships.mjs wrote,
// so the sitemap can only list pages that actually exist.
const enScholarships = await indexableDirs('en/scholarship');
const enJobs = await indexableDirs('en/job');
// Crawlable pagination for the all-jobs listing (scripts/generate-job-pagination.mjs). The hub
// itself only links twelve cards before the client-side loader takes over, so these pages are the
// path a crawler follows into the long tail; each one is listed from its own folder.
const paginationPages = (await readdir(path.join(ROOT, 'jobs', 'page'), { withFileTypes: true }).catch(() => []))
  .filter((entry) => entry.isDirectory() && /^\d+$/.test(entry.name))
  .map((entry) => Number(entry.name))
  .sort((a, b) => a - b);
const paginationUrls = [];
for (const n of paginationPages) {
  if (!(await isIndexable('jobs/page/' + n))) continue;
  paginationUrls.push('  <url><loc>' + SITE + '/jobs/page/' + n + '/</loc><changefreq>weekly</changefreq><priority>0.5</priority></url>');
}
const enScholarshipSet = new Set(enScholarships);
const enJobSet = new Set(enJobs);
const hubUrls = jobHubs.map((slug) => '  <url><loc>' + SITE + '/jobs/' + slug + '/</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>');
// A hub is listed only when the hub page itself is indexable. The English mirror is noindex by
// policy, so its hub must not sit in the sitemap while its detail pages are all excluded.
// School slugs whose page is only a meta-refresh forward to the real slug. They answer 200 with
// 'This page has moved', so they must never be listed: the target is the page Google should keep.
const FORWARDING_SCHOOLS = new Set([
  'charles-p-guy-graines-d-elite-priv', 'cole-al-jabr', 'cole-fran-aise-internationale-de-casablanca',
  'groupe-scolaire-ren-descartes', 'india-international-school', 'lyc-e-fran-ais-l-on-l-africain-de-bourgogne',
  'lyc-e-fran-ais-sophie-germain', 'lyc-e-gustave-flaubert', 'lyc-e-l-on-l-africain',
  'lyc-e-libanais-francophone-priv-meydan',
]);

const schoolUrls = [
  ...(await isIndexable('schools') ? ['  <url><loc>' + SITE + '/schools/</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>'] : []),
  ...arSchools.filter((slug) => !FORWARDING_SCHOOLS.has(slug)).map((slug) => '  <url><loc>' + SITE + '/school/' + slug + '/</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>'),
  ...(await isIndexable('en/schools') ? ['  <url><loc>' + SITE + '/en/schools/</loc><changefreq>weekly</changefreq><priority>0.4</priority></url>'] : []),
  ...enSchools.filter((slug) => !FORWARDING_SCHOOLS.has(slug)).map((slug) => '  <url><loc>' + SITE + '/en/school/' + slug + '/</loc><changefreq>weekly</changefreq><priority>0.4</priority></url>'),
];

// Guide pages are hand-written HTML, so they are listed from their folders with the page's own
// last-modified date. They get a sitemap of their own: a small, rarely changing file Google can
// read on its own schedule instead of waiting behind 1,271 job URLs.
//
// The date comes from the page's own Article schema (dateModified, then datePublished), which is
// written for each guide when it is created. The article:modified_time / article:published_time
// meta tags are only the fallback: a new guide copied from another guide's template used to keep
// the template's meta dates, which put the template's date into the sitemap (AUC, published
// 2026-12-30, was listed as 2026-12-24).
const guideSlugs = await indexableDirs('guides');
const guideUrls = [];
for (const slug of guideSlugs) {
  let lastmod = '';
  try {
    const html = await readFile(path.join(ROOT, 'guides', slug, 'index.html'), 'utf8');
    const schema = html.match(/"dateModified"\s*:\s*"([\d]{4}-[\d]{2}-[\d]{2})"/)
      || html.match(/"datePublished"\s*:\s*"([\d]{4}-[\d]{2}-[\d]{2})"/);
    const meta = html.match(/<meta property="article:modified_time" content="([\d-]{10})"/)
      || html.match(/<meta property="article:published_time" content="([\d-]{10})"/);
    const date = (schema && schema[1]) || (meta && meta[1]) || '';
    if (date) lastmod = '<lastmod>' + date + '</lastmod>';
  } catch {}
  guideUrls.push('  <url><loc>' + SITE + '/guides/' + slug + '/' + '</loc>' + lastmod + '<changefreq>monthly</changefreq><priority>0.7</priority></url>');
}
const guideHubUrl = '  <url><loc>' + SITE + '/guides/</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>';

// A detail page is listed only when the page itself is indexable: the thin-content pass writes
// noindex into a page it keeps out of the index, and an expired or thin advert must leave the
// sitemap with it (job 1263 was listed while its own page said noindex).
const indexableJobIds = new Set(await indexableDirs('job'));
const indexableScholarshipIds = new Set(await indexableDirs('scholarship'));
const listedJobs = openJobs.filter((j) => hasPage(jobPages)(j.id) && indexableJobIds.has(String(j.id)));
const listedScholarships = publicScholarships.filter((s) => hasPage(scholarshipPages)(s.id) && indexableScholarshipIds.has(String(s.id)));
// Upcoming opportunities with a real detail page built from a stored record (the "coming soon"
// path used by #57 and #73) are useful and indexable, so they belong in the sitemap even though
// they must never appear as open now. A stored record is listed only when its own page exists,
// is indexable, is not merged into another listing, and its deadline has not passed.
const upcomingDetailScholarships = [];
for (const name of await readdir(path.join(ROOT, 'data'))) {
  if (!/^scholarship-\d+-detail\.json$/.test(name)) continue;
  try {
    const row = JSON.parse(await readFile(path.join(ROOT, 'data', name), 'utf8'));
    if (!row || row.status !== 'upcoming' || row.is_verified !== true || row.eligibility_confirmed !== true) continue;
    if (!row.deadline || String(row.deadline).slice(0, 10) < todayLocal()) continue;
    if (mergedScholarshipIds.has(String(row.id))) continue;
    if (publicScholarships.some((s) => String(s.id) === String(row.id))) continue;
    if (!indexableScholarshipIds.has(String(row.id))) continue;
    upcomingDetailScholarships.push(row);
  } catch {}
}
if (upcomingDetailScholarships.length) {
  listedScholarships.push(...upcomingDetailScholarships);
  console.log('Upcoming detail pages added to the scholarship sitemap: ' + upcomingDetailScholarships.map((r) => r.id).join(', '));
}
const newIdCount = listedJobs.length + listedScholarships.length + enScholarships.length + enJobs.length;
if (newIdCount === 0) fail('Supabase returned no jobs and no scholarships; leaving sitemap.xml untouched.');
if (oldIdCount >= 20 && newIdCount < oldIdCount * 0.5) {
  fail(`Only ${newIdCount} detail URLs came back (sitemap had ${oldIdCount}); refusing to shrink by more than half.`);
}

// A child sitemap must be a urlset regardless of the previous generation's format.
const header = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">';
const staticBlocks = new Map();
for (const block of staticCandidates) {
  const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  if (!loc?.startsWith(SITE + '/')) continue;
  const rel = loc.slice(SITE.length + 1).replace(/\/$/, '');
  if (!/^(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(rel) || !(await isIndexable(rel))) continue;
  staticBlocks.set(loc, block.replace(/\s+$/, ''));
}
// English pages: the mirror is indexable again (decision of 22 Dec 2026), so its static pages and
// its country and subject hubs are listed from the folders that hold them, not from the previous
// sitemap. The detail pages below are enumerated from their own folders already.
const EN_STATIC = ['', 'about', 'contact', 'privacy-policy', 'terms', 'services', 'schools', 'jobs', 'scholarships', 'teacher-tools'];
const enStaticUrls = [];
for (const rel of EN_STATIC) {
  if (!(await isIndexable('en' + (rel ? '/' + rel : '')))) continue;
  enStaticUrls.push('  <url><loc>' + SITE + '/en/' + (rel ? rel + '/' : '') + '</loc><changefreq>weekly</changefreq><priority>' + (rel ? '0.6' : '0.8') + '</priority></url>');
}
const enHubUrls = [
  ...(await indexableDirs('en/jobs')).filter((slug) => slug !== 'subject')
    .map((slug) => '  <url><loc>' + SITE + '/en/jobs/' + slug + '/</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>'),
  ...(await indexableDirs('en/jobs/subject'))
    .map((slug) => '  <url><loc>' + SITE + '/en/jobs/subject/' + slug + '/</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>'),
];
const seenLocs = new Set();
// Crawl order: the hand-written and hub pages first, the 44 paginated listing pages last.
const pageBlocks = [...staticBlocks.values(), ...hubUrls, ...enStaticUrls, ...enHubUrls, ...paginationUrls].filter((block) => {
  const loc = (block.match(/<loc>([^<]+)<\/loc>/) || [])[1];
  if (!loc || seenLocs.has(loc)) return false;
  seenLocs.add(loc);
  return true;
});
const jobBlocks = [
  ...listedJobs.map((j) => entry('job', j, '0.8', enJobSet.has(String(j.id)) ? SITE + '/en/job/' + String(j.id) + '/' : '')),
  ...listedJobs.filter((j) => enJobSet.has(String(j.id))).map((j) => englishEntry('job', String(j.id), SITE + '/en/job/' + String(j.id) + '/', '0.7')),
];
const scholarshipBlocks = [
  ...listedScholarships.map((s) => entry('scholarship', s, '0.8', enScholarshipSet.has(String(s.id)) ? SITE + '/en/scholarship/' + String(s.id) + '/' : '')),
  ...listedScholarships.filter((s) => enScholarshipSet.has(String(s.id))).map((s) => englishEntry('scholarship', String(s.id), SITE + '/en/scholarship/' + String(s.id) + '/', '0.7')),
];

// One source for every place the same number is printed: the Arabic home, the English home and the
// sitemaps all take the count from the list the sitemaps actually carry, so the three can no longer
// drift apart (they read 1,278 / 1,247 / 1,279 on 22 Dec 2026).
const fmtCount = (n) => Number(n).toLocaleString('en-US');
// "Countries / destinations" counts every place the site lists something in, jobs and scholarships
// together, which is what the label says. Counting jobs alone dropped the tile from 29 to 10.
const homeCountries = new Set();
// Same resolver the pages use (tg-filters.js countryOf), over every open listing the homepage shows,
// so the static counter equals the number the browser renders.
const countryKey = (row) => String(TGFilters.countryOf((row && (row.location || row.country)) || '') || '').trim();
for (const row of openJobs) { const key = countryKey(row); if (key) homeCountries.add(key); }
for (const row of publicScholarships) { const key = countryKey(row); if (key) homeCountries.add(key); }
// The job figure on the home pages is the number of indexable job pages, the same set this script
// lists below, so the counter and the sitemap cannot disagree (they read 1,349 and 1,347 on 28 Dec).
const SITE_COUNTS = await computeCounts(ROOT);
async function writeHomeCounts() {
  // Counters describe every open listing the site actually shows, so a page marked noindex for thin
  // copy still counts: the homepage lists it as a card. The sitemap keeps its own indexable subset.
  const jobN = SITE_COUNTS.ar.total, schN = publicScholarships.length, countryN = homeCountries.size;
  const writes = [];
  const arFile = path.join(ROOT, 'index.html');
  const enFile = path.join(ROOT, 'en', 'index.html');
  let ar = await readFile(arFile, 'utf8');
  const arNext = ar
    .replace(/<!--TG_SSR:tgStatJobs-->[\s\S]*?<!--\/TG_SSR:tgStatJobs-->/, '<!--TG_SSR:tgStatJobs-->' + fmtCount(jobN) + '<!--/TG_SSR:tgStatJobs-->')
    .replace(/<!--TG_SSR:tgStatScholarships-->[\s\S]*?<!--\/TG_SSR:tgStatScholarships-->/, '<!--TG_SSR:tgStatScholarships-->' + fmtCount(schN) + '<!--/TG_SSR:tgStatScholarships-->')
    .replace(/<!--TG_SSR:tgStatCountries-->[\s\S]*?<!--\/TG_SSR:tgStatCountries-->/, '<!--TG_SSR:tgStatCountries-->' + fmtCount(countryN) + '<!--/TG_SSR:tgStatCountries-->')
    .replace(/(عرض \d+ من أصل )[\d,]+( وظيفة)/, '$1' + fmtCount(jobN) + '$2')
    .replace(/(عرض \d+ من أصل )[\d,]+( منحة)/, '$1' + fmtCount(schN) + '$2')
    .replace(/<!--TG_SSR:tgMapJobs-->[\s\S]*?<!--\/TG_SSR:tgMapJobs-->/, '<!--TG_SSR:tgMapJobs-->' + fmtCount(jobN) + '<!--/TG_SSR:tgMapJobs-->')
    .replace(/<!--TG_SSR:tgMapJobsM-->[\s\S]*?<!--\/TG_SSR:tgMapJobsM-->/, '<!--TG_SSR:tgMapJobsM-->' + fmtCount(jobN) + '<!--/TG_SSR:tgMapJobsM-->')
    .replace(/<!--TG_SSR:tgMapScholarships-->[\s\S]*?<!--\/TG_SSR:tgMapScholarships-->/, '<!--TG_SSR:tgMapScholarships-->' + fmtCount(schN) + '<!--/TG_SSR:tgMapScholarships-->')
    .replace(/<!--TG_SSR:tgMapScholarshipsM-->[\s\S]*?<!--\/TG_SSR:tgMapScholarshipsM-->/, '<!--TG_SSR:tgMapScholarshipsM-->' + fmtCount(schN) + '<!--/TG_SSR:tgMapScholarshipsM-->');
  if (arNext !== ar) writes.push([arFile, arNext]);
  let en = await readFile(enFile, 'utf8');
  const enNext = en
    .replace(/(<strong id="tgStatJobs">)[\s\S]*?(<\/strong>)/, '$1' + fmtCount(jobN) + '$2')
    .replace(/(<strong id="tgStatScholarships">)[\s\S]*?(<\/strong>)/, '$1' + fmtCount(schN) + '$2')
    .replace(/(<strong id="tgStatCountries">)[\s\S]*?(<\/strong>)/, '$1' + fmtCount(countryN) + '$2')
    .replace(/(Showing \d+ of )[\d,]+( jobs)/, '$1' + fmtCount(jobN) + '$2')
    .replace(/(Showing \d+ of )[\d,]+( scholarships)/, '$1' + fmtCount(schN) + '$2');
  if (enNext !== en) writes.push([enFile, enNext]);
  for (const [file, html] of writes) await writeFile(file, html, 'utf8');
  console.log('Home counters: ' + fmtCount(jobN) + ' jobs, ' + fmtCount(schN) + ' scholarships, ' + countryN + ' countries (' + writes.length + ' file(s) updated).');
}
await writeHomeCounts();

const childFile = (blocks) => header + '\n' + blocks.join('\n') + '\n</urlset>\n';
// Order is the crawl hint: the small hand-written and hub pages come first and the 2,500 job
// URLs last, so Google reads the pages that carry the site's structure before the long tail.
const children = {
  'sitemap-guides.xml': [guideHubUrl, ...guideUrls],
  'sitemap-pages.xml': pageBlocks,
  'sitemap-schools.xml': schoolUrls,
  'sitemap-scholarships.xml': scholarshipBlocks,
  'sitemap-jobs.xml': jobBlocks,
};
const indexXml = '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  Object.keys(children).map((name) => '  <sitemap><loc>' + SITE + '/' + name + '</loc><lastmod>' + todayLocal() + '</lastmod></sitemap>').join('\n') +
  '\n</sitemapindex>\n';

let changed = false;
for (const [name, blocks] of Object.entries(children)) {
  const file = path.join(ROOT, name);
  const next = childFile(blocks);
  const prev = await readFile(file, 'utf8').catch(() => '');
  if (prev !== next) { await writeFile(file, next, 'utf8'); changed = true; }
}
if (xml !== indexXml) { await writeFile(SITEMAP, indexXml, 'utf8'); changed = true; }

if (!changed) {
  console.log('sitemaps are already up to date.');
} else {
  console.log(
    'sitemaps updated: ' + pageBlocks.length + ' pages, ' + jobBlocks.length + ' job URLs, ' + schoolUrls.length + ' schools, ' + scholarshipBlocks.length + ' scholarships, ' + (guideUrls.length + 1) + ' guide URLs.',
  );
}
