// Pre-renders the blocks that used to appear only after a Supabase round trip.
//
// Country hubs, scholarship-type hubs, the "related jobs" panel on guides and the two home
// counters shipped a "جارٍ تحميل..." placeholder and filled themselves from JavaScript, so a
// crawler, an ad reviewer, a slow phone or anyone with JS off saw a loading message instead of
// the page's content. This script writes the same markup the page's own script produces into
// the HTML, inside <!--TG_SSR:...--> markers, so the page is complete on first paint and the
// script finds nothing to change when it runs.
//
// The markup is copied from the page scripts, not invented here: same classes, same order,
// same strings. Nothing visible changes.
//
// Runs after scripts/generate-listings.mjs (it reads the data/*.json snapshots that writes).
// Usage: node scripts/prerender-lazy-blocks.mjs

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { readTable } from './lib/source.mjs';

const { tgWin } = createRequire(import.meta.url)('../tg-windows.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());

const readJson = (rel) => readFile(path.join(ROOT, rel), 'utf8').then((raw) => JSON.parse(raw)).catch(() => ({ rows: [] }));
// readTable merges data/<table>-extra.json, so the hand-added adverts (ids from 900001) reach
// the country hubs and the related-jobs panels instead of only their own pages.
const jobs = await readTable('jobs');
const scholarships = await readTable('scholarships');
const homeJobs = (await readJson('data/home-jobs.json')).rows;
const homeScholarships = (await readJson('data/home-scholarships.json')).rows;

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const meta = (description) => {
  const m = /<!--TG_JOB_META:([A-Za-z0-9+/=]+)-->/.exec(String(description || ''));
  if (!m) return {};
  try { return JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')); } catch { return {}; }
};
// Same text the country page's own script puts in a card: tags stripped, entities decoded,
// whitespace collapsed, and cut on a word boundary rather than mid-word.
const cleanMeta = (s) => String(s || '')
  .replace(/<!--TG_JOB_META:[A-Za-z0-9+/=]+-->/g, ' ')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&quot;/gi, '"')
  .replace(/&#0?39;/g, "'")
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/\s+/g, ' ')
  .trim();
const snippet = (s, n) => {
  const t = cleanMeta(s);
  if (t.length <= n) return t;
  const c = t.slice(0, n);
  const i = c.lastIndexOf(' ');
  return (i > 40 ? c.slice(0, i) : c).replace(/[\s،,.:;!?\-–—]+$/, '');
};
const isF = (m) => m && (m.featured === true || m.featured === 'true');
const safeUrl = (v) => { try { const u = new URL(String(v || '')); return ['http:', 'https:'].includes(u.protocol) ? u.href : '#'; } catch { return '#'; } };
const FEATURED_BADGE = '<span class="tg-feat" style="display:inline-block;background:#d9a441;color:#172b43;font-weight:800;font-size:12px;line-height:1;padding:5px 10px;border-radius:999px;margin-inline-start:8px;vertical-align:middle">إعلان مميز</span>';
const isOpen = (row) => { const d = String(row.deadline || '').slice(0, 10); return !d || d >= today; };
const byNewest = (a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''));
const featuredFirst = (list) => list.filter((x) => x.featured === true).concat(list.filter((x) => x.featured !== true));

let changed = 0;
let skipped = 0;

async function write(file, next, before) {
  if (next === before) { skipped += 1; return; }
  await writeFile(path.join(ROOT, file), next);
  changed += 1;
}

// Replaces the content of a marked block, or creates the block from the placeholder the page
// shipped before this script existed.
function block(html, id, placeholder, inner, wrap) {
  const a = '<!--TG_SSR:' + id + '-->';
  const b = '<!--/TG_SSR:' + id + '-->';
  const i = html.indexOf(a);
  if (i >= 0) {
    const j = html.indexOf(b, i);
    if (j < 0) throw new Error('unclosed marker ' + id);
    return html.slice(0, i + a.length) + inner + html.slice(j);
  }
  if (placeholder == null) return null;
  if (!html.includes(placeholder)) return null;
  return html.replace(placeholder, wrap ? wrap[0] + a + inner + b + wrap[1] : a + inner + b);
}

