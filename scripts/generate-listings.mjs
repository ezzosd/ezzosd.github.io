// Builds the static listing snapshot (data/*.json) and pre-renders the first screenful of
// Includes the compact English homepage translation asset; this path triggers the sitemap rebuild.
// cards into /, /jobs/ and /scholarships/ so visitors see listings without waiting for a
// database round trip. Pages still refresh from Supabase after load (see tg-sb.js and the
// loaders in index.html). Read-only against Supabase; writes only data/ and the marked
// <!--TG_SSR:...--> blocks of the three pages.

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { readTable } from './lib/source.mjs';
import { isoCountry } from './lib/country-iso.mjs';
const { tgWin } = createRequire(import.meta.url)('../tg-windows.js');
const TGFilters = createRequire(import.meta.url)('../tg-filters.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function fail(m) { console.error('ERROR: ' + m); process.exit(1); }

// The source rows come from the repo snapshots (data/jobs.json, data/scholarships.json,
// data/settings.json) that scripts/sync-source-data.mjs writes. The build never reads the database.
async function fetchAll(table) {
  return readTable(table);
}

const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
const open = (x) => { const d = String(x.deadline || '').slice(0, 10); return !d || d >= today; };
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Ids merged into another listing are skipped here too, so they never appear as a card or a count.
const REDIRECTS = JSON.parse(await readFile(path.join(ROOT, 'data', 'redirects.json'), 'utf8').catch(() => '{}'));
const merged = (kind) => new Set(Object.keys((REDIRECTS && REDIRECTS[kind]) || {}).map(String));
const mergedJobs = merged('jobs');
const mergedScholarships = merged('scholarships');
const jobs = (await fetchAll('jobs')).filter(open).filter((row) => !mergedJobs.has(String(row.id)));
// Titles the advert itself contradicted (data/job-titles.json). Applied here so the snapshot, the
// generated pages and the client-rendered cards all show the same corrected title.
const TITLE_OVERRIDES = JSON.parse(await readFile(path.join(ROOT, 'data', 'job-titles.json'), 'utf8').catch(() => '{}')).jobs || {};
for (const row of jobs) { const own = TITLE_OVERRIDES[String(row.id)]; if (typeof own === 'string' && own.trim()) row.title = own.trim(); }
// Closing dates read from the advert's own page (data/job-deadlines.json). Without this a listing whose
// source never sent a date stays open on the site forever, even after the advert has ended.
const DEADLINE_OVERRIDES = JSON.parse(await readFile(path.join(ROOT, 'data', 'job-deadlines.json'), 'utf8').catch(() => '{}')).jobs || {};
for (const row of jobs) { const own = DEADLINE_OVERRIDES[String(row.id)]; if (typeof own === 'string' && own.trim()) row.deadline = own.trim(); }
const scholarships = (await fetchAll('scholarships')).filter(open).filter((row) => !mergedScholarships.has(String(row.id)));
const settings = await fetchAll('settings', '');
// Paid scholarship listings: data/featured.json {"scholarships":["7","12"]} (ids). Off unless an id is listed.
const featuredScholarshipIds = new Set((JSON.parse(await readFile(path.join(ROOT, 'data', 'featured.json'), 'utf8').catch(() => '{}')).scholarships || []).map(String));
for (const row of scholarships) if (featuredScholarshipIds.has(String(row.id))) row.featured = true;
if (!jobs.length || !scholarships.length) fail('Refusing to publish an empty snapshot (jobs ' + jobs.length + ', scholarships ' + scholarships.length + ').');

// Attach the school page slug written by generate-static-opportunities.mjs so the job views can link it.
try {
  const slugMap = JSON.parse(await readFile(path.join(ROOT, 'data', 'school-slugs.json'), 'utf8')).map || {};
  for (const job of jobs) if (slugMap[String(job.id)]) job.school = slugMap[String(job.id)];
} catch { /* No slug map yet: the views show the employer as plain text. */ }

await mkdir(path.join(ROOT, 'data'), { recursive: true });
// No build timestamp in these files: a timestamp that changes on every run makes
// every scheduled run commit even when no listing changed. Nothing reads it.
const put = (name, rows) => writeFile(path.join(ROOT, 'data', name + '.json'), JSON.stringify({ rows }));
// data/jobs.json and data/scholarships.json are the source snapshots now (written by
// scripts/sync-source-data.mjs), so this pass no longer rewrites them with the open subset.
// The settings table still carries pre-rebrand handles: the old Facebook profile, an X handle that
// no longer exists, a LinkedIn group and an Instagram account the site does not use. The build
// writes the live set instead, so a stale row can never reach a page.
const SETTINGS_FIX = {
  fb: 'https://www.facebook.com/teachgrant.tech',
  tw: 'https://x.com/Teachgrn',
};
const SETTINGS_DROP = new Set(['li', 'ig']);
await put('settings', settings
  .filter((r) => r && r.key && !SETTINGS_DROP.has(String(r.key)))
  .map((r) => ({ key: r.key, value: SETTINGS_FIX[String(r.key)] || r.value })));

// ---- Slim homepage snapshot ----
// The homepage only needs the open rows and the short card text; shipping the full table made the
// phone parse several megabytes before it could show anything. The build writes a small file that
// keeps every field a card reads, including the base64 meta comment at the end of a description.
const HOME_DESC_CHARS = 420;
const homeToday = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const trimDescription = (value) => {
  const text = String(value || '');
  const meta = /<!--TG_JOB_META:[\s\S]*?-->/.exec(text);
  const body = text.replace(/<!--TG_JOB_META:[\s\S]*?-->/g, ' ').replace(/\s+/g, ' ').trim();
  const short = body.length > HOME_DESC_CHARS ? body.slice(0, HOME_DESC_CHARS) : body;
  return short + (meta ? '\n' + meta[0] : '');
};
const cardJob = (j) => ({
  id: j.id, title: j.title, title_en: j.title_en || '', company: j.company || '', company_en: j.company_en || '',
  location: j.location || '', location_en: j.location_en || '', type: j.type || '', deadline: j.deadline || '',
  created_at: j.created_at || '', description: trimDescription(j.description), school: j.school || '',
});
const cardScholarship = (s2) => ({
  id: s2.id, title: s2.title, title_en: s2.title_en || '', company: s2.company || '', company_en: s2.company_en || '',
  country: s2.country || '', location: s2.location || '', funding: s2.funding || '', type: s2.type || '',
  deadline: s2.deadline || '', created_at: s2.created_at || '', status: s2.status || '',
  is_verified: s2.is_verified, eligibility_confirmed: s2.eligibility_confirmed,
  apply_link: s2.apply_link || '', link: s2.link || '', description: trimDescription(s2.description),
});
const homeJobs = jobs.filter((j) => { const d = String(j.deadline || '').slice(0, 10); return !d || d >= homeToday; }).map(cardJob);
// Gulf first. The audience is Gulf-based, but the newest adverts are usually French-network
// schools in Morocco and Tunisia, so a strict newest-first homepage opened on North Africa
// every day. Order inside each group stays newest-first (Array#sort is stable).
const GULF_RE = /الإمارات|قطر|السعودية|الكويت|البحرين|عمان/;
homeJobs.sort((a, b) => (GULF_RE.test(String(b.location || '')) ? 1 : 0) - (GULF_RE.test(String(a.location || '')) ? 1 : 0));
const homeScholarships = scholarships.filter((s2) => s2.is_verified === true && s2.eligibility_confirmed === true && s2.status === 'open').map(cardScholarship);
await put('home-jobs', homeJobs);
await put('home-scholarships', homeScholarships);

// The homepage needs short English card copy, not the full translation catalogue.
const translations = JSON.parse(await readFile(path.join(ROOT, 'data', 'translations.json'), 'utf8'));
const translationFields = ['title_en', 'summary_en', 'company_en', 'location_en', 'type_en', 'country_en', 'city_en', 'specialty_en'];
const compactEntry = (source) => {
  const entry = {};
  for (const field of translationFields) if (source && source[field]) entry[field] = source[field];
  if (!entry.summary_en && source && source.description_en) entry.summary_en = source.description_en;
  return entry;
};
const homeTranslations = { jobs: {}, scholarships: {}, labels: translations.labels || {} };
for (const row of homeJobs) homeTranslations.jobs[String(row.id)] = compactEntry((translations.jobs || {})[String(row.id)]);
for (const row of homeScholarships) homeTranslations.scholarships[String(row.id)] = compactEntry((translations.scholarships || {})[String(row.id)]);
await writeFile(path.join(ROOT, 'data', 'home-translations.json'), JSON.stringify(homeTranslations), 'utf8');
console.log('Homepage snapshot: ' + homeJobs.length + ' jobs, ' + homeScholarships.length + ' scholarships; compact English translations generated.');

async function inject(file, id, html) {
  const f = path.join(ROOT, file);
  let s = await readFile(f, 'utf8');
  const a = '<!--TG_SSR:' + id + '-->', b = '<!--/TG_SSR:' + id + '-->';
  const i = s.indexOf(a), j = s.indexOf(b);
  if (i < 0 || j < i) fail('Marker ' + id + ' missing in ' + file);
  s = s.slice(0, i + a.length) + html + s.slice(j);
  await writeFile(f, s);
}

// ---- /jobs/ and /scholarships/ (same card markup as their own render functions) ----
const clean = (d) => String(d || '').replace(/<!--TG_JOB_META:[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
const FEATURED_BADGE = '<span class="tg-feat" style="display:inline-block;background:#d9a441;color:#172b43;font-weight:800;font-size:12px;line-height:1;padding:5px 10px;border-radius:999px;margin-inline-start:8px;vertical-align:middle">إعلان مميز</span>';
const isFeatured = (j) => { try { const m = /<!--TG_JOB_META:([A-Za-z0-9+/=]+)-->/.exec(j.description || ''); const v = m ? JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')).featured : false; return v === true || v === 'true'; } catch { return false; } };
const featuredFirst = (list) => list.filter(isFeatured).concat(list.filter((j) => !isFeatured(j)));
const jobCard = (j) => { const s = clean(j.description).slice(0, 150); return '<article class="card"><h2><a class="scholarship-title" href="/job/' + encodeURIComponent(j.id) + '/">' + esc(j.title || 'وظيفة تعليمية') + '</a>' + (isFeatured(j) ? FEATURED_BADGE : '') + '</h2><div class="muted">' + esc(j.company || 'الجهة المعلنة') + '</div><div class="tags"><span class="tag">' + esc(j.location || 'غير محدد') + '</span>' + (j.type ? '<span class="tag">' + esc(j.type) + '</span>' : '') + '</div>' + (s ? '<p class="muted">' + esc(s) + '…</p>' : '') + '<a class="apply" href="/job/' + encodeURIComponent(j.id) + '/">عرض تفاصيل الوظيفة ←</a></article>'; };
const url = (x) => { try { const u = new URL(x); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; } };
const schCard = (s) => { const l = url(s.apply_link || s.link), W = tgWin(s.id, 'ar'); return '<article class="card"><h2><a class="scholarship-title" href="/scholarship/' + encodeURIComponent(s.id) + '/">' + esc(s.title || 'منحة دراسية') + '</a>' + (s.featured === true ? FEATURED_BADGE : '') + '</h2><div class="muted">' + esc(s.company || 'الجهة المعلنة') + '</div><div class="tags"><span class="tag">' + esc(s.country || s.location || 'الدولة غير محددة') + '</span><span class="tag">' + esc(s.funding || s.type || 'تفاصيل التمويل بالإعلان') + '</span></div><p class="muted">' + (W && W.cardDeadline ? esc(W.status) : 'آخر موعد: ' + esc(s.deadline || 'راجع المصدر')) + '</p>' + (l ? '<a class="apply" target="_blank" rel="noopener noreferrer" href="' + esc(l) + '">' + (W ? W.applyLabel : 'التفاصيل والتقديم الرسمي ↗') + '</a>' : '<span class="apply">رابط التقديم غير متوفر</span>') + '</article>'; };

// ---- Client data: one compact index, then card chunks ----
// /jobs/ used to download the whole open set (1.7 MB) before it could draw a card, and the country
// hubs asked the database on every click. Both read files built here instead: an index of every
// open job with no description in it, and cards in chunks of 60 inside a folder per country, so a
// visitor on /jobs/qatar/ fetches Qatar's cards and nothing else. Nothing here is a new design:
// the records carry exactly the fields the existing card markup reads.
const metaOf = (value) => {
  const m = /<!--TG_JOB_META:([A-Za-z0-9+/=]+)-->/.exec(String(value || ''));
  if (!m) return {};
  try { return JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')); } catch { return {}; }
};
// ISO country code as a file name: ae, qa, sa, us, gb ... and xx when the advert names no country.
const countryKeyOf = (location) => (isoCountry(location) || 'xx').toLowerCase();
const CHUNK = 60;
const snippet = (value) => clean(value).slice(0, 150);
const writeChunks = async (dir, records, size) => {
  await mkdir(dir, { recursive: true });
  const files = Math.ceil(records.length / size);
  for (let n = 0; n < files; n += 1) {
    await writeFile(path.join(dir, (n + 1) + '.json'), JSON.stringify({ rows: records.slice(n * size, (n + 1) * size) }), 'utf8');
  }
  // A country that shrank must not leave its old last chunk behind, or the client would keep
  // drawing cards for listings that have closed.
  for (let n = files + 1; ; n += 1) {
    try { await rm(path.join(dir, n + '.json')); } catch { break; }
  }
  return files;
};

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
  // The country-hub card also prints the city, the subject and the employer's own apply link, so
  // the card record carries them too; /jobs/ simply ignores the extra fields.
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
// The same cards again in one global order, so the unfiltered hub draws its first screen from two
// files instead of one per country. A country page keeps using its own folder.
const globalCards = [];
for (const record of jobIndex) {
  const bucket = jobBuckets.get(record.k);
  globalCards.push(bucket[record.p]);
}
jobChunks += await writeChunks(path.join(ROOT, 'data', 'cards', 'jobs', 'all'), globalCards, CHUNK);

const orderedScholarships = scholarships.filter((s) => s.featured === true).concat(scholarships.filter((s) => s.featured !== true));
// The scholarship page renders a plain link list and filters on these fields, so the file carries
// exactly them (plus a short description for the search box) and nothing else.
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
await mkdir(path.join(ROOT, 'data', 'idx'), { recursive: true });
await writeFile(path.join(ROOT, 'data', 'idx', 'scholarships.json'), JSON.stringify({ rows: scholarshipCards }), 'utf8');
console.log('Client data: ' + jobIndex.length + ' jobs in ' + jobBuckets.size + ' countries (' + jobChunks + ' card files), ' + scholarshipCards.length + ' scholarships.');

await inject('jobs/index.html', 'grid', featuredFirst(jobs).slice(0, 12).map(jobCard).join(''));
await inject('jobs/index.html', 'count', 'الوظائف المتاحة: ' + jobs.length);
await inject('scholarships/index.html', 'grid', scholarships.filter((s) => s.featured === true).concat(scholarships.filter((s) => s.featured !== true)).map((s) => '<li><a href="/scholarship/' + encodeURIComponent(s.id) + '/">' + esc(s.title || 'منحة دراسية') + '</a>' + (s.featured === true ? FEATURED_BADGE : '') + (s.country || s.location ? ' — ' + esc(s.country || s.location) : '') + '</li>').join(''));
await inject('scholarships/index.html', 'count', 'الفرص المتاحة ضمن هذا التصنيف: ' + scholarships.length);

// Homepage rails: keep the incoming order, but one listing per school and spread the countries.
// Pass 1 takes a school's first listing only while its country is still unused, pass 2 fills with
// schools not yet shown, pass 3 tops up with the rest so a thin day still fills the rail.
const pickDiverse = (rows, n, opts = {}) => {
  const maxPerKey = opts.maxPerKey || 1;
  const keyOf = opts.keyOf || ((r) => String((r && r.company) || '').trim() || ('id:' + r.id));
  const countryOf = opts.countryOf || (() => '');
  const used = new Map(); const countries = new Map(); const taken = new Set(); const out = [];
  const take = (r) => {
    out.push(r); taken.add(r);
    const k = keyOf(r); used.set(k, (used.get(k) || 0) + 1);
    const c = countryOf(r); if (c) countries.set(c, (countries.get(c) || 0) + 1);
  };
  for (const r of rows) { if (out.length >= n) break; const k = keyOf(r), c = countryOf(r); if ((used.get(k) || 0) === 0 && (!c || (countries.get(c) || 0) === 0)) take(r); }
  for (const r of rows) { if (out.length >= n) break; if (!taken.has(r) && (used.get(keyOf(r)) || 0) < maxPerKey) take(r); }
  for (const r of rows) { if (out.length >= n) break; if (!taken.has(r)) take(r); }
  return out;
};
const jobCountry = (r) => String(TGFilters.countryOf(r && r.location) || '').trim();
const schCountry = (r) => String((r && (r.country || r.location)) || '').trim();
const pickDiverseJobs = (rows, n) => pickDiverse(rows, n, { maxPerKey: 1, countryOf: jobCountry });
const diverseJobCards = (rows, n) => pickDiverseJobs(rows, n).map((r) => createCard(r, true)).join('');

// ---- Homepage: the "closing soon" strip is rendered at build time ----
// It used to be filled (and un-hidden) by an inline script after two more data fetches, which
// pushed everything below it down while the page was being read: the single largest layout shift.
const CLOSE_WINDOW_DAYS = 14;
const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const closeEnd = new Date(Date.parse(todayIso + 'T00:00:00Z') + CLOSE_WINDOW_DAYS * 864e5).toISOString().slice(0, 10);
const soonItems = []
  .concat(jobs.filter((j) => j.deadline).map((j) => ({ kind: 'job', row: j })))
  .concat(scholarships.filter((s2) => s2.status === 'open' && s2.deadline).map((s2) => ({ kind: 'scholarship', row: s2 })))
  .filter((x) => { const d = String(x.row.deadline).slice(0, 10); return d >= todayIso && d <= closeEnd; })
  .sort((a, b) => (String(a.row.deadline) < String(b.row.deadline) ? -1 : 1));
// Same idea as the rails: one country after another, and never more than two listings from the same
// school, so the strip does not read as one country's job board. Two per school is the cap asked for.
const soonDiverse = pickDiverse(soonItems, 8, {
  maxPerKey: 2,
  keyOf: (x) => String((x.row && (x.row.company || x.row.school)) || '').trim() || ('id:' + x.row.id),
  countryOf: (x) => (x.kind === 'job' ? jobCountry(x.row) : schCountry(x.row)),
});
const soonHtml = soonDiverse.map((x) => {
  const days = Math.round((Date.parse(String(x.row.deadline).slice(0, 10) + 'T00:00:00Z') - Date.parse(todayIso + 'T00:00:00Z')) / 864e5);
  const when = days === 0 ? 'تغلق اليوم' : days === 1 ? 'تغلق غدًا' : 'تغلق خلال ' + days + ' أيام';
  return '<a class="tg-soon-item" href="/' + x.kind + '/' + encodeURIComponent(x.row.id) + '/"><strong>' + esc(x.row.title || '') + '</strong><span>' + when + '</span></a>';
}).join('');
await inject('index.html', 'closingSoon', soonHtml);
if (soonItems.length) {
  const f = path.join(ROOT, 'index.html');
  const html = await readFile(f, 'utf8');
  const opened = html.replace('<section class="container tg-soon" id="closingSoon" hidden>', '<section class="container tg-soon" id="closingSoon">');
  if (opened !== html) await writeFile(f, opened);
}

// ---- Homepage: reuse the page's own createCard so the markup is identical ----
// The homepage script now lives in js/home.js, so look there as well as in index.html.
const home = await readFile(path.join(ROOT, 'index.html'), 'utf8');
const homeScript = await readFile(path.join(ROOT, 'js', 'home.js'), 'utf8').catch(() => '');
const cardSource = (source) => {
  const a = source.indexOf('const JOB_META_MARKER'), b = source.indexOf('function bindCardEvents');
  return a >= 0 && b > a ? source.slice(a, b) : null;
};
const createCardSrc = cardSource(home) || cardSource(homeScript);
if (!createCardSrc) fail('createCard source not found in index.html or js/home.js');
const createCard = new Function('tgLanguage', 'window', 'tgWin', createCardSrc + '; return createCard;')('ar', { tgWin }, tgWin);
const verified = scholarships.filter((s) => s.is_verified === true && s.eligibility_confirmed === true && s.status === 'open');
const latest = (rows) => rows.slice().sort((x, y) => String(y.created_at || '').localeCompare(String(x.created_at || ''))).slice(0, 6);
const cards = (rows, isJob) => latest(rows).map((r) => createCard(r, isJob)).join('');
const num = (n) => n.toLocaleString('ar');
await inject('index.html', 'latestJobsRail', diverseJobCards(jobs, 6));
await inject('index.html', 'jobsGrid', cards(jobs, true));
await inject('index.html', 'scholarshipsGrid', cards(verified, false));
await inject('index.html', 'tgStatJobs', num(jobs.length));
await inject('index.html', 'tgStatScholarships', num(verified.length));
// Countries, not location labels: only a location that resolves to a known country counts, so a
// scholarship whose location reads "جامعات شريكة" can never inflate the number.
await inject('index.html', 'tgStatCountries', num(new Set(jobs.concat(verified).map((x) => TGFilters.countryOf(x.location)).filter(Boolean)).size));
// Hero map legend: same live counts, per dataset (desktop legend + mobile strip).
const tgCountryCount = (list) => new Set(list.map((x) => TGFilters.countryOf(x.location)).filter(Boolean)).size;
for (const suf of ['', 'M']) {
  await inject('index.html', 'tgMapJobs' + suf, num(jobs.length));
  await inject('index.html', 'tgMapJobCountries' + suf, num(tgCountryCount(jobs)));
  await inject('index.html', 'tgMapScholarships' + suf, num(verified.length));
  await inject('index.html', 'tgMapSchCountries' + suf, num(tgCountryCount(verified)));
}
console.log('Listing snapshot: ' + jobs.length + ' jobs, ' + scholarships.length + ' scholarships (' + verified.length + ' verified).');
