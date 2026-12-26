// Builds /success-stories/ and one full page per story from data/success-stories.json.
//
// The rule this file exists to enforce (owner decision, 23 Dec 2026): a story is published only
// when it is real, came from the person it happened to, and that person said yes to publishing it.
// So a story without a verification note, without an explicit publish decision, or with fewer than
// 300 words of its own text is skipped and reported, never published. Nothing is written into a
// story that the person did not send us.
//
// With no stories the hub still ships, in its empty state, and the homepage block stays hidden.
//
// What it writes: success-stories/index.html, success-stories/<slug>/index.html, the story URLs in
// sitemap-pages.xml, and the homepage cards in tg-stories.js (only the array is replaced).
//
// Usage: node scripts/generate-success-stories.mjs [--dry]

import { readFile, writeFile, mkdir, rm, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://teachgrant.tech';
const HUB_PATH = '/success-stories/';
const HUB = SITE + HUB_PATH;
const OUT = path.join(ROOT, 'success-stories');
const DATA_FILE = path.join(ROOT, 'data', 'success-stories.json');
const SITEMAP = path.join(ROOT, 'sitemap-pages.xml');
const HOME_JS = path.join(ROOT, 'tg-stories.js');
const MAIL = 'jobs@teachgrant.tech';
// The story form posts through FormSubmit, which delivers only to an address it has activated.
// contact@ is the activated one (jobs@ is the same Zoho mailbox but FormSubmit asks for a new
// activation on it), so the form and the copy fallback both name contact@.
const FORM_MAIL = 'contact@teachgrant.tech';
const MIN_WORDS = 300;
const HOME_CARDS = 2;
const DRY = process.argv.includes('--dry');

const CSS = await readFile(path.join(ROOT, 'scripts', 'content', 'success-stories.css'), 'utf8');
const FORM_JS = await readFile(path.join(ROOT, 'scripts', 'content', 'success-stories-form.js'), 'utf8');

/* ------------------------------------------------------------------------------- helpers ---- */

const esc = (v) =>
  String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const words = (s) => String(s || '').split(/\s+/).filter(Boolean).length;

function arDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return String(iso || '');
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return Number(m[3]) + ' ' + months[Number(m[2]) - 1] + ' ' + m[1];
}

const ld = (obj) => '<script type="application/ld+json">' + JSON.stringify(obj) + '</script>';

function displayName(s) {
  if (s.consent && s.consent.name_published === true && s.name) return String(s.name).trim();
  return String(s.anonymous_label || 'معلم/معلمة في الخليج').trim();
}

function metaLine(s) {
  return [s.school, s.country, s.year].filter(Boolean).map((x) => String(x).trim()).join(' · ');
}

// A story is publishable only when every one of these holds. Anything else is skipped out loud.
function problems(s) {
  const p = [];
  if (!s || typeof s !== 'object') return ['not an object'];
  for (const k of ['slug', 'role', 'country', 'year', 'headline', 'summary']) {
    if (!String(s[k] || '').trim()) p.push('missing ' + k);
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(s.slug || ''))) p.push('slug must be lowercase a-z0-9 with dashes');
  const body = Array.isArray(s.body) ? s.body.filter((x) => String(x || '').trim()) : [];
  if (!body.length) p.push('missing body');
  const w = words(body.join(' '));
  if (w && w < MIN_WORDS) p.push('body has ' + w + ' words, under ' + MIN_WORDS);
  if (!s.verified || !String(s.verified.method || '').trim()) p.push('missing verified.method');
  if (!s.consent || typeof s.consent.name_published !== 'boolean') p.push('missing consent.name_published');
  if (!s.consent || !String(s.consent.date || '').trim()) p.push('missing consent.date');
  if (s.consent && s.consent.name_published === true && !String(s.name || '').trim()) p.push('name_published is true but name is empty');
  if (!String(s.published || '').trim()) p.push('missing published date');
  return p;
}

/* --------------------------------------------------------------------------------- layout ---- */

const NAV = [
  ['/', 'الرئيسية'],
  ['/#jobs', 'الوظائف'],
  ['/#scholarships', 'المنح'],
  ['/guides/', 'الأدلة'],
  ['/about/', 'من نحن'],
  ['/contact/', 'تواصل معنا'],
];