// A page whose listing panel is already in the HTML needs neither the snapshot preload nor the
// database read its own script would otherwise do on first paint.
const JOB_PRELOAD = '<link rel="preload" href="/data/jobs.json" as="fetch" crossorigin data-tg-preload>';
const dropJobsPreload = (html) => html.split(JOB_PRELOAD).join('');
const PANEL_GUARD = 'if(box.children.length&&box.getAttribute("data-tg-ids"))return;';
const panelGuard = (html) => html.replace(
  /(var KW=\[[^\]]*\],MAX=\d+,box=document\.getElementById\("tg-jobs"\);if\(!box\)return;)(?!if\(box\.children)/,
  '$1' + PANEL_GUARD,
);

// ---- Country hubs: /jobs/<country>/ ----
// The page's own script renders one <article class="job"> per open advert whose location matches
// one of its aliases, newest first, featured adverts first.
const countryJob = (j) => {
  const m = meta(j.description);
  const apply = safeUrl(j.apply_link || j.link || j.url);
  return '<article class="job"><h3><a class="job-title-link" href="/job/' + encodeURIComponent(j.id) + '/">' + esc(j.title || 'وظيفة تعليمية') + '</a>' + (isF(m) ? FEATURED_BADGE : '') + '</h3>'
    + '<p class="muted">' + esc(j.company || 'جهة العمل غير محددة') + '</p>'
    + '<p>الدولة: ' + esc(j.location || '') + '</p>'
    + '<p>المدينة: ' + esc(m.city || 'غير محددة') + '</p>'
    + '<p>التخصص: ' + esc(m.specialty || 'غير محدد') + '</p>'
    + '<p class="muted">' + esc(snippet(j.description, 240)) + '</p>'
    + (apply !== '#' ? '<a class="apply" href="' + esc(apply) + '" target="_blank" rel="noopener noreferrer">التقديم على الوظيفة ↗</a>' : '')
    + '</article>';
};
// ---- Country hub pagination ----
// A country hub used to ship every matching advert in one document (749 cards on /jobs/uae/,
// about 157,000px of scroll). The first page stays in the HTML for crawlers and first paint;
// the remaining ids go into a JSON block and /js/hub-more.js appends 24 per click.
const HUB_PAGE = 24;
function countryMoreButton(total, shown, restIds) {
  return '<div class="tg-more-wrap" style="text-align:center;margin:20px 0 6px">' +
    '<button type="button" class="btn" id="tg-more-jobs" data-total="' + total + '" data-shown="' + shown + '">عرض المزيد (' + shown + ' من ' + total + ')</button>' +
    '</div>' +
    '<script type="application/json" id="tg-more-ids">' + JSON.stringify(restIds) + '</script>' +
    '<script src="/js/hub-more.js" defer></script>';
}

const NO_COUNTRY_JOBS = '<p class="status">لا توجد حالياً إعلانات وظائف مطابقة في قاعدة البيانات. تابع الصفحة لاحقاً أو تصفح جميع الفرص من الموقع الرئيسي.</p>';

const countryDirs = (await readdir(path.join(ROOT, 'jobs'), { withFileTypes: true }))
  .filter((d) => d.isDirectory() && d.name !== 'subject').map((d) => d.name);
