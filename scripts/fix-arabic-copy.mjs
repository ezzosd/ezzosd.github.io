// Arabic copy fixes that must survive every rebuild.
//
// Owner rule (23 Dec 2026): every published string is Modern Standard Arabic, never Egyptian
// dialect. The interface wording below is fixed at its source (scripts/generate-static-
// opportunities.mjs and data/job-page-text.json); this pass keeps pages that were generated
// before that fix, or from an older per-listing patch, in line.
//
// Two things the audit found on 22 Dec 2026 and the owner asked to fix:
//  1. The footer's country links still said "وظائف معلمين في الإمارات 2026" while every page title
//     says 2027. The year is written here, so a new footer copy cannot bring the old one back.
//  2. The brand line "More Learning. Brighter Futures." sat in Arabic pages (footer and the hub
//     eyebrow), leaving an English word inside an Arabic list. Arabic pages get the Arabic line;
//     the English pages keep the English one.
//
// Walks the Arabic pages only (/en/ is left alone) and is idempotent.
//
// Usage: node scripts/fix-arabic-copy.mjs [--dry]

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');

const TAGLINE_EN = 'More Learning. Brighter Futures.';
const TAGLINE_AR = 'تعلّم أكثر. مستقبل أكثر إشراقًا.';
// "وظائف معلمين في <country> 2026" -> 2027, whatever the country word is.
const YEAR_RE = /(وظائف معلمين في [^<]{0,40}?) 2026/g;