function head({ title, description, canonical, jsonLd }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});</script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","G-SQS71M39V5");</script><link rel="manifest" href="/manifest.json"><meta name="theme-color" content="#102B46"><script>(function(){if(!("serviceWorker" in navigator))return;if(location.protocol!=="https:"&&location.hostname!=="localhost"&&location.hostname!=="127.0.0.1")return;window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(function(){});});})();</script><link rel="preload" href="/fonts/cairo-arabic.woff2" as="font" type="font/woff2" crossorigin><style id="tg-font">@font-face{font-family:Cairo;font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/cairo-arabic.woff2) format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC}@font-face{font-family:Cairo;font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/cairo-latin-ext.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}@font-face{font-family:Cairo;font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/cairo-latin.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}</style>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="TeachGrant">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="https://teachgrant.tech/owl/og.png?v=2">
<meta property="og:locale" content="ar_EG">
<link rel="icon" href="/teachgrant-icon-192.png">
<style>
${CSS}</style>
${ld(jsonLd)}
<script src="/tg-ads-boot.js" defer></script><link rel="alternate" type="application/rss+xml" title="TeachGrant" href="https://teachgrant.tech/feed.xml"><script src="/consent.js" defer></script>
</head>`;
}

const HEADER = `<body>
<header><div class="wrap head"><a class="logo" href="/" aria-label="TeachGrant"><img src="/teachgrant-banner-160.webp" alt="TeachGrant"></a><nav aria-label="Main"><ul>${NAV.map(
  ([href, label]) => '<li><a href="' + href + '"' + (href === HUB_PATH ? ' aria-current="page"' : '') + '>' + label + '</a></li>'
).join('')}</ul></nav></div></header>`;

// The footer is written here only so the page is complete on its own; the site's footer pass
// (scripts/site-footer.mjs) replaces it with the one footer every page carries.
const FOOTER = `<footer><div class="wrap"><p><a href="/">TeachGrant</a> · <a href="/success-stories/">قصص النجاح</a> · <a href="/about/">من نحن</a> · <a href="/contact/">تواصل معنا</a> · <a href="/privacy-policy/">سياسة الخصوصية</a> · <a href="/terms/">الشروط والأحكام</a></p><p class="disc">TeachGrant ليست جهة توظيف ولا تمثل أي مدرسة أو جامعة أو جهة مانحة. لا تدفع مالًا مقابل وظيفة أو منحة.</p></div></footer>
</body>
</html>
`;

/* ------------------------------------------------------------------------------ the form ---- */

function formBlock() {
  return `<section class="panel" id="share"><h2>أرسل قصتك</h2>