let countryRows = 0;
for (const slug of countryDirs) {
  const file = 'jobs/' + slug + '/index.html';
  const html = await readFile(path.join(ROOT, file), 'utf8').catch(() => null);
  if (!html) continue;
  const aliasesMatch = /const aliases=(\[[^\]]*\])/.exec(html);
  if (!aliasesMatch) { console.log('skip (no aliases): ' + file); continue; }
  const aliases = JSON.parse(aliasesMatch[1]).map((a) => String(a).trim().toLocaleLowerCase('ar'));
  const rows = featuredFirst(jobs
    .filter(isOpen)
    .filter((j) => { const location = String(j.location || '').trim().toLocaleLowerCase('ar'); return aliases.some((alias) => location.includes(alias)); })
    .sort(byNewest));
  countryRows += rows.length;
  // data-tg-ssr tells the page's own script that the list is already in the HTML: it skips its
  // database read (and the ~5 MB snapshot behind it) and leaves the pre-rendered list alone.
  const JOB_BOX = '<div id="jobs" class="jobs" data-tg-ssr="1">';
  const firstPage = rows.slice(0, HUB_PAGE);
  const restIds = rows.slice(HUB_PAGE).map((r) => String(r.id));
  const countryInner = rows.length
    ? firstPage.map(countryJob).join('') + (restIds.length ? countryMoreButton(rows.length, firstPage.length, restIds) : '')
    : NO_COUNTRY_JOBS;
  let next = block(html, 'countryJobs', '<div id="jobs" class="jobs"><p class="status">جارٍ تحميل الوظائف...</p></div>',
    countryInner,
    [JOB_BOX, '</div>']);
  if (next == null) { console.log('skip (no #jobs placeholder): ' + file); continue; }
  // The count line the script inserts above the list: written here so the list does not move
  // down when the script runs.
  const countLine = '<p class="muted tg-hub-count">عدد الفرص المطابقة حالياً: ' + rows.length + '</p>';
  const existingCount = /<p class="muted tg-hub-count">[^<]*<\/p>/.exec(next);
  if (existingCount) next = next.replace(existingCount[0], countLine);
  else next = next.replace(/<div id="jobs" class="jobs"(?: data-tg-ssr="1")?>/, countLine + JOB_BOX);
  next = next.replace(/<div id="jobs" class="jobs"(?! data-tg-ssr="1")/, '<div id="jobs" class="jobs" data-tg-ssr="1"');
  next = dropJobsPreload(next);
  // The script must not add a second count line above the one now in the HTML, and must not
  // fetch the whole job table to rebuild a list the HTML already carries.
  next = next.replace(
    '(async()=>{const box=document.getElementById("jobs");try{',
    '(async()=>{const box=document.getElementById("jobs");if(box&&box.getAttribute("data-tg-ssr")==="1")return;try{',
  );
  next = next.replace(
    'const count=document.createElement("p");count.className="muted";count.textContent="عدد الفرص المطابقة حالياً: "+rows.length;if(window.tgSetHubCount)window.tgSetHubCount(rows.length);box.parentNode.insertBefore(count,box);',
    'let count=box.parentNode.querySelector(".tg-hub-count");if(!count){count=document.createElement("p");count.className="muted tg-hub-count";box.parentNode.insertBefore(count,box)}count.textContent="عدد الفرص المطابقة حالياً: "+rows.length;if(window.tgSetHubCount)window.tgSetHubCount(rows.length);',
  );
  await write(file, next, html);
}

