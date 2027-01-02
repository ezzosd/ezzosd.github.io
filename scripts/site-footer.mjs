// One footer for the whole site.
//
// Owner request (23 Dec 2026): the footer should look newer and simpler, and the scholarships
// Telegram channel has to sit next to "contact us" instead of the stray "· link" the channel
// pass used to leave at the bottom of the page.
//
// Why this runs as a last pass instead of being edited into every generator: the footer markup is
// written by nine different scripts (job pages, English pages, hubs, tools, the channel pass, the
// Arabic-copy pass). A pass that runs after all of them is the only way one footer survives a
// rebuild. It is idempotent: whatever footer a page carries is replaced, so running it twice gives
// the same file.
//
// What is preserved: every link the page's own footer carried (legal links, "advertise your
// school's jobs", country links), the disclaimer paragraph where the page had one, the #year span
// the homepage script fills, and the Tiji trademark line. No new internal links are added.
//
// Usage: node scripts/site-footer.mjs [--dry]

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const YEAR = 2027;
const COPY_YEAR = 2026;

/* ---------------------------------------------------------------- icons (inline, 24x24) ---- */

const ICON = {
  mail: '<path fill-rule="evenodd" d="M2 6.5A2.5 2.5 0 0 1 4.5 4h15A2.5 2.5 0 0 1 22 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17.5v-11zm2.4-.6 7.6 5.1 7.6-5.1H4.4z"/>',
  telegram:
    '<path d="M21.9 4.6 18.9 19c-.2 1-.8 1.2-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-.9.5l.3-4.6 8.5-7.7c.4-.3-.1-.5-.6-.2L7.3 13.1l-4.5-1.4c-1-.3-1-1 .2-1.4L20.4 3.4c.8-.3 1.5.2 1.5 1.2z"/>',
  facebook:
    '<path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.45 2.9h-2.33V22c4.78-.79 8.44-4.94 8.44-9.94z"/>',
  group:
    '<path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0c-.3 0-.6 0-1 .1 1.2.9 2 2 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z"/>',
  whatsapp:
    '<path fill-rule="evenodd" d="M12.04 2A9.9 9.9 0 0 0 2.13 11.9c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.46 12.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.4.1-.6.1-.1.3-.3.4-.5.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3z"/>',
  x: '<path d="M18.9 2H22l-6.9 7.9L23 22h-6.3l-4.9-6.4L6.1 22H3l7.4-8.5L2.6 2h6.4l4.4 5.8L18.9 2zm-1.1 18h1.7L7.3 3.8H5.5L17.8 20z"/>',
  cap: '<path d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3zM5 13.2V17c0 2 3.1 3.5 7 3.5s7-1.5 7-3.5v-3.8l-7 3.8-7-3.8z"/>',
  linkedin:
    '<path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z"/>',
  youtube:
    '<path d="M23 12s0-3.3-.4-4.9c-.2-.9-.9-1.6-1.8-1.8C19.2 4.9 12 4.9 12 4.9s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 8.7 1 12 1 12s0 3.3.4 4.9c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.6.4-4.9.4-4.9zM9.8 15.5v-7l5.9 3.5-5.9 3.5z"/>',
};

const svg = (name) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICON[name] + '</svg>';

/* ------------------------------------------------------------------------- the links ---- */

const SOCIAL = [
  { icon: 'facebook', url: 'https://www.facebook.com/teachgrant.tech', ar: 'فيسبوك', en: 'Facebook' },
  { icon: 'whatsapp', url: 'https://chat.whatsapp.com/HWUy3e9omDr44DoD3vJWfL', ar: 'جروب واتساب', en: 'WhatsApp group' },
  { icon: 'telegram', url: 'https://t.me/TeachGrant', ar: 'قناة الوظائف على تلجرام', en: 'Jobs channel on Telegram' },
  { icon: 'cap', url: 'https://t.me/TeachGrantScholarships', ar: 'قناة المنح على تلجرام', en: 'Scholarships channel on Telegram', gold: true },
  { icon: 'x', url: 'https://x.com/Teachgrn', ar: 'إكس', en: 'X' },
  { icon: 'youtube', url: 'https://www.youtube.com/@TeachGrantTech', ar: 'يوتيوب', en: 'YouTube' },
  { icon: 'linkedin', url: 'https://www.linkedin.com/company/%D8%A8%D9%88%D8%A7%D8%A8%D9%87-%D8%A7%D9%84%D9%88%D8%B8%D8%A7%D8%A6%D9%81-%D9%88-%D8%A7%D9%84%D9%85%D9%86%D8%AD-%D8%A7%D9%84%D8%AF%D8%B1%D8%A7%D8%B3%D9%8A%D8%A9', ar: 'صفحة لينكد إن', en: 'LinkedIn page' },
];

