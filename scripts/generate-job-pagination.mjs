// Pre-renders crawlable pagination for the all-jobs listing.
//
// /jobs/ shows twelve cards and then loads the rest from Supabase in the browser, so a crawler
// that does not run the loader only ever sees those twelve links out of ~1,350 open adverts. This
// script writes /jobs/page/2/ … /jobs/page/N/ as plain HTML: the same head, header and filter
// block, thirty cards each, a real <a href> pager, rel=prev/next and a self-canonical. It also
// drops a pager into /jobs/index.html so page 1 links forward.
//
// Nothing here reads the database: it uses data/jobs.json, which scripts/generate-listings.mjs
// writes earlier in the same run, so the pages always describe the same open set as the cards.
//
// Usage:  node scripts/generate-job-pagination.mjs

import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readTable } from './lib/source.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://teachgrant.tech';
const PER_PAGE = 30;
const HUB = path.join(ROOT, 'jobs', 'index.html');
const PAGE_DIR = path.join(ROOT, 'jobs', 'page');

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (text, n) => {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n).replace(/[\s،.,؛:-]+\S*$/, '') + '…' : t;
};

// readTable merges data/jobs-extra.json (the hand-added adverts, ids from 900001) into the
// snapshot, so the pre-rendered pages and the /jobs/ first screen show the same open set the
// counters and the client index already use.
const jobRows = await readTable('jobs');
const redirects = JSON.parse(await readFile(path.join(ROOT, 'data', 'redirects.json'), 'utf8').catch(() => '{}'));
const merged = new Set(Object.keys((redirects && redirects.jobs) || {}).map(String));
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
const jobs = (jobRows || [])
  .filter((j) => !merged.has(String(j.id)))
  .filter((j) => {
    const d = String(j.deadline || '').slice(0, 10);
    return !d || d >= today;
  });
if (!jobs.length) {
  console.error('ERROR: data/jobs.json holds no open jobs; leaving the pagination pages untouched.');
  process.exit(1);
}

const hub = await readFile(HUB, 'utf8');
const bodyAt = hub.indexOf('<body');
const gridAt = hub.indexOf('<!--TG_SSR:grid-->');
const gridEndAt = hub.indexOf('<!--/TG_SSR:grid-->');
const countAt = hub.indexOf('<!--TG_SSR:count-->');
const countEndAt = hub.indexOf('<!--/TG_SSR:count-->');
const moreAt = hub.indexOf('<button type="button" class="more"');
if (bodyAt < 0 || gridAt < 0 || gridEndAt < 0 || countAt < 0 || countEndAt < 0) {
  console.error('ERROR: /jobs/index.html no longer carries the markers this script builds from.');
  process.exit(1);
}

function card(job) {
  const href = '/job/' + job.id + '/';
  const tags = [job.location, job.type].filter(Boolean).map((t) => '<span class="tag">' + esc(t) + '</span>').join('');
  return '<article class="card">' +
    '<h2><a class="scholarship-title" href="' + href + '">' + esc(job.title) + '</a></h2>' +
    (job.company ? '<div class="muted">' + esc(job.company) + '</div>' : '') +
    '<div class="tags">' + tags + '</div>' +
    '<p class="muted">' + esc(clamp(job.description, 150)) + '</p>' +
    '<a class="apply" href="' + href + '">عرض تفاصيل الوظيفة ←</a></article>';
}

function pager(current, total) {
  const url = (n) => (n === 1 ? SITE + '/jobs/' : SITE + '/jobs/page/' + n + '/');
  const href = (n) => (n === 1 ? '/jobs/' : '/jobs/page/' + n + '/');
  const numbers = [];
  const window = new Set([1, total, current - 1, current, current + 1]);
  for (let n = 1; n <= total; n += 1) if (window.has(n) && n >= 1) numbers.push(n);
  const items = [];
  if (current > 1) items.push('<a class="pg-step" href="' + href(current - 1) + '" rel="prev">السابق</a>');
  let last = 0;
  for (const n of numbers) {
    if (last && n - last > 1) items.push('<span class="pg-gap">…</span>');
    items.push(n === current
      ? '<span class="pg-current" aria-current="page">' + n + '</span>'
      : '<a href="' + href(n) + '">' + n + '</a>');
    last = n;
  }
  if (current < total) items.push('<a class="pg-step" href="' + href(current + 1) + '" rel="next">التالي</a>');
  return '<nav class="pager" aria-label="صفحات قائمة الوظائف">' + items.join('') + '</nav>';
}

const PAGER_CSS = '<style id="tg-pager">.pager{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:22px 0 8px}' +
  '.pager a,.pager span{min-width:38px;padding:8px 12px;border-radius:10px;border:1px solid #d7e3f2;background:#fff;color:#0a2864;font-weight:700;text-align:center;text-decoration:none}' +
  '.pager a:hover{background:#eef5fd}.pager .pg-current{background:#1e6fd0;border-color:#1e6fd0;color:#fff}' +
  '.pager .pg-gap{border:0;background:none}.pager .pg-step{background:#f4f8fd}</style>';

