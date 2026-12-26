// Builds the teacher-tools pages: /teacher-tools/ (Arabic) and /en/teacher-tools/ (English).
//
// Every Amazon link on those pages is built from data/teacher-tools-links.json, so the day the
// affiliate tag is ready the links change in one place: put it in store.affiliate_tag, re-run this
// script, and the pages carry it (and switch rel to "sponsored nofollow"). Nothing else to edit.
//
// Usage:
//   node scripts/build-teacher-tools.mjs
//   node scripts/optimize-head.mjs && node scripts/inject-site-schema.mjs && node scripts/site-footer.mjs
// (the three passes add the fonts, the site schema and the standard footer to the fresh pages)
//
// Idempotent: same input, same bytes, so a second run leaves the working tree clean.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://teachgrant.tech';
const DATA = JSON.parse(await readFile(path.join(ROOT, 'data', 'teacher-tools-links.json'), 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ------------------------------------------------------------------ links from the data file ---- */

const tag = String(DATA.store.affiliate_tag || '').trim();
const rel = tag ? 'sponsored nofollow noopener noreferrer' : 'nofollow noopener';
const searchHref = (q) => {
  const url = DATA.store.search_url + encodeURIComponent(q).replace(/%20/g, '+');
  return tag ? url + '&tag=' + encodeURIComponent(tag) : url;
};
const linksFor = (id, lang) => {
  const section = DATA.sections.find((s) => s.id === id);
  if (!section) throw new Error('no links in data/teacher-tools-links.json for section ' + id);
  return section.links
    .map((l) => '<a class="tt-btn" href="' + esc(searchHref(l.q)) + '" target="_blank" rel="' + rel + '">' + esc(l[lang]) + '</a>')
    .join('');
};

/* ------------------------------------------------------------------------------- page content ---- */

const AR = {
  lang: 'ar',
  dir: 'rtl',
  out: 'teacher-tools/index.html',
  url: SITE + '/teacher-tools/',
  altUrl: SITE + '/en/teacher-tools/',
  header:
    '<header class="top"><div class="top-inner"><a class="brand" href="/">TeachGrant</a><nav class="nav"><a href="/">الرئيسية</a><a href="/services/">مركز الأدوات</a><a href="/en/teacher-tools/" lang="en">English</a></nav></div></header>',
  eyebrow: 'أدوات الصف',
  h1: 'أدوات المعلم: ماذا تحتاج فعلًا في الفصل',
  lede:
    'صفحة واحدة تجمع ما يشتريه المعلم عادة قبل بداية العام: أدوات الفصل، وتنظيم الأوراق، والتخطيط، والقرطاسية، ومكتب المعلم. كل قسم يشرح ما يستحق الشراء فعلًا، وفي آخره روابط بحث على أمازون الإمارات تفتح ما هو متاح اليوم.',
  title: 'أدوات المعلم: دليل شراء عملي لمستلزمات الفصل | TeachGrant',
  description:
    'دليل عملي لأدوات المعلم: ما تحتاجه فعلًا في الفصل، وكيف تختار السبورة والأقلام والملفات ومفكرة التحضير والقرطاسية، مع روابط بحث جاهزة على أمازون الإمارات لكل قسم.',
  ogLocale: 'ar_AR',
  sections: [
    {
      id: 'classroom',
      h2: 'أدوات الفصل والسبورة',
      paras: [
        'السبورة الكبيرة في الفصل موجودة غالبًا، لكنها لا تكفي. المعلم الذي يشرح لثلاثة تلاميذ على مكتب واحد يحتاج سطحًا أمامهم مباشرة، وأكثر ما يفيد هنا سبورة صغيرة لكل مجموعة: يكتب عليها التلميذ خطوة واحدة من المسألة ويرفعها، فترى في ثانية من فهم ومن لم يفهم.',
        'الأقلام تُستهلك أسرع من أي شيء آخر في الفصل. احسب ثلاثة أقلام لكل شهر تدريس، واختر السن العريض للشرح أمام فصل كامل، والسن الرفيع للعناوين والمعادلات والملاحظات الصغيرة. والقلم الذي لا يُغلق بإحكام يجف قبل أن ينتهي نصفه، فوجود الغطاء المحكم أهم من عدد الأقلام في العبوة.',
        'قبل الشراء انظر إن كانت العبوة تضم قلمًا وممحاة، فهذا يوفّر رحلة ثانية إلى المكتبة. وإن كانت السبورة صغيرة فالأفضل ممحاة بحجم مناسب لليد بدل قطعة قماش تترك أثرًا على السطح.',
      ],
      linksLabel: 'ابحث في أمازون الإمارات:',
    },
    {
      id: 'paperwork',
      h2: 'تنظيم الملفات والأوراق',
      paras: [
        'أكثر ما يضيع وقت المعلم ليس التصحيح بل الورق: أوراق تُوزَّع، وأوراق تُجمَع، وأوراق تنتظر توقيعًا. والحل ليس ذكاءً خاصًا بل نظامًا بسيطًا: ملف لكل صف، وملف لكل مهمة إدارية، ولا ورقة تبقى على المكتب أكثر من يوم.',
        'الملف ذو الجيوب البلاستيكية يفيد في الأوراق التي ستُستخدم أكثر من مرة (قوائم الفصل، أوراق التعليمات، نماذج التكليفات)، لأن الكتابة على الجيب بالقلم اللباد تُمحى. والملف المقوّى بحجم A4 يفيد في الأوراق التي تتنقل بين الفصول كل يوم.',
        'نصيحة عملية: اكتب على حافة كل ملف اسم الصف والشهر، لا اسم المادة وحدها. بعد أسبوعين ستتذكر المادة، لكنك لن تتذكر في أي صف وضعت ورقة الغياب.',
      ],
      linksLabel: 'ابحث في أمازون الإمارات:',
    },
    {
      id: 'planning',
      h2: 'التخطيط وإعداد الدروس',
      paras: [
        'خطة الدرس التي تُكتب على الهاتف لا تُستخدم أثناء الحصة، لأن الهاتف يُغلق ويُفتح ويقاطع. الدفتر الورقي يبقى مفتوحًا على المكتب، وتكتب عليه ما تأجّل وما أُنجز في آخر دقيقة.',
        'أفضل دفتر تحضير هو الذي يجمع ثلاثة أشياء في صفحة واحدة: خطة الأسبوع، وجدول الحصص، وخانة صغيرة لما لم يُنجز. وإن كان الدفتر مقسّمًا إلى صفحة لكل يوم، فستحتاج دفترًا آخر للخطة الفصلية.',
        'الملاحظات اللاصقة أداة تخطيط لا أداة تنظيم: تُستخدم لتأجيل بند من أسبوع إلى آخر أو لتذكير نفسك بمكالمة ولي أمر. وحين تصبح الملاحظات اللاصقة هي نظامك الأساسي، تصبح الفوضى نظامًا.',
      ],
      linksLabel: 'ابحث في أمازون الإمارات:',
    },
    {
      id: 'stationery',
      h2: 'القرطاسية والطبع',
      paras: [
        'أكثر ما يُطبع في المدرسة أوراق أنشطة وتقييمات قصيرة. ورق ٨٠ جرامًا يكفي للطباعة العادية، أما البطاقات التي تُلمس كثيرًا (بطاقات الحروف، بطاقات الأدوار، أوراق اللعب التعليمية) فتحتاج ١٢٠ جرامًا أو أكثر حتى لا تنثني من أول استخدام.',
        'التغليف الحراري يطيل عمر الورقة التي ستُستخدم كل أسبوع، لكنه ليس ضروريًا لكل شيء: ورقة تُستخدم مرة واحدة لا تستحق التغليف. غلّف ما سيبقى في الفصل من سنة إلى سنة، واترك الباقي ورقًا عاديًا.',
        'واحسب الحبر قبل الورق: طباعة أوراق ملوّنة كثيرة تُنهي الخرطوشة أسرع مما تتوقع، وورقة بالأبيض والأسود تُقرأ كما هي إذا كان الغرض منها التدريب لا العرض.',
      ],
      linksLabel: 'ابحث في أمازون الإمارات:',
    },
    {
      id: 'desk',
      h2: 'تنظيم مكتب المعلم',
      paras: [
        'مكتب المعلم في المدرسة ليس مكتبًا للعمل الطويل، بل محطة يمر عليها بين حصتين. ولهذا يحتاج شيئًا واحدًا: أن يكون كل ما تحتاجه في متناول يدك في ثانيتين. صندوق واحد للأدوات الصغيرة، وحامل للملفات، ورف صغير للكتب المدرسية.',
        'القاعدة التي تفيد أكثر من أي منتج: كل شيء له مكان واحد، وما ليس له مكان فهو إما لا تحتاجه أو تحتاجه في مكان آخر. ابدأ بإفراغ الدرج على الطاولة، ثم أعد إليه ما استخدمته في الشهر الماضي فقط.',
      ],
      linksLabel: 'ابحث في أمازون الإمارات:',
    },
  ],
  how: {
    h2: 'كيف تستخدم هذه الصفحة',
    paras: [
      'لا نعرض هنا أسعارًا ولا أسماء منتجات أو ماركات، لأن السعر والمخزون يتغيران كل يوم على أمازون، وأي رقم نكتبه سيصبح قديمًا بعد أسبوع. بدلًا من ذلك يشرح كل قسم ما تحتاجه وما يميّز الخيار الجيد، ثم يعطيك رابط بحث جاهزًا: تفتحه، ترى المعروض والمتاح اليوم، وتختار أنت.',
    ],
    items: [
      'ابدأ بالقسم الذي ينقصك فعلًا، لا بالقائمة كاملة.',
      'افتح رابط البحث، ثم رتّب النتائج بالسعر أو التقييم، واقرأ المراجعات التي تذكر الاستخدام في الفصل.',
      'قارن المقاس والكمية قبل السعر: عبوة من ١٢ قلمًا قد تكون أرخص من شراء قلم كل شهر.',
    ],
    after:
      'الصفحة مكتوبة للمعلمين في الخليج، ولهذا تفتح على أمازون الإمارات الذي يوصّل إلى معظم دول المنطقة. ولمن يعمل في مصر هناك صفحة منفصلة لمنتجات أمازون مصر: <a href="/teacher-supplies/">مستلزمات المعلم من أمازون مصر</a>.',
  },
  budget: {
    h2: 'كيف تشتري من غير أن تصرف أكثر من اللازم',
    items: [
      'اشترِ بالكمية لا بالحاجة اليومية: الأقلام والورق والملاحظات اللاصقة تُشترى مرة واحدة في الفصل.',
      'أجّل ما ليس ضروريًا: أدوات الزينة والملصقات الكبيرة يمكن أن تنتظر إلى ما بعد أول أسبوعين، حين تعرف ما يحتاجه فصلك فعلًا.',
      'اشترِ ما يستخدمه التلميذ أيضًا: بعض الأدوات تُشترى بكمية تكفي المجموعات لا المعلم وحده.',
      'اقرأ المقاس في العنوان لا في الصورة: الصورة تُظهر السبورة كبيرة، والمقاس الحقيقي مكتوب في اسم المنتج.',
      'لا تشترِ أداة لاستخدام واحد: إن كانت ستُستخدم مرة في العام فاستعرها من المدرسة.',
    ],
  },
  faq: {
    h2: 'أسئلة شائعة',
    items: [
      ['هل تبيعون هذه المنتجات؟', 'لا. تيتش جرانت موقع وظائف ومنح دراسية، ولا يبيع أدوات ولا يشحنها. الصفحة دليل شراء، والشراء يتم من أمازون مباشرة.'],
      ['لماذا لا توجد أسعار؟', 'لأن سعر أمازون يتغير يوميًا، وأي سعر نكتبه سيصبح غير صحيح بعد أيام. السعر المعتمد هو المعروض على صفحة المنتج لحظة الشراء.'],
      ['هل الروابط عمولة؟', 'ليس الآن. الروابط في هذه الصفحة روابط بحث عادية في أمازون. وإذا انضم الموقع إلى برنامج أمازون أسوشيتس لاحقًا فقد تصبح روابط تابعة، وسنذكر ذلك في هذه الصفحة قبل أي تغيير.'],
      ['لماذا أمازون الإمارات وليس مصر؟', 'لأن أكثر زوار الموقع من الخليج، وأمازون الإمارات يوصّل إلى الإمارات والسعودية والكويت وقطر والبحرين وعُمان. ولمن يعمل في مصر صفحة منفصلة لمنتجات أمازون مصر.'],
      ['هل الصفحة مفيدة للمعلم الجديد؟', 'نعم، وهي مكتوبة أصلًا لمن يجهّز فصله الأول وليس لديه قائمة جاهزة، وللمعلم الذي انتقل إلى مدرسة جديدة ويحتاج أن يبدأ من الصفر.'],
    ],
  },
  related: {
    h2: 'صفحات ذات صلة',
    links: [
      ['/teacher-supplies/', 'مستلزمات المعلم من أمازون مصر'],
      ['/services/worksheet/', 'منشئ أوراق العمل'],
      ['/services/cv/', 'منشئ السيرة الذاتية'],
      ['/jobs/', 'الوظائف التعليمية في الخليج'],
      ['/guides/', 'أدلة التقديم والمنح'],
    ],
  },
  note:
    'ملاحظة: الصفحة لا تعرض أسعارًا ولا أسماء منتجات أو ماركات، والروابط تفتح بحثًا في أمازون. قد تتحول هذه الروابط إلى روابط تابعة (بعمولة) إذا انضم الموقع إلى برنامج أمازون أسوشيتس، وسيُذكر ذلك هنا قبل التغيير.',
};

const EN = {
  lang: 'en',
  dir: 'ltr',
  out: 'en/teacher-tools/index.html',
  url: SITE + '/en/teacher-tools/',
  altUrl: SITE + '/teacher-tools/',
  header:
    '<header class="top"><div class="top-inner"><a class="brand" href="/en/">TeachGrant</a><nav class="nav"><a href="/en/">Home</a><a href="/en/services/">Tools hub</a><a href="/teacher-tools/" lang="ar">العربية</a></nav></div></header>',
  eyebrow: 'Classroom kit',
  h1: 'Teacher tools: what you actually need in the classroom',
  lede:
    'One page for the things a teacher usually buys before the school year: classroom tools, paper organisation, planning, stationery and the teacher desk. Each section explains what is worth buying, and ends with Amazon UAE search links that open what is available today.',
  title: 'Teacher tools: a practical buying guide for the classroom | TeachGrant',
  description:
    'A practical guide to teacher tools: what you actually need in the classroom, how to choose whiteboard markers, folders, planners and stationery, with ready Amazon UAE search links for each section.',
  ogLocale: 'en_AE',
  sections: [
    {
      id: 'classroom',
      h2: 'Classroom tools and the whiteboard',
      paras: [
        'The big board at the front of the room is usually there already, but it does not cover everything. A teacher explaining to three pupils at one desk needs a surface right in front of them, and what helps most is a small board per group: the pupil writes one step of the problem and holds it up, and you can see in a second who followed and who did not.',
        'Markers run out faster than anything else in a classroom. Count on three a month, use a broad tip for explaining to a full class and a fine tip for headings, equations and small notes. A marker that does not close properly dries out before it is half used, so a tight cap matters more than the number of pens in the pack.',
        'Before buying, check whether the pack includes a pen and an eraser, which saves a second trip. For a small board, a hand-sized eraser works better than a cloth that leaves a smear on the surface.',
      ],
      linksLabel: 'Search Amazon UAE:',
    },
    {
      id: 'paperwork',
      h2: 'Organising files and paper',
      paras: [
        'What eats a teacher\'s time is not marking, it is paper: sheets handed out, sheets collected, sheets waiting for a signature. The answer is not a special talent but a simple system: one folder per class, one folder per admin task, and no sheet left on the desk for more than a day.',
        'A wallet with plastic pockets suits sheets you use more than once (class lists, instruction sheets, assignment templates), because writing on the pocket with a dry-erase pen rubs off. A rigid A4 folder suits the papers that travel between classrooms every day.',
        'One practical habit: write the class and the month on the edge of every folder, not just the subject. Two weeks later you will remember the subject, but not which class the attendance sheet went into.',
      ],
      linksLabel: 'Search Amazon UAE:',
    },
    {
      id: 'planning',
      h2: 'Planning and lesson preparation',
      paras: [
        'A lesson plan written on a phone does not get used during a lesson, because the phone gets locked, unlocked and interrupts. A paper planner stays open on the desk, and you write on it what was postponed and what was finished in the last minute.',
        'The best planner holds three things on one page: the week\'s plan, the timetable, and a small box for what did not get done. If the planner gives a page per day, you will need a second one for the term plan.',
        'Sticky notes are a planning tool, not an organising system: they move an item from one week to the next or remind you of a parent call. When sticky notes become your main system, the mess becomes the system.',
      ],
      linksLabel: 'Search Amazon UAE:',
    },
    {
      id: 'stationery',
      h2: 'Stationery and printing',
      paras: [
        'Most of what a school prints is activity sheets and short assessments. 80 gsm paper is enough for ordinary printing; cards that are handled a lot (letter cards, role cards, classroom games) need 120 gsm or more so they do not bend on first use.',
        'Laminating extends the life of a sheet you use every week, but it is not needed for everything: a sheet used once does not deserve a pouch. Laminate what will stay in the room from year to year and leave the rest as paper.',
        'And count ink before paper: heavy colour printing empties a cartridge faster than you expect, and a black-and-white sheet reads just as well when the purpose is practice rather than display.',
      ],
      linksLabel: 'Search Amazon UAE:',
    },
    {
      id: 'desk',
      h2: 'Organising the teacher desk',
      paras: [
        'A teacher\'s desk at school is not a place for long work, it is a station you pass between lessons. So it needs one thing: everything you need within reach in two seconds. One box for small tools, a file holder, and a small shelf for textbooks.',
        'The rule that helps more than any product: everything has one place, and what has no place is either not needed or belongs somewhere else. Start by emptying the drawer onto the table, then put back only what you used last month.',
      ],
      linksLabel: 'Search Amazon UAE:',
    },
  ],
  how: {
    h2: 'How to use this page',
    paras: [
      'There are no prices here and no product or brand names, because price and stock on Amazon change every day and any figure we printed would be wrong within a week. Instead, each section explains what you need and what makes a good option, then gives you a ready search link: open it, see what is available today, and choose.',
    ],
    items: [
      'Start with the section you are actually missing, not with the whole list.',
      'Open the search link, sort by price or rating, and read the reviews that mention classroom use.',
      'Compare size and quantity before price: a pack of twelve markers can cost less than buying one a month.',
    ],
    after:
      'The page is written for teachers in the Gulf, so it opens Amazon UAE, which delivers to most of the region. If you work in Egypt, there is a separate page for Amazon Egypt products: <a href="/teacher-supplies/">teacher supplies from Amazon Egypt</a>.',
  },
  budget: {
    h2: 'How to buy without overspending',
    items: [
      'Buy in bulk, not by the day: markers, paper and sticky notes are bought once a term.',
      'Postpone what is not essential: decorations and large sticker packs can wait until you know what your class actually needs.',
      'Buy what pupils use too: some items are bought in quantities that cover groups, not just the teacher.',
      'Read the size in the title, not in the picture: the photo makes a board look large, and the real size is in the product name.',
      'Do not buy a tool for a single use: if it is used once a year, borrow it from the school.',
    ],
  },
  faq: {
    h2: 'Frequently asked questions',
    items: [
      ['Do you sell these products?', 'No. TeachGrant is a jobs and scholarships site; it does not sell or ship tools. This page is a buying guide, and the purchase happens on Amazon.'],
      ['Why are there no prices?', 'Because Amazon prices change daily, and any price we printed would be wrong within days. The price that counts is the one on the product page at the moment you buy.'],
      ['Are the links affiliate links?', 'Not at the moment. The links here are ordinary Amazon search links. If the site later joins Amazon Associates they may become affiliate links, and we will say so on this page before anything changes.'],
      ['Why Amazon UAE and not Egypt?', 'Because most visitors to the site are in the Gulf, and Amazon UAE delivers to the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain and Oman. For teachers in Egypt there is a separate page for Amazon Egypt.'],
      ['Is the page useful for a new teacher?', 'Yes. It was written for someone setting up a first classroom without a ready list, and for a teacher who has moved to a new school and is starting again.'],
    ],
  },
  related: {
    h2: 'Related pages',
    links: [
      ['/teacher-supplies/', 'Teacher supplies from Amazon Egypt'],
      ['/services/worksheet/', 'Worksheet generator'],
      ['/services/cv/', 'CV builder'],
      ['/jobs/', 'Teaching jobs in the Gulf'],
      ['/guides/', 'Application and scholarship guides'],
    ],
  },
  note:
    'Note: this page shows no prices and no product or brand names, and the links open an Amazon search. They may become affiliate links if the site joins Amazon Associates, and this page will say so before that changes.',
};

/* --------------------------------------------------------------------------------- the markup ---- */

const STYLE =
  '<style>' +
  '.tt-links{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0 0}' +
  '.tt-links .tt-btn{display:inline-block;padding:10px 16px;border-radius:12px;background:#1e6fd0;color:#fff;font-weight:800;font-size:.92rem;text-decoration:none;line-height:1.4}' +
  '.tt-links .tt-btn:hover{background:#175aa8;color:#fff}' +
  '.tt-label{display:block;margin:14px 0 0;font-size:.85rem;color:#64748b;font-weight:700}' +
  '.seo a:not(.tt-btn){color:#1e6fd0;text-decoration:underline;text-underline-offset:3px}' +
  '.seo a:not(.tt-btn):hover{color:#175aa8}' +
  '.tt-note{margin:22px 0 0;padding:14px 18px;border:1px solid #e2eaf3;border-radius:14px;background:#f7fafd;color:#41566d;font-size:.9rem;line-height:1.85}' +
  '.tt-h2{font-size:1.25rem;margin:0 0 8px}' +
  '</style>';

const paragraphs = (list) => list.map((p) => '<p>' + p + '</p>').join('\n');

const sectionHtml = (cfg) =>
  cfg.sections
    .map(
      (s) =>
        '<section class="seo"><h2 class="tt-h2">' + s.h2 + '</h2>\n' + paragraphs(s.paras) +
        '\n<span class="tt-label">' + s.linksLabel + '</span><div class="tt-links">' + linksFor(s.id, cfg.lang) + '</div></section>',
    )
    .join('\n');

const itemsHtml = (list) => '<ul class="topics">' + list.map((i) => '<li>' + i + '</li>').join('') + '</ul>';

const faqHtml = (cfg) => {
  const visible = cfg.faq.items
    .map(([q, a]) => '<h3>' + q + '</h3><p>' + a + '</p>')
    .join('\n');
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: cfg.faq.items.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  return { visible: '<section class="seo"><h2 class="tt-h2">' + cfg.faq.h2 + '</h2>\n' + visible + '</section>', schema };
};

async function footerOf(file) {
  const html = await readFile(path.join(ROOT, file), 'utf8');
  const m = html.match(/<footer[\s\S]*?<\/footer>/);
  if (!m) throw new Error('no footer to copy from ' + file);
  return m[0];
}

async function build(cfg, footer) {
  const faq = faqHtml(cfg);
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: cfg.title,
    url: cfg.url,
    description: cfg.description,
    inLanguage: cfg.lang,
    isPartOf: { '@id': SITE + '/#website' },
    about: { '@type': 'Thing', name: cfg.lang === 'ar' ? 'أدوات المعلم ومستلزمات الفصل' : 'Teacher classroom tools' },
  };
  const head = [
    '<!DOCTYPE html>',
    '<html lang="' + cfg.lang + '" dir="' + cfg.dir + '">',
    '<head>',
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>' + esc(cfg.title) + '</title>',
    '<meta name="description" content="' + esc(cfg.description) + '">',
    '<meta name="robots" content="index,follow,max-image-preview:large">',
    '<link rel="canonical" href="' + cfg.url + '">',
    '<link rel="alternate" hreflang="ar" href="' + SITE + '/teacher-tools/">',
    '<link rel="alternate" hreflang="en" href="' + SITE + '/en/teacher-tools/">',
    '<link rel="alternate" hreflang="x-default" href="' + SITE + '/teacher-tools/">',
    '<meta property="og:title" content="' + esc(cfg.title) + '">',
    '<meta property="og:description" content="' + esc(cfg.description) + '">',
    '<meta property="og:type" content="article">',
    '<meta property="og:url" content="' + cfg.url + '">',
    '<meta property="og:site_name" content="TeachGrant">',
    '<meta property="og:locale" content="' + cfg.ogLocale + '">',
    '<meta property="og:image" content="' + SITE + '/owl/og.png?v=2">',
    '<link rel="icon" href="/teachgrant-icon-192.png">',
    '<link rel="stylesheet" href="/services/tools.css?v=9">',
    STYLE,
    '<script type="application/ld+json">' + JSON.stringify(pageSchema).replace(/</g, '\\u003c') + '</script>',
    '<script type="application/ld+json">' + JSON.stringify(faq.schema).replace(/</g, '\\u003c') + '</script>',
    '</head>',
  ].join('\n');

  const body = [
    '<body>',
    cfg.header,
    '<section class="hero"><div class="wrap"><span class="eyebrow">' + cfg.eyebrow + '</span><h1>' + cfg.h1 + '</h1><p>' + cfg.lede + '</p></div></section>',
    '<main class="wrap">',
    '<section class="seo"><h2 class="tt-h2">' + cfg.how.h2 + '</h2>\n' + paragraphs(cfg.how.paras) + '\n' + itemsHtml(cfg.how.items) + '\n<p>' + cfg.how.after + '</p></section>',
    sectionHtml(cfg),
    '<section class="seo"><h2 class="tt-h2">' + cfg.budget.h2 + '</h2>\n' + itemsHtml(cfg.budget.items) + '</section>',
    faq.visible,
    '<section class="seo"><h2 class="tt-h2">' + cfg.related.h2 + '</h2>\n' + itemsHtml(cfg.related.links.map(([href, label]) => '<a href="' + href + '">' + label + '</a>')) + '</section>',
    '<p class="tt-note">' + cfg.note + '</p>',
    '</main>',
    footer,
    '</body>',
    '</html>',
    '',
  ].join('\n');

  const out = path.join(ROOT, cfg.out);
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, head + '\n' + body, 'utf8');
  const words = (body.replace(/<[^>]+>/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).length;
  console.log(cfg.out + ' written, ' + words + ' words in the body, ' + DATA.sections.reduce((n, s) => n + s.links.length, 0) + ' links per language, tag: ' + (tag || '(none)'));
}

await build(AR, await footerOf('services/index.html'));
await build(EN, await footerOf('en/services/index.html'));