const CHANNEL = 'https://t.me/TeachGrantScholarships';
const EMAIL = 'contact@teachgrant.tech';

const RICH = {
  ar: {
    lang: 'ar',
    tagline: 'تعلّم أكثر. مستقبل أكثر إشراقًا.',
    emailLabel: 'تواصل معنا',
    channelLabel: 'قناة المنح على تلجرام',
    cols: [
      {
        title: 'الوظائف',
        links: [
          ['#jobs', 'الوظائف التعليمية'],
          ['/schools/', 'دليل المدارس'],
          ['/for-schools/', 'أعلن عن وظائف مدرستك'],
        ],
      },
      {
        title: 'المنح الدراسية',
        links: [
          ['#scholarships', 'المنح الدراسية'],
          ['/scholarships/', 'دليل جميع المنح'],
          ['/scholarships/bachelor/', 'منح البكالوريوس'],
          ['/scholarships/high-school/', 'منح الثانوية العامة'],
          ['/scholarships/vocational/', 'منح التعليم المهني والتقني'],
          ['/scholarships/masters/', 'منح الماجستير'],
          ['/scholarships/fully-funded/', 'المنح الممولة بالكامل'],
        ],
      },
    ],
    countriesTitle: 'وظائف حسب الدولة',
    countries: [
      ['/jobs/uae/', 'وظائف معلمين في الإمارات ' + YEAR],
      ['/jobs/saudi-arabia/', 'وظائف معلمين في السعودية ' + YEAR],
      ['/jobs/qatar/', 'وظائف معلمين في قطر ' + YEAR],
      ['/jobs/kuwait/', 'وظائف معلمين في الكويت ' + YEAR],
      ['/jobs/oman/', 'وظائف معلمين في عُمان ' + YEAR],
      ['/jobs/bahrain/', 'وظائف معلمين في البحرين ' + YEAR],
      ['/jobs/jordan/', 'وظائف معلمين في الأردن ' + YEAR],
      ['/jobs/egypt/', 'وظائف معلمين في مصر ' + YEAR],
      ['/jobs/morocco/', 'وظائف معلمين في المغرب ' + YEAR],
      ['/jobs/tunisia/', 'وظائف معلمين في تونس ' + YEAR],
    ],
    legal: [
      ['/about/', 'من نحن'],
      ['/contact/', 'تواصل معنا'],
      ['/guides/', 'الأدلة'],
      ['/teacher-supplies/', 'مستلزمات المعلم'],
      ['/jobs/subject/', 'الوظائف حسب التخصص'],
      ['/privacy-policy/', 'سياسة الخصوصية'],
      ['/terms/', 'الشروط والأحكام'],
    ],
    disc: 'TeachGrant ليست جهة توظيف ولا تمثل أي مدرسة أو جامعة أو جهة مانحة. للتقديم افتح صفحة الإعلان الرسمي لدى المدرسة أو الجهة المعلنة. لا تدفع مالًا مقابل وظيفة أو منحة.',
    tm: 'تيجي™ علامة خاصة بـ TeachGrant، وجميع حقوقها محفوظة.',
    rights: 'جميع الحقوق محفوظة.',
    brand: 'تيتش جرانت',
  },
  en: {
    lang: 'en',
    tagline: 'More Learning. Brighter Futures.',
    emailLabel: 'Contact us',
    channelLabel: 'Scholarships channel on Telegram',
    cols: [
      {
        title: 'Jobs',
        links: [
          ['#jobs', 'Teaching jobs'],
          ['/en/schools/', 'School directory'],
        ],
      },
      {
        title: 'Scholarships',
        links: [
          ['#scholarships', 'Scholarships'],
          ['/en/scholarships/', 'All scholarships guide'],
          ['/en/scholarships/bachelor/', "Bachelor's scholarships"],
          ['/en/scholarships/masters/', "Master's scholarships"],
          ['/en/scholarships/fully-funded/', 'Fully funded scholarships'],
        ],
      },
    ],
    countriesTitle: 'Jobs by country',
    countries: [
      ['/en/jobs/uae/', 'Teaching jobs in the UAE'],
      ['/en/jobs/saudi-arabia/', 'Teaching jobs in Saudi Arabia'],
      ['/en/jobs/qatar/', 'Teaching jobs in Qatar'],
      ['/en/jobs/kuwait/', 'Teaching jobs in Kuwait'],
      ['/en/jobs/oman/', 'Teaching jobs in Oman'],
      ['/en/jobs/bahrain/', 'Teaching jobs in Bahrain'],
      ['/en/jobs/jordan/', 'Teaching jobs in Jordan'],
      ['/en/jobs/egypt/', 'Teaching jobs in Egypt'],
      ['/en/jobs/morocco/', 'Teaching jobs in Morocco'],
      ['/en/jobs/tunisia/', 'Teaching jobs in Tunisia'],
    ],
    legal: [
      ['/en/about/', 'About'],
      ['/en/contact/', 'Contact'],
      ['/en/privacy-policy/', 'Privacy policy'],
      ['/en/terms/', 'Terms and conditions'],
    ],
    disc: 'TeachGrant is not an employer and does not represent any school, university or funder. To apply, use the official page of the school or organisation that posted the listing. Never pay money to get a job or scholarship.',
    tm: 'Tegy™ is a trademark of TeachGrant.',
    rights: 'All rights reserved.',
    brand: 'TeachGrant',
  },
};