// Interface wording in Modern Standard Arabic. Only whole strings that the site itself writes
// (FAQ questions, section headings) are listed here, so an advert's own words are never touched.
const FUSHA_UI = [
  ['قبل ما تقدّم على الوظيفة دي', 'قبل التقديم على هذه الوظيفة'],
  ['إمتى آخر موعد للتقديم على الوظيفة دي؟', 'متى آخر موعد للتقديم على هذه الوظيفة؟'],
  ['إمتى آخر موعد للتقديم على هذه الوظيفة؟', 'متى آخر موعد للتقديم على هذه الوظيفة؟'],
  ['إمتى آخر موعد للتقديم على هذه المنحة؟', 'متى آخر موعد للتقديم على هذه المنحة؟'],
  ['فين مكان الوظيفة؟', 'أين مكان الوظيفة؟'],
  ['إزاي أقدّم على الوظيفة؟', 'كيف أقدّم على الوظيفة؟'],
  ['إزاي أقدّم على المنحة؟', 'كيف أقدّم على المنحة؟'],
  ['إزاي أقدّم؟', 'كيف أقدّم؟'],
  ['إيه الشروط؟', 'ما الشروط؟'],
  ['إيه الشروط الأساسية؟', 'ما الشروط الأساسية؟'],
  ['إيه المادة؟', 'ما المادة؟'],
  ['إيه المادة المطلوبة؟', 'ما المادة المطلوبة؟'],
  ['إيه المادة بالضبط؟', 'ما المادة بالضبط؟'],
  ['إيه المطلوب؟', 'ما المطلوب؟'],
  ['إيه المطلوب في الخبرة؟', 'ما المطلوب في الخبرة؟'],
  ['إيه المؤهل المطلوب؟', 'ما المؤهل المطلوب؟'],
  ['إيه المؤهلات المطلوبة؟', 'ما المؤهلات المطلوبة؟'],
  ['إيه المؤهل والخبرة؟', 'ما المؤهل والخبرة؟'],
  ['إيه المؤهل والخبرة المطلوبة؟', 'ما المؤهل والخبرة المطلوبان؟'],
  ['إيه المؤهل واللغة المطلوبة؟', 'ما المؤهل واللغة المطلوبان؟'],
  ['إيه المسمى؟', 'ما المسمى الوظيفي؟'],
  ['إيه المرحلة؟', 'ما المرحلة؟'],
  ['إيه المرحلة المطلوبة؟', 'ما المرحلة المطلوبة؟'],
  ['إيه المرحلة والشهادات؟', 'ما المرحلة والشهادات؟'],
  ['إيه المرحلة الدراسية المستهدفة؟', 'ما المرحلة الدراسية المستهدفة؟'],
  ['إيه نوع العقد؟', 'ما نوع العقد؟'],
  ['إيه نوع التعاقد؟', 'ما نوع التعاقد؟'],
  ['إيه نوع الدوام؟', 'ما نوع الدوام؟'],
  ['إيه نوع المؤسسة؟', 'ما نوع المؤسسة؟'],
  ['إيه نوع العمل؟', 'ما نوع العمل؟'],
  ['إيه الدور؟', 'ما الدور؟'],
  ['إيه الدور بالضبط؟', 'ما الدور بالضبط؟'],
  ['إيه الخبرة المطلوبة؟', 'ما الخبرة المطلوبة؟'],
  ['إيه المنهج؟', 'ما المنهج؟'],
  ['إيه المنهج المطلوب؟', 'ما المنهج المطلوب؟'],
  ['إيه المنهج اللي هدرّس فيه؟', 'ما المنهج الذي سأدرّسه؟'],
  ['إيه المهام؟', 'ما المهام؟'],
  ['إيه أهم مهام الوظيفة؟', 'ما أهم مهام الوظيفة؟'],
  ['إيه المواد؟', 'ما المواد؟'],
  ['إيه المواد المطلوبة؟', 'ما المواد المطلوبة؟'],
  ['إيه القسم؟', 'ما القسم؟'],
  ['إيه شروط التعيين؟', 'ما شروط التعيين؟'],
  ['إيه الراتب؟', 'ما الراتب؟'],
  ['إيه الحزمة؟', 'ما الحزمة؟'],
  ['إيه حجم المدرسة؟', 'ما حجم المدرسة؟'],
  ['إيه حجم المرحلة؟', 'ما حجم المرحلة؟'],
  ['إيه الشهادات التي تدرّسها المدرسة؟', 'ما الشهادات التي تدرّسها المدرسة؟'],
  ['إيه الصفوف؟', 'ما الصفوف؟'],
  ['إيه المزايا المفضلة؟', 'ما المزايا المفضلة؟'],
  ['إيه الشرط؟', 'ما الشرط؟'],
  ['إيه البرنامج؟', 'ما البرنامج؟'],
  ['إيه المتطلبات المطلوبة؟', 'ما المتطلبات المطلوبة؟'],
  ['مين يقدر يقدّم على المنحة؟', 'من يمكنه التقديم على المنحة؟'],
  ['الوظيفة لأي عام؟', 'الوظيفة لأي عام دراسي؟'],
  ['الوظيفة للمثبتين بس؟', 'هل الوظيفة للمثبتين فقط؟'],
  ['الوظيفة للمثبتين في التعليم الفرنسي بس؟', 'هل الوظيفة للمثبتين في التعليم الفرنسي فقط؟'],
  ['الوظيفة مؤكدة ولا محتملة؟', 'هل الوظيفة مؤكدة أم محتملة؟'],
  ['الوظيفة مؤكدة؟', 'هل الوظيفة مؤكدة؟'],
  ['الوظيفة بتطلب خبرة قد إيه؟', 'ما الخبرة التي تطلبها الوظيفة؟'],
  ['الوظيفة بتطلب خبرة؟', 'هل تطلب الوظيفة خبرة؟'],
  ['الوظيفة فيها رئاسة قسم؟', 'هل تشمل الوظيفة رئاسة قسم؟'],
  ['الوظيفة تدريس ولا إدارة؟', 'هل الوظيفة تدريس أم إدارة؟'],
  ['الدور دائم ولا مؤقت؟', 'هل الدور دائم أم مؤقت؟'],
];

async function walk(dir, out = []) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name === 'en' || e.name === 'preview' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = await walk(ROOT);
let yearFixed = 0;
let taglineFixed = 0;
let uiFixed = 0;
let uiStrings = 0;
for (const file of files) {
  const html = await readFile(file, 'utf8');
  let next = html;
  const years = (next.match(YEAR_RE) || []).length;
  if (years) next = next.replace(YEAR_RE, '$1 2027');
  let taglines = 0;
  if (next.includes(TAGLINE_EN)) {
    taglines = next.split(TAGLINE_EN).length - 1;
    next = next.split(TAGLINE_EN).join(TAGLINE_AR);
  }
  let ui = 0;
  for (const [from, to] of FUSHA_UI) {
    if (!next.includes(from)) continue;
    const n = next.split(from).length - 1;
    next = next.split(from).join(to);
    ui += n;
  }
  if (next === html) continue;
  if (years) yearFixed += 1;
  if (taglines) taglineFixed += 1;
  if (ui) { uiFixed += 1; uiStrings += ui; }
  if (!DRY) await writeFile(file, next, 'utf8');
}
console.log('Arabic pages: ' + files.length + ', footer years moved to 2027: ' + yearFixed +
  ', brand line Arabised: ' + taglineFixed +
  ', dialect interface strings moved to Fusha: ' + uiStrings + ' on ' + uiFixed + ' pages');
