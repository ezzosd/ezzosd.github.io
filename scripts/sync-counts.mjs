// Writes the same numbers into every page that prints one.
//
// The counts come from scripts/lib/counts.mjs, which reads the generated page folders the same way
// sitemap-jobs.xml does: a page counts when it exists and does not carry noindex. So the figure on
// the home page, on /jobs/, on a country hub and in the sitemap describe the same set.
//
// Arabic and English are counted separately on purpose. A job with no English page is not in the
// English total, and the English page says a smaller number rather than borrowing the Arabic one.
//
// Runs after the thin-content passes (which decide what is indexable) and after the sitemap, and is
// idempotent: a second run changes nothing.
//
// Usage:  node scripts/sync-counts.mjs [--dry]

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeCounts, formatCount, arJobsWord, enJobsWord, SLUG_BY_ISO } from './lib/counts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const counts = await computeCounts(ROOT);

// "وظائف معلمين في الإمارات 2027: 718 وظيفة" -> base "وظائف معلمين في الإمارات 2027"
const AR_TAIL = /\s*[:：]\s*[\d,]*\s*(?:وظيفة|وظائف|وظيفة واحدة|وظيفتان|لا وظائف مفتوحة)\s*$/;
const EN_TAIL = /\s*[:：–-]\s*[\d,]*\s*(?:open posts?|listings?|jobs?)\s*$/;
// Strip until nothing is left to strip: a heading that already carries more than one count (an
// older run of this script, or a hand edit) must come back to its bare phrase, not lose one tail.
function barePhrase(text) {
  let out = text;
  for (let i = 0; i < 12; i += 1) {
    const next = out.replace(AR_TAIL, '').replace(EN_TAIL, '');
    if (next === out) return out;
    out = next;
  }
  return out;
}

const changes = [];
async function patch(file, fn) {
  const full = path.join(ROOT, file);
  let html;
  try { html = await readFile(full, 'utf8'); } catch { return; }
  const next = fn(html);
  if (next === html) return;
  changes.push(file);
  if (!DRY) await writeFile(full, next, 'utf8');
}

// A heading and its <title> carry the same phrase, so both are rebuilt from the same base.
function setHeading(html, base, phrase) {
  return html
    .replace(/(<h1[^>]*>)([^<]*)(<\/h1>)/, (m, open, text, close) => {
      const clean = barePhrase(text);
      return open + (base || clean) + ': ' + phrase + close;
    })
    .replace(/<title>([^<]*)<\/title>/, (m, title) => {
      // The site suffix comes off first: the count sits before it, so stripping the count from the
      // whole title would miss it and each run would append another one.
      const suffix = /TeachGrant/.test(title) ? 'TeachGrant' : 'تيتش جرانت';
      const clean = barePhrase(title.replace(/\s*\|\s*(?:تيتش جرانت|TeachGrant)\s*$/, ''));
      return '<title>' + (base || clean) + ': ' + phrase + ' | ' + suffix + '</title>';
    });
}