// ---- Scholarship-type hubs: /scholarships/<type>/ ----
// Same card markup as the page's render(), same category test, same count line.
const schCard = (s) => {
  const l = safeUrl(s.apply_link || s.link);
  const W = tgWin(s.id, 'ar');
  return '<article class="card"><h2><a class="scholarship-title" href="/scholarship/' + encodeURIComponent(s.id) + '/">' + esc(s.title || 'منحة دراسية') + '</a>' + (s.featured === true ? FEATURED_BADGE : '') + '</h2>'
    + '<div class="muted">' + esc(s.company || 'الجهة المعلنة') + '</div>'
    + '<div class="tags"><span class="tag">' + esc(s.country || s.location || 'الدولة غير محددة') + '</span><span class="tag">' + esc(s.funding || s.type || 'تفاصيل التمويل بالإعلان') + '</span></div>'
    + '<p class="muted">' + (W && W.cardDeadline ? esc(W.status) : 'آخر موعد: ' + esc(s.deadline || 'راجع المصدر')) + '</p>'
    + (l ? '<a class="apply" target="_blank" rel="noopener noreferrer" href="' + esc(l) + '">' + (W ? W.applyLabel : 'التفاصيل والتقديم الرسمي ↗') + '</a>' : '<span class="apply">رابط التقديم غير متوفر</span>')
    + '</article>';
};
const norm = (x) => String(x || '').toLocaleLowerCase('ar').normalize('NFKC');
const schText = (s) => norm([s.title, s.company, s.country, s.location, s.funding, s.type, s.description, s.requirements].join(' '));
const categoryTest = (mode) => {
  if (mode === 'all') return () => true;
  if (mode === 'bachelor') return (s) => /بكالوريوس|bachelor|undergraduate|الثانوية العامة/.test(schText(s));
  if (mode === 'masters') return (s) => /ماجستير|master|msc|graduate/.test(schText(s));
  return (s) => /ممولة بالكامل|تمويل كامل|fully funded|full funding|full scholarship/.test(schText(s));
};
const typeDirs = (await readdir(path.join(ROOT, 'scholarships'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
const openScholarships = scholarships.filter(isOpen).sort(byNewest).slice(0, 500);
let typeRows = 0;
for (const slug of typeDirs) {
  const file = 'scholarships/' + slug + '/index.html';
  const html = await readFile(path.join(ROOT, file), 'utf8').catch(() => null);
  if (!html) continue;
  const modeMatch = /mode="([a-z-]+)"/.exec(html);
  if (!modeMatch) { console.log('skip (no mode): ' + file); continue; }
  const arr = featuredFirst(openScholarships.filter(categoryTest(modeMatch[1])));
  typeRows += arr.length;
  let next = block(html, 'typeGrid', '<div class="grid" id="grid"><p>جارٍ التحميل...</p></div>',
    arr.length ? arr.map(schCard).join('') : '<div class="empty">لا توجد نتائج مطابقة الآن. جرّب تصنيفًا آخر أو تصفح كل المنح.</div>',
    ['<div class="grid" id="grid">', '</div>']);
  if (next == null) { console.log('skip (no #grid placeholder): ' + file); continue; }
  next = block(next, 'typeCount', '<p class="count" id="count">تحميل المنح...</p>',
    'الفرص المتاحة ضمن هذا التصنيف: ' + arr.length, ['<p class="count" id="count">', '</p>']);
  await write(file, next, html);
}

// ---- Guides: the "related jobs" panel ----
// Same rows, same markup and same data-tg-ids the guide's own script writes, so the script
// finds the list already there and leaves it alone.
//
// A guide that is about one country shows that country's adverts only. It used to match on the
// guide's keywords, and "الرياض" (Riyadh) matched inside "الرياضيات" (mathematics), so the Saudi
// licence guide listed maths jobs from Morocco, Tunisia, Egypt and Jordan. Guides with no country
// keep the keyword match, now on whole words so a keyword cannot match inside a longer one.
const GUIDE_COUNTRY = {
  'apply-uae-schools': 'uae',
  'uae-teacher-licence': 'uae',
  'uae-public-schools-teaching': 'uae',
  'switching-schools-uae': 'uae',
  'dubai-khda-teacher-hiring': 'uae',
  'qatar-teacher-licence': 'qatar',
  'qatar-teacher-jobs': 'qatar',
  'saudi-teacher-licence': 'saudi-arabia',
  'saudi-teacher-jobs': 'saudi-arabia',
  'saudi-work-conditions-egyptian-teachers': 'saudi-arabia',
  'bahrain-teacher-jobs': 'bahrain',
  'kuwait-teacher-jobs': 'kuwait',
  'oman-teacher-jobs': 'oman',
};
// The country hubs already carry the aliases their own scripts match on; reuse them so a guide
// and its country page can never disagree about what "قطر" or "الإمارات" covers.
const countryAliases = {};
for (const slug of countryDirs) {
  const hub = await readFile(path.join(ROOT, 'jobs', slug, 'index.html'), 'utf8').catch(() => null);
  const m = hub && /const aliases=(\[[^\]]*\])/.exec(hub);
  if (m) countryAliases[slug] = JSON.parse(m[1]).map((a) => String(a).trim().toLocaleLowerCase('ar'));
}
const kwHit = (text, kw) => new RegExp('(^|[^\\p{L}\\p{N}])' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}\\p{N}])', 'u').test(text);