/* --------------------------------------------------------------------------- the CSS ---- */

const CSS = [
  '.tgf{background:#0b2035;background-image:radial-gradient(120% 100% at 100% 0,rgba(228,179,78,.10),transparent 62%);color:#cbd5e1;margin:0;padding:34px 0 24px;font-size:14px;line-height:1.7;text-align:start;border-top:1px solid rgba(228,179,78,.25)}',
  '.tgf *{box-sizing:border-box}',
  '.tgf-in{width:min(1100px,92%);margin:0 auto}',
  '.tgf-top{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}',
  '.tgf-brand{display:flex;align-items:center;gap:11px;min-width:0}',
  '.tgf-brand img{width:42px;height:42px;border-radius:50%;flex:0 0 auto;background:rgba(255,255,255,.07)}',
  '.tgf-brand b{display:block;color:#fff;font-size:1.02rem;font-weight:800}',
  '.tgf-brand small{display:block;color:#8ea3b8;font-size:.76rem}',
  '.tgf-cta{display:flex;gap:9px;flex-wrap:wrap}',
  '.tgf-btn{display:inline-flex;align-items:center;gap:8px;padding:9px 15px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#e8eef6;font-size:.84rem;font-weight:700;text-decoration:none;transition:background .18s,border-color .18s,color .18s}',
  '.tgf-btn:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.32);color:#fff}',
  '.tgf-btn svg{width:17px;height:17px;fill:currentColor;flex:0 0 auto}',
  '.tgf-btn--gold{border-color:rgba(228,179,78,.5);background:rgba(228,179,78,.12);color:#f0c877}',
  '.tgf-btn--gold:hover{background:rgba(228,179,78,.2);border-color:#e4b34e;color:#ffdfa0}',
  '.tgf-social{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0 0;padding:16px 0 0;border-top:1px solid rgba(255,255,255,.09)}',
  '.tgf-social a{width:40px;height:40px;padding:0;border-radius:12px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#c3d2e2;transition:background .18s,border-color .18s,color .18s}',
  '.tgf-social a:hover{background:#e4b34e;border-color:#e4b34e;color:#0b2035}',
  '.tgf-social a.tgf-ic--gold{border-color:rgba(228,179,78,.5);background:rgba(228,179,78,.14);color:#f0c877}',
  '.tgf-social a.tgf-ic--gold:hover{background:#e4b34e;color:#0b2035}',
  '.tgf-social svg{width:19px;height:19px;fill:currentColor}',
  '.tgf-cols{display:grid;grid-template-columns:1fr;gap:20px 32px;padding:22px 0 0}',
  '.tgf-col h4{margin:0 0 9px;color:#e4b34e;font-size:.82rem;font-weight:800}',
  '.tgf-col ul{list-style:none;margin:0;padding:0;display:grid;gap:7px}',
  '.tgf-col a{color:#c2d0e0;text-decoration:none;font-size:.87rem}',
  '.tgf-col a:hover{color:#fff;text-decoration:underline;text-underline-offset:3px}',
  '.tgf-bottom{display:flex;align-items:center;justify-content:space-between;gap:14px 24px;flex-wrap:wrap;margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.09)}',
  '.tgf-bottom .tgf-social{margin:0;padding:0;border:0}',
  '.tgf-bottom .tgf-legal{margin:0;padding:0;border:0}',
  '.tgf--slim{padding:30px 0 22px}',
  '.tgf-legal{display:flex;flex-wrap:wrap;gap:6px 18px;margin:20px 0 0;padding:16px 0 0;border-top:1px solid rgba(255,255,255,.09);font-size:.82rem}',
  '.tgf-legal a{display:inline;background:none;border:0;padding:0;border-radius:0;color:#9fb2c6;font-size:inherit;text-decoration:none;white-space:normal}',
  '.tgf-legal a:hover{color:#fff;text-decoration:underline;text-underline-offset:3px}',
  '.tgf-disc{margin:12px 0 0;font-size:.76rem;line-height:1.85;color:#8397ab;max-width:900px}',
  '.tgf-copy{margin:12px 0 0;font-size:.77rem;color:#8397ab}',
  '.tgf-tm{display:block;margin:4px 0 0;font-size:.72rem;color:#6d8095}',
  '@media(min-width:720px){.tgf{padding:44px 0 26px}.tgf--slim{padding:32px 0 24px}.tgf-cols{grid-template-columns:repeat(3,max-content);justify-content:space-between;gap:20px 44px}}',
].join('');

