// Bakes the English UI text into /en/index.html.
//
// The English home page used to ship the Arabic markup and let JavaScript swap the text after
// load, so a crawler, a slow phone or anyone with JS off saw an Arabic page at an English URL.
// The English strings already exist in js/home-en.js (the same dictionary the language switch
// uses), so this script writes them into the HTML itself. It is idempotent: a second run finds
// the text already English and changes nothing.
//
// Usage: node scripts/localize-english-home.mjs

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = path.join(ROOT, 'en', 'index.html');
const SCRIPT = path.join(ROOT, 'js', 'home-en.js');

const source = await readFile(SCRIPT, 'utf8');
const dictStart = source.indexOf('const TG_TEXT');
const arStart = source.indexOf('ar: {', dictStart);
const enStart = source.indexOf('en: {', arStart);
if (dictStart < 0 || arStart < 0 || enStart < 0) {
  console.error('ERROR: could not find the TG_TEXT dictionary in js/home-en.js');
  process.exit(1);
}

// Both halves are plain object literals inside the site's own script; read them the same way the
// page does rather than hand-copying strings that would drift.
function objectAt(index) {
  let depth = 0;
  for (let i = index; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(index, i + 1);
    }
  }
  throw new Error('unbalanced dictionary');
}
const AR = new Function('return ' + objectAt(arStart + 4))();
const EN = new Function('return ' + objectAt(enStart + 4))();

// The filter dropdown labels are translated by the page's own option map, not by the dictionary.
const OPTIONS = {
  'كل الدول': 'All countries', 'كل أنواع الوظائف': 'All job types', 'كل المدن': 'All cities',
  'كل التخصصات': 'All subjects', 'كل مواعيد التقديم': 'All deadlines', 'مواعيد سارية': 'Active deadlines',
  'مواعيد منتهية': 'Expired deadlines', 'كل تواريخ النشر': 'All publication dates',
  'آخر 7 أيام': 'Last 7 days', 'آخر 30 يومًا': 'Last 30 days', 'آخر 3 أشهر': 'Last 3 months',
  'كل أنواع البرامج': 'All program types', 'كل المراحل الدراسية': 'All study levels',
  'الثانوية العامة': 'High school', 'التعليم المهني': 'Vocational', 'بكالوريوس': "Bachelor's",
  'ماجستير': "Master's", 'دكتوراه': 'PhD', 'زمالة / أخرى': 'Fellowship / Other',
  'كل أنواع التمويل': 'All funding types', 'ممولة بالكامل': 'Fully funded', 'ممولة جزئيًا': 'Partially funded',
  'تغطية الرسوم الدراسية': 'Tuition only', 'بدون تمويل': 'Unfunded', 'التمويل غير محدد': 'Funding not specified',
  'كل الحالات': 'All statuses', 'مفتوحة الآن': 'Open now', 'قريبًا': 'Upcoming', 'مغلقة': 'Closed',
  'إعادة ضبط': 'Reset filters',
};

// Text that carries no data-i18n key, plus a few labels the page used to show half-translated.
const EXTRA = {
  'البوت': 'Bot',
  'رابط التقديم ↗': 'Application link ↗',
  'TeachGrant — تيتش جرانت': 'TeachGrant',
  'تصفح Scholarships': 'Browse scholarships',
  'أحدث Scholarships': 'Latest scholarships',
  'أحدث Teaching jobs': 'Latest teaching jobs',
  'اكتشف Scholarships ←': 'Explore scholarships →',
  'ابدأ الآن ←': 'Start now →',
  'كل وظيفة مراجعة على Ad الجهة': "Every job checked against the employer's advert",
  'ننشر ما ورد في Ad المدرسة نفسه فقط: المتطلبات، وموعد الإغلاق، ورابط التقديم المباشر.':
    "We publish only what the school's own advert states: the requirements, the closing date and the direct application link.",
  'التدرب على مقابلات Teaching jobs.': 'Practice for teaching job interviews.',
  'اكتشف Teaching jobs وScholarships، واستفد من الأدوات والموارد التي تساعدك على التقدم أكاديميًا ومهنيًا.':
    'Discover teaching jobs and scholarships, and use practical tools and resources to move forward academically and professionally.',
};

