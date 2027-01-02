// Builds the files the listing hubs read in the browser.
//
//   data/idx/jobs.json               one compact record per listing, no description
//   data/cards/jobs/<country>/<n>.json   60 card records per file, one folder per country
//   data/cards/jobs/all/<n>.json         the same cards in one global order
//   data/idx/scholarships.json       the scholarship list (207 rows, the fields its page filters on)
//
// It runs at the END of the build, after the thin-content passes and the sitemap, because the set it
// writes is the set the page counts: a listing is in these files only when its page is indexable.
// That is the rule scripts/lib/counts.mjs uses for every number the site prints, so the heading, the
// counter and "عرض المزيد" on /jobs/ are three views of one list instead of three different totals.
//
// Listings whose page is noindexed keep their page and stay reachable; they are simply not offered
// in the hub, exactly as they are not offered in the sitemap.
//
// Usage: node scripts/generate-client-data.mjs

import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readTable } from './lib/source.mjs';
import { isoCountry } from './lib/country-iso.mjs';
import { openIndexableJobIds } from './lib/counts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHUNK = 60;
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clean = (d) => String(d || '').replace(/<!--TG_JOB_META:[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
const snippet = (value) => clean(value).slice(0, 150);
const FEATURED_BADGE = '<span class="tg-feat" style="display:inline-block;background:#d9a441;color:#172b43;font-weight:800;font-size:12px;line-height:1;padding:5px 10px;border-radius:999px;margin-inline-start:8px;vertical-align:middle">إعلان مميز</span>';

const readJson = (name, fallback = {}) => readFile(path.join(ROOT, 'data', name + '.json'), 'utf8').then(JSON.parse).catch(() => fallback);

// Same rule as scripts/lib/counts.mjs: a page counts when it exists and does not carry noindex, and
// a forwarding stub is not a page a visitor can read.
async function indexablePages(dir) {
  const out = new Set();
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const entry of entries) {
    if (!entry.isDirectory() || !/^\d+$/.test(entry.name)) continue;
    let html;
    try { html = await readFile(path.join(dir, entry.name, 'index.html'), 'utf8'); } catch { continue; }
    if (/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html)) continue;
    if (/This (?:page|listing) has moved/.test(html)) continue;
    out.add(entry.name);
  }
  return out;
}

