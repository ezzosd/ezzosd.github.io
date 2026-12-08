// Builds the static listing snapshot (data/*.json) and pre-renders the first screenful of
// cards into /, /jobs/ and /scholarships/ so visitors see listings without waiting for a
// database round trip. Pages still refresh from Supabase after load (see tg-sb.js and the
// loaders in index.html). Read-only against Supabase; writes only data/ and the marked
// <!--TG_SSR:...--> blocks of the three pages.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { tgWin } = createRequire(import.meta.url)('../tg-windows.js');
const TGFilters = createRequire(import.meta.url)('../tg-filters.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dutpuwqybdzhjbiwrvcc.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_oB9EVKpBUfRJMKMtF60D4Q_cDFKwtFk';

function fail(m) { console.error('ERROR: ' + m); process.exit(1); }

async function fetchAll(table, order = '&order=created_at.desc') {
  const rows = [];
  for (let from = 0; ; from += 500) {
    const r = await fetch(SUPABASE_URL + '/rest/v1/' + table + '?select=*' + order + (order ? ',id.desc' : ''), {
      headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, Range: from + '-' + (from + 499), 'Range-Unit': 'items' },
    });
    if (!r.ok) fail('Supabase "' + table + '" failed with HTTP ' + r.status);
    const page = await r.json();
    if (!Array.isArray(page)) fail('Unexpected response for ' + table);
    rows.push(...page);
    if (page.length < 500) break;
  }
  return rows;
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
const generated = new Date().toISOString();
const put = (name, rows) => writeFile(path.join(ROOT, 'data', name + '.json'), JSON.stringify({ generated, rows }));
await put('jobs', jobs);
await put('scholarships', scholarships);
await put('settings', settings.map((r) => ({ key: r.key, value: r.value })));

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
await inject('jobs/index.html', 'grid', featuredFirst(jobs).slice(0, 12).map(jobCard).join(''));
await inject('jobs/index.html', 'count', 'الوظائف المتاحة: ' + jobs.length);
await inject('scholarships/index.html', 'grid', scholarships.filter((s) => s.featured === true).concat(scholarships.filter((s) => s.featured !== true)).map((s) => '<li><a href="/scholarship/' + encodeURIComponent(s.id) + '/">' + esc(s.title || 'منحة دراسية') + '</a>' + (s.featured === true ? FEATURED_BADGE : '') + (s.country || s.location ? ' — ' + esc(s.country || s.location) : '') + '</li>').join(''));
await inject('scholarships/index.html', 'count', 'الفرص المتاحة ضمن هذا التصنيف: ' + scholarships.length);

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
const pickDiverseJobs = (rows, n) => {
  const groups = new Map();
  rows.slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))).forEach((r) => {
    const key = String((r && r.company) || '').trim() || ('id:' + r.id);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  });
  const lists = [...groups.values()];
  const out = [];
  while (out.length < n && lists.some((l) => l.length)) {
    for (let i = 0; i < lists.length && out.length < n; i++) if (lists[i].length) out.push(lists[i].shift());
  }
  return out;
};
const diverseJobCards = (rows, n) => pickDiverseJobs(rows, n).map((r) => createCard(r, true)).join('');
const num = (n) => n.toLocaleString('ar');
await inject('index.html', 'latestJobsRail', diverseJobCards(jobs, 6));
await inject('index.html', 'latestScholarshipsRail', cards(verified, false));
await inject('index.html', 'jobsGrid', cards(jobs, true));
await inject('index.html', 'scholarshipsGrid', cards(verified, false));
await inject('index.html', 'tgStatJobs', num(jobs.length));
await inject('index.html', 'tgStatScholarships', num(verified.length));
// Countries, not location labels: only a location that resolves to a known country counts, so a
// scholarship whose location reads "جامعات شريكة" can never inflate the number.
await inject('index.html', 'tgStatCountries', num(new Set(jobs.concat(verified).map((x) => TGFilters.countryOf(x.location)).filter(Boolean)).size));
console.log('Listing snapshot: ' + jobs.length + ' jobs, ' + scholarships.length + ' scholarships (' + verified.length + ' verified).');