const guideDirs = (await readdir(path.join(ROOT, 'guides'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
let guideRows = 0;
for (const slug of guideDirs) {
  const file = 'guides/' + slug + '/index.html';
  const html = await readFile(path.join(ROOT, file), 'utf8').catch(() => null);
  if (!html) continue;
  if (!html.includes('<!--TG_SSR:jobs-->') && !html.includes('<div id="tg-jobs"><p class="muted">جارٍ تحميل الوظائف...</p></div>')) continue;
  const kwMatch = /var KW=(\[[^\]]*\]),MAX=(\d+)/.exec(html);
  const KW = kwMatch ? JSON.parse(kwMatch[1]).map((k) => String(k).toLowerCase()) : [];
  const MAX = kwMatch ? Number(kwMatch[2]) : 8;
  const aliases = countryAliases[GUIDE_COUNTRY[slug] || ''] || [];
  const matched = jobs.filter(isOpen).sort(byNewest).filter((j) => {
    if (aliases.length) {
      const loc = String(j.location || '').toLocaleLowerCase('ar');
      return aliases.some((a) => loc.includes(a));
    }
    const m = meta(j.description);
    const t = [j.title, m.specialty, m.stage, j.location, m.city].join(' ').toLowerCase();
    return !KW.length || KW.some((k) => kwHit(t, k));
  });
  const rows = matched.slice(0, MAX);
  guideRows += rows.length;
  const inner = rows.length
    ? '<p class="muted">' + matched.length + ' وظيفة مطابقة حاليًا</p>' + rows.map((j) => {
      const m = meta(j.description);
      return '<article class="job"><h3><a href="/job/' + encodeURIComponent(j.id) + '/">' + esc(j.title || '') + '</a></h3><p>' + esc(j.company || '') + '</p><p>' + esc(j.location || '') + (m.city ? ' - ' + esc(m.city) : '') + '</p></article>';
    }).join('') + '<a class="btn" href="/jobs/">عرض كل الوظائف</a>'
    : '<p class="muted">لا توجد حاليًا وظائف منشورة مطابقة. تابع الصفحة لاحقًا أو تصفح كل الوظائف.</p>';
  let next = block(html, 'jobs', '<div id="tg-jobs"><p class="muted">جارٍ تحميل الوظائف...</p></div>', inner, ['<div id="tg-jobs">', '</div>']);
  if (next == null) continue;
  // With the same ids already in the HTML the panel's script finds nothing to change.
  const ids = rows.map((j) => String(j.id)).join(',');
  next = next.replace(/<div id="tg-jobs"(?: data-tg-ids="[^"]*")?>/, '<div id="tg-jobs" data-tg-ids="' + ids + '">');
  if (rows.length) {
    next = panelGuard(next);
    next = dropJobsPreload(next);
  }
  await write(file, next, html);
}

// ---- Subject hubs: /jobs/subject/<subject>/ ----
// scripts/content/build.py already pre-renders these panels; the page script only needs to stay
// out of the way, and the 5 MB snapshot preload has nothing left to feed.
const subjectDirs = (await readdir(path.join(ROOT, 'jobs', 'subject'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
let panelPages = 0;
for (const slug of subjectDirs) {
  const file = 'jobs/subject/' + slug + '/index.html';
  const html = await readFile(path.join(ROOT, file), 'utf8').catch(() => null);
  if (!html) continue;
  if (!/<div id="tg-jobs" data-tg-ids="[^"]+"[^>]*>[\s\S]{0,400}?<article class="job">/.test(html)) continue;
  let next = dropJobsPreload(panelGuard(html));
  await write(file, next, html);
  panelPages += 1;
}

// ---- Home counters: the two "جاري تحميل..." lines above the listing grids ----
const HOME_CARDS = 6;
const arUnit = (n, one, few) => { const k = Number(n) || 0; return k >= 3 && k <= 10 ? few : one; };
let home = await readFile(path.join(ROOT, 'index.html'), 'utf8');
const homeBefore = home;
home = block(home, 'jobsCount', '<strong id="jobsCount" class="listing-count">جاري تحميل الوظائف...</strong>',
  'عرض ' + HOME_CARDS + ' من أصل ' + homeJobs.length + ' ' + arUnit(homeJobs.length, 'وظيفة', 'وظائف'),
  ['<strong id="jobsCount" class="listing-count">', '</strong>']);
home = block(home, 'scholarshipsCount', '<strong id="scholarshipsCount" class="listing-count">جاري تحميل المنح...</strong>',
  'عرض ' + HOME_CARDS + ' من أصل ' + homeScholarships.length + ' ' + arUnit(homeScholarships.length, 'منحة', 'منح'),
  ['<strong id="scholarshipsCount" class="listing-count">', '</strong>']);
await write('index.html', home, homeBefore);

// ---- English home: rail, both grids and their counters ----
// Same createCard the page uses, read out of js/home-en.js so the markup cannot drift.
const enScript = await readFile(path.join(ROOT, 'js', 'home-en.js'), 'utf8');
const from = enScript.indexOf('const JOB_META_MARKER');
const to = enScript.indexOf('function bindCardEvents');
if (from < 0 || to < from) throw new Error('createCard source not found in js/home-en.js');
// The page's own translation table (TGX), so an English card carries the English title and
// summary the page shows, not the Arabic fallback.
const translations = await readJson('data/translations.json');
const TGX = {
  jobs: translations.jobs || {}, scholarships: translations.scholarships || {}, labels: translations.labels || {},
  get(kind, id) { const m = this[kind] || {}; return m[String(id)] || null; },
  en(value) {
    const n = String(value == null ? '' : value).replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ').trim();
    if (!n) return '';
    if (!/[\u0600-\u06FF]/.test(n)) return n;
    return (this.labels && this.labels[n]) || '';
  },
};
// createCard reads its English labels through tgFiltersApi(); in the page that is window.TGFilters
// from tg-filters.js, which is not loaded here. TGX.en is the same lookup the page ends up with,
// so hand the card that instead of leaving the helper undefined.
const enCreateCard = new Function('tgLanguage', 'window', 'tgWin', 'TGX', 'tgFiltersApi', enScript.slice(from, to) + '; return createCard;')('en', { tgWin }, tgWin, TGX, () => TGX);
const pickDiverse = (rows, n) => {
  const groups = new Map();
  // Snapshot order, not date order: data/home-jobs.json is already Gulf-first.
  rows.slice().forEach((r) => {
    const key = String((r && r.company) || '').trim() || ('id:' + r.id);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  });
  const lists = [...groups.values()];
  const out = [];
  while (out.length < n && lists.some((l) => l.length)) {
    for (let i = 0; i < lists.length && out.length < n; i += 1) if (lists[i].length) out.push(lists[i].shift());
  }
  return out;
};
let en = await readFile(path.join(ROOT, 'en', 'index.html'), 'utf8');
const enBefore = en;
en = block(en, 'enLatestRail', '<div class="tg-rail" id="latestJobsRail"><p class="loading-text" data-i18n="loadingShort"></p></div>',
  pickDiverse(homeJobs, HOME_CARDS).map((r) => enCreateCard(r, true)).join(''), ['<div class="tg-rail" id="latestJobsRail">', '</div>']);
en = block(en, 'enJobsGrid', '<div class="grid-container" id="jobsGrid"><p class="loading-text">Loading...</p></div>',
  homeJobs.slice(0, HOME_CARDS).map((r) => enCreateCard(r, true)).join(''), ['<div class="grid-container" id="jobsGrid">', '</div>']);
en = block(en, 'enScholarshipsGrid', '<div class="grid-container" id="scholarshipsGrid"><p class="loading-text">Loading...</p></div>',
  homeScholarships.slice().sort(byNewest).slice(0, HOME_CARDS).map((r) => enCreateCard(r, false)).join(''), ['<div class="grid-container" id="scholarshipsGrid">', '</div>']);
en = block(en, 'enJobsCount', '<strong id="jobsCount" class="listing-count">Loading jobs...</strong>',
  'Showing ' + HOME_CARDS + ' of ' + homeJobs.length + ' jobs', ['<strong id="jobsCount" class="listing-count">', '</strong>']);
en = block(en, 'enScholarshipsCount', '<strong id="scholarshipsCount" class="listing-count">Loading scholarships...</strong>',
  'Showing ' + HOME_CARDS + ' of ' + homeScholarships.length + ' scholarships', ['<strong id="scholarshipsCount" class="listing-count">', '</strong>']);
await write('en/index.html', en, enBefore);

console.log('Country hubs: ' + countryDirs.length + ' pages, ' + countryRows + ' adverts pre-rendered.');
console.log('Scholarship-type hubs: ' + typeDirs.length + ' pages, ' + typeRows + ' scholarships pre-rendered.');
console.log('Guides: ' + guideRows + ' related adverts pre-rendered.');
console.log('Subject hubs already pre-rendered: ' + panelPages + ' pages guarded.');
console.log('Files changed: ' + changed + ', already current: ' + skipped + '.');