<p>اكتب التجربة بأسلوبك، ومن ٥ إلى ١٠ أسطر تكفي. نقرأ كل قصة، ونتواصل معك إذا احتجنا توضيحًا، ولا ننشر شيئًا قبل موافقتك الصريحة.</p>
<form class="story-form" id="storyForm" action="https://formsubmit.co/${FORM_MAIL}" method="POST" accept-charset="UTF-8" novalidate>
<input type="hidden" name="_subject" value="قصة نجاح جديدة من موقع TeachGrant">
<input type="hidden" name="_template" value="table">
<input type="hidden" name="_next" value="https://teachgrant.tech/success-stories/?sent=1">
<input class="hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="form-row">
<div class="field"><label for="sName">الاسم <span class="hint">(اختياري)</span></label><input id="sName" name="name" type="text" autocomplete="name" maxlength="80" placeholder="الاسم كما تحب أن يظهر"></div>
<div class="field"><label for="sEmail">البريد الإلكتروني <span class="hint">(اختياري)</span></label><input id="sEmail" name="email" type="email" autocomplete="email" maxlength="120" placeholder="نتواصل معك عليه، ولا ننشره"><span class="hint">نستخدمه للتحقق فقط، ولا يظهر على الموقع.</span></div>
</div>
<div class="form-row">
<div class="field"><label for="sRole">الوظيفة أو المنحة</label><input id="sRole" name="role" type="text" required maxlength="120" data-label="الوظيفة أو المنحة" placeholder="مثال: معلمة لغة إنجليزية"></div>
<div class="field"><label for="sSchool">المدرسة أو الجامعة <span class="hint">(اختياري)</span></label><input id="sSchool" name="school" type="text" maxlength="120" placeholder="اتركها فارغة إن كنت تفضل عدم ذكرها"></div>
</div>
<div class="form-row">
<div class="field"><label for="sCountry">الدولة</label><select id="sCountry" name="country" required data-label="الدولة">
<option value="">اختر الدولة</option><option>قطر</option><option>الإمارات</option><option>السعودية</option><option>الكويت</option><option>عُمان</option><option>البحرين</option><option>الأردن</option><option>مصر</option><option>دولة أخرى</option></select></div>
<div class="field"><label for="sYear">سنة الحصول على الفرصة</label><select id="sYear" name="year" required data-label="السنة">
<option value="">اختر السنة</option><option>2026</option><option>2025</option><option>2024</option><option>قبل 2024</option></select></div>
</div>
<div class="field"><label for="sStory">القصة</label><textarea id="sStory" name="story" required data-label="القصة" placeholder="كيف وصلت إلى الإعلان؟ ماذا أرسلت؟ كيف كانت المقابلة؟ وما الذي كنت تتمنى معرفته قبل أن تبدأ؟"></textarea><span class="hint">٣٠٠ كلمة أو أكثر تجعل القصة مفيدة لمن يقرأها بعدك. الحد الأدنى ٦٠ كلمة.</span></div>
<div class="field"><label>هل ننشر اسمك؟</label><div class="choices">
<label><input type="radio" name="publish" value="نعم، انشروا اسمي" checked> نعم، انشروا اسمي مع القصة</label>
<label><input type="radio" name="publish" value="لا، انشروا بدون اسم"> لا، انشروا بدون اسم (مثال: «معلمة في قطر»)</label>
</div></div>
<div class="choices"><label><input type="checkbox" id="sAgree" name="agree" value="نعم"> أوافق على نشر قصتي على TeachGrant بعد أن تتحققوا منها، وأعلم أن لي الحق في طلب حذفها في أي وقت.</label></div>
<div class="form-actions"><button type="submit" class="btn gold">أرسل القصة</button><button type="button" class="btn ghost" id="copyStory">انسخ نص القصة</button></div>
<p class="form-note" id="formNote" role="status">تُرسل قصتك من هذه الصفحة مباشرة إلى بريد الموقع ${FORM_MAIL}، ولا تحتاج إلى فتح برنامج بريد. وإن تعذّر الإرسال، فاضغط «انسخ نص القصة» وأرسلها من أي بريد إلى العنوان نفسه.</p>
</form>
<p class="muted">لا ترسل صورًا أو مستندات في هذه الخطوة. وإذا احتجنا إثباتًا (مثل رابط الإعلان أو خطاب العرض) سنطلبه منك بعد أن نقرأ القصة، ونحذفه بعد التحقق.</p>
</section>`;
}

const FORM_SCRIPT = '<script>\n' + FORM_JS + '</script>';

/* ---------------------------------------------------------------------------- the hub page ---- */

function hubJsonLd(stories) {
  const base = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'قصص نجاح معلمين ومعلمات',
    url: HUB,
    description:
      'قصص نجاح حقيقية لمعلمين ومعلمات حصلوا على وظائف ومنح دراسية، منشورة بموافقة أصحابها بعد التحقق منها.',
    inLanguage: 'ar',
    isPartOf: { '@type': 'WebSite', '@id': SITE + '/#website' },
    publisher: { '@type': 'Organization', '@id': SITE + '/#org' },
    about: 'تجارب معلمين في التقديم للمدارس الدولية والمنح الدراسية',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'قصص نجاح', item: HUB },
      ],
    },
  };
  if (stories.length) {
    base.mainEntity = {
      '@type': 'ItemList',
      numberOfItems: stories.length,
      itemListElement: stories.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.headline,
        url: HUB + s.slug + '/',
      })),
    };
  }
  return base;
}

function cardsBlock(stories) {
  return (
    '<div class="stories-grid">' +
    stories
      .map(
        (s) => `<a class="story-card" href="${HUB_PATH}${esc(s.slug)}/">
<h3>${esc(s.headline)}</h3>
<p>${esc(s.summary)}</p>
<div class="story-who">${esc(displayName(s))}<span>${esc(metaLine(s))}</span></div>
</a>`
      )
      .join('\n') +
    '</div>'
  );
}

// The stories section exists in the template but is written only once there is at least one
// publishable story (owner decision, 23 Dec 2026: no "no stories yet" block on the live page).
// Adding a story to data/success-stories.json is therefore all it takes for the section and its
// cards to appear; nobody has to touch this file again.
function storiesPanel(stories) {
  if (!stories.length) return '';
  return `<section class="panel" id="stories">
