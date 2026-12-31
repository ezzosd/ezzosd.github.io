// Country hubs cross-link every other country hub, in both languages.
//
// Search Console reported /jobs/oman/, /jobs/bahrain/, /jobs/egypt/ and /en/jobs/saudi-arabia/
// as "URL unknown to Google" while the same pages sat in sitemap-pages.xml: a sitemap entry is a
// hint, and these hubs had almost no links pointing at them (the three biggest hubs listed two
// neighbours, the English hubs listed none). This step gives every country hub a block that links
// the other nine in its own language plus the all-jobs and all-scholarships pages, so a crawler
// that reaches one hub reaches all of them.
//
// The Arabic block reuses the page's own .panel/.topics styles; the English hubs carry no such
// classes, so their block brings the small style it needs, drawn from the site's palette.
//
// Idempotent: the Arabic "صفحات قد تهمك" list is replaced, the English block sits inside markers.
// Usage: node scripts/inject-country-nav.mjs

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const COUNTRIES = [
  ['uae', 'الإمارات', 'United Arab Emirates', 'the UAE'],
  ['saudi-arabia', 'السعودية', 'Saudi Arabia', 'Saudi Arabia'],
  ['qatar', 'قطر', 'Qatar', 'Qatar'],
  ['kuwait', 'الكويت', 'Kuwait', 'Kuwait'],
  ['oman', 'عُمان', 'Oman', 'Oman'],
  ['bahrain', 'البحرين', 'Bahrain', 'Bahrain'],
  ['jordan', 'الأردن', 'Jordan', 'Jordan'],
  ['egypt', 'مصر', 'Egypt', 'Egypt'],
  ['morocco', 'المغرب', 'Morocco', 'Morocco'],
  ['tunisia', 'تونس', 'Tunisia', 'Tunisia'],
];

const AR_BLOCK = (slug) => '<section class="panel" id="country-nav"><h2>وظائف حسب الدولة</h2><ul class="topics">' +
  COUNTRIES.filter(([s]) => s !== slug)
    .map(([s, ar]) => '<li><a class="link" href="/jobs/' + s + '/">وظائف المعلمين في ' + ar + '</a></li>')
    .join('') +
  '<li><a class="link" href="/jobs/">كل الوظائف التعليمية</a></li>' +
  '<li><a class="link" href="/scholarships/">جميع المنح الدراسية</a></li>' +
  '</ul></section>';

const EN_CSS = '<style id="tg-country-nav">#country-nav{padding:26px 0}#country-nav h2{margin:0 0 12px;color:#102b46}#country-nav ul{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0}#country-nav a{display:inline-block;padding:8px 14px;border:1px solid #e2eaf3;border-radius:999px;background:#f7f9fc;color:#102b46;font-weight:700;text-decoration:none}#country-nav a:hover{border-color:#b8ccec;background:#fff}</style>';
const EN_BLOCK = (slug) => EN_CSS + '<!--TG_COUNTRY_NAV--><section id="country-nav"><h2>Teaching jobs by country</h2><ul>' +
  COUNTRIES.filter(([s]) => s !== slug)
    .map(([s, , en, label]) => '<li><a href="/en/jobs/' + s + '/">Teaching jobs in ' + label + '</a></li>')
    .join('') +
  '<li><a href="/en/jobs/">All teaching jobs</a></li>' +
  '<li><a href="/en/scholarships/">All scholarships</a></li>' +
  '</ul></section><!--/TG_COUNTRY_NAV-->';

let arChanged = 0, enChanged = 0, missing = [];
for (const [slug] of COUNTRIES) {
  // Arabic hub: replace the existing "صفحات قد تهمك" country list in place.
  const arFile = path.join(ROOT, 'jobs', slug, 'index.html');
  let ar;
  try { ar = await readFile(arFile, 'utf8'); } catch { missing.push('jobs/' + slug); continue; }
  const next = ar.replace(/<section class="panel"><h2>صفحات قد تهمك<\/h2><ul class="topics">[\s\S]*?<\/ul><\/section>/, AR_BLOCK(slug));
  if (next === ar) { console.warn('no "صفحات قد تهمك" block in jobs/' + slug); continue; }
  await writeFile(arFile, next, 'utf8');
  arChanged += 1;

  // English hub: insert (or refresh) the block just before </main>.
  const enFile = path.join(ROOT, 'en', 'jobs', slug, 'index.html');
  let en;
  try { en = await readFile(enFile, 'utf8'); } catch { missing.push('en/jobs/' + slug); continue; }
  let enNext;
  if (en.includes('<!--TG_COUNTRY_NAV-->')) {
    enNext = en.replace(/<!--TG_COUNTRY_NAV-->[\s\S]*?<!--\/TG_COUNTRY_NAV-->/, EN_BLOCK(slug).replace(/^<style[\s\S]*?<\/style>/, ''));
  } else {
    enNext = en.replace(/<\/main>/, EN_BLOCK(slug) + '</main>');
  }
  if (enNext === en) continue;
  await writeFile(enFile, enNext, 'utf8');
  enChanged += 1;
}

console.log('Country nav: ' + arChanged + ' Arabic hub(s) and ' + enChanged + ' English hub(s) updated' +
  (missing.length ? '; no page for: ' + missing.join(', ') : '') + '.');