const translations = JSON.parse(await readFile(path.join(ROOT, 'data', 'translations.json'), 'utf8'));
const LABELS = Object.entries(translations.labels || {}).filter(([ar, en]) => ar && en).sort((a, b) => b[0].length - a[0].length);
const escapeRegExp = (value) => value.replace(/[.*+?^$()|[\]\\]/g, ch => '\\' + ch);
const MAP = new Map();
const MAP = new Map();
for (const [key, ar] of Object.entries(AR)) {
  const en = EN[key];
  if (!en || !ar || ar === en) continue;
  if (!MAP.has(ar)) MAP.set(ar, en);
}
for (const [ar, en] of Object.entries(OPTIONS)) if (!MAP.has(ar)) MAP.set(ar, en);
for (const [ar, en] of Object.entries(EXTRA)) if (!MAP.has(ar)) MAP.set(ar, en);

const arabic = (text) => /[\u0600-\u06FF]/.test(text);
const translate = (text) => {
  const key = text.replace(/\s+/g, ' ').trim();
  if (!key || !arabic(key)) return text;
  const lead = text.match(/^\s*/)[0];
  const tail = text.match(/\s*$/)[0];
  const hit = MAP.get(key);
  if (hit) return lead + hit + tail;
  let next = key;
  for (const [ar, en] of LABELS) {
    const pattern = new RegExp('(^|[^\\u0600-\\u06FF])' + escapeRegExp(ar) + '(?=$|[^\\u0600-\\u06FF])', 'g');
    next = next.replace(pattern, (_, prefix) => prefix + en);
  }
  return next === key ? text : lead + next + tail;
};

let html = await readFile(PAGE, 'utf8');

// Only text nodes: script and style bodies are code, not copy.
const parts = html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/i);
let changed = 0;
for (let i = 0; i < parts.length; i += 1) {
  if (/^<(script|style)/i.test(parts[i])) continue;
  let chunk = parts[i];
  // Keyed elements first: the key names the exact string, so a node whose stored text drifted
  // (or was left half-translated) still gets the dictionary's English.
  chunk = chunk.replace(/(<([a-z0-9-]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([^<>]*)(<\/\2>)/gi, (match, open, tag, key, text, close) => {
    const en = EN[key];
    if (!en || !arabic(text)) return match;
    changed += 1;
    return open + en + close;
  });
  chunk = chunk.replace(/(<([a-z0-9-]+)\b[^>]*\bdata-i18n-placeholder="([^"]+)"[^>]*)(>)/gi, (match, open, tag, key, gt) => {
    const en = EN[key];
    if (!en) return match;
    if (!/\bplaceholder="[^"]*"/i.test(open)) return match;
    changed += 1;
    return open.replace(/\bplaceholder="[^"]*"/i, 'placeholder="' + en.replace(/"/g, '&quot;') + '"') + gt;
  });
  chunk = chunk.replace(/>([^<>]+)</g, (match, text) => {
    const next = translate(text);
    if (next !== text) changed += 1;
    return '>' + next + '<';
  });
  parts[i] = chunk;
}
html = parts.join('');

// The head: title and description are what a search result shows.
html = html.replace(/<title>[^<]*<\/title>/, '<title>TeachGrant | Education &amp; Career Platform</title>');
html = html.replace(/(<meta name="description" content=")[^"]*(")/, '$1TeachGrant is an education and career platform for teachers and students: teaching jobs and scholarships, each checked against the employer\'s or funder\'s own announcement.$2');

await writeFile(PAGE, html, 'utf8');

const left = [];
for (const chunk of html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/i)) {
  if (/^<(script|style)/i.test(chunk)) continue;
  for (const match of chunk.matchAll(/>([^<>]+)</g)) {
    const text = match[1].replace(/\s+/g, ' ').trim();
    if (text && arabic(text) && !left.includes(text)) left.push(text);
  }
}
console.log('English home page: ' + changed + ' node(s) translated. Arabic text left: ' + left.length + '.');
if (left.length) console.log('Left in Arabic: ' + left.slice(0, 40).join(' | '));