/* ----------------------------------------------------------------------- the markup ---- */

function socialRow(lang) {
  return (
    '<nav class="tgf-social" aria-label="' +
    (lang === 'en' ? 'TeachGrant on social media' : 'حسابات تيتش جرانت') +
    '">' +
    SOCIAL.map(
      (s) =>
        '<a href="' + s.url + '" target="_blank" rel="noopener" aria-label="' + s[lang] +
        '" title="' + s[lang] + '"' + (s.gold ? ' class="tgf-ic--gold"' : '') + '>' +
        svg(s.icon) + '</a>'
    ).join('') +
    '</nav>'
  );
}

function brandRow(L) {
  return (
    '<div class="tgf-top">' +
    '<div class="tgf-brand">' +
    '<img src="/owl/tegy-face.webp" alt="" width="42" height="42" loading="lazy" decoding="async">' +
    '<span><b>' + L.brand + '</b><small>' + L.tagline + '</small></span>' +
    '</div>' +
    '<div class="tgf-cta">' +
    '<a class="tgf-btn" href="mailto:' + EMAIL + '">' + svg('mail') + L.emailLabel + '</a>' +
    '<a class="tgf-btn tgf-btn--gold" href="' + CHANNEL + '" target="_blank" rel="noopener">' +
    svg('telegram') + L.channelLabel + '</a>' +
    '</div>' +
    '</div>'
  );
}

function legalRow(links) {
  if (!links.length) return '';
  return (
    '<div class="tgf-legal">' +
    links.map(([href, text]) => '<a href="' + href + '">' + text + '</a>').join('') +
    '</div>'
  );
}

function copyright(L) {
  return (
    '<p class="tgf-copy">© <span id="year">' + COPY_YEAR + '</span> TeachGrant. ' + L.rights +
    '<span class="tgf-tm">' + L.tm + '</span></p>'
  );
}

function richFooter(L) {
  const cols = L.cols
    .map(
      (c) =>
        '<div class="tgf-col"><h4>' + c.title + '</h4><ul>' +
        c.links.map(([href, text]) => '<li><a href="' + href + '">' + text + '</a></li>').join('') +
        '</ul></div>'
    )
    .join('');
  const chips =
    '<div class="tgf-col"><h4>' + L.countriesTitle + '</h4><ul>' +
    L.countries.map(([href, text]) => '<li><a href="' + href + '">' + text + '</a></li>').join('') +
    '</ul></div>';
  return (
    '<footer class="tgf" data-tgf="1">' +
    '<style>' + CSS + '</style>' +
    '<div class="tgf-in">' +
    brandRow(L) +
    socialRow(L.lang) +
    '<div class="tgf-cols">' + cols + chips + '</div>' +
    legalRow(L.legal) +
    '<p class="tgf-disc">' + L.disc + '</p>' +
    copyright(L) +
    '</div></footer>'
  );
}

function compactFooter(L, links, disc) {
  return (
    '<footer class="tgf tgf--slim" data-tgf="1">' +
    '<style>' + CSS + '</style>' +
    '<div class="tgf-in">' +
    brandRow(L) +
    '<div class="tgf-bottom">' + socialRow(L.lang) + legalRow(links) + '</div>' +
    (disc ? '<p class="tgf-disc">' + disc + '</p>' : '') +
    copyright(L) +
    '</div></footer>'
  );
}