// The /jobs/ first screen is written by scripts/generate-listings.mjs from featuredFirst(jobs), which
// is not this list's order: a featured advert can sit in the twelve cards while the plain list has it
// hundreds of rows down. Reading the ids actually in that grid and paginating what is left keeps every
// advert on exactly one page — no card shown twice, and no advert reachable only from the client
// loader that a crawler never runs.
const gridHtml = hub.slice(gridAt, gridEndAt);
const gridIds = new Set();
for (const part of gridHtml.split('href="/job/').slice(1)) {
  const id = part.slice(0, part.indexOf('/'));
  if (/^\d+$/.test(id)) gridIds.add(id);
}
const rest = jobs.filter((j) => !gridIds.has(String(j.id)));
const pages = 1 + Math.ceil(rest.length / PER_PAGE);
const totalLabel = jobs.length.toLocaleString('en-US');

await rm(PAGE_DIR, { recursive: true, force: true });
await mkdir(PAGE_DIR, { recursive: true });

const head = hub.slice(0, bodyAt);
const shell = hub.slice(bodyAt, gridAt);
const tail = hub.slice(gridEndAt + '<!--/TG_SSR:grid-->'.length)
  .replace(/<button type="button" class="more"[\s\S]*?<\/button>/, '')
  // /jobs/ carries its own pager once this script has run; it must not be copied into every page.
  .replace(/<nav class="pager"[\s\S]*?<\/nav>/g, '')
  // The loader fills #grid from Supabase on load. On a paginated page that would replace the
  // thirty cards below with the first twelve of the whole list, so it is dropped here.
  .replace(/<script>[\s\S]*?tgInitRan[\s\S]*?<\/script>/, '');

for (let n = 2; n <= pages; n += 1) {
  const slice = rest.slice((n - 2) * PER_PAGE, (n - 1) * PER_PAGE);
  const title = 'وظائف تعليمية للمعلمين — صفحة ' + n + ' من ' + pages + ' | تيتش جرانت';
  const description = 'صفحة ' + n + ' من ' + pages + ' في قائمة الوظائف التعليمية: ' + totalLabel +
    ' وظيفة مفتوحة للمعلمين في الخليج، كل واحدة برابط إعلانها الرسمي وموعد التقديم.';
  const canonical = SITE + '/jobs/page/' + n + '/';
  let doc = head
    .replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(title) + '</title>')
    .replace(/<link rel="canonical"[^>]*>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<\/head>/, '<meta name="description" content="' + esc(description) + '">' +
      '<link rel="canonical" href="' + canonical + '">' +
      '<link rel="prev" href="' + (n === 2 ? SITE + '/jobs/' : SITE + '/jobs/page/' + (n - 1) + '/') + '">' +
      (n < pages ? '<link rel="next" href="' + SITE + '/jobs/page/' + (n + 1) + '/">' : '') +
      '<link rel="alternate" hreflang="ar" href="' + canonical + '"><link rel="alternate" hreflang="x-default" href="' + canonical + '">' +
      '<meta name="robots" content="index,follow,max-image-preview:large">' + PAGER_CSS + '</head>');
  doc += shell
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, '<h1>وظائف تعليمية للمعلمين — صفحة ' + n + ' من ' + pages + '</h1>')
    .replace(/<!--TG_SSR:count-->[\s\S]*?<!--\/TG_SSR:count-->/, 'الوظائف المتاحة: ' + totalLabel + ' · الصفحة ' + n + ' من ' + pages);
  // `shell` already ends with the opening <div class="grid">, so the cards go straight in and the
  // pager sits after the grid closes — inside the grid it would become a second column.
  doc += slice.map(card).join('') + '</div>' + pager(n, pages);
  doc += tail;
  const dir = path.join(PAGE_DIR, String(n));
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), doc, 'utf8');
}

// Page 1 gets the same pager so a crawler that lands on /jobs/ can walk the whole list.
// The hub's grid closes with </div> right after the marker, so the pager goes after that tag.
// Any pager a previous run wrote is removed first: the hub is the script's own input, so appending
// without clearing would stack one pager per run.
let hubClean = hub.replace(/<nav class="pager"[\s\S]*?<\/nav>/g, '');
const cleanGridEnd = hubClean.indexOf('<!--/TG_SSR:grid-->');
// Below the "عرض المزيد" button, so the pager reads as a way through the whole list rather than a
// strip squeezed between the cards and the button that loads more of them.
const moreCloseAt = hubClean.indexOf('</button>', cleanGridEnd);
const insertAt = moreCloseAt > -1 ? moreCloseAt + '</button>'.length : hubClean.indexOf('</div>', cleanGridEnd) + '</div>'.length;
let nextHub = hubClean.slice(0, insertAt) + pager(1, pages) + hubClean.slice(insertAt);
if (!/id="tg-pager"/.test(nextHub)) nextHub = nextHub.replace('</head>', PAGER_CSS + '</head>');
if (nextHub !== hub) await writeFile(HUB, nextHub, 'utf8');

console.log('Pagination: ' + totalLabel + ' open jobs, ' + pages + ' pages of ' + PER_PAGE +
  ', wrote ' + (pages - 1) + ' page(s) under /jobs/page/ and linked them from /jobs/.');