<h2>القصص المنشورة (${stories.length})</h2>
${cardsBlock(stories)}
</section>`;
}

function hubPage(stories) {
  const title = 'قصص نجاح معلمين ومعلمات: تجارب حقيقية بموافقة أصحابها | TeachGrant';
  const description =
    'قصص نجاح حقيقية لمعلمين ومعلمات حصلوا على وظائف في مدارس الخليج ومنح دراسية، منشورة بموافقة أصحابها بعد التحقق منها، وطريقة إرسال قصتك.';
  return (
    head({ title, description, canonical: HUB, jsonLd: hubJsonLd(stories) }) +
    '\n' +
    HEADER +
    `
<section class="hero"><div class="wrap"><span class="eyebrow">قصص حقيقية بموافقة أصحابها</span><h1>قصص نجاح معلمين ومعلمات</h1><p>كل قصة على هذه الصفحة وصلتنا من صاحبها، تحققنا منها، ونشرناها بعد موافقته. لا نكتب شهادة نيابة عن أحد، ولا ننشر تجربة لم نتأكد أنها حدثت.</p></div></section>
<main class="wrap">
<section class="panel"><h2>ما هذه الصفحة؟</h2>
<p>هذه الصفحة مكان واحد لتجارب المعلمين والطلاب الذين وصلوا إلى فرصة عبر TeachGrant: وظيفة في مدرسة، أو منحة دراسية، أو مقابلة انتهت بعرض عمل. الفكرة بسيطة: القارئ الجديد يريد أن يعرف كيف تبدو الطريق عمليًا، لا أن يقرأ وعدًا من الموقع عن نفسه. لذلك تُروى القصة بصوت صاحبها: كيف وصل إلى الإعلان، وماذا أرسل، وكيف كانت المقابلة، وما الذي كان يتمنى أن يعرفه قبل أن يبدأ.</p>
<p>لا ننشر اسم مدرسة أو جهة إلا إذا وافق صاحب القصة على ذكرها، ولا نضيف رقمًا أو تفصيلًا لم يذكره. وإذا طلب صاحب القصة حذفها بعد النشر نحذفها، ونحذف معها صفحتها من خريطة الموقع.</p></section>
${storiesPanel(stories)}
<section class="panel"><h2>كيف نتحقق من كل قصة قبل النشر؟</h2>
<ol>
<li>القصة تصلنا من صاحبها مباشرة: من بريده أو من رسالة على قنواتنا، لا من وسيط.</li>
<li>نسأله عن الوظيفة أو المنحة وعن موعدها، ونقارنها بالإعلان الذي كان منشورًا على الموقع في ذلك الوقت.</li>
<li>وإذا كانت القصة عن وظيفة ما زالت مفتوحة، نراجع رابط التقديم الرسمي مرة أخرى قبل النشر.</li>
<li>نطلب موافقة صريحة على النشر، بالاسم أو بدونه، ونحتفظ بها مع تاريخها.</li>
<li>نحذف من النص ما لا يصح نشره: أرقام الهاتف، والبريد الشخصي، وأي بيانات تخص شخصًا آخر.</li>
<li>لا نضيف جملة واحدة من عندنا إلى القصة. التحرير يقتصر على التنسيق، والاختصار لا يتم إلا بموافقة صاحبها.</li>
</ol></section>
<section class="panel"><h2>لماذا صفحة كاملة لكل قصة؟</h2>
<p>القصة المختصرة في سطرين لا تنفع أحدًا. لذلك كل قصة هنا لها صفحة مستقلة لا تقل عن ٣٠٠ كلمة، فيها ما يصنع الفرق فعلًا: المادة والمرحلة والمنهج، والوثائق التي طُلبت، ومدة الانتظار، وأول شهر في العمل. هذا ما يبحث عنه المعلم قبل أن يرسل سيرته، وليس عبارة تشجيعية عامة.</p>
<p>ونشر التجربة كاملة يفيد الموقع أيضًا: المحتوى أصلي وكتبه صاحبه، لا نص مكرر أعيد ترتيبه.</p></section>
<section class="panel"><h2>ماذا لا ننشر</h2>
<ul>
<li>قصة لا نعرف صاحبها ولا نستطيع التحقق منها.</li>
<li>شهادة مكتوبة باسم شخص لم يوافق على نشرها.</li>
<li>أرقام رواتب أو مزايا غير مذكورة في القصة نفسها.</li>
<li>بيانات تواصل شخصية لصاحب القصة أو لغيره.</li>
<li>تقييم سلبي لمدرسة باسمها دون وقائع يمكن التحقق منها. ننشر التجربة، لا الهجوم.</li>
</ul></section>
<section class="panel"><h2>أسئلة شائعة</h2>
<h3>هل يجب أن أذكر اسمي؟</h3>
<p>لا. يمكن النشر باسم مستعار مثل «معلمة في قطر» أو «معلم رياضيات في الإمارات». تبقى بياناتك لدينا للتحقق فقط.</p>
<h3>كم تستغرق المراجعة؟</h3>
<p>نقرأ كل قصة، ونتواصل مع صاحبها إذا احتجنا توضيحًا. النشر يتم بعد الموافقة، وقد يتأخر إذا كانت القصة عن وظيفة ما زالت مفتوحة ونحتاج إلى مراجعة رابط التقديم.</p>
<h3>هل تنشرون قصص المنح الدراسية كذلك؟</h3>
<p>نعم، بنفس الشروط: القصة من صاحبها، وبموافقته، وبعد التحقق من المنحة ومن موعدها.</p>
<h3>لديّ قصة لكنني لا أعرف كيف أكتبها</h3>
<p>اكتبها بأسلوبك، من ٥ إلى ١٠ أسطر. التنسيق والترتيب علينا، ولا نغيّر المعنى.</p></section>
${formBlock()}
</main>
${FOOTER}` +
    FORM_SCRIPT
  );
}

/* ------------------------------------------------------------------------- a story page ---- */

function storyPage(s) {
  const url = HUB + s.slug + '/';
  const who = displayName(s);
  const published = arDate(s.published);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: s.headline,
    description: s.summary,
    inLanguage: 'ar',
    datePublished: s.published,
    dateModified: s.published,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    articleSection: 'قصص نجاح',
    author: s.consent && s.consent.name_published === true && s.name
      ? { '@type': 'Person', name: String(s.name).trim() }
      : { '@type': 'Organization', name: 'TeachGrant' },
    publisher: { '@type': 'Organization', '@id': SITE + '/#org' },
    isPartOf: { '@type': 'WebSite', '@id': SITE + '/#website' },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'قصص نجاح', item: HUB },
        { '@type': 'ListItem', position: 3, name: s.headline, item: url },
      ],
    },
  };
  const chips = [s.role, s.school, s.country, s.year]
    .filter(Boolean)
    .map((x) => '<li>' + esc(x) + '</li>')
    .join('');
  const body = (Array.isArray(s.body) ? s.body : [])
    .filter((p) => String(p || '').trim())
    .map((p) => '<p>' + esc(p) + '</p>')
    .join('\n');
  return (
    head({
      title: s.headline + ' | قصص نجاح TeachGrant',
      description: s.summary,
      canonical: url,
      jsonLd,
    }) +
    '\n' +
    HEADER +
    `
