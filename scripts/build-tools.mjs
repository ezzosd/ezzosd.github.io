// Builds the TeachGrant tools pages (hub + 4 tools, Arabic and English).
// Usage: node scripts/build-tools.mjs
// The tool logic itself lives in services/tools.js, services/interview-data.js and services/tools.css.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://teachgrant.tech';
const V = '8';

const TOOLS = {
  cv: {
    slug: 'cv', key: 'cv', ico: 'CV',
    ar: { name: 'منشئ السيرة الذاتية', short: 'سيرة بثلاثة قوالب، حفظ تلقائي، PDF وWord', title: 'منشئ السيرة الذاتية مجانًا (PDF وWord) للمعلمين والطلاب | TeachGrant', desc: 'أنشئ سيرة ذاتية احترافية بالعربية أو الإنجليزية: 3 قوالب، خبرات متعددة، قائمة مراجعة، تنزيل PDF أو Word. بياناتك تبقى على جهازك.',
      intro: 'جهّز سيرتك الذاتية في دقائق. اختر نوع السيرة (معلم أو طالب أو عام) والقالب، واملأ بياناتك، وراقب المعاينة وقائمة المراجعة التي تخبرك بما ينقصك. تُحفظ بياناتك تلقائيًا على جهازك فقط.',
      faq: [['هل يمكنني تنزيل السيرة بصيغة Word؟', 'نعم، زر «تنزيل Word» ينشئ ملف .doc يفتح في Word وGoogle Docs. ويمكنك أيضًا حفظها PDF من نافذة الطباعة.'], ['هل تُرسل بياناتي إلى خوادم TeachGrant؟', 'لا. كل شيء يعمل داخل متصفحك وتُحفظ نسخة على جهازك فقط حتى لا تضيع عند التحديث. يمكنك مسحها بزر واحد.'], ['أي قالب أختار؟', 'الكلاسيكي مناسب لمعظم الوظائف التعليمية، والعصري لشكل أوضح، والمختصر عندما تريد صفحة واحدة.'], ['كم يجب أن يكون طول السيرة؟', 'صفحة واحدة لحديثي التخرج، وصفحة إلى صفحتين لمن لديهم خبرة. ركّز على الإنجازات المرتبطة بالوظيفة.']] },
    en: { name: 'CV Builder', short: 'Three templates, autosave, PDF and Word', title: 'Free CV Builder (PDF & Word) for Teachers and Students | TeachGrant', desc: 'Build a professional CV in English or Arabic: 3 templates, multiple roles, a completeness checklist, PDF or Word download. Your data stays on your device.',
      intro: 'Build your CV in minutes. Choose a CV type (teacher, student or general) and a template, fill in your details and watch the preview and the checklist that shows what is missing. Your data is saved on your device only.',
      faq: [['Can I download my CV as Word?', 'Yes. The "Download Word" button creates a .doc file that opens in Word and Google Docs. You can also save a PDF from the print dialog.'], ['Is my data sent to TeachGrant servers?', 'No. Everything runs in your browser and a copy is saved on your device only so a refresh does not lose it. You can clear it with one button.'], ['Which template should I pick?', 'Classic suits most education jobs, Modern is more visual, and Compact fits everything on one page.'], ['How long should a CV be?', 'One page for recent graduates, one to two pages with experience. Focus on achievements relevant to the role.']] }
  },
  letter: {
    slug: 'cover-letter', key: 'letter', ico: '✉',
    ar: { name: 'خطابات التقديم', short: 'خمس حالات ونبرتان ونصائح لكل نوع', title: 'منشئ خطاب التقديم ورسالة الدافع للمنح والوظائف | TeachGrant', desc: 'أنشئ خطاب تقديم لوظيفة تدريس أو رسالة دافع لمنحة أو ماجستير أو طلب توصية، بالعربية أو الإنجليزية، بنبرة رسمية أو ودّية، مع عداد كلمات وتنزيل Word وPDF.',
      intro: 'اختر نوع الخطاب (وظيفة تدريس، أول وظيفة، منحة، دراسات عليا، طلب توصية) والنبرة. نبني مسودة منظمة من معلوماتك أنت فقط، دون إضافة أي معلومة من عندنا، لتعدّلها بصوتك قبل الإرسال.',
      faq: [['هل الخطاب مكتوب بالذكاء الاصطناعي؟', 'لا. هو قالب منظم يعتمد على ما تكتبه فقط. لذلك كلما كانت إنجازاتك أدق وبأرقام كان الخطاب أقوى.'], ['كم يجب أن يكون طول رسالة الدافع؟', 'غالبًا بين 300 و500 كلمة ما لم تحدد الجهة غير ذلك. العداد يساعدك على الالتزام.'], ['هل أرسل نفس الخطاب لكل جهة؟', 'لا. غيّر اسم الجهة والفرصة وسبب اختيارك لها في كل مرة.']] },
    en: { name: 'Cover Letters', short: 'Five situations, two tones, tips for each', title: 'Cover Letter & Motivation Letter Builder for Jobs and Scholarships | TeachGrant', desc: 'Create a teaching job cover letter, scholarship motivation letter, graduate statement or recommendation request in English or Arabic, formal or warm, with word count and Word/PDF download.',
      intro: 'Choose the letter type (teaching job, first job, scholarship, graduate study, recommendation request) and a tone. We build a structured draft from your own details only, adding no facts of our own, so you can put it in your voice before sending.',
      faq: [['Is the letter written by AI?', 'No. It is a structured template built only from what you type, so precise achievements with numbers make a stronger letter.'], ['How long should a motivation letter be?', 'Usually 300 to 500 words unless the funder says otherwise. The word counter helps you stay within it.'], ['Should I send the same letter everywhere?', 'No. Change the organisation, the opportunity and your reason for choosing it each time.']] }
  },
  finder: {
    slug: 'scholarship-finder', key: 'finder', ico: '⌕',
    ar: { name: 'مساعد البحث عن المنح', short: 'بحث يفهم العربية، ترتيب بالموعد، عدّاد أيام', title: 'مساعد البحث عن المنح الدراسية المفتوحة | TeachGrant', desc: 'ابحث في المنح الدراسية المفتوحة والمؤكدة حسب التخصص والمرحلة والدولة ونوع التمويل، مع ترتيب بأقرب موعد وعدّاد للأيام المتبقية ورابط بحث قابل للمشاركة.',
      intro: 'تبحث الأداة داخل المنح المفتوحة والمؤكدة في TeachGrant وتفهم الكتابة العربية بصيغها المختلفة («هندسة» و«الهندسة») ومرادفاتها بالإنجليزية. النتائج مرتبة بأقرب موعد، وكل نتيجة تفتح صفحة تفاصيلها.',
      faq: [['ماذا تعني «لم تُذكر دول محددة»؟', 'أن بيانات المنحة عندنا لا تحدد الدول المؤهلة. هذا لا يعني أنها مفتوحة للجميع، فراجع الشروط في الإعلان الرسمي.'], ['كيف أشارك نتائج بحثي؟', 'اضغط «نسخ رابط البحث» وأرسل الرابط، فيظهر نفس البحث لمن يفتحه.'], ['هل المنح محدّثة؟', 'نعرض المنح المفتوحة التي لم ينته موعدها وتم التحقق منها. تأكد دائمًا من الموعد من المصدر الرسمي.']] },
    en: { name: 'Scholarship Finder', short: 'Arabic-aware search, deadline sort, countdown', title: 'Scholarship Finder: Search Open Scholarships | TeachGrant', desc: 'Search verified, open scholarships by field, level, country and funding type, sorted by nearest deadline with a days-left counter and a shareable search link.',
      intro: 'The finder searches the open, verified scholarships on TeachGrant and understands Arabic spelling variants and English synonyms. Results are sorted by nearest deadline and each opens its details page.',
      faq: [['What does "No countries listed" mean?', 'Our record does not state which countries are eligible. That does not mean it is open to everyone, so check the criteria on the official notice.'], ['How do I share my search?', 'Press "Copy search link" and send it. Anyone who opens it sees the same search.'], ['Are the scholarships up to date?', 'We show verified, open scholarships whose deadline has not passed. Always confirm the date on the official source.']] }
  },
  interview: {
    slug: 'interview-prep', key: 'interview', ico: '◎',
    ar: { name: 'الاستعداد للمقابلات', short: '44 سؤالًا، مؤقت، تقييم ذاتي وقائمة مراجعة', title: 'التدرب على مقابلة معلم أو منحة: 44 سؤالًا مع مؤقت | TeachGrant', desc: 'تدرّب على أسئلة مقابلات المعلمين والمنح والفيزا مع مؤقت للإجابة وتقييم ذاتي وقائمة بأسئلتك الضعيفة وإرشاد لطريقة STAR.',
      intro: 'جلسة تدريب من 10 أسئلة بدون تكرار. فكّر وأجب بصوت عالٍ مع المؤقت، ثم اعرض عناصر الإجابة وقيّم نفسك. الأسئلة التي تحتاج مراجعة تُحفظ على جهازك لتعود إليها.',
      faq: [['هل هذه إجابات أحفظها؟', 'لا. هي عناصر إرشادية. أجب بأمثلة حقيقية من تجربتك، وسيلاحظ المحاور الإجابة المحفوظة.'], ['ما طريقة STAR؟', 'الموقف ثم المهمة ثم الإجراء ثم النتيجة. تساعدك على إجابة منظمة لأسئلة المواقف.'], ['هل تُحفظ بياناتي؟', 'قائمة الأسئلة الضعيفة تُحفظ على جهازك فقط ويمكنك مسحها.']] },
    en: { name: 'Interview Prep', short: '44 questions, timer, self-rating, review list', title: 'Teacher and Scholarship Interview Practice: 44 Questions with Timer | TeachGrant', desc: 'Practise teacher, scholarship and visa interview questions with an answer timer, self-rating, a saved list of weak questions and a STAR method guide.',
      intro: 'A practice session of 10 questions with no repeats. Think and answer out loud against the timer, then reveal the answer points and rate yourself. Questions that need work are saved on your device so you can come back to them.',
      faq: [['Are these answers to memorise?', 'No. They are guidance points. Answer with real examples from your own experience; interviewers can tell a memorised answer.'], ['What is the STAR method?', 'Situation, Task, Action, Result. It gives you a clear structure for behavioural questions.'], ['Is my data saved?', 'The weak-questions list is stored on your device only and you can clear it.']] }
  },
  sheet: {
    slug: 'worksheet', key: 'sheet', ico: '✎',
    ar: { name: 'منشئ أوراق العمل', short: 'ورقة عمل ومفتاح إجابة جاهزان للطباعة من الجوال', title: 'منشئ أوراق العمل والاختبارات القصيرة للمعلمين مجانًا | TeachGrant', desc: 'أنشئ ورقة عمل أو اختبارًا قصيرًا في الرياضيات والعلوم والعربية والإنجليزية والتربية الإسلامية والدراسات الاجتماعية والحاسب: ثلاثة مستويات صعوبة، واختيار من متعدد وإجابة قصيرة وأكمل الفراغ وصح أو خطأ، مع مفتاح إجابة منفصل وتنزيل Word وطباعة نظيفة من الجوال.',
      intro: 'اختر المادة والصف والموضوع وعدد الأسئلة، وستحصل على ورقة عمل نظيفة جاهزة للطباعة مع مفتاح إجابتها، بالعربية أو الإنجليزية. كل شيء يعمل داخل متصفحك، بلا حساب وبلا ذكاء اصطناعي.',
      faq: [['هل الأسئلة مولّدة بالذكاء الاصطناعي؟', 'لا. الأسئلة تأتي من بنك أسئلة مكتوب ومراجع لكل مادة وصف، ومن مولّد حسابي في الرياضيات، ولذلك تصلح للاستخدام في الفصل مباشرة.'], ['هل يمكنني الحصول على أسئلة أخرى؟', 'نعم. اضغط «ورقة جديدة بنفس الإعدادات» وستحصل على أسئلة مختلفة من البنك نفسه.'], ['هل تُحفظ بياناتي؟', 'يُحفظ آخر إعداد استخدمته على جهازك فقط، ولا يُرسل شيء إلى أي خادم.'], ['هل تصلح للطباعة من الجوال؟', 'نعم، صُممت على مقاس A4 بهوامش مناسبة، ومفتاح الإجابة يبدأ في صفحة جديدة لتطبعه منفصلًا.']] },
    en: { name: 'Worksheet Generator', short: 'A printable worksheet and answer key, even from a phone', title: 'Free Worksheet and Quiz Generator for Teachers | TeachGrant', desc: 'Build a worksheet or short quiz in maths, science, Arabic, English, Islamic studies, social studies or computer science: three difficulty levels, four question types, a separate answer key, Word download and clean printing from a phone.',
      intro: 'Choose the subject, grade, topic and number of questions and get a clean printable worksheet with its answer key, in English or Arabic. Everything runs in your browser: no account, no AI.',
      faq: [['Are the questions written by AI?', 'No. Questions come from a written, checked bank for each subject and grade, plus a maths generator, so they are ready to use in class.'], ['Can I get a different set?', 'Yes. Press "New worksheet, same settings" and you get different questions from the same bank.'], ['Is my data saved?', 'Only your last settings, on your device. Nothing is sent to a server.'], ['Does it print well from a phone?', 'Yes. It is laid out for A4 with sensible margins, and the answer key starts on a new page so you can print it separately.']] }
  }
};
const ORDER = ['cv', 'letter', 'finder', 'interview', 'sheet'];
const HUB = {
  ar: { title: 'مركز الأدوات التعليمية والمهنية | TeachGrant', desc: 'أدوات TeachGrant المجانية: منشئ السيرة الذاتية، خطابات التقديم، مساعد البحث عن المنح، الاستعداد للمقابلات، ومنشئ أوراق العمل.', h1: 'أدوات عملية لخطوتك القادمة', eyebrow: 'مركز الأدوات', p: 'خمس أدوات مجانية تعمل داخل متصفحك، وبياناتك تبقى على جهازك.', open: 'افتح الأداة ←' },
  en: { title: 'Education & Career Tools Hub | TeachGrant', desc: 'Free TeachGrant tools: CV builder, cover letters, scholarship finder, interview prep and a worksheet generator.', h1: 'Practical tools for your next step', eyebrow: 'Tools hub', p: 'Five free tools that run in your browser. Your data stays on your device.', open: 'Open tool →' }
};
const UI = {
  ar: { dir: 'rtl', home: 'الرئيسية', hub: 'مركز الأدوات', other: 'English', faq: 'أسئلة شائعة', foot: 'أدوات مجانية لمساندة رحلتك التعليمية والمهنية.', priv: 'سياسة الخصوصية', terms: 'الشروط والأحكام', noscript: 'يتطلب تشغيل هذه الأداة تفعيل JavaScript في المتصفح.', base: '/services/', pre: '' },
  en: { dir: 'ltr', home: 'Home', hub: 'Tools hub', other: 'العربية', faq: 'FAQ', foot: 'Free tools to support your education and career journey.', priv: 'Privacy Policy', terms: 'Terms', noscript: 'Please enable JavaScript to use this tool.', base: '/en/services/', pre: '/en' }
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const url = (lang, slug) => SITE + UI[lang].base + (slug ? slug + '/' : '');

function head(lang, title, desc, slug, extra = '') {
  const U = UI[lang]; const other = lang === 'ar' ? 'en' : 'ar';
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${U.dir}">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#102b46"><meta name="robots" content="index,follow,max-image-preview:large">
<meta name="description" content="${esc(desc)}">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" rel="stylesheet">
<link rel="canonical" href="${url(lang, slug)}">
<link rel="alternate" hreflang="ar" href="${url('ar', slug)}"><link rel="alternate" hreflang="en" href="${url('en', slug)}"><link rel="alternate" hreflang="x-default" href="${url('ar', slug)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${url(lang, slug)}"><meta property="og:image" content="${SITE}/teachgrant-banner.png">
<link rel="icon" href="/teachgrant-banner.png?v=2">
<link rel="stylesheet" href="/services/tools.css?v=${V}">
${extra}</head>
<body>
<header class="top"><div class="top-inner"><a class="brand" href="${lang === 'en' ? '/en/' : '/'}">TeachGrant</a><nav class="nav"><a href="${lang === 'en' ? '/en/' : '/'}">${U.home}</a><a href="${U.base}">${U.hub}</a><a href="${slug ? UI[other].base + slug + '/' : UI[other].base}" lang="${other}">${U.other}</a></nav></div></header>
`;
}
function foot(lang, scripts) {
  const U = UI[lang];
  return `<footer class="footer"><div class="wrap">TeachGrant · <a href="${lang === 'en' ? '/en/' : '/'}">${U.home}</a> · <a href="${U.pre}/privacy-policy/">${U.priv}</a> · <a href="${U.pre}/terms/">${U.terms}</a><p>${U.foot}</p>${lang === 'en' ? '<p class="tg-tm" style="margin:10px 0 0;font-size:12px;line-height:1.7;opacity:.72;text-align:center">© TeachGrant. Tegy™ is a trademark of TeachGrant. All rights reserved.</p>' : '<p class="tg-tm" style="margin:10px 0 0;font-size:12px;line-height:1.7;opacity:.72;text-align:center">© TeachGrant. تيجي™ علامة خاصة بـ TeachGrant، وجميع حقوقها محفوظة.</p>'}</div></footer>
${scripts}</body></html>
`;
}
function subnav(lang, active) {
  return '<div class="subnav">' + ORDER.map((k) => `<a class="${k === active ? 'on' : ''}" href="${UI[lang].base}${TOOLS[k].slug}/">${TOOLS[k][lang].name}</a>`).join('') + '</div>';
}
async function write(rel, content) { const f = path.join(ROOT, rel); await mkdir(path.dirname(f), { recursive: true }); await writeFile(f, content); }

for (const lang of ['ar', 'en']) {
  const U = UI[lang]; const dirRel = lang === 'en' ? 'en/services' : 'services';
  // hub
  const H = HUB[lang];
  const redirect = lang === 'ar' || lang === 'en' ? `<script>(function(){var m={cv:'cv',letter:'cover-letter',scholar:'scholarship-finder',interview:'interview-prep'},h=location.hash.replace('#','');if(m[h])location.replace('${U.base}'+m[h]+'/');})();</script>` : '';
  let html = head(lang, H.title, H.desc, '', `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: H.title, url: url(lang, ''), description: H.desc })}</script>\n${redirect}\n`);
  html += `<section class="hero"><div class="wrap"><span class="eyebrow">${H.eyebrow}</span><h1>${H.h1}</h1><p>${H.p}</p></div></section>\n<main class="wrap"><div class="hub">` +
    ORDER.map((k) => `<a href="${U.base}${TOOLS[k].slug}/"><span class="pill">${TOOLS[k].ico}</span><h2>${TOOLS[k][lang].name}</h2><p>${TOOLS[k][lang].short}</p><span class="go">${H.open}</span></a>`).join('') + '</div></main>\n';
  html += foot(lang, '');
  await write(`${dirRel}/index.html`, html);
  // tools
  for (const k of ORDER) {
    const T = TOOLS[k]; const D = T[lang];
    const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: D.name, url: url(lang, T.slug), description: D.desc, applicationCategory: 'EducationalApplication', operatingSystem: 'Any', inLanguage: lang, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: D.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'TeachGrant', item: SITE + (lang === 'en' ? '/en/' : '/') }, { '@type': 'ListItem', position: 2, name: U.hub, item: url(lang, '') }, { '@type': 'ListItem', position: 3, name: D.name, item: url(lang, T.slug) }] }];
    let p = head(lang, D.title, D.desc, T.slug, ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n') + '\n');
    p += `<section class="hero"><div class="wrap"><div class="crumbs"><a href="${U.base}">${U.hub}</a> / ${D.name}</div><h1>${D.name}</h1><p>${D.intro}</p></div></section>\n<main class="wrap">${subnav(lang, k)}\n<div id="app" data-tool="${T.key}"><noscript><div class="notice">${U.noscript}</div></noscript></div>\n`;
    p += `<section class="seo"><h2>${U.faq}</h2>${D.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section></main>\n`;
    p += foot(lang, (k === 'interview' ? `<script src="/services/interview-data.js?v=${V}"></script>\n` : '') + (k === 'sheet' ? `<script src="/services/worksheet-data.js?v=${V}"></script>\n` : '') + `<script src="/services/tools.js?v=${V}"></script>\n`);
    await write(`${dirRel}/${T.slug}/index.html`, p);
  }
}
console.log('tools pages built');