/* ------------------------------------------------------------------- reading a page ---- */

const FOOTER_RE = /<footer\b[^>]*>[\s\S]*?<\/footer>/;
const ANCHOR_RE = /<a\b([^>]*)>([\s\S]*?)<\/a>/g;
const SOCIAL_HOSTS = /(?:facebook\.com|t\.me|whatsapp\.com|x\.com|twitter\.com|youtube\.com|youtu\.be|tiktok\.com|instagram\.com|linkedin\.com)/i;

const textOf = (html) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&middot;/g, '·')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8482;|&trade;/g, '™')
    .replace(/&copy;/g, '©')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

function attr(attrs, name) {
  const m = new RegExp(name + '\\s*=\\s*"([^"]*)"', 'i').exec(attrs);
  return m ? m[1] : null;
}

// The page's own footer links, minus the social icons, the mailto and the channel link that the
// channel pass used to append.
function footerLinks(inner) {
  const out = [];
  const seen = new Set();
  let m;
  ANCHOR_RE.lastIndex = 0;
  while ((m = ANCHOR_RE.exec(inner))) {
    const attrs = m[1];
    if (/data-tg-tgch/i.test(attrs)) continue;
    if (/\bid\s*=\s*"link-/i.test(attrs)) continue;
    const href = attr(attrs, 'href');
    if (!href) continue;
    if (/^mailto:/i.test(href)) continue;
    if (/^https?:/i.test(href) && SOCIAL_HOSTS.test(href)) continue;
    if (/^https?:\/\/(?:teachgrant\.tech|ezzosd\.github\.io)/i.test(href)) continue;
    const text = textOf(m[2]);
    if (!text) continue;
    const key = href + '|' + text;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push([href, text]);
  }
  return out;
}

function disclaimerOf(inner) {
  const m = /<p[^>]*class="[^"]*\bdisc\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i.exec(inner);
  return m ? textOf(m[1]) : '';
}

async function walk(dir, out = []) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'fonts') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = await walk(ROOT);
let rich = 0;
let compact = 0;
let skipped = 0;

for (const file of files) {
  const html = await readFile(file, 'utf8');
  const match = FOOTER_RE.exec(html);
  if (!match) { skipped += 1; continue; }

  const rel = '/' + path.relative(ROOT, file).split(path.sep).join('/');
  const lang = rel.startsWith('/en/') ? 'en' : 'ar';
  const L = RICH[lang];
  const inner = match[0].replace(/^<footer\b[^>]*>/, '').replace(/<\/footer>$/, '');

  const isHome = rel === '/index.html' || rel === '/en/index.html';
  // The teacher-supplies page is linked from the footer of every Arabic page (owner request,
  // 24 Dec 2026) and from /services/ only, never from the home listing blocks.
  const links = isHome ? [] : footerLinks(inner);
  if (!isHome && lang === 'ar' && !links.some(([href]) => href === '/teacher-supplies/')) {
    links.push(['/teacher-supplies/', 'مستلزمات المعلم']);
  }
  // Every page carries the same four legal/about links. Job and scholarship detail pages used to
  // show only "advertise" and "teacher supplies", which the 23 Dec audit flagged (point 11).
  const REQUIRED_LINKS = lang === 'ar'
    ? [['/about/', 'من نحن'], ['/contact/', 'تواصل معنا'], ['/privacy-policy/', 'سياسة الخصوصية'], ['/terms/', 'الشروط والأحكام']]
    : [['/en/about/', 'About'], ['/en/contact/', 'Contact'], ['/en/privacy-policy/', 'Privacy policy'], ['/en/terms/', 'Terms and conditions']];
  if (!isHome) {
    for (const [href, text] of REQUIRED_LINKS) {
      if (!links.some(([h]) => h === href)) links.push([href, text]);
    }
  }
  const next = isHome
    ? richFooter(L)
    : compactFooter(L, links, disclaimerOf(inner));

  const updated = html.slice(0, match.index) + next + html.slice(match.index + match[0].length);
  if (isHome) rich += 1; else compact += 1;
  if (!DRY && updated !== html) await writeFile(file, updated, 'utf8');
}

console.log(
  'Pages: ' + files.length + ', rich footer: ' + rich + ', compact footer: ' + compact +
  ', no footer (left alone): ' + skipped + (DRY ? ' [dry run]' : '')
);