<section class="hero"><div class="wrap"><span class="eyebrow">قصة نجاح · ${esc(s.country)} · ${esc(s.year)}</span><h1>${esc(s.headline)}</h1><p>${esc(s.summary)}</p></div></section>
<main class="wrap">
<nav class="crumbs" aria-label="مسار التنقل"><a href="/">الرئيسية</a> › <a href="${HUB_PATH}">قصص نجاح</a> › ${esc(s.headline)}</nav>
<article class="panel">
<ul class="story-meta">${chips}</ul>
<div class="story-body">
${body}
</div>
<p class="story-verify"><strong>${esc(who)}</strong> · نُشرت القصة بموافقة صاحبها بتاريخ ${esc(arDate(s.consent.date))}، بعد التحقق: ${esc(s.verified.method)}. لم نضف إلى القصة تفاصيل لم يذكرها صاحبها، ونحذفها في أي وقت إذا طلب ذلك.</p>
</article>
<section class="panel"><h2>هل لديك تجربة مشابهة؟</h2>
<p>القصص التي تُنشر هنا كلها وصلتنا من أصحابها. إذا حصلت على وظيفة أو منحة، أو حتى على مقابلة منحتك درسًا، فأخبرنا: ننشرها باسمك أو بدون اسم.</p>
<a class="btn gold" href="${HUB_PATH}#share">أرسل قصتك</a>
<a class="btn ghost" href="/jobs/" style="margin-inline-start:8px">تصفح الوظائف التعليمية</a></section>
<p class="muted">نُشرت في ${esc(published)}. آخر مراجعة: ${esc(published)}.</p>
</main>
${FOOTER}`
  );
}

/* ------------------------------------------------------------------------------ the write ---- */

const raw = JSON.parse(await readFile(DATA_FILE, 'utf8'));
const all = Array.isArray(raw.stories) ? raw.stories : [];
const stories = [];
for (const s of all) {
  const bad = problems(s);
  if (bad.length) {
    console.warn('SKIP ' + (s && s.slug ? s.slug : '(no slug)') + ': ' + bad.join('; '));
    continue;
  }
  stories.push(s);
}
stories.sort((a, b) => String(b.published).localeCompare(String(a.published)));

const files = new Map();
files.set(path.join(OUT, 'index.html'), hubPage(stories));
for (const s of stories) files.set(path.join(OUT, s.slug, 'index.html'), storyPage(s));

// Story pages for a story that was removed or is no longer publishable leave the site with it.
const existing = await readdir(OUT, { withFileTypes: true }).catch(() => []);
for (const e of existing) {
  if (e.isDirectory() && !stories.some((s) => s.slug === e.name)) {
    if (!DRY) await rm(path.join(OUT, e.name), { recursive: true, force: true });
    console.log('removed stale story page: ' + e.name);
  }
}

// The homepage cards come from the same data, so a story can never be on the hub and missing there.
const home = stories.slice(0, HOME_CARDS).map((s) => ({
  name: displayName(s),
  role: String(s.role || ''),
  place: [s.school, s.country, s.year].filter(Boolean).map((x) => String(x).trim()).join(' · '),
  text: String(s.summary || ''),
  link: HUB_PATH + s.slug + '/',
}));
const homeArray = 'window.TG_STORIES = ' + JSON.stringify(home, null, 0) + ';';
const homeSrc = await readFile(HOME_JS, 'utf8').catch(() => '');
if (homeSrc) {
  const next = homeSrc.replace(/window\.TG_STORIES\s*=\s*\[[\s\S]*?\];/, homeArray);
  if (next !== homeSrc) files.set(HOME_JS, next);
}

// Story URLs in the pages sitemap. The sitemap generator keeps static entries whose page exists and
// is indexable, so writing them here is enough for them to survive every rebuild.
const smSrc = await readFile(SITEMAP, 'utf8').catch(() => '');
if (smSrc) {
  // Everything before the first entry, without the indentation that belonged to that entry:
  // leaving it there would add two more spaces to the file on every run.
  const smHead = smSrc.slice(0, smSrc.indexOf('<url>')).replace(/\s*$/, '\n');
  const tail = '</urlset>\n';
  const blocks = (smSrc.match(/<url>[\s\S]*?<\/url>/g) || []).filter((b) => !b.includes('<loc>' + HUB));
  const today = String(raw.updated || '').match(/^\d{4}-\d{2}-\d{2}$/) ? raw.updated : '';
  const lm = today ? '<lastmod>' + today + '</lastmod>' : '';
  const fresh = [
    '  <url><loc>' + HUB + '</loc>' + lm + '<changefreq>weekly</changefreq><priority>0.6</priority></url>',
    ...stories.map(
      (s) => '  <url><loc>' + HUB + s.slug + '/</loc><lastmod>' + s.published + '</lastmod><changefreq>yearly</changefreq><priority>0.5</priority></url>'
    ),
  ];
  const next = smHead + blocks.map((b) => '  ' + b.trim()).join('\n') + '\n' + fresh.join('\n') + '\n' + tail;
  if (next !== smSrc) files.set(SITEMAP, next);
}

for (const [file, content] of files) {
  if (DRY) {
    console.log('[dry] would write ' + path.relative(ROOT, file));
    continue;
  }
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content, 'utf8');
}

console.log(
  'success stories: ' + stories.length + ' published, ' + (all.length - stories.length) + ' skipped, ' +
    files.size + ' files ' + (DRY ? 'would change' : 'written') + '.'
);