function metaOf(value) {
  const m = /<!--TG_JOB_META:([A-Za-z0-9+/=]+)-->/.exec(String(value || ''));
  if (!m) return {};
  try { return JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')); } catch { return {}; }
}
const isFeatured = (row) => { const v = metaOf(row.description).featured; return v === true || v === 'true'; };
const featuredFirst = (list) => list.filter(isFeatured).concat(list.filter((row) => !isFeatured(row)));
const countryKeyOf = (location) => (isoCountry(location) || 'xx').toLowerCase();

const jobCard = (job) => {
  const s = snippet(job.description);
  return '<article class="card"><h2><a class="scholarship-title" href="/job/' + encodeURIComponent(job.id) + '/">' + esc(job.title || 'وظيفة تعليمية') + '</a>' + (isFeatured(job) ? FEATURED_BADGE : '') + '</h2><div class="muted">' + esc(job.company || 'الجهة المعلنة') + '</div><div class="tags"><span class="tag">' + esc(job.location || 'غير محدد') + '</span>' + (job.type ? '<span class="tag">' + esc(job.type) + '</span>' : '') + '</div>' + (s ? '<p class="muted">' + esc(s) + '…</p>' : '') + '<a class="apply" href="/job/' + encodeURIComponent(job.id) + '/">عرض تفاصيل الوظيفة ←</a></article>';
};

async function writeChunks(dir, records, size) {
  await mkdir(dir, { recursive: true });
  const files = Math.ceil(records.length / size);
  for (let n = 0; n < files; n += 1) {
    await writeFile(path.join(dir, (n + 1) + '.json'), JSON.stringify({ rows: records.slice(n * size, (n + 1) * size) }), 'utf8');
  }
  // A country that shrank must not leave its old last chunk behind, or the hub would keep drawing
  // cards for listings that are no longer offered.
  for (let n = files + 1; ; n += 1) {
    try { await rm(path.join(dir, n + '.json')); } catch { break; }
  }
  return files;
}

async function inject(file, id, html) {
  const full = path.join(ROOT, file);
  const source = await readFile(full, 'utf8');
  const open = '<!--TG_SSR:' + id + '-->', close = '<!--/TG_SSR:' + id + '-->';
  const start = source.indexOf(open), end = source.indexOf(close);
  if (start < 0 || end < start) throw new Error('marker ' + id + ' missing in ' + file);
  await writeFile(full, source.slice(0, start + open.length) + html + source.slice(end), 'utf8');
}

const [jobRows, scholarshipRows] = await Promise.all([readTable('jobs'), readTable('scholarships')]);
const redirects = await readJson('redirects', {});
const mergedJobs = new Set(Object.keys(redirects.jobs || {}).map(String));
const mergedScholarships = new Set(Object.keys(redirects.scholarships || {}).map(String));

// The corrections the build applies to every listing (they are also written into the snapshot by
// scripts/sync-source-data.mjs; applying them here again is idempotent and keeps a hand-edited
// snapshot honest).
const titles = (await readJson('job-titles', {})).jobs || {};
const deadlines = (await readJson('job-deadlines', {})).jobs || {};
const slugs = (await readJson('school-slugs', {})).map || {};
const featuredScholarships = new Set(((await readJson('featured', {})).scholarships || []).map(String));

const open = (row) => { const d = String(row.deadline || '').slice(0, 10); return !d || d >= today; };

// The same set scripts/lib/counts.mjs counts, so the hub cannot hold a listing the page's own
// number leaves out (or the other way round).
const offered = await openIndexableJobIds(ROOT);
const jobs = jobRows
  .filter((row) => offered.has(String(row.id)))
  .map((row) => {
    const id = String(row.id);
    const job = { ...row };
    if (typeof titles[id] === 'string' && titles[id].trim()) job.title = titles[id].trim();
    if (typeof deadlines[id] === 'string' && deadlines[id].trim()) job.deadline = deadlines[id].trim();
    if (slugs[id]) job.school = slugs[id];
    return job;
  });

const orderedJobs = featuredFirst(jobs);
const jobIndex = [];
const jobBuckets = new Map();
for (const job of orderedJobs) {
  const key = countryKeyOf(job.location);
  const meta = metaOf(job.description);
  const bucket = jobBuckets.get(key) || [];
  const record = {
    i: job.id,
    t: job.title || '',
    c: job.company || '',
    l: job.location || '',
    ci: String(meta.city || '').trim(),
    sp: String(meta.specialty || '').trim(),
    cu: String(meta.curriculum || '').trim().toLowerCase(),
    ty: job.type || '',
    d: String(job.deadline || '').slice(0, 10),
    ca: job.created_at || '',
    f: isFeatured(job) ? 1 : 0,
    k: key,
    p: bucket.length,
    g: jobIndex.length,
  };
  jobIndex.push(record);
  bucket.push({
    i: job.id, t: record.t, c: record.c, l: record.l, ty: record.ty,
    ci: record.ci, sp: record.sp,
    sn: snippet(job.description),
    al: String(job.apply_link || job.link || job.url || ''),
    f: record.f,
  });
  jobBuckets.set(key, bucket);
}

await mkdir(path.join(ROOT, 'data', 'idx'), { recursive: true });
await writeFile(path.join(ROOT, 'data', 'idx', 'jobs.json'), JSON.stringify({ rows: jobIndex }), 'utf8');
let jobChunks = 0;
for (const [key, cards] of jobBuckets) jobChunks += await writeChunks(path.join(ROOT, 'data', 'cards', 'jobs', key), cards, CHUNK);
const globalCards = jobIndex.map((record) => jobBuckets.get(record.k)[record.p]);
jobChunks += await writeChunks(path.join(ROOT, 'data', 'cards', 'jobs', 'all'), globalCards, CHUNK);

// The scholarship page filters on these fields and prints this list's length, so the file is that
// list and nothing else.
const scholarships = scholarshipRows
  .filter((row) => !mergedScholarships.has(String(row.id)))
  .filter(open)
  .map((row) => {
    const item = { ...row };
    if (featuredScholarships.has(String(row.id))) item.featured = true;
    return item;
  });
const orderedScholarships = scholarships.filter((s) => s.featured === true).concat(scholarships.filter((s) => s.featured !== true));
const scholarshipCards = orderedScholarships.map((s) => ({
  id: s.id,
  title: s.title || '',
  company: s.company || '',
  country: s.country || '',
  location: s.location || '',
  funding: s.funding || '',
  funding_type: s.funding_type || '',
  study_level: s.study_level || '',
  type: s.type || '',
  deadline: String(s.deadline || '').slice(0, 10),
  created_at: s.created_at || '',
  is_verified: s.is_verified,
  eligibility_confirmed: s.eligibility_confirmed,
  status: s.status || '',
  featured: s.featured === true ? 1 : 0,
  description: snippet(s.description),
}));
await writeFile(path.join(ROOT, 'data', 'idx', 'scholarships.json'), JSON.stringify({ rows: scholarshipCards }), 'utf8');

// The hub ships its first screen of cards in the HTML. They come from this same list, so the first
// twelve cards can never be a listing the counter does not know about.
await inject('jobs/index.html', 'grid', orderedJobs.slice(0, 12).map(jobCard).join(''));
await inject('jobs/index.html', 'count', 'الوظائف المتاحة: ' + jobIndex.length.toLocaleString('en-US'));

console.log('Client data: ' + jobIndex.length + ' jobs in ' + jobBuckets.size + ' countries (' + jobChunks + ' card files), ' + scholarshipCards.length + ' scholarships.');