// The structured data and the meta description state the same figure as the heading. They are
// written when the hub page is generated, from the row count at that moment, so a later change to
// the counted set (a page that turns noindex, a job that closes) would leave them behind: /en/jobs/
// said 1,281 in its schema under a heading of 1,280.
function setSchemaNumbers(html, n) {
  const value = formatCount(n);
  return html
    .replace(/("name":"[^"]*?:\s*)[\d,]+(\s*open posts?")/g, '$1' + value + '$2')
    .replace(/(<meta name="description" content="Browse\s+)[\d,]+(\s+verified)/g, '$1' + value + '$2')
    .replace(/("description":"Browse\s+)[\d,]+(\s+verified)/g, '$1' + value + '$2')
    .replace(/(<meta property="og:description" content="Browse\s+)[\d,]+(\s+verified)/g, '$1' + value + '$2');
}

// Same for the Arabic hubs: the CollectionPage name carries "…: 136 وظيفة" and kept the figure it
// was generated with (Egypt said 136 in its schema under a heading of 150).
function setArSchemaNumber(html, n) {
  return html.replace(/("name":"[^"]*?:\s*)[\d,]+(\s*(?:وظيفة|وظائف)")/g, '$1' + formatCount(n) + '$2');
}

// 1. /jobs/ — the all-jobs hub.
await patch('jobs/index.html', (html) => setHeading(html, 'وظائف تعليمية للمعلمين', arJobsWord(counts.ar.total))
  .replace(/<!--TG_SSR:count-->[\s\S]*?<!--\/TG_SSR:count-->/, '<!--TG_SSR:count-->الوظائف المتاحة: ' + formatCount(counts.ar.total) + '<!--/TG_SSR:count-->'));

// 2. Country hubs, Arabic.
for (const [iso, slug] of Object.entries(SLUG_BY_ISO)) {
  const n = counts.ar.byCountry[slug] || 0;
  await patch('jobs/' + slug + '/index.html', (html) => setArSchemaNumber(setHeading(html, '', arJobsWord(n))
    // The "market in numbers" paragraph states the same figure in the body; it is hand-written on
    // some hubs, so it does not follow the heading on its own (Egypt said 136 under a heading of 136
    // while the page held 150).
    .replace(/(تضم صفحة [^<]{1,40}? حاليًا )[\d,]+( فرصة تعليمية)/, '$1' + formatCount(n) + '$2'), n));
}

// 3. Country hubs and the all-jobs hub, English. The Arabic page of the same country keeps its own
//    total: the two are different sets of pages, not one number translated.
for (const [iso, slug] of Object.entries(SLUG_BY_ISO)) {
  const n = counts.en.byCountry[slug] || 0;
  await patch('en/jobs/' + slug + '/index.html', (html) => setSchemaNumbers(setHeading(html, '', enJobsWord(n))
    .replace(/(id="count"[^>]*>)[\d,]+(\s*listings? available)/, '$1' + formatCount(n) + '$2'), n));
}
await patch('en/jobs/index.html', (html) => setSchemaNumbers(setHeading(html, 'Teaching jobs in the Gulf', enJobsWord(counts.en.total))
  .replace(/(id="count"[^>]*>)[\d,]+(\s*listings? available)/, '$1' + formatCount(counts.en.total) + '$2'), counts.en.total));

// 4. The paginated all-jobs pages print the total and the page count.
const pageDirs = (await readdir(path.join(ROOT, 'jobs', 'page'), { withFileTypes: true }).catch(() => []))
  .filter((entry) => entry.isDirectory() && /^\d+$/.test(entry.name))
  .map((entry) => Number(entry.name))
  .sort((a, b) => a - b);
// /jobs/ itself is page 1, so the total is the numbered folders plus one.
const pages = pageDirs.length + 1;
for (const n of pageDirs) {
  await patch('jobs/page/' + n + '/index.html', (html) => html
    .replace(/(الوظائف المتاحة:\s*)[\d,]+/, '$1' + formatCount(counts.ar.total))
    .replace(/(<h1[^>]*>[^<]*—\s*صفحة\s*)\d+(\s*من\s*)\d+/, '$1' + n + '$2' + pages)
    .replace(/(<title>[^<]*—\s*صفحة\s*)\d+(\s*من\s*)\d+/, '$1' + n + '$2' + pages));
}

// 5. Home pages: the job counters and the "showing X of Y" lines. Scholarship numbers are left
//    to the sitemap pass, which owns that list.
await patch('index.html', (html) => html
  .replace(/<!--TG_SSR:tgStatJobs-->[\s\S]*?<!--\/TG_SSR:tgStatJobs-->/, '<!--TG_SSR:tgStatJobs-->' + formatCount(counts.ar.total) + '<!--/TG_SSR:tgStatJobs-->')
  .replace(/<!--TG_SSR:tgMapJobs-->[\s\S]*?<!--\/TG_SSR:tgMapJobs-->/, '<!--TG_SSR:tgMapJobs-->' + formatCount(counts.ar.total) + '<!--/TG_SSR:tgMapJobs-->')
  .replace(/<!--TG_SSR:tgMapJobsM-->[\s\S]*?<!--\/TG_SSR:tgMapJobsM-->/, '<!--TG_SSR:tgMapJobsM-->' + formatCount(counts.ar.total) + '<!--/TG_SSR:tgMapJobsM-->')
  .replace(/(عرض \d+ من أصل )[\d,]+( وظيفة)/, '$1' + formatCount(counts.ar.total) + '$2')
);
await patch('en/index.html', (html) => html
  // The English home counts English pages: a reader on /en/ who follows the counter to a job list
  // must land on the same total the list itself shows.
  .replace(/(<strong id="tgStatJobs">)[\s\S]*?(<\/strong>)/, '$1' + formatCount(counts.en.total) + '$2')
  .replace(/(Showing \d+ of )[\d,]+( jobs)/, '$1' + formatCount(counts.en.total) + '$2')
);

console.log('Counts: Arabic ' + formatCount(counts.ar.total) + ' job pages, English ' + formatCount(counts.en.total) +
  ', scholarships ' + formatCount(counts.scholarships) + '. Pages updated: ' + changes.length + (DRY ? ' (dry run)' : '') + '.');
if (changes.length) console.log('  ' + changes.join(', '));
