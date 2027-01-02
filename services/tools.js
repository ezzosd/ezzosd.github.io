/* TeachGrant tools: CV builder, cover letters, scholarship finder, interview prep.
   Form data is stored locally where applicable. Optional AI features send selected text to TeachGrant AI service for processing. */
(function () {
'use strict';
var LANG = document.documentElement.lang === 'en' ? 'en' : 'ar';
var root = document.getElementById('app');
if (!root) return;
var TOOL = root.getAttribute('data-tool');
function $(id) { return document.getElementById(id); }
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
function h(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
function store(key, val) { try { if (val === undefined) { var r = localStorage.getItem('tg_' + key); return r ? JSON.parse(r) : null; } localStorage.setItem('tg_' + key, JSON.stringify(val)); } catch (e) { return null; } }
function t(o) { return o && typeof o === 'object' && !Array.isArray(o) && ('ar' in o || 'en' in o) ? o[LANG] : o; }
function downloadDoc(filename, innerHtml, dir) {
  var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;direction:' + dir + '}h1{font-size:20pt;margin:0}h2{font-size:12pt;border-bottom:1px solid #999;margin:12pt 0 3pt}p,li{margin:2pt 0}</style></head><body>' + innerHtml + '</body></html>';
  var blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function field(id, label, opts) {
  opts = opts || {};
  var inner = opts.type === 'textarea' ? '<textarea id="' + id + '" placeholder="' + esc(opts.ph || '') + '">' + '</textarea>' : opts.type === 'select' ? '<select id="' + id + '">' + opts.options.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('') + '</select>' : '<input id="' + id + '" type="' + (opts.type || 'text') + '" placeholder="' + esc(opts.ph || '') + '"' + (opts.auto ? ' autocomplete="' + opts.auto + '"' : '') + '>';
  return '<div class="field' + (opts.full ? ' full' : '') + '"><label for="' + id + '">' + label + '</label>' + inner + (opts.hint ? '<span class="hint">' + opts.hint + '</span>' : '') + '</div>';
}

/* ====================================================== CV BUILDER */
var CV = {
  ar: { dir: 'rtl', h: { summary: 'النبذة المهنية', edu: 'التعليم والمؤهلات', exp: 'الخبرات', skills: 'المهارات', langs: 'اللغات', extra: 'دورات وشهادات' } },
  en: { dir: 'ltr', h: { summary: 'Professional Summary', edu: 'Education', exp: 'Experience', skills: 'Skills', langs: 'Languages', extra: 'Courses & Certificates' } }
};
var CV_UI = {
  ar: { preset: 'نوع السيرة', pTeacher: 'معلم / مدرّس', pStudent: 'طالب / خريج جديد (منح)', pGeneral: 'عام', tpl: 'القالب', tClassic: 'كلاسيكي', tModern: 'عصري', tCompact: 'مختصر (صفحة واحدة)', lang: 'لغة السيرة', name: 'الاسم الكامل *', role: 'المسمى المستهدف', email: 'البريد الإلكتروني', phone: 'رقم الهاتف', loc: 'المدينة، الدولة', link: 'رابط (LinkedIn أو ملف أعمال)', sum: 'نبذة مهنية أو هدف أكاديمي', edu: 'التعليم والمؤهلات', exp: 'الخبرات والتدريب', skills: 'المهارات', langs: 'اللغات', extra: 'دورات وشهادات (اختياري)', degree: 'المؤهل / التخصص', inst: 'الجهة التعليمية', year: 'السنة أو الفترة', title: 'المسمى الوظيفي', org: 'جهة العمل', period: 'الفترة (مثال: 2021 - 2024)', bullets: 'أبرز المهام والإنجازات (كل سطر نقطة)', addEdu: '+ إضافة مؤهل', addExp: '+ إضافة خبرة', remove: 'حذف', print: 'طباعة / حفظ PDF', word: 'تنزيل Word', clear: 'مسح كل البيانات', saved: 'تُحفظ مسودتك على جهازك. عند استخدام الذكاء الاصطناعي يُرسل النص المحدد للمعالجة.', cl: 'قائمة المراجعة', clDone: 'مكتملة', previewT: 'المعاينة', chipsT: 'اضغط لإضافة مهارة:', skillsHint: 'افصل بفواصل أو سطر لكل مهارة', sample: 'تعبئة مثال تجريبي' },
  en: { preset: 'CV type', pTeacher: 'Teacher / Educator', pStudent: 'Student / Graduate (scholarships)', pGeneral: 'General', tpl: 'Template', tClassic: 'Classic', tModern: 'Modern', tCompact: 'Compact (one page)', lang: 'CV language', name: 'Full name *', role: 'Target title', email: 'Email', phone: 'Phone', loc: 'City, Country', link: 'Link (LinkedIn or portfolio)', sum: 'Professional summary or academic goal', edu: 'Education', exp: 'Experience & training', skills: 'Skills', langs: 'Languages', extra: 'Courses & certificates (optional)', degree: 'Degree / major', inst: 'Institution', year: 'Year or period', title: 'Job title', org: 'Organisation', period: 'Period (e.g. 2021 - 2024)', bullets: 'Key duties and achievements (one per line)', addEdu: '+ Add education', addExp: '+ Add experience', remove: 'Remove', print: 'Print / Save PDF', word: 'Download Word', clear: 'Clear all data', saved: 'Your draft is saved on your device. When you use AI, the selected text is sent for processing.', cl: 'Checklist', clDone: 'complete', previewT: 'Preview', chipsT: 'Tap to add a skill:', skillsHint: 'Separate with commas or one per line', sample: 'Fill sample data' }
};
var PRESETS = {
  teacher: {
    role: { ar: 'مثال: معلم لغة إنجليزية', en: 'e.g. English Teacher' },
    sum: { ar: 'معلم/ة بخبرة ... سنوات في تدريس ... للمرحلة ... أركّز على التعلم النشط وقياس أثر التعلم.', en: 'Teacher with ... years of experience teaching ... at ... level. Focused on active learning and measurable student progress.' },
    bullets: { ar: 'تخطيط وتنفيذ دروس لـ ... طالبًا\nرفع نسبة النجاح من ... إلى ...\nاستخدام تقييمات تكوينية وتغذية راجعة', en: 'Planned and delivered lessons for ... students\nImproved pass rate from ... to ...\nUsed formative assessment and feedback' },
    chips: { ar: ['إدارة الصف', 'تخطيط الدروس', 'التقييم التكويني', 'التعلم النشط', 'توظيف التكنولوجيا', 'التعليم المتمايز', 'التواصل مع أولياء الأمور', 'مناهج كامبريدج', 'Google Classroom'], en: ['Classroom management', 'Lesson planning', 'Formative assessment', 'Active learning', 'Educational technology', 'Differentiated instruction', 'Parent communication', 'Cambridge curriculum', 'Google Classroom'] }
  },
  student: {
    role: { ar: 'مثال: طالب هندسة / متقدم لمنحة ماجستير', en: 'e.g. Engineering graduate / Master\'s applicant' },
    sum: { ar: 'خريج/ة ... بمعدل ... أسعى للالتحاق بـ ... في مجال ...، ولدي خبرة في ...', en: 'Graduate in ... with a GPA of ... seeking ... in the field of ..., with experience in ...' },
    bullets: { ar: 'مشروع التخرج: ... (النتيجة)\nمشاركة في ... (المدة)\nتدريب في ... (ما تعلمته)', en: 'Graduation project: ... (result)\nParticipated in ... (duration)\nInternship at ... (what you learned)' },
    chips: { ar: ['البحث العلمي', 'كتابة أكاديمية', 'تحليل البيانات', 'العمل الجماعي', 'القيادة والتطوع', 'Microsoft Office', 'Python', 'العرض والتقديم'], en: ['Academic research', 'Academic writing', 'Data analysis', 'Teamwork', 'Leadership & volunteering', 'Microsoft Office', 'Python', 'Presentation'] }
  },
  general: {
    role: { ar: 'المسمى المستهدف', en: 'Target title' },
    sum: { ar: 'نبذة قصيرة عن خبرتك وأهدافك...', en: 'A short summary of your experience and goals...' },
    bullets: { ar: 'أهم المهام والإنجازات...', en: 'Key duties and achievements...' },
    chips: { ar: ['التواصل', 'العمل الجماعي', 'حل المشكلات', 'إدارة الوقت', 'Microsoft Office'], en: ['Communication', 'Teamwork', 'Problem solving', 'Time management', 'Microsoft Office'] }
  }
};

/* ====================================================== AI WRITER (Tegy worker) */
var AI_ENABLED = true; /* set to false to hide both AI buttons */
var AI_URL = 'https://tegy-chat.ezzoabdo17.workers.dev/api/ai';
var AI_TXT = {
  ar: { btn: 'اكتب بالذكاء الاصطناعي', busy: 'جارٍ الكتابة…', note: 'اسمك وبريدك الإلكتروني ورقم هاتفك تبقى على جهازك ولا تُرسل إلى الذكاء الاصطناعي، ولا نحفظ ما تكتبه على خوادمنا. الكتابة تعتمد على Google Gemini، فتجنّب إدخال بيانات حساسة في الحقول.', fail: 'تعذّر توليد النص الآن.', need: 'اكتب بعض البيانات أولًا.' },
  en: { btn: 'Write with AI', busy: 'Writing…', note: 'When you choose an AI feature, the relevant text you entered (such as your summary, skills, experience or letter details) is sent to TeachGrant AI service and processed using Google Gemini. Your name, email and phone fields are not included in the CV-writing request. Do not include sensitive or confidential information.', fail: 'Could not generate text right now.', need: 'Enter some details first.' }
};
function aiCall(payload, btn, onText, onErr) {
  var U = AI_TXT[LANG], old = btn.textContent; btn.disabled = true; btn.textContent = U.busy;
  var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 30000);
  fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal })
    .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
    .then(function (x) { if (x.ok && x.j.text) onText(x.j.text); else onErr(x.j && x.j.error ? x.j.error : U.fail); })
    .catch(function () { onErr(U.fail); })
    .then(function () { clearTimeout(to); btn.disabled = false; btn.textContent = old; });
}
/* ---- CV builder v2: 8 templates, colours, section order, numbered achievements, ATS/design export ---- */
CV.ar.h.ach = 'الإنجازات الرئيسية'; CV.en.h.ach = 'Key Achievements';
var CV_SECS = ['summary', 'ach', 'exp', 'edu', 'skills', 'langs', 'extra'];
var CV_TPLS = ['classic', 'modern', 'compact', 'sidebar', 'elegant', 'timeline', 'bold', 'minimal'];
var CV_COLORS = ['#1c4a75', '#0f766e', '#6d28d9', '#b91c1c', '#b45309', '#15803d', '#be185d', '#1f2937'];
var CV_UI2 = {
  ar: { pAdmin: 'إداري / مشرف', t: { classic: 'كلاسيكي', modern: 'عصري', compact: 'مختصر (صفحة واحدة)', sidebar: 'عمودان', elegant: 'أنيق', timeline: 'خط زمني', bold: 'جريء', minimal: 'بسيط' },
    ach: 'الإنجازات الرئيسية (مرقمة)', achHint: 'اكتب كل إنجاز في سطر. الأفضل أن يبدأ بفعل وينتهي بأثر بالأرقام. تظهر مرقمة في السيرة.', color: 'لون السيرة', order: 'ترتيب الأقسام وإظهارها', up: 'تحريك للأعلى', down: 'تحريك للأسفل', show: 'إظهار',
    mode: 'شكل التصدير', mDesign: 'نسخة جميلة للطباعة', mAts: 'نسخة ATS (للتقديم الإلكتروني)',
    atsNote: 'نسخة ATS: عمود واحد وخط بسيط وبلا ألوان أو صور، وبعناوين قياسية تقرؤها أنظمة الفرز الآلي للمتقدمين. استخدمها عند التقديم عبر مواقع الشركات والمدارس.',
    designNote: 'النسخة الجميلة مناسبة للطباعة وللتسليم باليد أو بالبريد، وقد لا تقرؤها أنظمة الفرز الآلي بدقة.',
    secNames: { summary: 'النبذة المهنية', ach: 'الإنجازات الرئيسية', exp: 'الخبرات', edu: 'التعليم والمؤهلات', skills: 'المهارات', langs: 'اللغات', extra: 'دورات وشهادات' },
    clAch: 'ثلاثة إنجازات مرقمة على الأقل', ph: 'اللون' },
  en: { pAdmin: 'Administrator / Coordinator', t: { classic: 'Classic', modern: 'Modern', compact: 'Compact (one page)', sidebar: 'Two column', elegant: 'Elegant', timeline: 'Timeline', bold: 'Bold', minimal: 'Minimal' },
    ach: 'Key achievements (numbered)', achHint: 'One achievement per line. Start with an action verb and end with a measurable result. They appear numbered on the CV.', color: 'CV colour', order: 'Section order and visibility', up: 'Move up', down: 'Move down', show: 'Show',
    mode: 'Export style', mDesign: 'Designed for print', mAts: 'ATS-friendly (online applications)',
    atsNote: 'ATS version: single column, plain font, no colours or images, and standard headings that automated applicant-tracking systems can read. Use it for online applications.',
    designNote: 'The designed version is best for print and handing over in person. Automated screening systems may not read it accurately.',
    secNames: { summary: 'Professional Summary', ach: 'Key Achievements', exp: 'Experience', edu: 'Education', skills: 'Skills', langs: 'Languages', extra: 'Courses & Certificates' },
    clAch: 'At least three numbered achievements', ph: 'Colour' }
};

var CV_UI3 = {
  ar: { set: 'سيرك المحفوظة', nw: 'جديدة', dup: 'نسخ', ren: 'إعادة تسمية', del: 'حذف', defName: 'السيرة', nameP: 'اسم هذه السيرة (مثلًا: معلم، إداري، طالب)', delQ: 'حذف هذه السيرة نهائيًا من جهازك؟', max: 'وصلت إلى الحد الأقصى: 10 سير.', lastDel: 'هذه آخر سيرة، لا يمكن حذفها. يمكنك مسحها بزر «مسح البيانات».',
    photo: 'الصورة الشخصية (اختيارية)', pick: 'اختر صورة', rm: 'إزالة الصورة', phHint: 'تُصغَّر الصورة وتبقى على جهازك فقط. تظهر في النسخة الجميلة، ولا تظهر في نسخة ATS ولا ملف Word.', phErr: 'تعذر قراءة الصورة. جرّب صورة JPG أو PNG.',
    sg: 'حسّن جملة', sgP: 'اكتب جملة بسيطة، مثلًا: درست مادة الرياضيات', sgGo: 'اقترح صياغات أقوى', sgAi: 'حسّنها بالذكاء الاصطناعي', sgHint: 'هذه قوالب جاهزة فيها أقواس [ ]. استبدل كل قوس برقمك الحقيقي قبل التصدير، ولا تكتب رقمًا لا تستطيع إثباته.', sgAdd: 'أضف للإنجازات', sgExp: 'أضف لأحدث خبرة', sgNeed: 'اكتب جملة أولًا.', sgDone: 'تمت الإضافة. لا تنسَ استبدال الأقواس [ ] بأرقامك.',
    clBr: 'لا توجد أقواس [ ] متروكة في النص', warnBr: 'ما زالت في سيرتك أقواس [ ] لم تُستبدل بأرقامك. هل تريد المتابعة؟' },
  en: { set: 'Your saved CVs', nw: 'New', dup: 'Duplicate', ren: 'Rename', del: 'Delete', defName: 'CV', nameP: 'Name for this CV (e.g. Teacher, Admin, Student)', delQ: 'Delete this CV permanently from this device?', max: 'Limit reached: 10 CVs.', lastDel: 'This is your last CV and cannot be deleted. Use "Clear data" to empty it.',
    photo: 'Profile photo (optional)', pick: 'Choose photo', rm: 'Remove photo', phHint: 'The photo is resized and stays on your device only. It shows in the designed version, not in the ATS version or the Word file.', phErr: 'Could not read the image. Try a JPG or PNG.',
    sg: 'Improve a sentence', sgP: 'Type a simple sentence, e.g. I taught maths', sgGo: 'Suggest stronger wording', sgAi: 'Improve with AI', sgHint: 'These are ready templates with [ ] brackets. Replace every bracket with your real number before exporting, and never write a number you cannot prove.', sgAdd: 'Add to achievements', sgExp: 'Add to latest job', sgNeed: 'Type a sentence first.', sgDone: 'Added. Remember to replace the [ ] brackets with your numbers.',
    clBr: 'No [ ] placeholders left in the text', warnBr: 'Your CV still has [ ] placeholders that are not replaced with your numbers. Continue anyway?' }
};
var AI_BULLET = true; /* Worker task cv_bullet is deployed on tegy-chat (Dec 4, 2026) */
var SG = {
  ar: [
    { re: /درّ?ست|أدرّ?س|تدريس|شرحت|علّ?مت/, o: ['درّستُ [المادة] لـ [عدد] طالبًا في [المرحلة]، ورفعتُ نسبة النجاح من [س%] إلى [ص%].', 'صمّمتُ دروس [المادة] باستراتيجيات تعلّم نشط، فارتفع متوسط درجات الصف بنسبة [X%].', 'قدتُ تدريس [المادة] لـ [عدد] صفوف بإجمالي [عدد] طالبًا، مع نسبة حضور [X%].'] },
    { re: /إدارة الصف|ضبط الصف|انضباط|سلوك/, o: ['طبّقتُ نظامًا لإدارة الصف خفّض حالات المخالفات السلوكية بنسبة [X%] خلال [المدة].', 'وضعتُ قواعد صف واضحة مع الطلاب، فارتفع الالتزام بالواجبات إلى [X%].'] },
    { re: /اختبار|تقييم|امتحان|تصحيح/, o: ['أعددتُ [عدد] اختبارًا وتقييمًا، واستخدمتُ نتائجها في خطة علاجية رفعت أداء [عدد] طالبًا بنسبة [X%].', 'حلّلتُ نتائج التقييمات وعدّلتُ خطتي الدراسية، فتحسّن متوسط الدرجات من [س] إلى [ص].'] },
    { re: /أولياء|والدين|تواصل/, o: ['نسّقتُ مع [عدد] من أولياء الأمور عبر [الوسيلة]، فارتفعت نسبة حضور اجتماعات الأولياء إلى [X%].', 'أرسلتُ تقارير دورية لأولياء الأمور كل [المدة]، وانخفضت شكاوى التأخر في الواجبات بنسبة [X%].'] },
    { re: /نشاط|مبادرة|مسابقة|فعالية|حفل|رحلة/, o: ['نظّمتُ [اسم الفعالية] بمشاركة [عدد] طالبًا، وحقّقت [النتيجة].', 'قدتُ مبادرة [اسم المبادرة] في المدرسة وشارك فيها [عدد] طالبًا ومعلمًا.'] },
    { re: /تقنية|تكنولوجيا|حاسب|تطبيق|رقمي|منصة|بوربوينت/, o: ['وظّفتُ [الأداة] في [عدد] دروس، فارتفع تفاعل الطلاب بنسبة [X%].', 'أنشأتُ [عدد] مواد رقمية على [المنصة] استفاد منها [عدد] طالبًا.'] },
    { re: /تدريب|دورة|ورشة|زملاء|معلمين/, o: ['قدّمتُ [عدد] ورش تدريبية في [الموضوع] لـ [عدد] معلمًا.', 'درّبتُ [عدد] من الزملاء على [المهارة]، وطبّقها [X%] منهم في صفوفهم.'] },
    { re: /تقارير|سجلات|جداول|ميزانية|متابعة|تنسيق/, o: ['أعددتُ [عدد] تقريرًا دوريًا وسلّمته قبل الموعد بنسبة [X%].', 'نظّمتُ سجلات [عدد] طالبًا وقلّصتُ زمن الاستخراج من [س] إلى [ص].'] }
  ],
  en: [
    { re: /\b(taught|teach|teaching|lesson|lessons|tutor)/i, o: ['Taught [subject] to [number] students in [grade], raising the pass rate from [X%] to [Y%].', 'Designed [subject] lessons with active-learning strategies, lifting the class average by [X%].', 'Led [subject] teaching across [number] classes ([number] students) with [X%] attendance.'] },
    { re: /\b(classroom management|behaviou?r|discipline)/i, o: ['Introduced a classroom-management routine that cut behaviour incidents by [X%] over [period].', 'Set clear class rules with students, raising homework completion to [X%].'] },
    { re: /\b(test|tests|exam|exams|assess|assessment|grading|marking)/i, o: ['Prepared [number] tests and assessments and used the results to run a support plan that raised [number] students by [X%].', 'Analysed assessment results and adjusted my plan, improving the average score from [A] to [B].'] },
    { re: /\b(parent|parents|communicat)/i, o: ['Coordinated with [number] parents through [channel], raising parent-meeting attendance to [X%].', 'Sent regular progress reports to parents every [period], cutting late-homework complaints by [X%].'] },
    { re: /\b(activity|activities|event|events|initiative|competition|trip)/i, o: ['Organised [event] with [number] student participants and achieved [result].', 'Led the [initiative] school initiative with [number] students and teachers taking part.'] },
    { re: /\b(technology|digital|app|tool|platform|software|online)/i, o: ['Used [tool] in [number] lessons, raising student engagement by [X%].', 'Built [number] digital resources on [platform] used by [number] students.'] },
    { re: /\b(train|trained|training|workshop|colleague|colleagues|mentor)/i, o: ['Delivered [number] training workshops on [topic] to [number] teachers.', 'Trained [number] colleagues in [skill]; [X%] of them now use it in class.'] },
    { re: /\b(report|reports|records|timetable|schedule|budget|coordinat)/i, o: ['Prepared [number] periodic reports and delivered [X%] of them before the deadline.', 'Organised records for [number] students and cut retrieval time from [A] to [B].'] }
  ]
};
function sgSuggest(txt, lang) {
  var rules = SG[lang], out = null, subj = '';
  for (var i = 0; i < rules.length; i++) { if (rules[i].re.test(txt)) { out = rules[i].o.slice(); break; } }
  var m = lang === 'ar' ? txt.match(/(?:مادة|لغة|علوم|رياضيات)\s*([^\s،.]*)/) : txt.match(/(?:taught|teach|teaching)\s+(?:the\s+)?([a-z ]{3,24}?)(?:\s+(?:to|for|in|at)\b|[,.]|$)/i);
  if (lang === 'ar') { var m2 = txt.match(/مادة\s+([^\s،.]+(?:\s+[^\s،.]+)?)/); if (m2) subj = m2[1]; else { var m3 = txt.match(/(الرياضيات|العلوم|الفيزياء|الكيمياء|الأحياء|اللغة العربية|اللغة الإنجليزية|التاريخ|الجغرافيا|الحاسب)/); if (m3) subj = m3[1]; } }
  else if (m && m[1]) subj = m[1].trim();
  if (!out) out = lang === 'ar' ? ['نفّذتُ: «' + txt + '» وحقّقتُ [النتيجة] بنسبة [X%].', 'أنجزتُ [عدد] [مهمة أو مشروع] ضمن [المدة]، مما أدى إلى [الأثر] بنسبة [X%].', 'بادرتُ إلى ' + txt + '، ونتج عن ذلك [الأثر] لـ [عدد] مستفيدًا.'] : ['Delivered: "' + txt + '", achieving [result] by [X%].', 'Completed [number] [tasks or projects] within [period], leading to [impact] of [X%].', 'Took the initiative to ' + txt.toLowerCase() + ', benefiting [number] people.'];
  if (subj) out = out.map(function (x) { return x.replace(lang === 'ar' ? '[المادة]' : '[subject]', subj); });
  return out;
}
PRESETS.admin = {
  role: { ar: 'مثال: منسق أكاديمي / مشرف إداري مدرسي', en: 'e.g. Academic coordinator / School administrator' },
  sum: { ar: 'إداري/ة بخبرة ... سنوات في ... أتولى ... وأحرص على ...', en: 'Administrator with ... years of experience in ... responsible for ... with a focus on ...' },
  bullets: { ar: 'إعداد الجداول والتقارير الدورية\nمتابعة سجلات الطلاب والحضور\nالتنسيق بين الإدارة والمعلمين وأولياء الأمور', en: 'Prepared timetables and periodic reports\nMaintained student and attendance records\nCoordinated between management, teachers and parents' },
  ach: { ar: 'تقليص زمن إنجاز ... من ... إلى ...\nتنظيم ... فعالية بحضور ... مشاركًا\nإدارة ميزانية قدرها ...', en: 'Reduced ... turnaround from ... to ...\nOrganised ... events for ... attendees\nManaged a budget of ...' },
  chips: { ar: ['إدارة السجلات', 'التقارير', 'التنسيق', 'تنظيم الفعاليات', 'خدمة أولياء الأمور', 'Microsoft Office', 'Excel', 'إدارة الوقت'], en: ['Records management', 'Reporting', 'Coordination', 'Event organisation', 'Parent services', 'Microsoft Office', 'Excel', 'Time management'] }
};
PRESETS.teacher.ach = { ar: 'رفع نسبة النجاح في مادتي من ... إلى ...\nتصميم برنامج علاجي استفاد منه ... طالبًا\nقيادة ... مبادرة أو مسابقة على مستوى المدرسة', en: 'Raised my subject pass rate from ... to ...\nDesigned a support programme that helped ... students\nLed ... school-wide initiatives or competitions' };
PRESETS.student.ach = { ar: 'حصلت على المرتبة ... من ... طالبًا\nنشرت أو قدّمت ... بحثًا\nقدت فريقًا من ... أعضاء في ...', en: 'Ranked ... out of ... students\nPublished or presented ... research papers\nLed a team of ... members in ...' };
PRESETS.general.ach = { ar: 'حققت ... بنسبة ...\nأنجزت ... مشروعًا\nدرّبت ... شخصًا', en: 'Achieved ... by ...%\nDelivered ... projects\nTrained ... people' };

function initCV() {
  var U = CV_UI[LANG], U2 = CV_UI2[LANG];
  var U3 = CV_UI3[LANG];
  function norm(s) {
    if (!s.f) s.f = {};
    if (!s.edu || !s.edu.length) s.edu = [{}];
    if (!s.exp || !s.exp.length) s.exp = [{}];
    if (!s.preset) s.preset = 'teacher';
    if (!s.lang) s.lang = LANG;
    if (CV_TPLS.indexOf(s.tpl) < 0) s.tpl = 'classic';
    if (!s.color) s.color = CV_COLORS[0];
    if (!s.order || s.order.length !== CV_SECS.length || CV_SECS.some(function (x) { return s.order.indexOf(x) < 0; })) s.order = CV_SECS.slice();
    if (!s.hide) s.hide = {};
    if (!s.mode) s.mode = 'design';
    if (s.f.ach == null) s.f.ach = '';
    return s;
  }
  var cvs = store('cvs');
  if (!cvs || !cvs.list || !cvs.list.length) cvs = { active: 'c1', n: 1, list: [{ id: 'c1', name: U3.defName + ' 1', s: store('cv') || { preset: 'teacher', tpl: 'classic', lang: LANG, f: {}, edu: [{}], exp: [{}] } }] };
  var cur = cvs.list.filter(function (c) { return c.id === cvs.active; })[0] || cvs.list[0]; cvs.active = cur.id;
  var state = norm(cur.s);
  var tplBtns = CV_TPLS.map(function (k) { return '<button type="button" data-v="' + k + '">' + U2.t[k] + '</button>'; }).join('');
  var swatches = CV_COLORS.map(function (c) { return '<button type="button" class="sw" data-c="' + c + '" style="background:' + c + '" aria-label="' + U2.color + ' ' + c + '"></button>'; }).join('');
  root.innerHTML = '<div class="panel active"><div class="cols"><div class="noprint">' +
    '<div class="form-grid">' +
    '<div class="field full"><label>' + U3.set + '</label><div class="cvbar"><select id="cvSel" aria-label="' + U3.set + '"></select><button type="button" class="btn secondary" id="cvNew">' + U3.nw + '</button><button type="button" class="btn secondary" id="cvDup">' + U3.dup + '</button><button type="button" class="btn secondary" id="cvRen">' + U3.ren + '</button><button type="button" class="btn secondary" id="cvDel">' + U3.del + '</button></div></div>' +
    field('cvPreset', U.preset, { type: 'select', options: [['teacher', U.pTeacher], ['admin', U2.pAdmin], ['student', U.pStudent], ['general', U.pGeneral]] }) +
    field('cvLang', U.lang, { type: 'select', options: [['ar', 'العربية'], ['en', 'English']] }) +
    '<div class="field full"><label>' + U.tpl + '</label><div class="seg" id="cvTpl">' + tplBtns + '</div></div>' +
    '<div class="field full"><label>' + U2.color + '</label><div class="swatches" id="cvColors">' + swatches + '<input type="color" id="cvColorPick" aria-label="' + U2.color + '"></div></div>' +
    '<div class="field full"><label>' + U2.order + '</label><div class="ord" id="cvOrder"></div></div>' +
    field('cvName', U.name, { auto: 'name' }) + field('cvRole', U.role) + field('cvEmail', U.email, { type: 'email', auto: 'email' }) + field('cvPhone', U.phone, { type: 'tel', auto: 'tel' }) +
    field('cvLoc', U.loc) + field('cvLink', U.link) +
    '<div class="field full"><label>' + U3.photo + '</label><div class="phrow"><img id="cvPhPrev" class="phprev" alt="" hidden><input type="file" id="cvPhFile" accept="image/*" hidden><button type="button" class="btn secondary" id="cvPhBtn">' + U3.pick + '</button><button type="button" class="btn secondary" id="cvPhRm" hidden>' + U3.rm + '</button></div><span class="hint">' + U3.phHint + '</span></div>' +
    field('cvSummary', U.sum, { type: 'textarea', full: true }) + (AI_ENABLED ? '<div class="field full"><button type="button" class="btn secondary" id="cvAi">' + AI_TXT[LANG].btn + '</button><span class="hint" id="cvAiMsg" role="status">' + AI_TXT[LANG].note + '</span></div>' : '') +
    field('cvAch', U2.ach, { type: 'textarea', full: true, hint: U2.achHint }) +
    '<div class="field full sg"><label>' + U3.sg + '</label><div class="sgrow"><input id="sgIn" placeholder="' + U3.sgP + '"><button type="button" class="btn secondary" id="sgGo">' + U3.sgGo + '</button>' + (AI_ENABLED && AI_BULLET ? '<button type="button" class="btn secondary" id="sgAi">' + U3.sgAi + '</button>' : '') + '</div><div id="sgOut"></div><span class="hint" id="sgMsg">' + U3.sgHint + '</span></div></div>' +
    '<h3 class="h3s">' + U.edu + '</h3><div id="eduList"></div><button type="button" class="btn secondary" id="addEdu">' + U.addEdu + '</button>' +
    '<h3 class="h3s">' + U.exp + '</h3><div id="expList"></div><button type="button" class="btn secondary" id="addExp">' + U.addExp + '</button>' +
    '<div class="form-grid" style="margin-top:16px">' + field('cvSkills', U.skills, { type: 'textarea', full: true, hint: U.skillsHint }) +
    '<div class="field full"><span class="hint">' + U.chipsT + '</span><div class="chips" id="chips"></div></div>' +
    field('cvLangs', U.langs, { full: true }) + field('cvExtra', U.extra, { type: 'textarea', full: true }) + '</div>' +
    '<div class="notice">' + U.saved + '</div></div>' +
    '<div><div class="noprint" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h3 class="h3s" style="margin:0">' + U.previewT + '</h3><div class="actions" style="margin:0"><button class="btn green" type="button" id="cvPrint">' + U.print + '</button><button class="btn" type="button" id="cvWord">' + U.word + '</button></div></div>' +
    '<div class="field noprint" style="margin-top:12px"><label>' + U2.mode + '</label><div class="seg" id="cvMode"><button type="button" data-v="design">' + U2.mDesign + '</button><button type="button" data-v="ats">' + U2.mAts + '</button></div><span class="hint" id="cvModeNote"></span></div>' +
    '<div class="notice noprint" id="cvCheck" style="margin-top:12px"></div><div id="cvPrev" style="margin-top:12px"></div>' +
    '<div class="actions noprint"><button class="btn secondary" type="button" id="cvSample">' + U.sample + '</button><button class="btn secondary" type="button" id="cvClear">' + U.clear + '</button></div></div></div></div>';
  var ids = { cvName: 'name', cvRole: 'role', cvEmail: 'email', cvPhone: 'phone', cvLoc: 'loc', cvLink: 'link', cvSummary: 'sum', cvAch: 'ach', cvSkills: 'skills', cvLangs: 'langs', cvExtra: 'extra' };
  function rowHtml(kind, i) {
    if (kind === 'edu') return '<div class="card-in" data-k="edu" data-i="' + i + '"><button type="button" class="rm">' + U.remove + '</button><div class="form-grid">' +
      '<div class="field"><label>' + U.degree + '</label><input data-f="a"></div><div class="field"><label>' + U.inst + '</label><input data-f="b"></div><div class="field full"><label>' + U.year + '</label><input data-f="c"></div></div></div>';
    return '<div class="card-in" data-k="exp" data-i="' + i + '"><button type="button" class="rm">' + U.remove + '</button><div class="form-grid">' +
      '<div class="field"><label>' + U.title + '</label><input data-f="a"></div><div class="field"><label>' + U.org + '</label><input data-f="b"></div><div class="field full"><label>' + U.period + '</label><input data-f="c"></div>' +
      '<div class="field full"><label>' + U.bullets + '</label><textarea data-f="d"></textarea></div></div></div>';
  }
  function renderRows() {
    ['edu', 'exp'].forEach(function (k) {
      var box = $(k + 'List'); box.innerHTML = state[k].map(function (_, i) { return rowHtml(k, i); }).join('');
      box.querySelectorAll('.card-in').forEach(function (c, i) { c.querySelectorAll('[data-f]').forEach(function (el) { el.value = state[k][i][el.getAttribute('data-f')] || ''; }); });
    });
    applyPlaceholders();
  }
  function renderOrder() {
    $('cvOrder').innerHTML = state.order.map(function (s, i) {
      return '<div class="ordr" data-s="' + s + '"><label><input type="checkbox" data-vis' + (state.hide[s] ? '' : ' checked') + '> ' + U2.secNames[s] + '</label><span><button type="button" data-mv="-1" aria-label="' + U2.up + '"' + (i === 0 ? ' disabled' : '') + '>&#9650;</button><button type="button" data-mv="1" aria-label="' + U2.down + '"' + (i === state.order.length - 1 ? ' disabled' : '') + '>&#9660;</button></span></div>';
    }).join('');
  }
  function applyPlaceholders() {
    var p = PRESETS[state.preset];
    $('cvRole').placeholder = t(p.role); $('cvSummary').placeholder = t(p.sum); $('cvAch').placeholder = t(p.ach);
    document.querySelectorAll('#expList textarea').forEach(function (el) { el.placeholder = t(p.bullets); });
    $('chips').innerHTML = t(p.chips).map(function (c) { return '<button type="button" class="chip">' + esc(c) + '</button>'; }).join('');
  }
  function setValues() {
    Object.keys(ids).forEach(function (id) { $(id).value = state.f[ids[id]] || ''; });
    $('cvPreset').value = state.preset; $('cvLang').value = state.lang;
    document.querySelectorAll('#cvTpl button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === state.tpl); });
    document.querySelectorAll('#cvMode button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === state.mode); });
    document.querySelectorAll('#cvColors .sw').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-c') === state.color); });
    $('cvColorPick').value = state.color;
    $('cvTpl').classList.toggle('dim', state.mode === 'ats');
    $('cvModeNote').textContent = state.mode === 'ats' ? U2.atsNote : U2.designNote;
    renderOrder(); renderSel(); renderPhoto();
  }
  function renderSel() {
    $('cvSel').innerHTML = cvs.list.map(function (c) { return '<option value="' + c.id + '"' + (c.id === cvs.active ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('');
  }
  function renderPhoto() {
    var p = $('cvPhPrev'); if (state.photo) { p.src = state.photo; p.hidden = false; } else { p.hidden = true; p.removeAttribute('src'); }
    $('cvPhRm').hidden = !state.photo;
  }
  function switchTo(id) {
    var c = cvs.list.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    cur = c; cvs.active = id; state = norm(cur.s); setValues(); renderRows(); applyPlaceholders(); update();
  }
  function leftover() {
    var txt = [state.f.sum, state.f.ach, state.f.extra, state.f.skills].concat(state.exp.map(function (e) { return e.d; })).join('\n');
    return /\[[^\]]{1,40}\]/.test(txt);
  }
  function lines(s) { return String(s || '').split(/\n/).map(function (x) { return x.replace(/^[\-•\u2022*\s]+/, '').replace(/^[\d\u0660-\u0669]+\s*[.)\-\u2013]\s*/, '').trim(); }).filter(Boolean); }
  function parts() {
    var f = state.f, H = CV[state.lang].h;
    var contacts = [f.email, f.phone, f.loc, f.link].filter(Boolean);
    var eduH = state.edu.filter(function (e) { return e.a || e.b || e.c; }).map(function (e) { return '<div class="it"><b>' + esc(e.a) + '</b>' + (e.b || e.c ? '<i>' + [e.b, e.c].filter(Boolean).map(esc).join(' · ') + '</i>' : '') + '</div>'; }).join('');
    var expH = state.exp.filter(function (e) { return e.a || e.b || e.c || e.d; }).map(function (e) { var b = lines(e.d); return '<div class="it"><b>' + esc(e.a) + (e.a && e.b ? ' - ' : '') + esc(e.b) + '</b>' + (e.c ? '<i>' + esc(e.c) + '</i>' : '') + (b.length ? '<ul>' + b.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>'; }).join('');
    var sk = String(f.skills || '').split(/[\n,،;]/).map(function (x) { return x.trim(); }).filter(Boolean);
    var ach = lines(f.ach);
    return {
      contacts: contacts, title: H,
      body: {
        summary: f.sum ? '<p>' + esc(f.sum) + '</p>' : '',
        ach: ach.length ? '<ol class="ach">' + ach.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '',
        exp: expH, edu: eduH,
        skills: sk.length ? { list: sk } : '',
        langs: f.langs ? '<p>' + esc(f.langs) + '</p>' : '',
        extra: f.extra ? '<ul>' + lines(f.extra).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''
      }
    };
  }
  function secHtml(P, s, ats) {
    var b = P.body[s]; if (!b || state.hide[s]) return '';
    var inner = typeof b === 'object' ? (ats ? '<p>' + b.list.map(esc).join(', ') + '</p>' : '<div class="skl">' + b.list.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>') : b;
    return '<section class="sc sc-' + s + '"><h2>' + P.title[s] + '</h2>' + inner + '</section>';
  }
  function headBits() {
    var f = state.f;
    return { name: esc(f.name || (state.lang === 'en' ? 'Your Name' : 'الاسم الكامل')), role: f.role ? '<div class="role">' + esc(f.role) + '</div>' : '' };
  }
  function build(forDoc) {
    var P = parts(), hb = headBits(), dir = CV[state.lang].dir, cls = (dir === 'rtl' ? 'rtl' : 'ltr');
    var ct = P.contacts.map(function (c) { return '<bdi dir="ltr">' + esc(c) + '</bdi>'; }).join(' · ');
    var ats = state.mode === 'ats' || forDoc;
    var allSecs = state.order.map(function (s) { return secHtml(P, s, ats); }).join('');
    if (forDoc) return { dir: dir, html: '<h1>' + hb.name + '</h1>' + (state.f.role ? '<div>' + esc(state.f.role) + '</div>' : '') + '<div>' + ct + '</div>' + state.order.map(function (s) { return state.hide[s] ? '' : secHtml(P, s, true); }).join('').replace(/<section class="[^"]*">/g, '').replace(/<\/section>/g, '') };
    if (ats) return '<div class="cvp ats ' + cls + '" dir="' + dir + '"><div class="hd"><h1>' + hb.name + '</h1>' + hb.role + '<div class="ct">' + ct + '</div></div>' + allSecs + '</div>';
    var ph = state.photo ? '<img class="ph" src="' + esc(state.photo) + '" alt="">' : '';
    var head = ph + '<div class="tx"><h1>' + hb.name + '</h1>' + hb.role + '<div class="ct">' + ct + '</div></div>';
    var wrapOpen = '<div class="cvp ' + state.tpl + ' ' + cls + '" dir="' + dir + '" style="--cv:' + esc(state.color) + '">';
    if (state.tpl === 'modern') return wrapOpen + '<div class="hd">' + head + '</div><div class="bd">' + allSecs + '</div></div>';
    if (state.tpl === 'sidebar') {
      var side = ['skills', 'langs', 'extra'], main = state.order.filter(function (s) { return side.indexOf(s) < 0; });
      var sideHtml = ph + '<div class="sbc">' + P.contacts.map(function (c) { return '<div><bdi dir="ltr">' + esc(c) + '</bdi></div>'; }).join('') + '</div>' + state.order.filter(function (s) { return side.indexOf(s) >= 0; }).map(function (s) { return secHtml(P, s, false); }).join('');
      return wrapOpen + '<div class="sb"><aside class="sbi">' + sideHtml + '</aside><div class="mn"><div class="hd"><h1>' + hb.name + '</h1>' + hb.role + '</div>' + main.map(function (s) { return secHtml(P, s, false); }).join('') + '</div></div></div>';
    }
    return wrapOpen + '<div class="hd">' + head + '</div>' + allSecs + '</div>';
  }
  function checklist() {
    var f = state.f, sk = String(f.skills || '').split(/[\n,،;]/).filter(function (x) { return x.trim(); }).length;
    var items = [
      [!!f.name, LANG === 'ar' ? 'الاسم' : 'Name'], [!!(f.email && /@/.test(f.email)), LANG === 'ar' ? 'بريد إلكتروني صحيح' : 'Valid email'], [!!f.phone, LANG === 'ar' ? 'رقم الهاتف' : 'Phone'],
      [(f.sum || '').length >= 60, LANG === 'ar' ? 'نبذة من 60 حرفًا على الأقل' : 'Summary of at least 60 characters'],
      [lines(f.ach).length >= 3, U2.clAch],
      [state.edu.some(function (e) { return e.a; }), LANG === 'ar' ? 'مؤهل واحد على الأقل' : 'At least one education entry'],
      [state.exp.some(function (e) { return e.a && lines(e.d).length >= 2; }), LANG === 'ar' ? 'خبرة واحدة بنقطتين على الأقل' : 'One experience with at least 2 bullets'],
      [sk >= 5, LANG === 'ar' ? '5 مهارات على الأقل' : 'At least 5 skills'], [!!f.langs, LANG === 'ar' ? 'اللغات' : 'Languages'], [!leftover(), U3.clBr]
    ];
    var done = items.filter(function (i) { return i[0]; }).length;
    $('cvCheck').innerHTML = '<strong>' + U.cl + ': ' + done + '/' + items.length + ' ' + U.clDone + '</strong><div class="pbar"><i style="width:' + Math.round(done / items.length * 100) + '%"></i></div><ul class="check">' + items.map(function (i) { return '<li class="' + (i[0] ? 'ok' : 'no') + '">' + (i[0] ? '✓ ' : '○ ') + i[1] + '</li>'; }).join('') + '</ul>';
  }
  function update() { cur.s = state; $('cvPrev').innerHTML = build(); checklist(); store('cv', state); store('cvs', cvs); }
  root.addEventListener('input', function (e) {
    var el = e.target;
    if (ids[el.id]) { state.f[ids[el.id]] = el.value; }
    else if (el.hasAttribute('data-f')) { var c = el.closest('.card-in'); state[c.getAttribute('data-k')][+c.getAttribute('data-i')][el.getAttribute('data-f')] = el.value; }
    else if (el.id === 'cvColorPick') { state.color = el.value; document.querySelectorAll('#cvColors .sw').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-c') === state.color); }); }
    else return;
    update();
  });
  root.addEventListener('change', function (e) {
    if (e.target.id === 'cvPreset') { state.preset = e.target.value; applyPlaceholders(); update(); }
    if (e.target.id === 'cvLang') { state.lang = e.target.value; update(); }
    if (e.target.hasAttribute('data-vis')) { var s = e.target.closest('.ordr').getAttribute('data-s'); if (e.target.checked) delete state.hide[s]; else state.hide[s] = true; update(); }
  });
  root.addEventListener('click', function (e) {
    var el = e.target;
    var tb = el.closest('#cvTpl button'), mb = el.closest('#cvMode button'), sw = el.closest('#cvColors .sw'), mv = el.closest('[data-mv]');
    if (tb) { state.tpl = tb.getAttribute('data-v'); if (state.mode === 'ats') state.mode = 'design'; setValues(); update(); }
    else if (mb) { state.mode = mb.getAttribute('data-v'); setValues(); update(); }
    else if (sw) { state.color = sw.getAttribute('data-c'); setValues(); update(); }
    else if (mv) { var s = mv.closest('.ordr').getAttribute('data-s'), i = state.order.indexOf(s), j = i + (+mv.getAttribute('data-mv')); if (j >= 0 && j < state.order.length) { state.order.splice(i, 1); state.order.splice(j, 0, s); renderOrder(); update(); } }
    else if (el.classList.contains('chip')) { var skCur = $('cvSkills').value.trim(); $('cvSkills').value = skCur ? skCur.replace(/[,،]\s*$/, '') + ', ' + el.textContent : el.textContent; state.f.skills = $('cvSkills').value; update(); }
    else if (el.classList.contains('rm')) { var c = el.closest('.card-in'), k = c.getAttribute('data-k'); state[k].splice(+c.getAttribute('data-i'), 1); if (!state[k].length) state[k] = [{}]; renderRows(); update(); }
    else if (el.id === 'addEdu') { state.edu.push({}); renderRows(); update(); }
    else if (el.id === 'addExp') { state.exp.push({}); renderRows(); update(); }
    else if (el.id === 'cvAi') {
      var f = state.f, AT = AI_TXT[LANG];
      var pay = { task: 'cv_summary', lang: state.lang, preset: state.preset, role: f.role, skills: f.skills, langs: f.langs, sum: f.sum,
        edu: state.edu.filter(function (e) { return e.a || e.b; }).map(function (e) { return [e.a, e.b, e.c].filter(Boolean).join(' - '); }),
        exp: state.exp.filter(function (e) { return e.a || e.b; }).map(function (e) { return [e.a, e.b, e.c, e.d].filter(Boolean).join(' | '); }) };
      if (!(f.role || f.skills || pay.exp.length || pay.edu.length)) { $('cvAiMsg').textContent = AT.need; return; }
      aiCall(pay, el, function (txt) { f.sum = txt; $('cvSummary').value = txt; $('cvAiMsg').textContent = AI_TXT[LANG].note; update(); }, function (m) { $('cvAiMsg').textContent = m; });
    }
    else if (el.id === 'cvNew') { if (cvs.list.length >= 10) { alert(U3.max); return; } cvs.n++; var nid = 'c' + Date.now().toString(36); cvs.list.push({ id: nid, name: U3.defName + ' ' + cvs.n, s: norm({ preset: state.preset, tpl: state.tpl, lang: state.lang, color: state.color, f: {}, edu: [{}], exp: [{}] }) }); switchTo(nid); }
    else if (el.id === 'cvDup') { if (cvs.list.length >= 10) { alert(U3.max); return; } var did = 'c' + Date.now().toString(36); cvs.list.push({ id: did, name: cur.name + (LANG === 'ar' ? ' (نسخة)' : ' (copy)'), s: JSON.parse(JSON.stringify(state)) }); switchTo(did); }
    else if (el.id === 'cvRen') { var nn = prompt(U3.nameP, cur.name); if (nn && nn.trim()) { cur.name = nn.trim().slice(0, 40); renderSel(); update(); } }
    else if (el.id === 'cvDel') { if (cvs.list.length <= 1) { alert(U3.lastDel); return; } if (confirm(U3.delQ)) { var ix = cvs.list.indexOf(cur); cvs.list.splice(ix, 1); switchTo(cvs.list[Math.max(0, ix - 1)].id); } }
    else if (el.id === 'cvPhBtn') { $('cvPhFile').click(); }
    else if (el.id === 'cvPhRm') { delete state.photo; renderPhoto(); update(); }
    else if (el.id === 'sgGo' || el.id === 'sgAi') {
      var inp = $('sgIn').value.trim(); if (!inp) { $('sgMsg').textContent = U3.sgNeed; return; }
      if (el.id === 'sgAi') { aiCall({ task: 'cv_bullet', lang: state.lang, role: state.f.role, text: inp }, el, function (txt) { showSg([txt]); }, function (m) { $('sgMsg').textContent = m; }); return; }
      showSg(sgSuggest(inp, state.lang));
    }
    else if (el.hasAttribute('data-sga') || el.hasAttribute('data-sge')) {
      var line = el.getAttribute('data-line');
      if (el.hasAttribute('data-sga')) { var a = $('cvAch'); a.value = (a.value.trim() ? a.value.replace(/\s+$/, '') + '\n' : '') + line; state.f.ach = a.value; }
      else { var ex = state.exp[0]; ex.d = (ex.d && ex.d.trim() ? ex.d.replace(/\s+$/, '') + '\n' : '') + line; renderRows(); }
      $('sgMsg').textContent = U3.sgDone; update();
    }
    else if (el.id === 'cvPrint') { if (leftover() && !confirm(U3.warnBr)) return; window.print(); }
    else if (el.id === 'cvWord') { if (leftover() && !confirm(U3.warnBr)) return; var d = build(true); downloadDoc((state.f.name || 'CV').replace(/[^\w\u0600-\u06FF ]+/g, '').trim().replace(/\s+/g, '_') + '_CV.doc', d.html, d.dir); }
    else if (el.id === 'cvClear') { if (confirm(LANG === 'ar' ? 'مسح كل البيانات المحفوظة؟' : 'Clear all saved data?')) { state = { preset: state.preset, tpl: state.tpl, lang: state.lang, color: state.color, order: state.order, hide: state.hide, mode: state.mode, f: {}, edu: [{}], exp: [{}] }; cur.s = state; setValues(); renderRows(); update(); } }
    else if (el.id === 'cvSample') {
      var en = state.lang === 'en';
      state.f = en ? { name: 'Sara Ahmed', role: 'English Teacher', email: 'sara@example.com', phone: '+20 100 000 0000', loc: 'Cairo, Egypt', sum: 'English teacher with 5 years of experience teaching secondary students. Focused on active learning and clear, measurable progress.', ach: 'Raised class pass rate from 78% to 91% in two years\nLaunched a reading club with 45 student members\nTrained 6 new teachers on formative assessment', skills: 'Classroom management, Lesson planning, Formative assessment, Google Classroom, Parent communication', langs: 'Arabic: native, English: advanced', extra: 'CELTA, 2022\nGoogle Certified Educator Level 1, 2023' } : { name: 'سارة أحمد', role: 'معلمة لغة إنجليزية', email: 'sara@example.com', phone: '+20 100 000 0000', loc: 'القاهرة، مصر', sum: 'معلمة لغة إنجليزية بخبرة 5 سنوات في تدريس طلاب المرحلة الثانوية، أركّز على التعلم النشط وقياس تقدم الطلاب بوضوح.', ach: 'رفعت نسبة النجاح في الفصل من 78% إلى 91% خلال عامين\nأطلقت نادي قراءة ضمّ 45 طالبًا\nدرّبت 6 معلمين جدد على التقييم التكويني', skills: 'إدارة الصف، تخطيط الدروس، التقييم التكويني، Google Classroom، التواصل مع أولياء الأمور', langs: 'العربية: اللغة الأم، الإنجليزية: متقدم', extra: 'CELTA، 2022\nمعلم معتمد من Google المستوى الأول، 2023' };
      state.edu = [en ? { a: 'BA in English Language Teaching', b: 'Cairo University', c: '2018' } : { a: 'بكالوريوس تربية - لغة إنجليزية', b: 'جامعة القاهرة', c: '2018' }];
      state.exp = [en ? { a: 'English Teacher', b: 'Nile International School', c: '2021 - 2026', d: 'Taught 120 students across 4 classes\nRaised class pass rate from 78% to 91%' } : { a: 'معلمة لغة إنجليزية', b: 'مدرسة النيل الدولية', c: '2021 - 2026', d: 'تدريس 120 طالبًا في 4 فصول\nرفع نسبة النجاح من 78% إلى 91%' }, en ? { a: 'Assistant Teacher', b: 'Al Amal Language School', c: '2018 - 2021', d: 'Supported lesson delivery for 3 classes\nPrepared weekly worksheets and quizzes' } : { a: 'مساعدة معلم', b: 'مدرسة الأمل للغات', c: '2018 - 2021', d: 'دعم تنفيذ الدروس في 3 فصول\nإعداد أوراق عمل واختبارات قصيرة أسبوعية' }];
      setValues(); renderRows(); update();
    }
  });
  function showSg(list) {
    $('sgOut').innerHTML = list.map(function (l) { return '<div class="sgi"><p>' + esc(l) + '</p><div><button type="button" class="btn secondary" data-sga data-line="' + esc(l) + '">' + U3.sgAdd + '</button><button type="button" class="btn secondary" data-sge data-line="' + esc(l) + '">' + U3.sgExp + '</button></div></div>'; }).join('');
    $('sgMsg').textContent = U3.sgHint;
  }
  $('cvSel').addEventListener('change', function (e) { switchTo(e.target.value); });
  $('cvPhFile').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0]; if (!file) return;
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var sz = 240, c = document.createElement('canvas'); c.width = c.height = sz; var x = c.getContext('2d');
      var side = Math.min(img.width, img.height), sx = (img.width - side) / 2, sy = (img.height - side) / 2;
      x.fillStyle = '#fff'; x.fillRect(0, 0, sz, sz); x.drawImage(img, sx, sy, side, side, 0, 0, sz, sz);
      state.photo = c.toDataURL('image/jpeg', 0.85); URL.revokeObjectURL(url); e.target.value = ''; renderPhoto(); update();
    };
    img.onerror = function () { URL.revokeObjectURL(url); alert(U3.phErr); };
    img.src = url;
  });
  var prevMode = null;
  window.addEventListener('beforeprint', function () { prevMode = null; });
  setValues(); renderRows(); update();
}

/* ====================================================== COVER LETTERS */
var LET_UI = {
  ar: { sit: 'نوع الخطاب', tone: 'النبرة', lang: 'لغة الخطاب', formal: 'رسمية', warm: 'ودّية ومباشرة', name: 'اسمك', rec: 'الجهة أو الشخص المُخاطَب', pos: 'اسم الوظيفة / المنحة / البرنامج', org: 'المدرسة / الجامعة / الجهة المانحة', bg: 'مؤهلك وخبرتك', yrs: 'سنوات الخبرة (اختياري)', str: 'أهم إنجازاتك (اكتب كل إنجاز في سطر، يفضل بأرقام)', mot: 'لماذا هذه الفرصة بالذات؟', goal: 'هدفك بعد الحصول عليها (اختياري)', gen: 'إنشاء الخطاب', copy: 'نسخ', print: 'طباعة / حفظ PDF', word: 'تنزيل Word', out: 'الخطاب (قابل للتعديل)', tips: 'نصائح لهذا النوع', words: 'كلمة', copied: 'تم النسخ', note: 'مسودة منظمة من بياناتك فقط. لا نضيف أي معلومات من عندنا، فراجعها وعدّلها بصوتك قبل الإرسال.', ph: 'سيظهر الخطاب هنا...', refName: 'اسم من تطلب منه التوصية', refRel: 'علاقتك به (مثال: مشرفي في الدراسة)' },
  en: { sit: 'Letter type', tone: 'Tone', lang: 'Letter language', formal: 'Formal', warm: 'Warm and direct', name: 'Your name', rec: 'Recipient (person or committee)', pos: 'Job / scholarship / programme title', org: 'School / university / funder', bg: 'Your qualifications and experience', yrs: 'Years of experience (optional)', str: 'Top achievements (one per line, numbers help)', mot: 'Why this opportunity specifically?', goal: 'Your goal after getting it (optional)', gen: 'Generate letter', copy: 'Copy', print: 'Print / Save PDF', word: 'Download Word', out: 'Letter (editable)', tips: 'Tips for this type', words: 'words', copied: 'Copied', note: 'A structured draft built only from what you typed. We add no facts of our own, so review it and put it in your own voice before sending.', ph: 'Your letter will appear here...', refName: 'Name of the person you are asking', refRel: 'Your relationship (e.g. my thesis supervisor)' }
};
var SITS = {
  teach: { l: { ar: 'وظيفة تدريس (محلية أو بالخارج)', en: 'Teaching job (local or abroad)' }, tips: { ar: ['ابدأ باسم الوظيفة والمدرسة في أول سطر.', 'اذكر رقمًا واحدًا على الأقل (عدد الطلاب، نسبة تحسن).', 'اذكر المرحلة والمنهج الذي درّسته (وطني، كامبريدج، IB).', 'اجعل الخطاب أقل من صفحة.'], en: ['Name the post and the school in the first line.', 'Include at least one number (students taught, improvement).', 'Mention the level and curriculum (national, Cambridge, IB).', 'Keep it under one page.'] } },
  first: { l: { ar: 'أول وظيفة / حديث التخرج', en: 'First job / recent graduate' }, tips: { ar: ['ركّز على التدريب العملي والمشاريع والتطوع.', 'اربط مهاراتك بما تطلبه الوظيفة.', 'لا تعتذر عن قلة الخبرة، أبرز الاستعداد للتعلم.'], en: ['Focus on internships, projects and volunteering.', 'Link your skills to what the job asks for.', 'Do not apologise for little experience; show readiness to learn.'] } },
  schol: { l: { ar: 'رسالة دافع لمنحة (بكالوريوس)', en: 'Scholarship motivation letter (Bachelor)' }, tips: { ar: ['اشرح لماذا هذا التخصص ولماذا هذه المنحة.', 'اذكر إنجازًا أكاديميًا أو تطوعيًا محددًا.', 'وضّح كيف ستفيد مجتمعك بعد التخرج.', 'اقرأ شروط المنحة وأعد استخدام كلماتها المفتاحية.'], en: ['Explain why this major and why this scholarship.', 'Mention one specific academic or volunteer achievement.', 'Show how you will benefit your community afterwards.', 'Read the scholarship criteria and echo its key words.'] } },
  grad: { l: { ar: 'خطاب دراسات عليا (ماجستير / دكتوراه)', en: 'Graduate statement (Master\'s / PhD)' }, tips: { ar: ['حدّد اهتمامك البحثي وسؤالًا بحثيًا أوليًا.', 'اذكر أستاذًا أو مجموعة بحثية في الجامعة إن أمكن.', 'اربط خلفيتك بالبرنامج بدقة.'], en: ['State your research interest and a first research question.', 'Name a professor or research group at the university if you can.', 'Connect your background to the programme precisely.'] } },
  rec: { l: { ar: 'طلب خطاب توصية', en: 'Request a recommendation letter' }, tips: { ar: ['اطلب قبل الموعد بثلاثة أسابيع على الأقل.', 'أرفق سيرتك الذاتية ووصف الفرصة وآخر موعد.', 'ذكّره بمشروع أو مادة نجحتَ فيها معه.'], en: ['Ask at least three weeks before the deadline.', 'Attach your CV, the opportunity description and the deadline.', 'Remind them of a project or course you did well in with them.'] } }
};

var LET_UI2 = {
  ar: { toneAch: 'تركّز على الإنجازات', vars: 'اعرض 3 نسخ لأختار', varT: 'اختر النسخة الأنسب', use: 'استخدم هذه النسخة', vFormal: 'رسمية', vWarm: 'ودّية', vAch: 'تركّز على الإنجازات', vNote: 'نسخة الإنجازات تحتاج إنجازات مكتوبة في الخانة المخصصة. النسخ الثلاث مبنية من بياناتك فقط.', vNeed: 'اكتب بياناتك أولًا (الوظيفة والجهة وبعض الإنجازات) ثم اعرض النسخ.',
    fromCv: 'املأ من سيرتي الذاتية', aiLine: 'حسّن السطر المحدد', aiPick: 'حدّد سطرًا في الخطاب أولًا، ثم اضغط الزر.', cvNone: 'لم نجد سيرة محفوظة على هذا الجهاز. ابنِ سيرتك أولًا من أداة السيرة الذاتية.', cvDone: 'تم الملء من سيرتك المحفوظة على جهازك: ', cvNothing: 'خاناتك ممتلئة بالفعل، لم نغيّر شيئًا.', fName: 'الاسم', fBg: 'المؤهل', fStr: 'الإنجازات',
    ex: 'أمثلة خطابات جيدة', exHide: 'إخفاء الأمثلة', exShow: 'إظهار الأمثلة', exNote: 'أمثلة توضيحية بأسماء وأرقام افتراضية. لا تنسخها كما هي: استبدل الأرقام والأسماء ببياناتك الحقيقية.', exUse: 'استخدمه كقالب', exRep: 'سيُستبدل نص الخطاب الحالي. هل تريد المتابعة؟',
    sc: 'قوة الخطاب', scNote: 'تقدير مبسط لقواعد عامة، وليس حكمًا نهائيًا. المهم أن يكون الخطاب صادقًا ومناسبًا للجهة.', weak: 'يحتاج تحسينًا', good: 'جيد', strong: 'قوي',
    c: ['يحتوي على أرقام أو نتائج', 'يذكر اسم الجهة أو الوظيفة', 'الطول مناسب (90 إلى 400 كلمة)', 'موجّه لاسم أو جهة محددة', 'بلا أقواس [ ] أو نقاط ... متروكة', 'يختم بشكر أو طلب مقابلة', 'يوضح سبب اختيار هذه الفرصة'],
    t: ['أضف رقمًا حقيقيًا واحدًا على الأقل (عدد الطلاب، نسبة تحسن).', 'اكتب اسم الجهة واسم الوظيفة في الخانتين وتأكد أنهما في نص الخطاب.', 'اجعل الخطاب بين 90 و400 كلمة (أقل من صفحة).', 'اكتب اسم الشخص أو اللجنة في خانة المخاطَب.', 'استبدل كل [ ] أو ... بمعلومة حقيقية.', 'اختم بجملة شكر وبعرض لإجراء مقابلة.', 'اكتب سطرين عن سبب اختيارك لهذه الجهة تحديدًا.'] },
  en: { toneAch: 'Achievement-focused', vars: 'Show 3 versions to choose', varT: 'Pick the version you like', use: 'Use this version', vFormal: 'Formal', vWarm: 'Friendly', vAch: 'Achievement-focused', vNote: 'The achievement version needs achievements typed in their field. All three are built only from your data.', vNeed: 'Fill in your details first (role, organisation, some achievements), then show the versions.',
    fromCv: 'Fill from my CV', aiLine: 'Improve the selected line', aiPick: 'Select a line in the letter first, then press the button.', cvNone: 'No saved CV found on this device. Build your CV first with the CV builder.', cvDone: 'Filled from the CV saved on your device: ', cvNothing: 'Your fields are already filled, nothing changed.', fName: 'name', fBg: 'qualification', fStr: 'achievements',
    ex: 'Good example letters', exHide: 'Hide examples', exShow: 'Show examples', exNote: 'Illustrative examples with made-up names and numbers. Do not copy them as they are: replace names and numbers with your real details.', exUse: 'Use as template', exRep: 'This will replace the current letter text. Continue?',
    sc: 'Letter strength', scNote: 'A simple estimate from general rules, not a final verdict. What matters is that the letter is honest and fits the organisation.', weak: 'Needs work', good: 'Good', strong: 'Strong',
    c: ['Contains numbers or results', 'Names the organisation or the role', 'Good length (90 to 400 words)', 'Addressed to a specific person or committee', 'No leftover [ ] or ... placeholders', 'Ends with thanks or an interview request', 'Explains why this opportunity'],
    t: ['Add at least one real number (students, % improvement).', 'Type the organisation and role in their fields and make sure they appear in the letter.', 'Aim for 90 to 400 words (under one page).', 'Type the person or committee in the recipient field.', 'Replace every [ ] or ... with real information.', 'Close with thanks and an offer to interview.', 'Add two lines on why you chose this organisation specifically.'] }
};
var LET_EX = [
  { l: { ar: 'مثال: معلمة لغة إنجليزية', en: 'Example: English teacher (Arabic letter)' }, lang: 'ar', t: 'السادة/ لجنة التوظيف في [اسم المدرسة] المحترمين،\n\nأتقدم إليكم بطلبي لوظيفة معلمة لغة إنجليزية للمرحلة الثانوية. أحمل بكالوريوس تربية (لغة إنجليزية)، ولدي خمس سنوات من الخبرة في تدريس الصفوف من العاشر إلى الثاني عشر.\n\nفي عملي الحالي درّستُ 120 طالبًا في 4 فصول، ورفعتُ نسبة النجاح في الاختبار النهائي من 78% إلى 91% خلال عامين، وأطلقتُ نادي قراءة شارك فيه 45 طالبًا. أعتمد على التعلّم النشط وعلى تقييم تكويني قصير في كل حصة لأعرف من يحتاج دعمًا.\n\nيجذبني إلى مدرستكم [سبب محدد: منهجها أو برنامج معين فيها]، وأتطلع للمساهمة في [هدف محدد].\n\nأشكركم على وقتكم، ويسعدني إجراء مقابلة في الموعد المناسب لكم.\n\nوتفضلوا بقبول فائق الاحترام،\nسارة أحمد' },
  { l: { ar: 'مثال: معلم رياضيات (خطاب بالإنجليزية)', en: 'Example: Maths teacher (English letter)' }, lang: 'en', t: 'Dear Hiring Committee at [School name],\n\nI am writing to apply for the Mathematics Teacher position for Grades 7 to 9. I hold a BSc in Mathematics and a teaching diploma, with four years of classroom experience.\n\nIn my current school I teach 150 students across 5 classes. I raised the average end-of-term score from 62% to 74% by adding weekly low-stakes quizzes and small-group support, and I coach a maths club of 30 students that placed second in a regional contest.\n\nI am drawn to [School name] because [specific reason: its curriculum, its approach to student support]. I would welcome the chance to bring the same structure and care to your students.\n\nThank you for your time. I would be glad to discuss my application in an interview.\n\nSincerely,\nAhmed Hassan' },
  { l: { ar: 'مثال: رسالة دافع لمنحة بكالوريوس', en: 'Example: Bachelor scholarship letter (Arabic)' }, lang: 'ar', t: 'السادة/ لجنة اختيار منحة [اسم المنحة] المحترمين،\n\nأتقدم بطلبي للحصول على منحة [اسم المنحة] لدراسة الهندسة المدنية في [اسم الجامعة]. تخرجتُ من الثانوية العامة بمعدل 96%، وكنتُ الأول على مدرستي في الرياضيات والفيزياء.\n\nشاركتُ في مشروع تطوعي لإصلاح شبكة مياه في قريتي استفادت منه 60 أسرة، فتعلّمتُ أن الهندسة تخدم الناس مباشرة. أريد أن أتعلّم تصميم البنية التحتية بطريقة حديثة وأن أعود لخدمة مجتمعي.\n\nستتيح لي هذه المنحة إكمال دراستي التي لا تسمح بها ظروف أسرتي الآن. أعدكم بالاجتهاد والالتزام، وبأن أنقل ما أتعلمه لغيري.\n\nأشكركم على وقتكم واهتمامكم.\n\nوتفضلوا بقبول فائق الاحترام،\nمحمد علي' }
];
function letterAch(v) {
  var en = v.lang === 'en', P = [], pos = v.pos || (en ? 'this opportunity' : 'هذه الفرصة'), org = v.org, name = v.name || (en ? '[Your name]' : '[اسمك]');
  var ach = String(v.str || '').split(/\n/).map(function (x) { return x.replace(/^[\-•*\s]+/, '').replace(/^[\d\u0660-\u0669]+\s*[.)\-\u2013]\s*/, '').trim(); }).filter(Boolean);
  if (!ach.length) return null;
  var rec = v.rec || (en ? 'Hiring Committee' : 'لجنة الاختيار');
  var yrs = v.yrs && !/[0-9\u0660-\u0669]/.test(v.bg || '') ? (en ? ' with ' + v.yrs + ' years of experience' : ' بخبرة ' + v.yrs + ' سنوات') : '';
  var list = ach.map(function (a, i) { return (i + 1) + '. ' + a.replace(/[.،]+$/, '') + (en ? '.' : '.'); }).join('\n');
  if (en) {
    P.push('Dear ' + rec + ',');
    P.push('I am applying for ' + pos + (org ? ' at ' + org : '') + '. Here is what I bring, in results:');
    P.push(list);
    if (v.bg) P.push('My background: ' + v.bg + yrs + '.');
    if (v.mot) P.push('I chose this opportunity for one reason: ' + v.mot + '.');
    if (v.goal) P.push('Next, my goal is ' + v.goal + '.');
    P.push('Thank you for your time. I would be glad to discuss how I can contribute in an interview.');
    P.push('Sincerely,\n' + name);
  } else {
    P.push('السادة/ ' + rec + ' المحترمين،');
    P.push('أتقدم إليكم بطلبٍ لوظيفة ' + pos + (org ? ' في ' + org : '') + '، وهذه أبرز ما أقدّمه بالنتائج:');
    P.push(list);
    if (v.bg) P.push('خلفيتي: ' + v.bg + yrs + '.');
    if (v.mot) P.push('أما عن سبب اختياري لهذه الفرصة: ' + v.mot + '.');
    if (v.goal) P.push('وهدفي بعد ذلك ' + v.goal + '.');
    P.push('أشكركم على وقتكم، ويسعدني إجراء مقابلة لشرح كيف أستطيع الإسهام.');
    P.push('وتفضلوا بقبول فائق الاحترام،\n' + name);
  }
  return P.join('\n\n');
}
function letterScore(text, v, L) {
  var words = text.trim() ? text.trim().split(/\s+/).length : 0, n = norm(text);
  var org = norm(v.org), pos = norm(v.pos), rec = norm(v.rec);
  var ok = [
    /[0-9\u0660-\u0669]/.test(text),
    (org && n.indexOf(org) > -1) || (pos && n.indexOf(pos) > -1),
    words >= 90 && words <= 400,
    !!rec && n.indexOf(rec) > -1,
    !/\[[^\]]+\]/.test(text) && text.indexOf('...') < 0 && text.indexOf('\u2026') < 0,
    /(شكر|thank|مقابل|interview)/i.test(text),
    String(v.mot || '').trim().length >= 20
  ];
  return { ok: ok, pct: Math.round(ok.filter(Boolean).length / ok.length * 100) };
}
function buildLetter(v) {
  if (v.tone === 'ach' && v.sit !== 'rec') { var ra = letterAch(v); if (ra) return ra; }
  var en = v.lang === 'en', warm = v.tone === 'warm', P = [], s = v.sit;
  var name = v.name || (en ? '[Your name]' : '[اسمك]'), pos = v.pos || (en ? 'this opportunity' : 'هذه الفرصة'), org = v.org;
  var ach = String(v.str || '').split(/\n/).map(function (x) { return x.replace(/^[\-•*\s]+/, '').trim(); }).filter(Boolean);
  var rec = v.rec || (s === 'rec' ? '' : (en ? 'Hiring Committee' : 'لجنة الاختيار'));
  function achText() { if (!ach.length) return ''; return en ? (ach.length === 1 ? 'One achievement I am proud of: ' + ach[0] + '.' : 'Among my achievements: ' + ach.join('; ') + '.') : (ach.length === 1 ? 'ومن إنجازاتي التي أعتز بها: ' + ach[0] + '.' : 'ومن أبرز إنجازاتي: ' + ach.join('، ') + '.'); }
  var yrs = v.yrs && !/[0-9\u0660-\u0669]/.test(v.bg || '') ? (en ? ' with ' + v.yrs + ' years of experience' : ' بخبرة ' + v.yrs + ' سنوات') : '';
  if (en) {
    P.push((warm ? 'Hello ' : 'Dear ') + (rec || 'Professor') + ',');
    if (s === 'rec') {
      P.push('I hope you are well. I am applying for ' + pos + (org ? ' at ' + org : '') + ' and would be very grateful if you could write a recommendation letter for me' + (v.refRel ? ', as ' + v.refRel : '') + '.');
      if (v.bg) P.push('A short summary of my background: ' + v.bg + '.');
      if (achText()) P.push(achText());
      if (v.mot) P.push('I am applying because ' + v.mot + '.');
      P.push('I will send my CV, the description and the deadline. If you need anything else, please tell me. Thank you for your time and support.');
    } else {
      P.push((warm ? 'I would love to apply for ' : 'I am writing to apply for ') + pos + (org ? ' at ' + org : '') + '.' + (v.bg ? ' I hold ' + v.bg + yrs + '.' : ''));
      if (achText()) P.push(achText());
      if (s === 'teach') P.push('In the classroom, I aim for a supportive, inclusive environment where every student can take part and make visible progress.');
      if (s === 'first') P.push('I am at the start of my career, and I bring energy, a willingness to learn and the practical experience listed above.');
      if (s === 'schol') P.push('This scholarship would allow me to pursue my studies and to contribute to my community afterwards.');
      if (s === 'grad') P.push('I would like to continue my studies at the graduate level and to contribute to research in my field.');
      if (v.mot) P.push('I am especially drawn to this opportunity because ' + v.mot + '.');
      if (v.goal) P.push('After this, my goal is ' + v.goal + '.');
      P.push(warm ? 'Thank you for reading, and I would be glad to share anything else you need.' : 'Thank you for your time and consideration. I would welcome the opportunity to provide any further information.');
    }
    P.push((warm ? 'Best regards,\n' : 'Sincerely,\n') + name);
  } else {
    P.push((warm ? 'تحية طيبة، ' : 'السادة/ ') + (rec || 'الأستاذ الفاضل') + (warm ? '' : ' المحترمين') + '،');
    if (s === 'rec') {
      P.push('أرجو أن تكونوا بخير. أتقدم إلى ' + pos + (org ? ' في ' + org : '') + '، ويشرفني أن تكتبوا لي خطاب توصية' + (v.refRel ? ' بصفتكم ' + v.refRel : '') + '.');
      if (v.bg) P.push('نبذة مختصرة عن خلفيتي: ' + v.bg + '.');
      if (achText()) P.push(achText());
      if (v.mot) P.push('وسبب تقديمي أن ' + v.mot + '.');
      P.push('سأرسل لكم سيرتي الذاتية ووصف الفرصة وآخر موعد للتقديم، وأي معلومة تحتاجونها أنا جاهز لتقديمها. أشكركم على وقتكم ودعمكم.');
    } else {
      P.push((warm ? 'يسعدني التقدم إلى ' : 'أتقدم إليكم بطلبي للحصول على ') + pos + (org ? ' في ' + org : '') + '.' + (v.bg ? ' أحمل ' + v.bg + yrs + '.' : ''));
      if (achText()) P.push(achText());
      if (s === 'teach') P.push('في الفصل الدراسي أحرص على بيئة داعمة وشاملة، يشارك فيها كل طالب ويحقق تقدمًا ملحوظًا.');
      if (s === 'first') P.push('أنا في بداية مساري المهني، وأقدّم حماسًا واستعدادًا للتعلم مع الخبرات العملية المذكورة أعلاه.');
      if (s === 'schol') P.push('ستتيح لي هذه المنحة إكمال دراستي، ثم المساهمة في خدمة مجتمعي.');
      if (s === 'grad') P.push('أرغب في مواصلة دراستي في مرحلة الدراسات العليا والمساهمة في البحث العلمي في مجالي.');
      if (v.mot) P.push('وما يجذبني إلى هذه الفرصة تحديدًا أن ' + v.mot + '.');
      if (v.goal) P.push('وهدفي بعد ذلك ' + v.goal + '.');
      P.push(warm ? 'شكرًا لوقتكم، ويسعدني تزويدكم بأي معلومات إضافية.' : 'أشكركم على وقتكم واهتمامكم، ويسعدني تزويدكم بأي معلومات إضافية تحتاجونها.');
    }
    P.push((warm ? 'مع خالص التحية،\n' : 'وتفضلوا بقبول فائق الاحترام،\n') + name);
  }
  return P.join('\n\n');
}
function initLetter() {
  var U = LET_UI[LANG], L2 = LET_UI2[LANG];
  root.innerHTML = '<div class="panel active"><div class="cols"><div class="noprint"><div class="form-grid">' +
    field('lSit', U.sit, { type: 'select', full: true, options: Object.keys(SITS).map(function (k) { return [k, t(SITS[k].l)]; }) }) +
    field('lLang', U.lang, { type: 'select', options: [['ar', 'العربية'], ['en', 'English']] }) + field('lTone', U.tone, { type: 'select', options: [['formal', U.formal], ['warm', U.warm], ['ach', LET_UI2[LANG].toneAch]] }) +
    field('lName', U.name, { auto: 'name' }) + field('lRec', U.rec) + field('lPos', U.pos) + field('lOrg', U.org) +
    field('lBg', U.bg, { full: true }) + '<div id="lRefRow" class="field full hidden">' + '<label for="lRel">' + U.refRel + '</label><input id="lRel"></div>' + field('lYrs', U.yrs, { type: 'number' }) + field('lGoal', U.goal) +
    field('lStr', U.str, { type: 'textarea', full: true }) + field('lMot', U.mot, { type: 'textarea', full: true }) + '</div>' +
    '<div class="actions"><button class="btn" id="lGen" type="button">' + U.gen + '</button><button class="btn secondary" id="lVar" type="button">' + L2.vars + '</button><button class="btn secondary" id="lFromCv" type="button">' + L2.fromCv + '</button>' + (AI_ENABLED && AI_BULLET ? '<button class="btn secondary" id="lAiLine" type="button">' + L2.aiLine + '</button>' : '') + (AI_ENABLED ? '<button class="btn secondary" id="lAi" type="button">' + AI_TXT[LANG].btn + '</button>' : '') + '</div>' + (AI_ENABLED ? '<p class="hint" id="lAiMsg" role="status">' + AI_TXT[LANG].note + '</p>' : '') + '<div class="notice">' + U.note + '</div><div class="seo" style="margin:12px 0 0;padding:14px"><strong>' + U.tips + '</strong><ul id="lTips"></ul></div></div>' +
    '<div class="noprint" id="lVars"></div>' +
    '<div><label for="lOut" class="noprint" style="font-weight:800">' + U.out + '</label><textarea id="lOut" class="letter-out" style="width:100%;min-height:440px;margin-top:6px;border:1px solid #d6e0ec;border-radius:10px;padding:14px;line-height:1.9;font:inherit" placeholder="' + esc(U.ph) + '"></textarea><div class="wc noprint" id="lWc"></div><div class="lscore noprint" id="lScore"></div>' +
    '<div class="actions noprint"><button class="btn green" id="lPrint" type="button">' + U.print + '</button><button class="btn" id="lWord" type="button">' + U.word + '</button><button class="btn secondary" id="lCopy" type="button">' + U.copy + '</button></div><div class="noprint lex" id="lEx"></div></div></div></div>';
  var saved = store('letter') || {}; var ids = ['lSit', 'lLang', 'lTone', 'lName', 'lRec', 'lPos', 'lOrg', 'lBg', 'lRel', 'lYrs', 'lGoal', 'lStr', 'lMot'];
  ids.forEach(function (i) { if (saved[i] != null) $(i).value = saved[i]; else if (i === 'lLang') $(i).value = LANG; });
  function vals() { return { sit: $('lSit').value, lang: $('lLang').value, tone: $('lTone').value, name: $('lName').value.trim(), rec: $('lRec').value.trim(), pos: $('lPos').value.trim(), org: $('lOrg').value.trim(), bg: $('lBg').value.trim(), refRel: $('lRel').value.trim(), yrs: $('lYrs').value.trim(), goal: $('lGoal').value.trim(), str: $('lStr').value, mot: $('lMot').value.trim() }; }
  function sync() {
    var s = $('lSit').value; $('lRefRow').classList.toggle('hidden', s !== 'rec');
    $('lTips').innerHTML = t(SITS[s].tips).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    var o = {}; ids.forEach(function (i) { o[i] = $(i).value; }); store('letter', o);
  }
  function wc() { var x = $('lOut').value.trim(); var n = x ? x.split(/\s+/).length : 0; $('lWc').textContent = n + ' ' + U.words; var l = $('lLang').value; $('lOut').style.direction = l === 'en' ? 'ltr' : 'rtl'; score(); }
  function score() {
    var t = $('lOut').value, v = vals(), r = letterScore(t, v, L2), box = $('lScore');
    if (!t.trim()) { box.innerHTML = ''; return; }
    var lvl = r.pct >= 85 ? L2.strong : r.pct >= 55 ? L2.good : L2.weak;
    box.innerHTML = '<div class="lsc-h"><strong>' + L2.sc + ': ' + r.pct + '% · ' + lvl + '</strong><span class="lsc-bar"><i style="width:' + r.pct + '%"></i></span></div>' +
      '<ul>' + r.ok.map(function (o, i) { return '<li class="' + (o ? 'ok' : 'no') + '">' + (o ? '\u2713' : '\u2717') + ' ' + L2.c[i] + (o ? '' : '<em>' + L2.t[i] + '</em>') + '</li>'; }).join('') + '</ul>' +
      '<p class="hint">' + L2.scNote + '</p>';
  }
  function renderVars() {
    var v = vals(), box = $('lVars');
    if (!(v.pos || v.org || v.str || v.mot || v.goal || v.bg)) { box.innerHTML = '<div class="notice">' + L2.vNeed + '</div>'; return; }
    var tones = [['formal', L2.vFormal], ['warm', L2.vWarm], ['ach', L2.vAch]];
    box.innerHTML = '<div class="lvar-t">' + L2.varT + '</div><div class="lvar">' + tones.map(function (x) {
      var vv = Object.assign({}, v, { tone: x[0] }), txt = buildLetter(vv), n = txt.trim().split(/\s+/).length;
      var pv = txt.slice(0, 180); pv = pv.slice(0, pv.lastIndexOf(' ') > 60 ? pv.lastIndexOf(' ') : pv.length);
      return '<div class="lvc"><div class="lvch"><strong>' + x[1] + '</strong><span class="hint">' + n + ' ' + U.words + '</span></div><p>' + esc(pv) + '\u2026</p><button type="button" class="btn secondary" data-lt="' + x[0] + '">' + L2.use + '</button></div>';
    }).join('') + '</div><p class="hint">' + L2.vNote + '</p>';
  }
  function renderEx() {
    var hid = store('lexHide') !== false, box = $('lEx'), v = vals();
    box.innerHTML = '<button type="button" class="btn secondary" id="lExT">' + (hid ? L2.exShow : L2.exHide) + '</button>' +
      (hid ? '' : '<div class="lexw"><p class="hint">' + L2.exNote + '</p>' + LET_EX.map(function (x, i) { return [i, x]; }).sort(function (a, b) { return (b[1].lang === v.lang ? 1 : 0) - (a[1].lang === v.lang ? 1 : 0); }).map(function (p) {
        return '<details class="lexi"><summary>' + t(p[1].l) + '</summary><pre>' + esc(p[1].t) + '</pre><button type="button" class="btn secondary" data-ex="' + p[0] + '">' + L2.exUse + '</button></details>';
      }).join('') + '</div>');
  }
  function fromCv() {
    var cv = store('cv') || {}, f = cv.f || {}, edu = (cv.edu || []).filter(function (e) { return e.a; })[0];
    var name = f.name || '', bg = edu ? [edu.a, edu.b, edu.c].filter(Boolean).join(' - ') : '', str = f.ach || '';
    if (!name && !bg && !str) { alert(L2.cvNone); return; }
    var did = [];
    if (name && !$('lName').value.trim()) { $('lName').value = name; did.push(L2.fName); }
    if (bg && !$('lBg').value.trim()) { $('lBg').value = bg; did.push(L2.fBg); }
    if (str && !$('lStr').value.trim()) { $('lStr').value = str; did.push(L2.fStr); }
    if (f.role && $('lPos') && !$('lPos').value.trim()) { $('lPos').value = f.role; did.push(U.pos); }
    sync();
    alert(did.length ? L2.cvDone + did.join(vals().lang === 'en' ? ', ' : '\u060c ') : L2.cvNothing);
  }
  function gen() { $('lOut').value = buildLetter(vals()); wc(); }
  root.addEventListener('input', function (e) { if (e.target.id === 'lOut') wc(); else sync(); });
  root.addEventListener('change', function () { sync(); });
  root.addEventListener('click', function (e) {
    var id = e.target.id;
    if (id === 'lGen') { gen(); }
    else if (id === 'lAi') {
      var v = vals(), AT = AI_TXT[LANG];
      if (!(v.pos || v.org || v.str || v.mot || v.goal)) { $('lAiMsg').textContent = AT.need; return; }
      aiCall({ task: 'cover_letter', lang: v.lang, tone: v.tone, sitLabel: t(SITS[v.sit].l), rec: v.rec, pos: v.pos, org: v.org, bg: v.bg, refRel: v.refRel, yrs: v.yrs, goal: v.goal, str: v.str, mot: v.mot }, e.target,
        function (txt) { var nm = v.name || (v.lang === 'en' ? '[Your name]' : '[اسمك]'); $('lOut').value = txt.replace(/\[\[NAME\]\]/g, nm); wc(); $('lAiMsg').textContent = AI_TXT[LANG].note; },
        function (m) { $('lAiMsg').textContent = m; });
    }
    else if (id === 'lAiLine') {
      var ta = $('lOut'), st = ta.selectionStart || 0, en2 = ta.selectionEnd || 0, raw = ta.value.slice(st, en2);
      if (!raw.trim()) {
        var val = ta.value, a = val.lastIndexOf('\n', Math.max(0, st - 1)) + 1, b2 = val.indexOf('\n', st); if (b2 < 0) b2 = val.length;
        st = a; en2 = b2; raw = val.slice(a, b2);
      }
      if (!raw.trim()) { $('lAiMsg').textContent = L2.aiPick; return; }
      var lead = (raw.match(/^\s*/) || [''])[0], tail = (raw.match(/\s*$/) || [''])[0];
      aiCall({ task: 'cv_bullet', lang: vals().lang, line: raw.trim(), kind: 'letter' }, e.target,
        function (out) { var v2 = ta.value; ta.value = v2.slice(0, st) + lead + out + tail + v2.slice(en2); wc(); $('lAiMsg').textContent = AI_TXT[LANG].note; },
        function (m) { $('lAiMsg').textContent = m; });
    }
    else if (id === 'lVar') { renderVars(); }
    else if (id === 'lFromCv') { fromCv(); }
    else if (id === 'lExT') { store('lexHide', !(store('lexHide') !== false)); renderEx(); }
    else if (e.target.hasAttribute('data-lt')) { $('lTone').value = e.target.getAttribute('data-lt'); gen(); $('lVars').innerHTML = ''; }
    else if (e.target.hasAttribute('data-ex')) { if (!$('lOut').value.trim() || confirm(L2.exRep)) { $('lOut').value = LET_EX[+e.target.getAttribute('data-ex')].t; wc(); } }
    else if (id === 'lCopy') { var o = $('lOut'); o.select(); try { navigator.clipboard.writeText(o.value); } catch (x) { document.execCommand('copy'); } e.target.textContent = U.copied; setTimeout(function () { e.target.textContent = U.copy; }, 1500); }
    else if (id === 'lPrint') { if (!$('lOut').value.trim()) gen(); window.print(); }
    else if (id === 'lWord') { if (!$('lOut').value.trim()) gen(); var l = $('lLang').value; downloadDoc('Cover_Letter.doc', '<div>' + esc($('lOut').value).replace(/\n/g, '<br>') + '</div>', l === 'en' ? 'ltr' : 'rtl'); }
  });
  renderEx(); sync(); wc();
}

/* ====================================================== SCHOLARSHIP FINDER */
var SB = 'https://dutpuwqybdzhjbiwrvcc.supabase.co', SBK = 'sb_publishable_oB9EVKpBUfRJMKMtF60D4Q_cDFKwtFk';
var FIND_UI = {
  ar: { q: 'كلمات مفتاحية أو تخصص', qph: 'مثال: هندسة، طب، تعليم، AI', level: 'المرحلة', allLevels: 'كل المراحل', country: 'بلد الدراسة أو جنسيتك', cph: 'مثال: مصر، تركيا، Germany', fund: 'التمويل', allFund: 'كل أنواع التمويل', sort: 'الترتيب', sDead: 'الأقرب موعدًا', sNew: 'الأحدث', sMatch: 'الأقرب لملفي', unk: 'أظهر المنح التي لم تحدد الدول أو المرحلة', reset: 'إعادة ضبط', load: 'جارٍ تحميل المنح...', err: 'تعذر تحميل المنح حاليًا. جرّب لاحقًا أو تصفح قائمة المنح من الصفحة الرئيسية.', count: 'منحة مطابقة من أصل', none: 'لا توجد نتائج. جرّب حذف فلتر أو تفعيل خيار إظهار المنح غير المحددة.', open: 'عرض التفاصيل ←', dl: 'آخر موعد', days: 'يوم متبقٍ', today: 'ينتهي اليوم', noDl: 'الموعد غير محدد، راجع الإعلان الرسمي', any: 'لم تُذكر دول محددة، راجع الشروط', share: 'نسخ رابط البحث', shared: 'تم نسخ الرابط', soon: 'قريبًا', more: 'خيارات أكثر', less: 'خيارات أقل', suit: 'مناسب لـ', suitAll: 'الكل', suitGrad: 'خريجي الثانوية', suitTeach: 'المعلمين', langF: 'لغة الدراسة', langAny: 'أي لغة', langAr: 'العربية', langEn: 'الإنجليزية', dlF: 'آخر موعد', dlAny: 'أي موعد', dl30: 'خلال 30 يومًا', dl60: 'خلال 60 يومًا', dl90: 'خلال 90 يومًا', gpaF: 'معدل مذكور (اختياري)', gpaPh: 'مثال: 3.0', saveS: 'احفظ هذا البحث', saveAsk: 'اسم البحث المحفوظ:', savedT: 'أبحاثي المحفوظة', savedNew: 'جديد', savedDel: 'حذف', seenNote: 'العداد يظهر على جهازك فقط، ولا يُرسل لأي جهة.', profT: 'ملفي للمطابقة', profNat: 'جنسيتك', profLvl: 'المرحلة التي تريدها', profField: 'مجالك أو تخصصك', profFund: 'التمويل المفضل', matchNote: 'املأ ما تريد فقط. كل حقل تملأه يدخل في حساب نسبة التوافق، والحقول الفارغة لا تُحسب.', match: 'توافق', why: 'لماذا' },
  en: { q: 'Keywords or field of study', qph: 'e.g. engineering, medicine, education, AI', level: 'Level', allLevels: 'All levels', country: 'Study country or your nationality', cph: 'e.g. Egypt, Turkey, Germany', fund: 'Funding', allFund: 'All funding types', sort: 'Sort', sDead: 'Nearest deadline', sNew: 'Newest', sMatch: 'Closest to my profile', unk: 'Include listings that do not state countries or level', reset: 'Reset', load: 'Loading scholarships...', err: 'Could not load scholarships right now. Try again later or browse the list on the home page.', count: 'matching out of', none: 'No results. Try removing a filter or turning on the unstated-listings option.', open: 'View details →', dl: 'Deadline', days: 'days left', day1: 'day left', today: 'Ends today', noDl: 'No deadline given, check the official notice', any: 'No countries listed, check the criteria', share: 'Copy search link', shared: 'Link copied', soon: 'Soon', more: 'More filters', less: 'Fewer filters', suit: 'Best suited for', suitAll: 'Anyone', suitGrad: 'High-school graduates', suitTeach: 'Teachers', langF: 'Language of instruction', langAny: 'Any language', langAr: 'Arabic', langEn: 'English', dlF: 'Deadline', dlAny: 'Any deadline', dl30: 'Within 30 days', dl60: 'Within 60 days', dl90: 'Within 90 days', gpaF: 'Mentions a grade (optional)', gpaPh: 'e.g. 3.0', saveS: 'Save this search', saveAsk: 'Name for this saved search:', savedT: 'My saved searches', savedNew: 'new', savedDel: 'Delete', seenNote: 'The counter stays on your device and is never sent anywhere.', profT: 'My profile for matching', profNat: 'Your nationality', profLvl: 'Level you want', profField: 'Your field of study', profFund: 'Preferred funding', matchNote: 'Fill in only what you want. Every field you fill counts toward the match percentage; empty fields are ignored.', match: 'match', why: 'Why' }
};
var LV = { high_school: { ar: 'الثانوية العامة', en: 'High school' }, vocational: { ar: 'التعليم المهني', en: 'Vocational' }, bachelor: { ar: 'بكالوريوس', en: 'Bachelor\'s' }, masters: { ar: 'ماجستير', en: 'Master\'s' }, phd: { ar: 'دكتوراه', en: 'PhD' }, other: { ar: 'زمالة / أخرى', en: 'Fellowship / other' } };
var FD = { fully_funded: { ar: 'ممولة بالكامل', en: 'Fully funded' }, partially_funded: { ar: 'ممولة جزئيًا', en: 'Partially funded' }, tuition_only: { ar: 'تغطية الرسوم', en: 'Tuition only' }, unfunded: { ar: 'بدون تمويل', en: 'Unfunded' } };
var SYN = [['هندسه', 'engineering', 'engineer'], ['طب', 'medicine', 'medical', 'health', 'صحه'], ['تعليم', 'education', 'teaching', 'teacher', 'تدريس', 'تربيه', 'معلم'], ['علوم', 'science', 'sciences'], ['حاسب', 'computer', 'computing', 'informatics', 'تكنولوجيا', 'technology', 'برمجه', 'software', 'ai', 'ذكاء'], ['اداره', 'business', 'management', 'mba', 'اعمال'], ['قانون', 'law', 'legal'], ['زراعه', 'agriculture', 'agri'], ['فنون', 'art', 'arts', 'design', 'تصميم'], ['اقتصاد', 'economics', 'economy', 'تمويل', 'finance'], ['ماجستير', 'master', 'masters'], ['دكتوراه', 'phd', 'doctorate', 'doctoral'], ['بكالوريوس', 'bachelor', 'undergraduate'], ['مصر', 'egypt'], ['السعوديه', 'saudi', 'saudi arabia'], ['تركيا', 'turkey', 'turkiye'], ['المانيا', 'germany'], ['بريطانيا', 'uk', 'united kingdom', 'britain', 'england'], ['امريكا', 'usa', 'united states', 'us', 'america'], ['كندا', 'canada'], ['الصين', 'china'], ['اليابان', 'japan'], ['كوريا', 'korea', 'south korea'], ['فرنسا', 'france'], ['ايطاليا', 'italy'], ['استراليا', 'australia'], ['هنغاريا', 'hungary', 'المجر'], ['اوروبا', 'europe', 'european']];
function norm(s) {
  return String(s == null ? '' : s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}
function stem(w) { return w.length > 4 && w.indexOf('ال') === 0 ? w.slice(2) : w; }
function variants(word) {
  var w = stem(norm(word)), out = [w];
  SYN.forEach(function (g) { if (g.some(function (x) { return x === w || (w.length > 3 && (x.indexOf(w) === 0 || w.indexOf(x) === 0 && x.length > 3)); })) out = out.concat(g); });
  return out.filter(function (x, i, a) { return x && a.indexOf(x) === i; });
}
function hay(x) { return norm([x.title, x.title_en, x.description, x.description_en, x.requirements, x.requirements_en, x.location, x.location_en, x.field_of_study, x.subject, x.university, x.provider, x.organization].join(' ')); }
var MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function fmtDl(d) { var s = String(d).slice(0, 10), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return (LANG === 'en' && m) ? (+m[3]) + ' ' + MON_EN[+m[2] - 1] + ' ' + m[1] : s; }
function daysLeft(d) { if (!d) return null; var a = new Date(String(d).slice(0, 10) + 'T00:00:00'); var n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((a - n) / 86400000); }
function initFinder() {
  var U = FIND_UI[LANG], rows = [], saved = store('fSaved') || [], prof = store('fProf') || {};
  var adv = store('fAdv') === true;
  function sel(k) { return [['', U.allLevels]].concat(Object.keys(LV).map(function (x) { return [x, t(LV[x])]; })); }
  function fsel() { return [['', U.allFund]].concat(Object.keys(FD).map(function (x) { return [x, t(FD[x])]; })); }
  root.innerHTML = '<div class="panel active">' +
    '<div class="form-grid">' + field('fQ', U.q, { ph: U.qph }) +
      field('fLevel', U.level, { type: 'select', options: sel() }) + '</div>' +
    '<div class="actions" style="margin-top:2px"><button class="btn secondary" id="fMore" type="button">' + (adv ? U.less : U.more) + '</button></div>' +
    '<div id="fAdvBox" class="form-grid"' + (adv ? '' : ' hidden') + '>' +
      field('fCountry', U.country, { ph: U.cph }) +
      field('fFund', U.fund, { type: 'select', options: fsel() }) +
      field('fDl', U.dlF, { type: 'select', options: [['', U.dlAny], ['30', U.dl30], ['60', U.dl60], ['90', U.dl90]] }) +
      field('fSuit', U.suit, { type: 'select', options: [['', U.suitAll], ['grad', U.suitGrad], ['teach', U.suitTeach]] }) +
      field('fLang', U.langF, { type: 'select', options: [['', U.langAny], ['ar', U.langAr], ['en', U.langEn]] }) +
      field('fGpa', U.gpaF, { ph: U.gpaPh }) +
      field('fSort', U.sort, { type: 'select', options: [['deadline', U.sDead], ['new', U.sNew], ['match', U.sMatch]] }) +
      '<div class="field" style="justify-content:flex-end"><label style="font-weight:600"><input type="checkbox" id="fUnk" checked style="width:auto"> ' + U.unk + '</label></div>' +
    '</div>' +
    '<div class="actions"><button class="btn secondary" id="fReset" type="button">' + U.reset + '</button><button class="btn secondary" id="fSave" type="button">' + U.saveS + '</button><button class="btn secondary" id="fShare" type="button">' + U.share + '</button></div>' +
    '<div id="fSavedBox"></div>' +
    '<div class="seo fprof" style="margin:12px 0 0;padding:14px"><strong>' + U.profT + '</strong><div class="form-grid" style="margin-top:8px">' +
      field('pNat', U.profNat, { ph: U.cph }) + field('pLvl', U.profLvl, { type: 'select', options: sel() }) +
      field('pField', U.profField, { ph: U.qph }) + field('pFund', U.profFund, { type: 'select', options: fsel() }) +
    '</div><p class="hint">' + U.matchNote + '</p></div>' +
    '<p id="fStatus" role="status" aria-live="polite" style="font-weight:700;color:var(--navy)">' + U.load + '</p><div class="results" id="fRes"></div></div>';

  var KEYS = ['q', 'level', 'country', 'fund', 'dl', 'suit', 'lang', 'gpa', 'sort'];
  var IDS = { q: 'fQ', level: 'fLevel', country: 'fCountry', fund: 'fFund', dl: 'fDl', suit: 'fSuit', lang: 'fLang', gpa: 'fGpa', sort: 'fSort' };
  function filt() {
    var o = {};
    KEYS.forEach(function (k) { o[k] = ($(IDS[k]).value || '').trim(); });
    o.unk = $('fUnk').checked;
    return o;
  }
  function setFilt(o) {
    KEYS.forEach(function (k) { $(IDS[k]).value = o[k] || ''; });
    $('fUnk').checked = o.unk !== false;
  }
  function hasText(x, re) { return re.test(hay(x)); }
  function match(x, f) {
    if (f.q) {
      var words = f.q.split(/[\s,،]+/).filter(Boolean);
      var H0 = hay(x);
      var ok = words.every(function (w) { return variants(w).some(function (v) { return H0.indexOf(v) > -1; }); });
      if (!ok) return false;
    }
    if (f.fund && x.funding_type !== f.fund) return false;
    if (f.level) { if (x.study_level) { if (x.study_level !== f.level) return false; } else if (f.unk === false) return false; }
    if (f.country) {
      var el = Array.isArray(x.eligible_countries) ? x.eligible_countries.join(' ') : String(x.eligible_countries || '');
      var E = norm(el), L = norm([x.location, x.location_en].join(' '));
      var hit = variants(f.country).some(function (v) { return (E && E.indexOf(v) > -1) || L.indexOf(v) > -1; });
      if (!hit && !(E === '' && f.unk !== false)) return false;
    }
    if (f.dl) { var d = daysLeft(x.deadline); if (d == null || d < 0 || d > +f.dl) return false; }
    if (f.suit === 'grad') {
      if (!(x.study_level === 'bachelor' || hasText(x, /ثانوي|بكالوريوس|high school|undergrad|secondary school/))) return false;
    } else if (f.suit === 'teach') {
      if (!hasText(x, /معلم|تدريس|مدرس|teacher|educat|تعليم|تربيه/)) return false;
    }
    if (f.lang === 'ar') { if (!hasText(x, /العربيه|بالعربيه|arabic|لغه الدراسه العربيه/)) return false; }
    else if (f.lang === 'en') { if (!hasText(x, /الانجليزيه|بالانجليزيه|english|ielts|toefl/)) return false; }
    if (f.gpa) {
      var g = norm(f.gpa);
      if (!(hay(x).indexOf(g) > -1 || hasText(x, /معدل|gpa|grade point/))) return false;
    }
    return true;
  }
  function score(x) {
    var p = store('fProf') || {}, pts = 0, tot = 0, why = [];
    if (!(p.nat || p.lvl || p.field || p.fund)) return null;
    if (p.lvl) {
      tot += 35;
      if (x.study_level === p.lvl) { pts += 35; why.push(t(LV[p.lvl])); }
    }
    if (p.nat) {
      tot += 30;
      var el = Array.isArray(x.eligible_countries) ? x.eligible_countries.join(' ') : String(x.eligible_countries || '');
      var E = norm(el);
      var hit = variants(p.nat).some(function (v) { return E.indexOf(v) > -1; }) || /جميع دول العالم|all countries|worldwide|developing/.test(E);
      if (hit) { pts += 30; why.push(p.nat); }
    }
    if (p.field) {
      tot += 20;
      var H = hay(x);
      var ok = p.field.split(/[\s,،]+/).filter(Boolean).some(function (w) { return variants(w).some(function (v) { return H.indexOf(v) > -1; }); });
      if (ok) { pts += 20; why.push(p.field); }
    }
    if (p.fund) {
      tot += 15;
      if (x.funding_type === p.fund) { pts += 15; why.push(t(FD[p.fund])); }
    }
    if (!tot) return null;
    return { pct: Math.round(pts / tot * 100), why: why };
  }
  function card(x) {
    var d = daysLeft(x.deadline), badges = '', sc = score(x);
    if (sc && sc.pct >= 40) badges += '<span class="badge ' + (sc.pct >= 80 ? '' : 'warn') + '">' + U.match + ' ' + sc.pct + '%</span>';
    if (x.funding_type && FD[x.funding_type]) badges += '<span class="badge">' + esc(t(FD[x.funding_type])) + '</span>';
    if (x.study_level && LV[x.study_level]) badges += '<span class="badge gray">' + esc(t(LV[x.study_level])) + '</span>';
    if (d != null) badges += '<span class="badge ' + (d <= 14 ? 'red' : d <= 45 ? 'warn' : 'gray') + '">' + (d === 0 ? U.today : d + ' ' + (d === 1 && U.day1 ? U.day1 : U.days)) + '</span>';
    var el = Array.isArray(x.eligible_countries) ? x.eligible_countries : (x.eligible_countries ? [x.eligible_countries] : []);
    var title = LANG === 'en' ? (x.title_en || x.title) : (x.title || x.title_en);
    var loc = LANG === 'en' ? (x.location_en || x.location) : (x.location || x.location_en);
    return '<article class="result-card"><h3>' + esc(title || '') + '</h3><div class="meta">' + badges + '</div><p>' + esc(loc || '') + '</p>' + (sc && sc.why.length ? '<p class="hint">' + U.why + ': ' + esc(sc.why.join(' · ')) + '</p>' : '') + '<p>' + (x.deadline ? U.dl + ': ' + esc(fmtDl(x.deadline)) : U.noDl) + '</p>' + (el.length ? '' : '<p class="hint">' + U.any + '</p>') + '<a href="/scholarship/' + encodeURIComponent(x.id) + '/">' + U.open + '</a></article>';
  }
  function run() {
    var f = filt(), res = rows.filter(function (x) { return match(x, f); });
    if (f.sort === 'deadline') res.sort(function (a, b) { var A = a.deadline ? String(a.deadline).slice(0, 10) : '9999', B = b.deadline ? String(b.deadline).slice(0, 10) : '9999'; return A < B ? -1 : A > B ? 1 : 0; });
    else if (f.sort === 'match') res.sort(function (a, b) { var A = score(a), B = score(b); return (B ? B.pct : -1) - (A ? A.pct : -1); });
    $('fRes').innerHTML = res.length ? res.map(card).join('') : '<div class="notice" style="grid-column:1/-1">' + U.none + '</div>';
    $('fStatus').textContent = res.length + ' ' + U.count + ' ' + rows.length;
    var u = new URLSearchParams();
    KEYS.forEach(function (k) { var v = (f[k] || '').trim(); if (v && !(k === 'sort' && v === 'deadline')) u.set(k, v); });
    if (f.unk === false) u.set('unk', '0');
    try { history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '')); } catch (e) { }
    renderSaved();
  }
  function newCount(s) {
    if (!rows.length) return 0;
    var seen = s.seen || [];
    return rows.filter(function (x) { return match(x, s.p || {}); }).filter(function (x) { return seen.indexOf(String(x.id)) < 0; }).length;
  }
  function markSeen(s) {
    s.seen = rows.filter(function (x) { return match(x, s.p || {}); }).map(function (x) { return String(x.id); });
    store('fSaved', saved);
    renderSaved();
  }
  function renderSaved() {
    var box = $('fSavedBox');
    if (!saved.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="seo fsaved" style="padding:12px 14px;margin:12px 0 0"><strong>' + U.savedT + '</strong><ul>' + saved.map(function (s, i) {
      var n = newCount(s);
      return '<li><button type="button" class="chip" data-sap="' + i + '">' + esc(s.name) + '</button>' + (n ? '<span class="badge">' + n + ' ' + U.savedNew + '</span>' : '') + '<button type="button" class="chip" data-sdel="' + i + '">' + U.savedDel + '</button></li>';
    }).join('') + '</ul><p class="hint">' + U.seenNote + '</p></div>';
  }
  function fillProf() {
    var p = store('fProf') || {};
    $('pNat').value = p.nat || ''; $('pLvl').value = p.lvl || ''; $('pField').value = p.field || ''; $('pFund').value = p.fund || '';
  }
  var sp = new URLSearchParams(location.search);
  KEYS.forEach(function (k) { if (sp.get(k)) $(IDS[k]).value = sp.get(k); });
  if (sp.get('unk') === '0') $('fUnk').checked = false;
  fillProf();
  root.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'pNat' || id === 'pLvl' || id === 'pField' || id === 'pFund') {
      store('fProf', { nat: $('pNat').value.trim(), lvl: $('pLvl').value, field: $('pField').value.trim(), fund: $('pFund').value });
      if (rows.length) run();
      return;
    }
    if (rows.length) run();
  });
  root.addEventListener('change', function (e) {
    var id = e.target.id;
    if (id === 'pLvl' || id === 'pFund') {
      store('fProf', { nat: $('pNat').value.trim(), lvl: $('pLvl').value, field: $('pField').value.trim(), fund: $('pFund').value });
    }
    if (rows.length) run();
  });
  root.addEventListener('click', function (e) {
    var id = e.target.id;
    if (id === 'fMore') { adv = !adv; store('fAdv', adv); $('fAdvBox').hidden = !adv; e.target.textContent = adv ? U.less : U.more; }
    else if (id === 'fReset') {
      KEYS.forEach(function (k) { $(IDS[k]).value = ''; });
      $('fSort').value = 'deadline'; $('fUnk').checked = true;
      if (rows.length) run();
    }
    else if (id === 'fSave') {
      var f = filt(), nm = prompt(U.saveAsk, [f.q, f.level && t(LV[f.level]), f.country, f.fund && t(FD[f.fund])].filter(Boolean).join(' · ') || U.saveS);
      if (nm) { saved.push({ name: String(nm).slice(0, 60), p: f, seen: [] }); store('fSaved', saved); renderSaved(); }
    }
    else if (id === 'fShare') { try { navigator.clipboard.writeText(location.href); e.target.textContent = U.shared; setTimeout(function () { e.target.textContent = U.share; }, 1500); } catch (x) { } }
    else if (e.target.hasAttribute('data-sap')) {
      var i = +e.target.getAttribute('data-sap'); setFilt(saved[i].p || {}); if (rows.length) run(); markSeen(saved[i]);
    }
    else if (e.target.hasAttribute('data-sdel')) {
      var j = +e.target.getAttribute('data-sdel'); saved.splice(j, 1); store('fSaved', saved); renderSaved();
    }
  });
  var today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  fetch(SB + '/rest/v1/scholarships?select=*&order=created_at.desc&limit=500', { headers: { apikey: SBK, Authorization: 'Bearer ' + SBK } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
    rows = (data || []).filter(function (x) { return x.is_verified === true && x.eligibility_confirmed === true && x.status === 'open' && (!x.deadline || String(x.deadline).slice(0, 10) >= today); });
    run();
  }).catch(function (e) { console.error('TeachGrant finder', e); $('fStatus').textContent = U.err; });
}

/* ====================================================== INTERVIEW PREP */
var IV_UI = {
  ar: { cat: 'المجال', lvl: 'المستوى', all: 'الكل', basic: 'أساسي', adv: 'متقدم', time: 'وقت الإجابة', start: 'ابدأ الجلسة', next: 'السؤال التالي', show: 'عناصر الإجابة', hide: 'إخفاء', good: 'أجبت جيدًا', weak: 'أحتاج مراجعة', weakList: 'أسئلتي الضعيفة', review: 'راجع الأسئلة الضعيفة', none: 'لا أسئلة ضعيفة محفوظة بعد.', star: 'طريقة STAR للإجابة', starT: ['الموقف (Situation): ما السياق؟ جملة أو اثنتان.', 'المهمة (Task): ما المطلوب منك تحديدًا؟', 'الإجراء (Action): ماذا فعلتَ أنت بالتفصيل؟', 'النتيجة (Result): ما الأثر؟ يفضل رقم، وماذا تعلمت.'], progress: 'تقدمك', q: 'سؤال', of: 'من', done: 'انتهت الجلسة. راجع أسئلتك الضعيفة أو ابدأ جلسة جديدة.', ready: 'اضغط «ابدأ الجلسة» وستحصل على أسئلة بدون تكرار.', sec: 'ث', clearW: 'مسح القائمة', hint: 'فكّر في إجابتك بصوت عالٍ قبل عرض العناصر.', note: 'العناصر نقاط إرشادية وليست نصًا للحفظ. استخدم أمثلة حقيقية من تجربتك.', mid: 'متوسط', rolesT: 'جلسات جاهزة حسب الدور:', share: 'شارك الجلسة', shared: 'تم نسخ الرابط', shareNote: 'الرابط يحمل الأسئلة داخل العنوان نفسه، ولا يُخزَّن أي شيء على أي سيرفر.', myAns: 'اكتب إجابتك هنا', myAnsPh: 'اكتب أو سجّل إجابتك، ثم اضغط «قيّم إجابتي» لترى نموذجًا للإجابة ونقاط ضعفك.', aiBtn: 'قيّم إجابتي', aiNote: 'عند الضغط على «قيّم إجابتي»، تُرسل إجابتك والسؤال الحالي ومستوى الصعوبة والمجال إلى خدمة TeachGrant للذكاء الاصطناعي لمعالجتها باستخدام Google Gemini. لا تكتب اسمك أو بريدك أو رقم هاتفك أو أي معلومات حساسة.', aiNeed: 'ابدأ الجلسة أولًا ثم اكتب إجابتك.', aiShort: 'اكتب إجابة من سطرين على الأقل حتى يستفيد التقييم.', modelT: 'نموذج للإجابة', weakT: 'نقاط تحتاج تحسينًا', tipsT: 'خطوات للتحسين', rec: 'تسجيل صوتي', recStop: 'إيقاف التسجيل', recDel: 'حذف التسجيل', recNote: 'التسجيل يبقى في هذه الصفحة فقط ولا يُرفع ولا يُخزَّن. إذا أعدت تحميل الصفحة يختفي.', recNo: 'المتصفح لا يسمح بالتسجيل الآن. تحقق من إذن الميكروفون أو اكتب إجابتك نصًا.' },
  en: { cat: 'Category', lvl: 'Level', all: 'All', basic: 'Basic', adv: 'Advanced', time: 'Answer time', start: 'Start session', next: 'Next question', show: 'Answer points', hide: 'Hide', good: 'I answered well', weak: 'Needs review', weakList: 'My weak questions', review: 'Review weak questions', none: 'No weak questions saved yet.', star: 'The STAR method', starT: ['Situation: what was the context? One or two sentences.', 'Task: what exactly were you responsible for?', 'Action: what did you do, in detail?', 'Result: what changed? A number helps, plus what you learned.'], progress: 'Progress', q: 'Question', of: 'of', done: 'Session finished. Review your weak questions or start a new session.', ready: 'Press "Start session" and you get questions without repeats.', sec: 's', clearW: 'Clear list', hint: 'Say your answer out loud before you reveal the points.', note: 'The points are guidance, not a script. Use real examples from your own experience.', mid: 'Intermediate', rolesT: 'Ready sessions by role:', share: 'Share session', shared: 'Link copied', shareNote: 'The link carries the questions in its own address; nothing is stored on any server.', myAns: 'Write your answer here', myAnsPh: 'Type or record your answer, then press "Rate my answer" to see a model answer and your weak spots.', aiBtn: 'Rate my answer', aiNote: 'When you select “Rate my answer”, your answer, the current question, difficulty level and category are sent to TeachGrant’s AI service for processing using Google Gemini. Do not include your name, email, phone number or other sensitive information.', aiNeed: 'Start a session first, then write your answer.', aiShort: 'Write at least two lines so the feedback has something to work with.', modelT: 'Model answer', weakT: 'What to improve', tipsT: 'How to improve', rec: 'Record audio', recStop: 'Stop recording', recDel: 'Delete recording', recNote: 'The recording stays on this page only; it is never uploaded or saved. Reloading the page deletes it.', recNo: 'The browser will not record right now. Check the microphone permission or type your answer.' }
};
var IV_CATS = { teaching: { ar: 'التدريس والتخطيط', en: 'Teaching & planning' }, mgmt: { ar: 'إدارة الصف والسلوك', en: 'Classroom management' }, subject: { ar: 'اللغة والمادة', en: 'Subject & language' }, intl: { ar: 'مدارس دولية وخارجية', en: 'International schools' }, pro: { ar: 'المواقف المهنية', en: 'Professional situations' }, schol: { ar: 'مقابلة المنح والفيزا', en: 'Scholarship & visa' } };
function initInterview() {
  var U = IV_UI[LANG], BANK = window.TG_IV || [];
  var weak = store('iv_weak') || [];
  var ROLES = {
    primary: { ar: 'ابتدائي', en: 'Primary', c: ['teaching', 'subject'], l: '1', t: '180' },
    secondary: { ar: 'ثانوي', en: 'Secondary', c: ['subject', 'teaching', 'mgmt'], l: '2', t: '120' },
    coord: { ar: 'منسق مادة', en: 'Subject coordinator', c: ['mgmt', 'pro', 'teaching'], l: '2', t: '120' },
    head: { ar: 'مدير مدرسة', en: 'School leader', c: ['pro', 'mgmt', 'intl'], l: '2', t: '90' }
  };
  function lvSel() { return [['all', U.all], ['1', U.basic], ['2', U.mid], ['3', U.adv]]; }
  root.innerHTML = '<div class="panel active"><div class="cols"><div class="noprint"><div class="form-grid">' +
    field('iCat', U.cat, { type: 'select', options: [['all', U.all]].concat(Object.keys(IV_CATS).map(function (k) { return [k, t(IV_CATS[k])]; })) }) +
    field('iLvl', U.lvl, { type: 'select', options: lvSel() }) +
    field('iTime', U.time, { type: 'select', options: [['60', '1 ' + (LANG === 'ar' ? 'دقيقة' : 'min')], ['90', '90 ' + U.sec], ['120', '2 ' + (LANG === 'ar' ? 'دقيقة' : 'min')], ['180', '3 ' + (LANG === 'ar' ? 'دقائق' : 'min')]] }) +
    '</div>' +
    '<p class="hint">' + U.rolesT + '</p><div class="chips">' + Object.keys(ROLES).map(function (k) { return '<button type="button" class="chip" data-role="' + k + '">' + t(ROLES[k]) + '</button>'; }).join('') + '</div>' +
    '<div class="actions" style="margin-top:10px"><button class="btn" id="iStart" type="button">' + U.start + '</button><button class="btn secondary" id="iReview" type="button">' + U.review + '</button><button class="btn secondary" id="iShare" type="button">' + U.share + '</button></div>' +
    '<p class="hint" id="iShareMsg" role="status">' + U.shareNote + '</p>' +
    '<div class="seo" style="margin:16px 0 0;padding:14px"><strong>' + U.star + '</strong><ul>' + U.starT.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
    '<div class="notice">' + U.note + '</div></div>' +
    '<div><div class="pbar"><i id="iBar"></i></div><div class="question-card" id="iCard"><span class="pill" id="iPill">' + U.progress + '</span><h3 id="iQ" dir="auto">' + U.ready + '</h3><div class="timer" id="iTimer" aria-live="off"></div><p class="hint" id="iHint"></p>' +
    '<div class="noprint" style="margin-top:10px"><label for="iMyAns" style="font-weight:700">' + U.myAns + '</label><textarea id="iMyAns" placeholder="' + esc(U.myAnsPh) + '" style="min-height:110px;margin-top:6px"></textarea>' +
    '<div class="actions" style="margin-top:8px"><button class="btn secondary" id="iAi" type="button">' + U.aiBtn + '</button><button class="btn secondary" id="iRec" type="button">' + U.rec + '</button><button class="btn secondary" id="iDel" type="button" hidden>' + U.recDel + '</button></div>' +
    '<div id="iRecBox"></div><p class="hint" id="iAiMsg" role="status">' + U.aiNote + '</p></div>' +
    '<div class="ivfb" id="iFb"></div>' +
    '<div class="answer" id="iAns"></div><div class="actions" id="iBtns" style="display:none"><button class="btn secondary" id="iShow" type="button">' + U.show + '</button><button class="btn green" id="iGood" type="button">' + U.good + '</button><button class="btn secondary" id="iWeak" type="button">' + U.weak + '</button><button class="btn" id="iNext" type="button">' + U.next + '</button></div></div>' +
    '<h3 class="h3s">' + U.weakList + ' <button type="button" class="chip" id="iClearW">' + U.clearW + '</button></h3><ul id="iWeakList" class="check"></ul></div></div></div>';
  var deck = [], idx = -1, cur = null, tmr = null, left = 0, rec = null, recUrl = null, stream = null;
  function renderWeak() { var items = weak.map(function (id) { return BANK.filter(function (b) { return b.id === id; })[0]; }).filter(Boolean); $('iWeakList').innerHTML = items.length ? items.map(function (b) { return '<li class="no">○ ' + esc(t(b.q)) + '</li>'; }).join('') : '<li class="hint">' + U.none + '</li>'; }
  function stopTimer() { clearInterval(tmr); tmr = null; }
  function fmt(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function stopRec(keep) {
    if (rec && rec.state !== 'inactive') rec.stop();
    if (stream) { stream.getTracks().forEach(function (tr) { tr.stop(); }); stream = null; }
    if (!keep) { $('iRecBox').innerHTML = ''; if (recUrl) { URL.revokeObjectURL(recUrl); recUrl = null; } $('iDel').hidden = true; $('iRec').textContent = U.rec; }
  }
  function clearFb() { $('iFb').innerHTML = ''; $('iAiMsg').textContent = U.aiNote; }
  function show(i) {
    stopTimer(); stopRec(false); clearFb(); $('iMyAns').value = ''; idx = i;
    if (i >= deck.length) { $('iQ').textContent = U.done; $('iTimer').textContent = ''; $('iHint').textContent = ''; $('iAns').className = 'answer'; $('iBtns').style.display = 'none'; $('iBar').style.width = '100%'; $('iPill').textContent = ''; return; }
    cur = deck[i];
    $('iPill').textContent = U.q + ' ' + (i + 1) + ' ' + U.of + ' ' + deck.length + ' · ' + t(IV_CATS[cur.c]);
    $('iQ').textContent = t(cur.q); $('iHint').textContent = U.hint; $('iBar').style.width = Math.round(i / deck.length * 100) + '%';
    $('iAns').className = 'answer'; $('iAns').innerHTML = '<ul dir="auto">' + t(cur.a).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; $('iBtns').style.display = 'flex'; $('iShow').textContent = U.show;
    left = +$('iTime').value; $('iTimer').className = 'timer'; $('iTimer').textContent = fmt(left);
    tmr = setInterval(function () { left--; $('iTimer').textContent = fmt(Math.max(left, 0)); if (left <= 10) $('iTimer').classList.add('low'); if (left <= 0) stopTimer(); }, 1000);
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function pool(cats, lvl) {
    return BANK.filter(function (b) {
      if (cats.length && cats.indexOf(b.c) < 0) return false;
      if (lvl === '1') return b.l === 1;
      if (lvl === '2') return true;
      if (lvl === '3') return b.l === 2;
      return true;
    });
  }
  function start(p) { deck = shuffle(p).slice(0, 10); if (!deck.length) { $('iQ').textContent = U.none; return; } show(0); }
  function encSession() { try { return btoa(unescape(encodeURIComponent(JSON.stringify({ ids: deck.map(function (b) { return b.id; }), t: $('iTime').value })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); } catch (e) { return ''; } }
  function loadSession(s) {
    try {
      var o = JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
      var items = (o.ids || []).map(function (id) { return BANK.filter(function (b) { return b.id === id; })[0]; }).filter(Boolean);
      if (!items.length) return false;
      deck = items; if (o.t) $('iTime').value = o.t; show(0); return true;
    } catch (e) { return false; }
  }
  function feedback(txt) {
    var model = txt, wl = [], tips = [];
    try {
      var o = JSON.parse(txt.replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
      if (o && (o.model || o.weak)) { model = o.model || ''; wl = o.weak || []; tips = o.tips || []; }
    } catch (e) { }
    $('iFb').innerHTML = '<div class="ivf"><strong>' + U.modelT + '</strong><p>' + esc(model) + '</p>' +
      (wl.length ? '<strong>' + U.weakT + '</strong><ul>' + wl.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      (tips.length ? '<strong>' + U.tipsT + '</strong><ul>' + tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
  }
  root.addEventListener('click', function (e) {
    var id = e.target.id;
    if (id === 'iStart') {
      var c = $('iCat').value, l = $('iLvl').value;
      start(pool(c === 'all' ? [] : [c], l));
    }
    else if (id === 'iReview') { start(BANK.filter(function (b) { return weak.indexOf(b.id) > -1; })); }
    else if (id === 'iNext') { show(idx + 1); }
    else if (id === 'iShow') { var a = $('iAns'); a.classList.toggle('show'); e.target.textContent = a.classList.contains('show') ? U.hide : U.show; }
    else if (id === 'iGood') { weak = weak.filter(function (w) { return w !== cur.id; }); store('iv_weak', weak); renderWeak(); show(idx + 1); }
    else if (id === 'iWeak') { if (weak.indexOf(cur.id) < 0) weak.push(cur.id); store('iv_weak', weak); renderWeak(); show(idx + 1); }
    else if (id === 'iClearW') { weak = []; store('iv_weak', weak); renderWeak(); }
    else if (id === 'iShare') {
      var s = encSession(); if (!s) return;
      var link = location.origin + location.pathname + '#s=' + s;
      try { navigator.clipboard.writeText(link); e.target.textContent = U.shared; setTimeout(function () { e.target.textContent = U.share; }, 1600); } catch (x) { prompt(U.shareNote, link); }
      $('iShareMsg').textContent = U.shareNote;
    }
    else if (id === 'iAi') {
      if (!cur) { $('iAiMsg').textContent = U.aiNeed; return; }
      var ans = $('iMyAns').value.trim();
      if (ans.length < 15) { $('iAiMsg').textContent = U.aiShort; return; }
      aiCall({ task: 'interview_feedback', lang: LANG, q: t(cur.q), a: ans, level: $('iLvl').value, role: t(IV_CATS[cur.c]) }, e.target,
        function (txt) { feedback(txt); $('iAiMsg').textContent = U.aiNote; },
        function (m) { $('iAiMsg').textContent = m; });
    }
    else if (id === 'iRec') {
      if (rec && rec.state === 'recording') { stopRec(true); $('iRec').textContent = U.rec; return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { $('iAiMsg').textContent = U.recNo; return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
        stream = st; rec = new MediaRecorder(st); var chunks = [];
        rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
        rec.onstop = function () {
          var blob = new Blob(chunks, { type: 'audio/webm' });
          if (recUrl) URL.revokeObjectURL(recUrl);
          recUrl = URL.createObjectURL(blob);
          $('iRecBox').innerHTML = '<audio controls src="' + recUrl + '" style="width:100%;margin-top:8px"></audio><p class="hint">' + U.recNote + '</p>';
          $('iDel').hidden = false;
        };
        rec.start(); $('iRec').textContent = U.recStop;
      }).catch(function () { $('iAiMsg').textContent = U.recNo; });
    }
    else if (id === 'iDel') { stopRec(false); }
    else if (e.target.hasAttribute('data-role')) {
      var r = ROLES[e.target.getAttribute('data-role')];
      $('iCat').value = 'all'; $('iLvl').value = r.l; $('iTime').value = r.t;
      start(pool(r.c, r.l));
    }
  });
  root.addEventListener('change', function (e) {
    if (e.target.id === 'iLvl') {
      var v = $('iLvl').value;
      $('iTime').value = v === '1' ? '180' : v === '3' ? '90' : '120';
    }
  });
  renderWeak();
  var h = location.hash || '';
  if (h.indexOf('#s=') === 0) { if (loadSession(h.slice(3))) { } }
}

/* ====================================================== WORKSHEET & QUIZ GENERATOR */
var WS_UI = {
  ar: {
    subject: 'المادة', grade: 'الصف', topic: 'الموضوع', count: 'عدد الأسئلة', types: 'أنواع الأسئلة', diff: 'مستوى الصعوبة', diffL: { e: 'سهل: اختيار وصح/خطأ وأكمل الفراغ', m: 'متوسط: مزيج كل الأنواع', h: 'صعب: إجابة قصيرة وأكمل الفراغ' }, word: 'تنزيل Word', wordKey: 'تنزيل مفتاح الإجابة Word', wordNote: 'تنزيل Word يحفظ ورقة الطالب في ملف Word. وعند عرض مفتاح الإجابة يظهر زر منفصل لتنزيله في ملف آخر.',
    title: 'عنوان الورقة (اختياري)', teacher: 'اسم المعلم (اختياري)', school: 'اسم المدرسة (اختياري)',
    go: 'أنشئ الورقة', again: 'ورقة جديدة بنفس الإعدادات', print: 'طباعة / حفظ PDF', keyBtn: 'مفتاح الإجابة', keyHide: 'إخفاء المفتاح',
    formT: 'إعداد الورقة', note: 'الأسئلة تُبنى من بنك أسئلة مكتوب ومراجع لكل مادة وصف، ومن مولّد حسابي في الرياضيات. لا تُرسل بياناتك إلى أي خادم ولا يعمل هذا بذكاء اصطناعي.',
    name: 'الاسم', cls: 'الصف', date: 'التاريخ', sheet: 'ورقة عمل', keyT: 'مفتاح الإجابة', mark: 'الدرجة',
    instr: 'أجب عن الأسئلة التالية:', tfLabel: 'صح / خطأ', trueL: 'صح', falseL: 'خطأ', shortLines: 'الإجابة:',
    empty: 'اختر المادة والصف والموضوع ثم اضغط «أنشئ الورقة».',
    capNote: 'أقصى عدد متاح لهذا الموضوع: ', bankNote: 'سؤالًا في البنك', mixNote: 'الموضوع: كل مواضيع الصف',
    typeMix: 'مزيج', ok: 'تم إنشاء الورقة. راجعها ثم اطبعها.', noType: 'اختر نوعًا واحدًا على الأقل.',
    subj: { math: 'الرياضيات', science: 'العلوم', arabic: 'اللغة العربية', english: 'اللغة الإنجليزية', islamic: 'التربية الإسلامية', social: 'الدراسات الاجتماعية', computer: 'الحاسب وتقنية المعلومات' },
    gradeL: { a: 'الصفوف 1-4', b: 'الصفوف 5-8', c: 'الصفوف 9-12' },
    tType: { mcq: 'اختيار من متعدد', short: 'إجابة قصيرة', blank: 'أكمل الفراغ', tf: 'صح أو خطأ' },
    keyNote: 'مفتاح الإجابة للورقة نفسها. اطبعها منفصلة عن ورقة الطالب.',
    tt: 'ورقة عمل جاهزة للطباعة'
  },
  en: {
    subject: 'Subject', grade: 'Grade', topic: 'Topic', count: 'Number of questions', types: 'Question types', diff: 'Difficulty', diffL: { e: 'Easy: multiple choice, true/false, fill in the blank', m: 'Medium: mixed', h: 'Hard: short answer and fill in the blank' }, word: 'Download Word', wordKey: 'Download answer key (Word)', wordNote: 'Download Word saves the student sheet as a Word file. When the answer key is showing, a separate button downloads it as its own file.',
    title: 'Worksheet title (optional)', teacher: 'Teacher name (optional)', school: 'School name (optional)',
    go: 'Create worksheet', again: 'New worksheet, same settings', print: 'Print / Save PDF', keyBtn: 'Answer key', keyHide: 'Hide key',
    formT: 'Worksheet setup', note: 'Questions come from a written, checked bank for each subject and grade, plus a maths generator. Nothing is sent to a server and no AI is used.',
    name: 'Name', cls: 'Class', date: 'Date', sheet: 'Worksheet', keyT: 'Answer key', mark: 'Mark',
    instr: 'Answer the following questions:', tfLabel: 'True / False', trueL: 'True', falseL: 'False', shortLines: 'Answer:',
    empty: 'Pick a subject, grade and topic, then press "Create worksheet".',
    capNote: 'Maximum for this topic: ', bankNote: 'questions in the bank', mixNote: 'Topic: all topics for this grade',
    typeMix: 'Mixed', ok: 'Worksheet created. Check it, then print.', noType: 'Choose at least one question type.',
    subj: { math: 'Mathematics', science: 'Science', arabic: 'Arabic', english: 'English', islamic: 'Islamic studies', social: 'Social studies', computer: 'Computer science' },
    gradeL: { a: 'Grades 1-4', b: 'Grades 5-8', c: 'Grades 9-12' },
    tType: { mcq: 'Multiple choice', short: 'Short answer', blank: 'Fill in the blank', tf: 'True or false' },
    keyNote: 'Answer key for the same worksheet. Print it separately from the student sheet.',
    tt: 'Printable worksheet'
  }
};
var WS_SUBJECTS = { ar: ['math', 'science', 'arabic', 'english', 'islamic', 'social', 'computer'], en: ['math', 'science', 'english', 'islamic', 'social', 'computer'] };
var WS_GRADES = ['a', 'b', 'c'];
var WS_DIFF = { e: ['mcq', 'tf', 'blank'], m: ['mcq', 'short', 'blank', 'tf'], h: ['blank', 'short', 'mcq'] };
function uniqOpts(a) { var seen = {}, out = []; a.forEach(function (v) { var k = String(v); if (!seen[k]) { seen[k] = 1; out.push(v); } }); return out; }
function wsT(ar, en) { return LANG === 'en' ? en : ar; }
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pickOne(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
function frac(n, d) { var g = gcd(n, d); n = n / g; d = d / g; return d === 1 ? String(n) : n + '/' + d; }
function numOpts(ans, spread) {
  var out = [], guard = 0, s = new Set([String(ans)]);
  while (out.length < 3 && guard++ < 60) {
    var d = ans + (Math.random() < 0.5 ? -1 : 1) * pickOne(spread);
    if (!s.has(String(d)) && d !== ans && d >= 0) { s.add(String(d)); out.push(String(d)); }
  }
  while (out.length < 3) out.push(String(ans + out.length + 1));
  return out;
}
var WS_MATH = {
  a: {
    addsub: { ar: 'الجمع والطرح', en: 'Addition and subtraction', gen: function (lvl) {
      var R = lvl === 'e' ? [5, 20, 2, 9] : lvl === 'h' ? [120, 480, 40, 190] : [15, 89, 6, 40];
      var x = ri(R[0], R[1]), y = ri(R[2], R[3]), add = Math.random() < 0.5, a = add ? x + y : x - y;
      if (!add && x < y) { var t = x; x = y; y = t; a = x - y; }
      return { q: (LANG === 'en' ? (add ? 'Add: ' : 'Subtract: ') : (add ? 'اجمع: ' : 'اطرح: ')) + x + (add ? ' + ' : ' - ') + y,
        a: String(a), d: numOpts(a, [1, 2, 9, 10, 11]),
        blank: x + (add ? ' + ' : ' - ') + ' ___ = ' + a, bv: String(y) };
    } },
    muldiv: { ar: 'الضرب والقسمة', en: 'Multiplication and division', gen: function (lvl) {
      var R = lvl === 'e' ? [2, 6] : lvl === 'h' ? [7, 19] : [2, 12];
      var x = ri(R[0], R[1]), y = ri(R[0], R[1]), p = x * y, mul = Math.random() < 0.5;
      return { q: (LANG === 'en' ? (mul ? 'Multiply: ' : 'Divide: ') : (mul ? 'اضرب: ' : 'اقسم: ')) + (mul ? x + ' × ' + y : p + ' ÷ ' + y),
        a: String(mul ? p : x), d: mul ? numOpts(p, [1, 2, x, y, 10]) : [String(y + 1), String(y > 1 ? y - 1 : y + 2), String(y + 3)],
        blank: mul ? x + ' × ___ = ' + p : p + ' ÷ ___ = ' + x, bv: String(y) };
    } },
    place: { ar: 'الأعداد والمنازل', en: 'Place value', gen: function (lvl) {
      var n = lvl === 'h' ? ri(1024, 9876) : lvl === 'e' ? ri(102, 598) : ri(102, 987);
      var s = String(n), cand = [], k;
      for (k = 0; k < s.length; k++) { if (s[k] !== '0' && s.indexOf(s[k]) === s.lastIndexOf(s[k])) cand.push(k); }
      if (!cand.length) { for (k = 0; k < s.length; k++) { if (s[k] !== '0') cand.push(k); } }
      var i = cand.length ? pickOne(cand) : 0, d = +s[i], val = d * Math.pow(10, s.length - 1 - i);
      return { q: (LANG === 'en' ? 'What is the value of the digit ' + d + ' in ' + n + '?' : 'ما قيمة الرقم ' + d + ' في العدد ' + n + '؟'),
        a: String(val), d: [String(d), String(val * 10), String(val / 10)].filter(function (v) { return v !== String(val); }),
        blank: (LANG === 'en' ? 'In ' + n + ', the digit ' + d + ' is worth ___.' : 'في العدد ' + n + '، قيمة الرقم ' + d + ' تساوي ___') };
    } }
  },
  b: {
    fractions: { ar: 'الكسور والأعداد العشرية', en: 'Fractions and decimals', gen: function (lvl) {
      var d = pickOne([4, 6, 8, 10, 12]), a1 = ri(1, d - 2), a2 = ri(1, d - a1 - 1), n = a1 + a2;
      return { q: (LANG === 'en' ? 'Add: ' + a1 + '/' + d + ' + ' + a2 + '/' + d : 'اجمع: ' + a1 + '/' + d + ' + ' + a2 + '/' + d),
        a: frac(n, d), d: [frac(n, d * 2), frac(n + 1, d), String(n + '/' + (d + d))],
        blank: a1 + '/' + d + ' + ___ = ' + frac(n, d), bv: frac(a2, d) };
    } },
    percent: { ar: 'النسبة المئوية', en: 'Percentages', gen: function (lvl) {
      var P = lvl === 'e' ? [[10, 50], [20, 40, 60, 100]] : lvl === 'h' ? [[15, 30, 45, 60, 75], [80, 120, 160, 200, 240, 400]] : [[10, 20, 25, 50], [40, 60, 80, 120, 200, 240]];
      var p = pickOne(P[0]), base = pickOne(P[1]), a = base * p / 100;
      return { q: (LANG === 'en' ? 'Find ' + p + '% of ' + base : 'أوجد ' + p + '% من ' + base),
        a: String(a), d: numOpts(a, [1, 2, 5, 10, base / 10]),
        blank: (LANG === 'en' ? p + '% of ' + base + ' = ___.' : p + '% من ' + base + ' = ___') };
    } },
    area: { ar: 'المحيط والمساحة', en: 'Perimeter and area', gen: function (lvl) {
      var R = lvl === 'e' ? [2, 8, 2, 6] : lvl === 'h' ? [12, 40, 8, 25] : [4, 15, 3, 12];
      var l = ri(R[0], R[1]), w = ri(R[2], R[3]), area = Math.random() < 0.5;
      return { q: (LANG === 'en' ? (area ? 'Area of a rectangle ' : 'Perimeter of a rectangle ') : (area ? 'مساحة مستطيل طوله ' : 'محيط مستطيل طوله ')) + l + (LANG === 'en' ? ' by ' : ' وعرضه ') + w + (area ? (LANG === 'en' ? '?' : '؟') : (LANG === 'en' ? '?' : '؟')),
        a: String(area ? l * w : 2 * (l + w)), d: numOpts(area ? l * w : 2 * (l + w), [2, 4, 10, l, w]),
        blank: LANG === 'en' ? (area ? 'Area = ' + l + ' × ' + w + ' = ___' : 'Perimeter = 2 × (' + l + ' + ' + w + ') = ___') : (area ? 'المساحة = ' + l + ' × ' + w + ' = ___' : 'المحيط = 2 × (' + l + ' + ' + w + ') = ___') };
    } }
  },
  c: {
    linear: { ar: 'المعادلات الخطية', en: 'Linear equations', gen: function (lvl) {
      var a = ri(2, 9), x = ri(1, 9), b = ri(1, 20), c = a * x + b;
      return { q: (LANG === 'en' ? 'Solve for x: ' : 'حل المعادلة: ') + a + 'x + ' + b + ' = ' + c,
        a: 'x = ' + x, bv: String(x), d: [String(x + 1), String(c - b), String(x - 1)],
        blank: a + 'x + ' + b + ' = ' + c + (LANG === 'en' ? ', so x = ___.' : '، إذن x = ___') };
    } },
    quad: { ar: 'المعادلات التربيعية', en: 'Quadratic equations', gen: function (lvl) {
      var r1 = ri(1, 6), r2 = ri(1, 6); if (r1 === r2) r2 = r1 + 1;
      var b = -(r1 + r2), c = r1 * r2, bs = b === 0 ? '' : (b > 0 ? ' + ' + b : ' - ' + Math.abs(b));
      return { q: (LANG === 'en' ? 'Solve: ' : 'حل المعادلة: ') + 'x²' + bs + 'x + ' + c + ' = 0',
        a: 'x = ' + Math.min(r1, r2) + (LANG === 'en' ? ' or x = ' : ' أو x = ') + Math.max(r1, r2),
        d: [String(r1), Math.min(r1, r2 + 1) + (LANG === 'en' ? ' or ' : ' أو ') + Math.max(r1, r2 + 1), '-' + r1 + (LANG === 'en' ? ' or -' : ' أو -') + r2],
        blank: 'x²' + bs + 'x + ' + c + ' = 0' + (LANG === 'en' ? ', so x = ___' : '، إذن x = ___'),
        bv: Math.min(r1, r2) + (LANG === 'en' ? ' or ' : ' أو ') + Math.max(r1, r2) };
    } },
    geometry: { ar: 'فيثاغورس والهندسة', en: 'Pythagoras and geometry', gen: function (lvl) {
      var t = pickOne([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]);
      return { q: (LANG === 'en' ? 'A right triangle has legs ' + t[0] + ' cm and ' + t[1] + ' cm. Find the hypotenuse.' : 'مثلث قائم الزاوية طول ضلعيه ' + t[0] + ' سم و' + t[1] + ' سم. أوجد طول الوتر.'),
        a: t[2] + (LANG === 'en' ? ' cm' : ' سم'), d: [String(t[0] + t[1]), String(t[2] + 1), String(t[2] - 1)],
        blank: (LANG === 'en' ? t[0] + '² + ' + t[1] + '² = ___.' : t[0] + '² + ' + t[1] + '² = ___') };
    } }
  }
};

function initWorksheet() {
  var U = WS_UI[LANG];
  var D = window.WSDATA || { ar: { banks: {} }, en: { banks: {} } };
  var SUBJ = WS_SUBJECTS[LANG];
  var cfg = store('ws_cfg') || { subject: SUBJ[0], grade: 'b', topic: 'all', count: 10, diff: 'm', types: ['mcq', 'short', 'blank', 'tf'], title: '', teacher: '', school: '' };
  if (SUBJ.indexOf(cfg.subject) < 0) cfg.subject = SUBJ[0];
  if (WS_GRADES.indexOf(cfg.grade) < 0) cfg.grade = 'b';
  if (!WS_DIFF[cfg.diff]) cfg.diff = 'm';
  if (!cfg.types || !cfg.types.length) cfg.types = WS_DIFF[cfg.diff].slice();
  var questions = null, showKey = false;

  function bankOf(subject, grade) {
    var bl = subject === 'english' ? 'en' : LANG;
    var b = D[bl] && D[bl].banks && D[bl].banks[subject];
    return b && b[grade] ? b[grade] : null;
  }
  function topicList(subject, grade) {
    if (subject === 'math') { var m = WS_MATH[grade] || {}; return Object.keys(m).map(function (k) { return [k, m[k][LANG]]; }); }
    var b = bankOf(subject, grade); if (!b) return [];
    return Object.keys(b).map(function (k) { return [k, b[k].name]; });
  }
  function pool(subject, grade, topic, types) {
    var b = bankOf(subject, grade); if (!b) return [];
    var keys = topic === 'all' ? Object.keys(b) : [topic], out = [];
    keys.forEach(function (k) { if (b[k] && b[k].items) b[k].items.forEach(function (it) { var o = { t: it[0], q: it[1], a: it[2], d: it[3] || [] }; if (o.t === 'mcq') o.opts = shuffle(uniqOpts([o.a].concat(o.d))).slice(0, 4); out.push(o); }); });
    if (types && types.length) out = out.filter(function (x) { return types.indexOf(x.t) >= 0; });
    return out;
  }
  function allowed() { return WS_DIFF[cfg.diff]; }
  function typesNow() { var t = (cfg.types || []).filter(function (x) { return allowed().indexOf(x) >= 0; }); return t.length ? t : allowed().slice(); }
  function maxFor() {
    if (cfg.subject === 'math') return 40;
    return pool(cfg.subject, cfg.grade, cfg.topic, typesNow()).length;
  }
  function fromCore(core, ty) {
    var bv = core.bv !== undefined ? core.bv : core.a;
    if (ty === 'mcq') return { t: 'mcq', q: core.q, a: core.a, opts: shuffle(uniqOpts([core.a].concat(core.d || []))).slice(0, 4) };
    if (ty === 'blank') return { t: 'blank', q: core.blank, a: bv };
    if (ty === 'short') return { t: 'short', q: core.q, a: core.a };
    var wrong = (core.d && core.d[0]) || '?';
    var val = Math.random() < 0.5 ? bv : wrong;
    return { t: 'tf', q: String(core.blank).replace('___', val), a: String(val) === String(bv) ? 'true' : 'false' };
  }
  function build() {
    var types = typesNow(); if (!types.length) return null;
    var qs = [], n = Math.max(1, Math.min(cfg.count, maxFor()));
    if (cfg.subject === 'math') {
      var m = WS_MATH[cfg.grade] || {};
      var keys = (cfg.topic === 'all' ? Object.keys(m) : [cfg.topic]).filter(function (k) { return m[k]; });
      if (!keys.length) return null;
      var guard = 0, seen = {};
      while (qs.length < n && guard++ < n * 60) {
        var core = m[keys[qs.length % keys.length]].gen(cfg.diff);
        var item = fromCore(core, types[qs.length % types.length]);
        if (seen[core.q] && Object.keys(seen).length < 80) continue;
        seen[core.q] = 1; qs.push(item);
      }
    } else {
      var bank = pool(cfg.subject, cfg.grade, cfg.topic, types);
      if (!bank.length && cfg.topic !== 'all') bank = pool(cfg.subject, cfg.grade, 'all', types);
      qs = shuffle(bank).slice(0, n);
    }
    return qs;
  }
  function topicName() {
    if (cfg.topic === 'all') return U.subj[cfg.subject] + ' · ' + U.gradeL[cfg.grade];
    var list = topicList(cfg.subject, cfg.grade);
    for (var i = 0; i < list.length; i++) if (list[i][0] === cfg.topic) return list[i][1];
    return U.subj[cfg.subject];
  }
  function optHtml(q, i) {
    var letters = LANG === 'en' ? ['a', 'b', 'c', 'd'] : ['أ', 'ب', 'ج', 'د'];
    return '<div class="wsp-opts">' + q.opts.map(function (o, k) { return '<span><b>' + letters[k] + '</b> ' + esc(o) + '</span>'; }).join('') + '</div>';
  }
  function paperHtml() {
    var title = (cfg.title || topicName());
    var meta = [cfg.school, U.subj[cfg.subject], U.gradeL[cfg.grade]].filter(Boolean).join(' · ');
    var head = '<div class="wsp-head"><div class="wsp-title">' + esc(title) + '</div><div class="wsp-meta">' + esc(meta) + (cfg.teacher ? ' · ' + esc(cfg.teacher) : '') + '</div>' +
      '<div class="wsp-fields"><span>' + U.name + ': ______________________</span><span>' + U.cls + ': __________</span><span>' + U.date + ': __________</span><span>' + U.mark + ': ______</span></div></div>';
    var body = '<p class="wsp-instr">' + U.instr + '</p><ol class="wsp-q">' + questions.map(function (q) {
      var inner = '<div class="wsp-qt">' + esc(q.q) + '</div>';
      if (q.t === 'mcq') inner += optHtml(q);
      else if (q.t === 'tf') inner += '<div class="wsp-tf"><span>( ) ' + U.trueL + '</span><span>( ) ' + U.falseL + '</span></div>';
      else if (q.t === 'short') inner += '<div class="wsp-lines"><i></i><i></i></div>';
      else inner += '<div class="wsp-lines one"><i></i></div>';
      return '<li>' + inner + '</li>';
    }).join('') + '</ol>';
    var key = '';
    if (showKey) {
      key = '<div class="wsp-key"><div class="wsp-title">' + U.keyT + ' — ' + esc(title) + '</div><ol class="wsp-q">' + questions.map(function (q) {
        var ans = q.t === 'tf' ? (q.a === 'true' ? U.trueL : U.falseL) : q.a;
        if (q.t === 'mcq') { var letters = LANG === 'en' ? ['a', 'b', 'c', 'd'] : ['أ', 'ب', 'ج', 'د']; ans = '(' + letters[q.opts.indexOf(q.a)] + ') ' + q.a; }
        return '<li><div class="wsp-qt">' + esc(ans) + '</div></li>';
      }).join('') + '</ol><p class="wsp-note">' + U.keyNote + '</p></div>';
    }
    return '<div class="wsp" dir="' + (LANG === 'en' ? 'ltr' : 'rtl') + '">' + head + body + '</div>' + key;
  }
  function renderOut() {
    if (!questions) { $('wsOut').innerHTML = '<div class="notice">' + U.empty + '</div>'; return; }
    $('wsOut').innerHTML = paperHtml();
    $('wsKey').textContent = showKey ? U.keyHide : U.keyBtn;
    if ($('wsWordKey')) $('wsWordKey').style.display = showKey ? '' : 'none';
  }
  function fillTopic() {
    var list = topicList(cfg.subject, cfg.grade);
    if (cfg.topic !== 'all' && !list.some(function (x) { return x[0] === cfg.topic; })) cfg.topic = 'all';
    $('wsTopic').innerHTML = '<option value="all">' + U.mixNote + '</option>' + list.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === cfg.topic ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('');
    $('wsTopic').value = cfg.topic;
    fillCount();
  }
  function fillCount() {
    var max = maxFor(), opts = [5, 8, 10, 15, 20, 25, 30].filter(function (n) { return n <= max; });
    if (!opts.length) opts = [Math.max(1, max)];
    if (opts.indexOf(cfg.count) < 0) cfg.count = opts[Math.min(opts.length - 1, 1)];
    $('wsCount').innerHTML = opts.map(function (n) { return '<option value="' + n + '"' + (n === cfg.count ? ' selected' : '') + '>' + n + '</option>'; }).join('');
    $('wsCount').value = String(cfg.count);
    $('wsCap').textContent = cfg.subject === 'math' ? '' : U.capNote + max;
  }
  root.innerHTML = '<div class="panel active"><div class="cols"><div class="noprint">' +
    '<h3 class="h3s">' + U.formT + '</h3><div class="form-grid">' +
    field('wsSubj', U.subject, { type: 'select', options: SUBJ.map(function (s) { return [s, U.subj[s]]; }) }) +
    field('wsGrade', U.grade, { type: 'select', options: WS_GRADES.map(function (g) { return [g, U.gradeL[g]]; }) }) +
    field('wsDiff', U.diff, { type: 'select', options: [['e', U.diffL.e], ['m', U.diffL.m], ['h', U.diffL.h]] }) +
    field('wsTopic', U.topic, { type: 'select', options: [['all', U.mixNote]] }) +
    field('wsCount', U.count, { type: 'select', options: [[5, '5']], hint: '<span id="wsCap"></span>' }) +
    '<div class="field full"><label>' + U.types + '</label><div class="seg" id="wsTypes">' +
    ['mcq', 'short', 'blank', 'tf'].map(function (k) { return '<button type="button" data-ty="' + k + '"' + (cfg.types.indexOf(k) >= 0 ? ' class="on"' : '') + '>' + U.tType[k] + '</button>'; }).join('') + '</div></div>' +
    field('wsTitle', U.title, { full: true }) + field('wsTeacher', U.teacher) + field('wsSchool', U.school) +
    '</div><div class="actions"><button type="button" class="btn green" id="wsGo">' + U.go + '</button><button type="button" class="btn secondary" id="wsPrint">' + U.print + '</button><button type="button" class="btn secondary" id="wsWord">' + U.word + '</button><button type="button" class="btn secondary" id="wsWordKey" style="display:none">' + U.wordKey + '</button><button type="button" class="btn secondary" id="wsKey">' + U.keyBtn + '</button></div><p class="hint">' + U.wordNote + '</p>' +
    '<div class="notice" id="wsMsg">' + U.note + '</div></div>' +
    '<div><div class="noprint" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px"><h3 class="h3s" style="margin:0">' + U.tt + '</h3><button type="button" class="btn secondary noprint" id="wsAgain">' + U.again + '</button></div><div id="wsOut"></div></div></div></div>';

  $('wsSubj').value = cfg.subject; $('wsGrade').value = cfg.grade; $('wsDiff').value = cfg.diff;
  fillTopic();
  $('wsTitle').value = cfg.title || ''; $('wsTeacher').value = cfg.teacher || ''; $('wsSchool').value = cfg.school || '';
  renderOut();

  function syncTypes() { ['mcq', 'short', 'blank', 'tf'].forEach(function (k) { var b = root.querySelector('[data-ty="' + k + '"]'); if (b) b.classList.toggle('on', cfg.types.indexOf(k) >= 0); }); }
  function save() {
    cfg.title = $('wsTitle').value.trim(); cfg.teacher = $('wsTeacher').value.trim(); cfg.school = $('wsSchool').value.trim();
    store('ws_cfg', cfg);
  }
  function make() {
    save();
    if (!cfg.types.length) { $('wsMsg').textContent = U.noType; return; }
    questions = build();
    showKey = false;
    $('wsMsg').textContent = questions && questions.length ? U.ok : U.empty;
    renderOut();
  }
  root.addEventListener('change', function (e) {
    var id = e.target.id;
    if (id === 'wsSubj') { cfg.subject = e.target.value; cfg.topic = 'all'; fillTopic(); save(); }
    else if (id === 'wsGrade') { cfg.grade = e.target.value; cfg.topic = 'all'; fillTopic(); save(); }
    else if (id === 'wsTopic') { cfg.topic = e.target.value; fillCount(); save(); }
    else if (id === 'wsDiff') { cfg.diff = e.target.value; cfg.types = allowed().slice(); syncTypes(); fillCount(); save(); }
    else if (id === 'wsCount') { cfg.count = +e.target.value || Math.min(10, maxFor()) || 5; save(); }
  });
  function docHead(title) {
    var meta = [cfg.school, U.subj[cfg.subject], U.gradeL[cfg.grade]].filter(Boolean).join(' · ');
    return '<h1>' + esc(title) + '</h1><p>' + esc(meta) + (cfg.teacher ? ' · ' + esc(cfg.teacher) : '') + '</p>' +
      '<p>' + U.name + ': ____________________ &nbsp; ' + U.cls + ': ____________ &nbsp; ' + U.date + ': ____________ &nbsp; ' + U.mark + ': ______</p>';
  }
  function docBody(withAnswers) {
    var title = cfg.title || topicName();
    var letters = LANG === 'en' ? ['a', 'b', 'c', 'd'] : ['أ', 'ب', 'ج', 'د'];
    var out = docHead(withAnswers ? U.keyT + ' — ' + title : title);
    out += '<p><b>' + (withAnswers ? U.keyT : U.instr) + '</b></p><ol>';
    questions.forEach(function (q) {
      var ans = q.t === 'tf' ? (q.a === 'true' ? U.trueL : U.falseL) : q.a;
      if (withAnswers) {
        if (q.t === 'mcq') ans = '(' + letters[q.opts.indexOf(q.a)] + ') ' + q.a;
        return out += '<li>' + esc(q.q) + '<br><b>' + esc(ans) + '</b></li>';
      }
      var line = '<li>' + esc(q.q);
      if (q.t === 'mcq') line += '<br>' + q.opts.map(function (o, k) { return '<b>' + letters[k] + '</b>) ' + esc(o); }).join(' &nbsp;&nbsp; ');
      else if (q.t === 'tf') line += '<br>( ) ' + U.trueL + ' &nbsp;&nbsp;&nbsp; ( ) ' + U.falseL;
      else line += '<br>______________________________________________';
      return out += line + '</li>';
    });
    out += '</ol>';
    if (withAnswers) out += '<p>' + U.keyNote + '</p>';
    return out;
  }
  function wordBase() { return (cfg.title || topicName()).replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'worksheet'; }
  function wordOut() {
    if (!questions) return;
    downloadDoc(wordBase() + '.doc', docBody(false), LANG === 'en' ? 'ltr' : 'rtl');
    $('wsMsg').textContent = U.ok;
  }
  function wordKeyOut() {
    if (!questions) return;
    downloadDoc(wordBase() + '-key.doc', docBody(true), LANG === 'en' ? 'ltr' : 'rtl');
  }
  root.addEventListener('click', function (e) {
    var ty = e.target.getAttribute && e.target.getAttribute('data-ty');
    if (ty) {
      var i = cfg.types.indexOf(ty);
      if (i >= 0) cfg.types.splice(i, 1); else cfg.types.push(ty);
      e.target.classList.toggle('on', cfg.types.indexOf(ty) >= 0);
      fillCount(); save();
      return;
    }
    var id = e.target.id;
    if (id === 'wsGo' || id === 'wsAgain') make();
    else if (id === 'wsPrint') { if (!questions) make(); window.print(); }
    else if (id === 'wsWord') { if (!questions) make(); wordOut(); }
    else if (id === 'wsWordKey') { if (!questions) make(); wordKeyOut(); }
    else if (id === 'wsKey') { if (!questions) make(); showKey = !showKey; renderOut(); }
  });
}

/* ====================================================== CV MATCHER */
var MT_UI = {
  ar: {
    t: 'ارفع سيرتك أو الصق نصها', file: 'اختر ملف السيرة (PDF أو DOCX أو TXT)', or: 'أو الصق نص السيرة هنا',
    ph: 'الصق هنا نص سيرتك الذاتية…', go: 'حلّل سيرتي وطابقها مع الوظائف', sample: 'تجربة بمثال', clear: 'مسح',
    note: 'كل شيء يحدث داخل متصفحك: الملف لا يُرفع إلى أي خادم ولا يُخزَّن، ويُنسى بمجرد إغلاق الصفحة. المطابقة تُقارن نص سيرتك ببيانات الوظائف المنشورة على الموقع.',
    read: 'جارٍ قراءة الملف…', parse: 'جارٍ تحليل السيرة…', jobs: 'جارٍ تحميل الوظائف المفتوحة…', scoring: 'جارٍ المطابقة…',
    noFile: 'لم نتمكن من قراءة هذا الملف. جرّب ملف PDF نصي أو DOCX، أو الصق النص.',
    scan: 'الملف يبدو صورة ممسوحة بلا نص قابل للقراءة. افتحه وانسخ نصه ثم الصقه هنا.',
    empty: 'لم نجد نصًا كافيًا. الصق نص السيرة (لا يقل عن بضعة أسطر).',
    wrongType: 'نقبل ملفات PDF أو DOCX أو TXT فقط. حوّل الملف أو الصق نص السيرة هنا.',
    extract: 'ما فهمناه من سيرتك — صحّحه إن أخطأ', years: 'سنوات الخبرة', degree: 'المؤهل',
    subj: 'المواد التي تدرّسها', cur: 'المناهج التي عملت بها', lvl: 'المراحل', extra: 'مؤشرات أخرى',
    ielts: 'شهادة لغة (IELTS/TOEFL)', licence: 'ترخيص أو تصديق مهني', none: 'لم يُذكر',
    res: 'أنسب الوظائف المفتوحة لسيرتك', resN: 'وظيفة مفتوحة على الموقع', noneRes: 'لم نجد وظيفة قريبة من ملفك الآن. جرّب إضافة مواد أخرى أو أزل فلتر البلد، أو تصفح كل الوظائف.',
    gaps: 'أهم ما ينقصك في السيرة', gapNone: 'لا شيء واضحًا ينقصك مقارنة بالوظائف المطابقة.',
    match: 'تطابق', why: 'لماذا', open: 'افتح الوظيفة ←', dl: 'آخر موعد', noDl: 'الموعد غير معلن', country: 'البلد',
    all: 'كل البلدان', disc: 'نسبة التطابق مبنية على نص سيرتك وبيانات الإعلانات المنشورة، وهي مؤشر للإرشاد لا حكم على القبول. راجع شروط كل إعلان من مصدره الرسمي.',
    degrees: [['', 'غير محدد'], ['2', 'بكالوريوس / دبلوم'], ['3', 'ماجستير'], ['4', 'دكتوراه']],
    gapCur: 'وظائف من الأنسب لك تذكر منهجًا غير مذكور في سيرتك:',
    gapExp: 'أعلى الوظائف المطابقة تطلب خبرة', gapExp2: 'سنوات ولديك', gapExp3: 'سنة.',
    gapIelts: 'وظائف مطابقة تذكر شهادة لغة (IELTS/TOEFL) وسيرتك لا تذكرها.',
    gapLicence: 'وظائف مطابقة تذكر ترخيصًا أو تصديقًا مهنيًا، ولم نجد ذلك في سيرتك.',
    gapSubj: 'لم نتعرف على مادة تدريس واضحة في سيرتك، وهذا أهم عامل في المطابقة. اكتب المادة صراحة.',
    noLicenceNote: 'الترخيص يُطلب في الخليج غالبًا، راجع شروط الإعلان.'
  },
  en: {
    t: 'Upload your CV or paste its text', file: 'Choose your CV file (PDF, DOCX or TXT)', or: 'Or paste your CV text here',
    ph: 'Paste your CV text here…', go: 'Analyse my CV and match it', sample: 'Try a sample', clear: 'Clear',
    note: 'Everything happens in your browser: the file is never uploaded and never stored, and it is forgotten when you close the page. Matching compares your CV text with the listings published on the site.',
    read: 'Reading the file…', parse: 'Reading your CV…', jobs: 'Loading open jobs…', scoring: 'Matching…',
    noFile: 'We could not read this file. Try a text PDF or DOCX, or paste the text.',
    scan: 'This file looks like a scan with no readable text. Open it, copy the text and paste it here.',
    empty: 'No usable text found. Paste the CV text (a few lines at least).',
    wrongType: 'We accept PDF, DOCX or TXT files only. Convert the file or paste the CV text here.',
    extract: 'What we read from your CV — correct anything wrong', years: 'Years of experience', degree: 'Qualification',
    subj: 'Subjects you teach', cur: 'Curricula you have worked with', lvl: 'Levels', extra: 'Other signals',
    ielts: 'Language certificate (IELTS/TOEFL)', licence: 'Teaching licence or attestation', none: 'Not stated',
    res: 'Open jobs that fit your CV best', resN: 'open jobs on the site', noneRes: 'No close match right now. Try adding another subject, removing the country filter, or browsing all jobs.',
    gaps: 'What your CV is missing most', gapNone: 'Nothing obvious missing compared with the matched jobs.',
    match: 'match', why: 'Why', open: 'Open the job →', dl: 'Deadline', noDl: 'No deadline stated', country: 'Country',
    all: 'All countries', disc: 'The match percentage is based on your CV text and the published advert data. It is guidance, not a decision on your application. Check each advert on its official source.',
    degrees: [['', 'Not stated'], ['2', "Bachelor's / diploma"], ['3', "Master's"], ['4', 'Doctorate']],
    gapCur: 'Jobs that fit you mention a curriculum your CV does not:',
    gapExp: 'The strongest matches ask for', gapExp2: 'years of experience and yours is', gapExp3: 'years.',
    gapIelts: 'Matched jobs mention a language certificate (IELTS/TOEFL) and your CV does not.',
    gapLicence: 'Matched jobs mention a teaching licence or attestation, which we did not find in your CV.',
    gapSubj: 'We could not find a clear teaching subject in your CV, and that is the biggest factor in matching. State the subject explicitly.',
    noLicenceNote: 'A licence is often required in the Gulf; check the advert terms.'
  }
};
/* Arabic is matched on a normalised copy: hamza forms folded, ta-marbuta to ha, alef-maqsura to ya,
   diacritics dropped. The patterns below are written in that normalised form. */
function mtNorm(v) {
  return String(v == null ? '' : v).toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
}
/* canonical subjects: k = key, re = detector over job title + specialty + CV text */
var MT_SUBJ = [
  { k: 'math', re: /رياضيات|رياضه|حساب|mathemat|maths|\bmath\b/i },
  { k: 'english', re: /اللغه الانجليزيه|انجليزي|انجليزيه|english|efl|esl|tesol/i },
  { k: 'arabic', re: /اللغه العربيه|عربي|عربيه|arabic/i },
  { k: 'science', re: /العلوم|علوم|science/i },
  { k: 'physics', re: /فيزياء|physics/i },
  { k: 'chemistry', re: /كيمياء|chemistry/i },
  { k: 'biology', re: /احياء|أحياء|biology/i },
  { k: 'social', re: /الدراسات الاجتماعيه|اجتماعيات|تاريخ|جغرافيا|social studies|history|geograph/i },
  { k: 'ict', re: /الحاسب|حاسوب|تقنيه المعلومات|ict|computer|computing|information technology/i },
  { k: 'art', re: /الفنون|فنون|التربيه الفنيه|\bart\b|design/i },
  { k: 'music', re: /الموسيقي|موسيقي|music/i },
  { k: 'pe', re: /التربيه البدنيه|بدنيه|physical education|\bpe\b/i },
  { k: 'sen', re: /الاحتياجات الخاصه|دعم التعلم|التربيه الخاصه|special needs|\bsen\b|inclusion|learning support/i },
  { k: 'leadership', re: /القياده|الاداره المدرسيه|مدير المدرسه|نائب المدير|headteacher|principal|vice principal|coordinator|leadership/i },
  { k: 'kg', re: /رياض الاطفال|روضه|kindergarten|early years|nursery|eyfs/i },
  { k: 'islamic', re: /التربيه الاسلاميه|اسلاميه|اسلامي|islamic/i },
  { k: 'psych', re: /الارشاد|علم النفس|counsel|psycholog/i },
  { k: 'french', re: /الفرنسيه|فرنسي|french/i },
  { k: 'primary', re: /ابتدائي|primary|elementary/i },
  { k: 'secondary', re: /ثانوي|secondary|high school|اعدادي|preparatory/i }
];
var MT_SUBJ_L = {
  math: { ar: 'الرياضيات', en: 'Maths' }, english: { ar: 'اللغة الإنجليزية', en: 'English' }, arabic: { ar: 'اللغة العربية', en: 'Arabic' },
  science: { ar: 'العلوم', en: 'Science' }, physics: { ar: 'الفيزياء', en: 'Physics' }, chemistry: { ar: 'الكيمياء', en: 'Chemistry' },
  biology: { ar: 'الأحياء', en: 'Biology' }, social: { ar: 'الدراسات الاجتماعية', en: 'Social studies' }, ict: { ar: 'الحاسب', en: 'Computing' },
  art: { ar: 'الفنون', en: 'Art' }, music: { ar: 'الموسيقى', en: 'Music' }, pe: { ar: 'التربية البدنية', en: 'PE' },
  sen: { ar: 'دعم التعلم', en: 'Learning support' }, leadership: { ar: 'القيادة والإدارة', en: 'Leadership' }, kg: { ar: 'رياض الأطفال', en: 'Early years' },
  islamic: { ar: 'التربية الإسلامية', en: 'Islamic studies' }, psych: { ar: 'الإرشاد', en: 'Counselling' }, french: { ar: 'الفرنسية', en: 'French' },
  primary: { ar: 'المرحلة الابتدائية', en: 'Primary' }, secondary: { ar: 'المرحلة الثانوية', en: 'Secondary' }
};
var MT_CUR = [
  { k: 'british', re: /بريطاني|بريطانيا|كامبريدج|igcse|gcse|a[- ]level|british|cambridge|national curriculum|ks[1-5]\b/i, ar: 'بريطاني', en: 'British' },
  { k: 'american', re: /امريكي|american|common core|\bap\b|\bsat\b/i, ar: 'أمريكي', en: 'American' },
  { k: 'ib', re: /\bib\b|baccalaureate|pyp|myp|\bdp\b|البكالوريا الدوليه/i, ar: 'IB', en: 'IB' },
  { k: 'national', re: /المنهج الوطني|منهج وطني|وزاري|national curriculum of|قطري|مصري|سعودي/i, ar: 'وطني', en: 'National' }
];
function mtFind(list, text) { var s = mtNorm(text), out = []; list.forEach(function (x) { if (x.re.test(s)) out.push(x.k); }); return out; }
function mtAr2En(s) { return String(s || '').replace(/[\u0660-\u0669]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 1584); }); }
var MT_WORDS = { 'واحده': 1, 'سنتان': 2, 'سنتين': 2, 'اثنتان': 2, 'اثنين': 2, 'ثلاث': 3, 'ثلاثه': 3, 'اربع': 4, 'اربعه': 4, 'خمس': 5, 'خمسه': 5, 'ست': 6, 'سته': 6, 'سبع': 7, 'سبعه': 7, 'ثمان': 8, 'ثماني': 8, 'ثمانيه': 8, 'تسع': 9, 'تسعه': 9, 'عشر': 10, 'عشره': 10 };
function mtYears(text) {
  var t = mtAr2En(text), best = 0, m;
  var words = mtNorm(t).split(/[^\p{L}]+/u);
  var wi = words.indexOf('سنوات') > -1 ? words.indexOf('سنوات') : words.indexOf('سنين');
  if (wi > 0 && MT_WORDS[words[wi - 1]]) best = MT_WORDS[words[wi - 1]];
  var wj = words.indexOf('خبره');
  if (wj > -1 && words[wj + 1] && MT_WORDS[words[wj + 1]] && MT_WORDS[words[wj + 1]] > best) best = MT_WORDS[words[wj + 1]];
  var re1 = /(\d{1,2})\s*(?:\+)?\s*(?:سنوات|سنه|سنة|أعوام|اعوام|عام|years?|yrs?)/gi;
  while ((m = re1.exec(t))) { var n = +m[1]; if (n > 0 && n < 45 && n > best) best = n; }
  var total = 0;
  var re2 = /(19\d{2}|20\d{2})\s*(?:-|–|—|to|حتى|الى|إلى)\s*(19\d{2}|20\d{2}|present|now|current|الآن|الان|حاليا|حاليًا|حتى الآن)/gi;
  while ((m = re2.exec(t))) {
    var a = +m[1], b = /^\d{4}$/.test(m[2]) ? +m[2] : new Date().getFullYear();
    if (b >= a && b - a < 45) total += (b - a);
  }
  if (total > best && total < 45) best = total;
  return best;
}
function parseCv(text) {
  var t = mtNorm(String(text || '').replace(/\s+/g, ' '));
  var deg = /دكتوراه|phd|doctorate|edd/i.test(t) ? '4' : /ماجستير|master|msc|\bma\b|mba/i.test(t) ? '3' : /بكالوريوس|بكالريوس|ليسانس|bachelor|bsc|\bba\b|bed|دبلوم|diploma/i.test(t) ? '2' : '';
  var out = {
    years: mtYears(t), degree: deg,
    subj: mtFind(MT_SUBJ, t), cur: mtFind(MT_CUR, t),
    lvl: mtFind(MT_SUBJ.filter(function (x) { return x.k === 'primary' || x.k === 'secondary' || x.k === 'kg'; }), t),
    ielts: /ielts|toefl|شهاده اللغه|اختبار اللغه/i.test(t),
    licence: /ترخيص|رخصه|تصديق|license|licence|attestation|qts|pgce|khda|adek/i.test(t)
  };
  return out;
}
function initMatch() {
  var U = MT_UI[LANG];
  var jobs = null, state = null, rows = [];
  root.innerHTML = '<div class="panel active">' +
    '<div class="panel-head"><h2>' + U.t + '</h2><p>' + U.note + '</p></div>' +
    '<div class="cols"><div class="noprint">' +
      '<div class="field"><label for="mtFile">' + U.file + '</label><input id="mtFile" type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"></div>' +
      '<p class="hint">' + U.or + '</p>' +
      '<div class="field"><textarea id="mtText" placeholder="' + esc(U.ph) + '" style="min-height:190px"></textarea></div>' +
      '<div class="actions"><button class="btn" id="mtGo" type="button">' + U.go + '</button><button class="btn secondary" id="mtSample" type="button">' + U.sample + '</button><button class="btn secondary" id="mtClear" type="button">' + U.clear + '</button></div>' +
      '<p class="hint" id="mtMsg" role="status"></p>' +
      '<div class="field"><label for="mtCountry">' + U.country + '</label><select id="mtCountry"><option value="">' + U.all + '</option><option value="uae">الإمارات / UAE</option><option value="qatar">قطر / Qatar</option><option value="saudi">السعودية / Saudi Arabia</option><option value="kuwait">الكويت / Kuwait</option><option value="oman">عمان / Oman</option><option value="bahrain">البحرين / Bahrain</option><option value="egypt">مصر / Egypt</option></select></div>' +
    '</div><div><div id="mtExtract"></div><div id="mtOut"></div></div></div></div>';

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = function () { res(); }; s.onerror = function () { rej(new Error(src)); };
      document.head.appendChild(s);
    });
  }
  function readPdf(buf) {
    /* Arabic PDFs printed from a browser store one glyph per item in visual order, which comes out
       reversed and in presentation forms. Group items by line, read the line right-to-left when it is
       made of those glyphs, and normalise the forms back to ordinary letters. */
    var PRES = /[\uFB50-\uFDFF\uFE70-\uFEFF]/;
    function itemsToText(items) {
      var lines = {};
      items.forEach(function (it) {
        if (!it.str) return;
        var y = Math.round(it.transform[5]);
        (lines[y] = lines[y] || []).push(it);
      });
      return Object.keys(lines).sort(function (a, b) { return b - a; }).map(function (y) {
        var arr = lines[y].slice().sort(function (a, b) { return a.transform[4] - b.transform[4]; });
        var pres = arr.filter(function (i) { return PRES.test(i.str); }).length;
        var seq = pres > arr.length / 2 ? arr.slice().reverse() : arr;
        var out = '';
        seq.forEach(function (it) {
          var s = String(it.str);
          if (PRES.test(s)) s = s.split('').reverse().join('').normalize('NFKC');
          else s = s.normalize('NFKC');
          out += s;
        });
        return out.replace(/\s+/g, ' ').trim();
      }).join('\n');
    }
    if (window.pdfjsLib) return run();
    return loadScript('/services/vendor/pdf.min.js').then(function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = '/services/vendor/pdf.worker.min.js';
      return run();
    });
    function run() {
      var task = window.pdfjsLib.getDocument({ data: new Uint8Array(buf) });
      return task.promise.then(function (pdf) {
        var out = [];
        var chain = Promise.resolve();
        for (var i = 1; i <= pdf.numPages && i <= 12; i++) {
          (function (p) { chain = chain.then(function () { return pdf.getPage(p).then(function (pg) { return pg.getTextContent(); }).then(function (c) { out.push(itemsToText(c.items)); }); }); })(i);
        }
        return chain.then(function () { return out.join('\n'); });
      });
    }
  }
  function readDocx(buf) {
    var ready = window.mammoth ? Promise.resolve() : loadScript('/services/vendor/mammoth.browser.min.js');
    return ready.then(function () { return window.mammoth.extractRawText({ arrayBuffer: buf }); }).then(function (r) { return r.value || ''; });
  }
  function readFile(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onerror = function () { rej(fr.error); };
      fr.onload = function () {
        var buf = fr.result;
        var name = (file.name || '').toLowerCase();
        var p = /\.pdf$/.test(name) || file.type === 'application/pdf' ? readPdf(buf)
          : /\.docx$/.test(name) || /officedocument/.test(file.type) ? readDocx(buf)
            : Promise.resolve(typeof buf === 'string' ? buf : new TextDecoder().decode(buf));
        p.then(res, rej);
      };
      if (/\.pdf$/.test((file.name || '').toLowerCase()) || /\.docx$/.test((file.name || '').toLowerCase()) || /officedocument/.test(file.type)) fr.readAsArrayBuffer(file);
      else fr.readAsText(file);
    });
  }
  function jobRows() {
    if (rows.length) return Promise.resolve(rows);
    // The hand-added adverts live in /data/jobs-extra.json (ids from 900001) and are merged into the
    // snapshot by the build, not written into /data/jobs.json. Read both, so the tracker can pick a
    // listing whose page exists but whose row is not in the snapshot.
    return Promise.all([
      fetch('/data/jobs.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
      fetch('/data/jobs-extra.json').then(function (r) { return r.ok ? r.json() : { rows: [] }; }).catch(function () { return { rows: [] }; })
    ]).then(function (files) {
      var seen = {}, all = [];
      files.forEach(function (file) {
        (((file || {}).rows) || []).forEach(function (x) { if (x && !seen[String(x.id)]) { seen[String(x.id)] = 1; all.push(x); } });
      });
      var today = new Date(); today = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
      rows = all.filter(function (x) { var dl = String(x.deadline || '').slice(0, 10); return !dl || dl >= today; });
      return rows;
    });
  }
  function decodeMeta(desc) {
    var m = String(desc || '').match(/<!--TG_JOB_META:([A-Za-z0-9+/=]+)-->/);
    if (!m) return {};
    try { return JSON.parse(decodeURIComponent(escape(atob(m[1])))); } catch (e) { try { return JSON.parse(atob(m[1])); } catch (e2) { return {}; } }
  }
  function classify(row) {
    var meta = decodeMeta(row.description) || {};
    var head = [row.title, meta.specialty].join(' ');
    var body = [row.title, meta.specialty, row.requirements, row.description].join(' ');
    var cur = '';
    MT_CUR.forEach(function (c) { if (!cur && c.re.test(String(meta.curriculum || '') + ' ' + String(row.requirements || '') + ' ' + String(row.description || ''))) cur = c.k; });
    var expm = String(row.requirements || ' ' + row.description || '').match(/(\d{1,2})\s*(?:\+)?\s*(?:سنوات|سنة|years?)/i);
    return {
      id: row.id, title: row.title || '', company: row.company || '', loc: row.location || '',
      deadline: String(row.deadline || '').slice(0, 10),
      subj: mtFind(MT_SUBJ, head), bodySubj: mtFind(MT_SUBJ, body),
      lvl: mtFind(MT_SUBJ.filter(function (x) { return x.k === 'primary' || x.k === 'secondary' || x.k === 'kg'; }), head),
      cur: cur, needYears: expm ? +expm[1] : 0,
      needIelts: /ielts|toefl/i.test(body), needLicence: /ترخيص|رخصة|license|licence|qts|pgce/i.test(body)
    };
  }
  function countryOf(loc) {
    var s = String(loc || '');
    if (/الإمارات|الامارات|uae|emirates|دبي|أبوظبي|ابوظبي|الشارقة|عجمان|رأس الخيمة/i.test(s)) return 'uae';
    if (/قطر|qatar|الدوحة|الدوحه/i.test(s)) return 'qatar';
    if (/السعودية|saudi|الرياض|جدة|جده|الدمام|مكة|المدينة/i.test(s)) return 'saudi';
    if (/الكويت|kuwait/i.test(s)) return 'kuwait';
    if (/عمان|عُمان|oman|مسقط/i.test(s)) return 'oman';
    if (/البحرين|bahrain|المنامة/i.test(s)) return 'bahrain';
    if (/مصر|egypt|القاهرة|القاهره|الجيزة/i.test(s)) return 'egypt';
    return '';
  }
  function label(list, lang) { return list.map(function (k) { return MT_SUBJ_L[k] ? MT_SUBJ_L[k][lang] : k; }); }
  function renderExtract() {
    if (!state) { $('mtExtract').innerHTML = ''; return; }
    var chips = function (kind, keys, all) {
      return '<div class="chips">' + all.map(function (k) {
        var on = keys.indexOf(k) > -1;
        return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-mk="' + kind + '" data-mv="' + k + '">' + esc(MT_SUBJ_L[k][LANG]) + '</button>';
      }).join('') + '</div>';
    };
    var curAll = MT_CUR.map(function (c) { return c.k; });
    $('mtExtract').innerHTML = '<div class="seo" style="padding:16px;margin:0 0 14px">' +
      '<strong>' + U.extract + '</strong>' +
      '<div class="form-grid" style="margin-top:10px">' +
        field('mtYears', U.years, { type: 'number' }) + field('mtDegree', U.degree, { type: 'select', options: U.degrees }) +
      '</div>' +
      '<h3 class="h3s">' + U.subj + '</h3>' + chips('subj', state.subj, MT_SUBJ.map(function (x) { return x.k; }).filter(function (k) { return k !== 'primary' && k !== 'secondary' && k !== 'kg'; })) +
      '<h3 class="h3s">' + U.cur + '</h3><div class="chips">' + curAll.map(function (k) {
        var c = MT_CUR.filter(function (x) { return x.k === k; })[0];
        return '<button type="button" class="chip' + (state.cur.indexOf(k) > -1 ? ' on' : '') + '" data-mk="cur" data-mv="' + k + '">' + esc(c[LANG]) + '</button>';
      }).join('') + '</div>' +
      '<h3 class="h3s">' + U.lvl + '</h3>' + chips('lvl', state.lvl, ['primary', 'secondary', 'kg']) +
      '<h3 class="h3s">' + U.extra + '</h3><div class="chips">' +
        '<button type="button" class="chip' + (state.ielts ? ' on' : '') + '" data-mk="ielts">' + U.ielts + '</button>' +
        '<button type="button" class="chip' + (state.licence ? ' on' : '') + '" data-mk="licence">' + U.licence + '</button>' +
      '</div></div>';
    $('mtYears').value = state.years || '';
    $('mtDegree').value = state.degree || '';
  }
  function score(cv, j) {
    /* weights always total 100; a field the advert does not state scores 0.5 (neutral) so that an
       advert with only a subject cannot read as a perfect match */
    var pts = 0, why = [];
    var jsub = j.subj.filter(function (k) { return k !== 'primary' && k !== 'secondary' && k !== 'kg'; });
    var csub = cv.subj.filter(function (k) { return k !== 'primary' && k !== 'secondary' && k !== 'kg'; });
    var hit = jsub.filter(function (k) { return csub.indexOf(k) > -1; });
    if (!hit.length && csub.indexOf('science') > -1 && jsub.some(function (k) { return k === 'physics' || k === 'chemistry' || k === 'biology'; })) hit = jsub.filter(function (k) { return k === 'physics' || k === 'chemistry' || k === 'biology'; });
    if (!hit.length) return null;
    pts += 45; why.push(label(hit.slice(0, 2), LANG).join(' · '));
    var lhit = j.lvl.filter(function (k) { return cv.lvl.indexOf(k) > -1; });
    if (!j.lvl.length || !cv.lvl.length) pts += 5;
    else if (lhit.length) { pts += 10; why.push(label(lhit.slice(0, 1), LANG)[0]); }
    if (!j.cur) pts += 7.5;
    else if (cv.cur.indexOf(j.cur) > -1) { pts += 15; why.push(MT_CUR.filter(function (c) { return c.k === j.cur; })[0][LANG]); }
    if (!j.needYears) pts += 10;
    else if ((+cv.years || 0) >= j.needYears) { pts += 20; why.push((LANG === 'ar' ? 'خبرة ' : '') + j.needYears + (LANG === 'ar' ? ' سنوات+' : '+ years')); }
    if (!j.needIelts) pts += 5;
    else if (cv.ielts) { pts += 10; why.push('IELTS/TOEFL'); }
    return { pct: Math.round(pts), why: why };
  }
  function runMatch() {
    var U2 = MT_UI[LANG];
    if (!state) return;
    var ctry = $('mtCountry').value;
    $('mtOut').innerHTML = '<div class="notice">' + U2.scoring + '</div>';
    jobRows().then(function (all) {
      jobs = all.map(classify);
      var res = [];
      jobs.forEach(function (j) {
        if (ctry && countryOf(j.loc) !== ctry) return;
        var s = score(state, j);
        if (s && s.pct >= 35) res.push({ j: j, s: s });
      });
      res.sort(function (a, b) { return b.s.pct - a.s.pct || (a.j.deadline || '9999').localeCompare(b.j.deadline || '9999'); });
      var top = res.slice(0, 5);
      var out = '<h3 class="h3s">' + U2.res + '</h3>';
      if (!top.length) out += '<div class="notice">' + U2.noneRes + '</div>';
      else {
        out += '<div class="results">' + top.map(function (x) {
          var j = x.j;
          return '<article class="result-card"><div class="mt-bar"><i style="width:' + x.s.pct + '%"></i></div>' +
            '<h3>' + esc(j.title) + '</h3><div class="meta"><span class="badge">' + U2.match + ' ' + x.s.pct + '%</span>' +
            (j.cur ? '<span class="badge gray">' + esc(MT_CUR.filter(function (c) { return c.k === j.cur; })[0][LANG]) + '</span>' : '') +
            '<span class="badge gray">' + (j.deadline ? U2.dl + ': ' + esc(j.deadline) : U2.noDl) + '</span></div>' +
            '<p>' + esc(j.company) + ' · ' + esc(j.loc) + '</p>' +
            (x.s.why.length ? '<p class="hint">' + U2.why + ': ' + esc(x.s.why.join(' · ')) + '</p>' : '') +
            '<a href="/job/' + encodeURIComponent(String(j.id)) + '/">' + U2.open + '</a></article>';
        }).join('') + '</div>';
        out += '<p class="hint">' + res.length + ' ' + U2.resN + '</p>';
      }
      /* gaps over the ten best matches */
      var ten = res.slice(0, 10), gaps = [];
      if (!state.subj.filter(function (k) { return k !== 'primary' && k !== 'secondary' && k !== 'kg'; }).length) gaps.push(U2.gapSubj);
      var curMiss = {};
      ten.forEach(function (x) { if (x.j.cur && state.cur.indexOf(x.j.cur) < 0) curMiss[x.j.cur] = (curMiss[x.j.cur] || 0) + 1; });
      var curTop = Object.keys(curMiss).sort(function (a, b) { return curMiss[b] - curMiss[a]; })[0];
      if (curTop && curMiss[curTop] >= 2) gaps.push(U2.gapCur + ' ' + MT_CUR.filter(function (c) { return c.k === curTop; })[0][LANG] + ' (' + curMiss[curTop] + ')');
      var maxReq = 0;
      ten.forEach(function (x) { if (x.j.needYears > maxReq) maxReq = x.j.needYears; });
      if (maxReq && (+state.years || 0) < maxReq) gaps.push(U2.gapExp + ' ' + maxReq + ' ' + U2.gapExp2 + ' ' + (+state.years || 0) + ' ' + U2.gapExp3);
      var ieltsN = ten.filter(function (x) { return x.j.needIelts && !state.ielts; }).length;
      if (ieltsN >= 2) gaps.push(U2.gapIelts + ' (' + ieltsN + ')');
      var licN = ten.filter(function (x) { return x.j.needLicence && !state.licence; }).length;
      if (licN >= 2) gaps.push(U2.gapLicence + ' (' + licN + ')');
      out += '<div class="seo" style="padding:16px;margin-top:16px"><h2 style="margin-top:0">' + U2.gaps + '</h2>' +
        (gaps.length ? '<ul class="check">' + gaps.slice(0, 3).map(function (g) { return '<li class="no">○ ' + esc(g) + '</li>'; }).join('') + '</ul>' : '<p class="hint">' + U2.gapNone + '</p>') +
        '<p class="hint">' + U2.disc + '</p></div>';
      $('mtOut').innerHTML = out;
    }).catch(function (e) { console.error('TeachGrant match', e); $('mtOut').innerHTML = '<div class="notice">' + MT_UI[LANG].noneRes + '</div>'; });
  }
  var SAMPLE = LANG === 'ar'
    ? 'معلمة رياضيات – بكالوريوس تربية تخصص رياضيات (2016). خبرة 6 سنوات في تدريس الرياضيات للمرحلة الثانوية. عملت في مدرسة دولية بالمنهج البريطاني (IGCSE) من 2018 إلى 2024. مسؤولة عن تخطيط الدروس والتقييم التكويني وإدارة الصف. حاصلة على IELTS 7.0. مهارات: Google Classroom، تحليل نتائج الاختبارات، التواصل مع أولياء الأمور.'
    : 'Maths teacher – BEd in Mathematics (2016). 6 years teaching secondary maths. Worked in an international school on the British curriculum (IGCSE) from 2018 to 2024. Responsible for lesson planning, formative assessment and classroom management. IELTS 7.0. Skills: Google Classroom, exam data analysis, parent communication.';
  root.addEventListener('change', function (e) {
    if (e.target.id === 'mtFile' && e.target.files && e.target.files[0]) {
      var nm = (e.target.files[0].name || '').toLowerCase();
      if (!/\.(pdf|docx|txt)$/.test(nm)) { $('mtMsg').textContent = U.wrongType; e.target.value = ''; return; }
      $('mtMsg').textContent = U.read;
      readFile(e.target.files[0]).then(function (text) {
        text = String(text || '').trim();
        if (text.replace(/\s/g, '').length < 40) { $('mtMsg').textContent = U.scan; return; }
        $('mtText').value = text.slice(0, 60000);
        $('mtMsg').textContent = '';
        analyse();
      }).catch(function (err) { console.error(err); $('mtMsg').textContent = U.noFile; });
    }
    if (e.target.id === 'mtCountry' && state) runMatch();
  });
  root.addEventListener('click', function (e) {
    var mk = e.target.getAttribute && e.target.getAttribute('data-mk');
    if (mk) {
      var v = e.target.getAttribute('data-mv');
      if (mk === 'ielts') state.ielts = !state.ielts;
      else if (mk === 'licence') state.licence = !state.licence;
      else {
        var arr = state[mk], i = arr.indexOf(v);
        if (i > -1) arr.splice(i, 1); else arr.push(v);
      }
      renderExtract(); runMatch();
      return;
    }
    var id = e.target.id;
    if (id === 'mtGo') analyse();
    else if (id === 'mtSample') { $('mtText').value = SAMPLE; analyse(); }
    else if (id === 'mtClear') { $('mtText').value = ''; state = null; $('mtExtract').innerHTML = ''; $('mtOut').innerHTML = ''; $('mtMsg').textContent = ''; if ($('mtFile')) $('mtFile').value = ''; }
  });
  root.addEventListener('input', function (e) {
    if (!state) return;
    if (e.target.id === 'mtYears') { state.years = e.target.value.replace(/\D/g, '').slice(0, 2); }
    if (e.target.id === 'mtDegree') { state.degree = e.target.value; }
  });
  function analyse() {
    var text = ($('mtText').value || '').trim();
    if (text.replace(/\s/g, '').length < 40) { $('mtMsg').textContent = U.empty; return; }
    $('mtMsg').textContent = U.parse;
    state = parseCv(text);
    renderExtract();
    $('mtMsg').textContent = U.jobs;
    jobRows().then(function () { $('mtMsg').textContent = ''; runMatch(); }).catch(function (e) { console.error(e); $('mtMsg').textContent = ''; runMatch(); });
  }
}

/* ====================================================== APPLICATION TRACKER */
var TR_UI = {
  ar: {
    t: 'طلباتي', add: 'سجّل طلبًا', title: 'الوظيفة *', titlePh: 'مثال: معلم رياضيات', company: 'المدرسة', country: 'المدينة/البلد',
    date: 'تاريخ التقديم', method: 'طريقة التقديم', mEmail: 'بريد إلكتروني', mSite: 'موقع المدرسة', mOther: 'أخرى',
    link: 'رابط الإعلان (اختياري)', notes: 'ملاحظة (اختياري)', save: 'أضف إلى المتابعة', cancel: 'إلغاء',
    empty: 'لا طلبات مسجلة بعد. سجّل كل وظيفة تقدّم لها، وسنذكّرك بمتابعتها بعد أسبوع.',
    total: 'إجمالي الطلبات', due: 'تحتاج متابعة', week: 'خلال هذا الأسبوع',
    applied: 'قدّمت', daysAgo: 'قبل', day: 'يوم', follow: 'تابع في', dueToday: 'متابعة اليوم', late: 'متأخرة',
    done: 'تمت المتابعة', del: 'حذف', cal: 'أضف للمتقويم', copy: 'نسخ الملخص', copied: 'تم النسخ',
    note: 'كل شيء محفوظ على جهازك فقط (localStorage) بلا حساب وبلا بريد. حذف الطلب لا يمكن التراجع عنه.',
    need: 'اكتب اسم الوظيفة أولًا.', next: 'المتابعة القادمة', export: 'تنزيل CSV', clearAll: 'مسح كل الطلبات',
    cleared: 'تم مسح كل الطلبات.', added: 'تمت الإضافة ✓', filterAll: 'الكل', filterDue: 'تحتاج متابعة', filterDone: 'تمت متابعتها',
    summ: 'ملخص طلباتي على TeachGrant', linkTxt: 'الإعلان'
  },
  en: {
    t: 'My applications', add: 'Add an application', title: 'Job title *', titlePh: 'e.g. Maths teacher', company: 'School', country: 'City / country',
    date: 'Date applied', method: 'How you applied', mEmail: 'Email', mSite: 'School website', mOther: 'Other',
    link: 'Advert link (optional)', notes: 'Note (optional)', save: 'Add to my tracker', cancel: 'Cancel',
    empty: 'No applications yet. Add every job you apply to and we will remind you to follow up after a week.',
    total: 'Applications', due: 'Need follow-up', week: 'Due this week',
    applied: 'Applied', daysAgo: 'days ago', day: 'day', follow: 'Follow up on', dueToday: 'Follow up today', late: 'Overdue',
    done: 'Followed up', del: 'Delete', cal: 'Add to calendar', copy: 'Copy summary', copied: 'Copied',
    note: 'Everything stays on your device (localStorage): no account, no email. Deleting an entry cannot be undone.',
    need: 'Add the job title first.', next: 'Next follow-up', export: 'Download CSV', clearAll: 'Clear all applications',
    cleared: 'All applications cleared.', added: 'Added ✓', filterAll: 'All', filterDue: 'Needs follow-up', filterDone: 'Followed up',
    summ: 'My TeachGrant applications', linkTxt: 'Advert'
  }
};
function trDate(s) { var d = new Date(String(s) + 'T00:00:00'); return isNaN(d) ? null : d; }
function trISO(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function trAddDays(iso, n) { var d = trDate(iso) || new Date(); d.setDate(d.getDate() + n); return trISO(d); }
function trDiff(iso) { var d = trDate(iso); if (!d) return 0; var n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((n - d) / 86400000); }
function initTracker() {
  var U = TR_UI[LANG];
  var list = store('track'); if (!Array.isArray(list)) list = [];
  var filter = 'all', showForm = false;
  function nextOf(x) { return trAddDays(x.followed || x.date || trISO(new Date()), 7); }
  function dueOf(x) { return trDiff(nextOf(x)); }
  function render() {
    var due = list.filter(function (x) { return dueOf(x) >= 0 && !x.done; }).length;
    var week = list.filter(function (x) { return dueOf(x) < 0 && dueOf(x) >= -7 && !x.done; }).length;
    var shown = list.filter(function (x) {
      if (filter === 'due') return dueOf(x) >= 0 && !x.done;
      if (filter === 'done') return !!x.done;
      return true;
    }).sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    var h = '<div class="panel active"><div class="panel-head"><h2>' + U.t + '</h2><p>' + U.note + '</p></div>' +
      '<div class="tr-stats"><div><strong>' + list.length + '</strong><span>' + U.total + '</span></div><div><strong>' + due + '</strong><span>' + U.due + '</span></div><div><strong>' + week + '</strong><span>' + U.week + '</span></div></div>' +
      '<div class="actions"><button class="btn" id="trNew" type="button">+ ' + U.add + '</button>' +
        '<button class="btn secondary" id="trExport" type="button">' + U.export + '</button>' +
        (list.length ? '<button class="btn secondary" id="trClear" type="button">' + U.clearAll + '</button>' : '') + '</div>' +
      '<p class="hint" id="trMsg" role="status"></p>';
    if (showForm) {
      h += '<div class="seo" style="padding:16px;margin:12px 0"><div class="form-grid">' +
        field('trTitle', U.title, { ph: U.titlePh }) + field('trCompany', U.company) +
        field('trCountry', U.country) + field('trDate', U.date, { type: 'date' }) +
        field('trMethod', U.method, { type: 'select', options: [['email', U.mEmail], ['site', U.mSite], ['other', U.mOther]] }) +
        field('trLink', U.link, { type: 'url' }) + field('trNotes', U.notes, { full: true }) +
        '</div><div class="actions"><button class="btn" id="trSave" type="button">' + U.save + '</button><button class="btn secondary" id="trCancel" type="button">' + U.cancel + '</button></div></div>';
    }
    h += '<div class="seg" style="margin:12px 0"><button type="button" class="' + (filter === 'all' ? 'on' : '') + '" data-trf="all">' + U.filterAll + '</button><button type="button" class="' + (filter === 'due' ? 'on' : '') + '" data-trf="due">' + U.filterDue + '</button><button type="button" class="' + (filter === 'done' ? 'on' : '') + '" data-trf="done">' + U.filterDone + '</button></div>';
    if (!shown.length) h += '<div class="notice">' + U.empty + '</div>';
    h += '<div class="tr-list">' + shown.map(function (x, i) {
      var d = dueOf(x), ago = trDiff(x.date), nx = nextOf(x);
      var badge = x.done ? '<span class="badge">' + U.done + '</span>' : d >= 0 ? '<span class="badge red">' + (d === 0 ? U.dueToday : U.late + ' ' + d + ' ' + U.day) + '</span>' : '<span class="badge warn">' + U.follow + ' ' + nx + '</span>';
      return '<article class="tr-item"><div class="tr-h"><strong>' + esc(x.title || '') + '</strong>' + badge + '</div>' +
        '<p>' + esc([x.company, x.country].filter(Boolean).join(' · ')) + '</p>' +
        '<p class="hint">' + U.applied + ' ' + esc(x.date || '') + (ago > 0 ? ' · ' + U.daysAgo + ' ' + ago + ' ' + U.day : '') + (x.notes ? ' · ' + esc(x.notes) : '') + '</p>' +
        '<div class="actions" style="margin-top:8px">' +
          (x.link ? '<a class="btn secondary" href="' + esc(x.link) + '" target="_blank" rel="noopener">' + U.linkTxt + '</a>' : '') +
          '<button type="button" class="btn secondary" data-trd="' + i + '">' + U.done + '</button>' +
          '<a class="btn secondary" target="_blank" rel="noopener" href="' + trCal(x, nx) + '">' + U.cal + '</a>' +
          '<button type="button" class="btn secondary" data-trc="' + i + '">' + U.copy + '</button>' +
          '<button type="button" class="btn secondary" data-trx="' + i + '">' + U.del + '</button>' +
        '</div></article>';
    }).join('') + '</div></div>';
    root.innerHTML = h;
    if (showForm) { $('trDate').value = $('trDate').value || trISO(new Date()); }
  }
  function trCal(x, iso) {
    var d = trDate(iso) || new Date();
    var s = trISO(d).replace(/-/g, ''), e = trISO(new Date(d.getTime() + 86400000)).replace(/-/g, '');
    var t = (LANG === 'ar' ? 'متابعة طلب: ' : 'Follow up on application: ') + (x.title || '');
    var det = (x.company || '') + (x.link ? '\n' + x.link : '');
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(t) + '&dates=' + s + '/' + e + '&details=' + encodeURIComponent(det);
  }
  root.addEventListener('click', function (e) {
    var id = e.target.id, t = e.target;
    var trf = t.getAttribute && t.getAttribute('data-trf');
    if (trf) { filter = trf; render(); return; }
    if (id === 'trNew') { showForm = true; render(); var el = $('trTitle'); if (el) el.focus(); return; }
    if (id === 'trCancel') { showForm = false; render(); return; }
    if (id === 'trSave') {
      var title = $('trTitle').value.trim();
      if (!title) { $('trMsg').textContent = U.need; return; }
      list.push({
        id: 'a' + Date.now().toString(36), title: title, company: $('trCompany').value.trim(), country: $('trCountry').value.trim(),
        date: $('trDate').value || trISO(new Date()), method: $('trMethod').value, link: $('trLink').value.trim(), notes: $('trNotes').value.trim(), done: false
      });
      store('track', list); showForm = false; render(); $('trMsg').textContent = U.added; return;
    }
    if (id === 'trExport') {
      var rows = [['title', 'school', 'location', 'date', 'followUp', 'method', 'link', 'notes', 'followedUp']];
      list.forEach(function (x) { rows.push([x.title, x.company, x.country, x.date, nextOf(x), x.method, x.link, x.notes, x.done ? 'yes' : '']); });
      var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'teachgrant-applications.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
      return;
    }
    if (id === 'trClear') { if (confirm(U.clearAll + '?')) { list = []; store('track', list); render(); $('trMsg').textContent = U.cleared; } return; }
    var d1 = t.getAttribute && t.getAttribute('data-trd'), x1 = t.getAttribute && t.getAttribute('data-trx'), c1 = t.getAttribute && t.getAttribute('data-trc');
    if (d1 != null) { var it = list[+d1]; if (it) { it.done = true; it.followed = trISO(new Date()); store('track', list); render(); } return; }
    if (x1 != null) { list.splice(+x1, 1); store('track', list); render(); return; }
    if (c1 != null) {
      var x = list[+c1]; if (!x) return;
      var txt = U.summ + '\n- ' + x.title + ' — ' + (x.company || '') + ' (' + (x.date || '') + ')\n' + U.next + ': ' + nextOf(x) + (x.link ? '\n' + x.link : '');
      try { navigator.clipboard.writeText(txt); t.textContent = U.copied; setTimeout(function () { render(); }, 1200); } catch (err) { window.prompt(U.copy, txt); }
      return;
    }
  });
  render();
}

/* ====================================================== INTERVIEW BANK */
var BK_UI = {
  ar: {
    t: 'بنك أسئلة المقابلات', country: 'البلد', cur: 'المنهج', cat: 'نوع السؤال', q: 'ابحث في الأسئلة',
    all: 'الكل', show: 'الإجابة النموذجية', hide: 'إخفاء الإجابة', showAll: 'أظهر كل الإجابات', hideAll: 'أخفِ كل الإجابات',
    count: 'سؤال', none: 'لا أسئلة بهذه الفلاتر. جرّب «الكل».',
    note: 'إجابات نموذجية قصيرة للفهم لا للحفظ: استخدم أمثلة من تجربتك، فالمحاور يفرّق بين الإجابة المحفوظة والصادقة.',
    cats: { plan: 'التخطيط والتدريس', assess: 'التقييم', behav: 'إدارة الصف', incl: 'التنوع والاحتياجات', parents: 'أولياء الأمور', prof: 'المواقف المهنية', local: 'البلد والإقامة', cur: 'المنهج' },
    countries: { all: 'كل البلدان', qatar: 'قطر', uae: 'الإمارات', saudi: 'السعودية' },
    curs: { all: 'كل المناهج', british: 'بريطاني', american: 'أمريكي', ib: 'IB' },
    tip: 'نصيحة: اربط كل إجابة بمثال واحد محدد من صفك، واذكر رقمًا إن أمكن.'
  },
  en: {
    t: 'Interview question bank', country: 'Country', cur: 'Curriculum', cat: 'Question type', q: 'Search questions',
    all: 'All', show: 'Model answer', hide: 'Hide answer', showAll: 'Show all answers', hideAll: 'Hide all answers',
    count: 'questions', none: 'No questions with these filters. Try All.',
    note: 'Short model answers to understand the shape of a good reply, not to memorise: use your own examples, because interviewers can tell a memorised answer.',
    cats: { plan: 'Planning & teaching', assess: 'Assessment', behav: 'Classroom management', incl: 'Inclusion & needs', parents: 'Parents', prof: 'Professional situations', local: 'Country & relocation', cur: 'Curriculum' },
    countries: { all: 'All countries', qatar: 'Qatar', uae: 'UAE', saudi: 'Saudi Arabia' },
    curs: { all: 'All curricula', british: 'British', american: 'American', ib: 'IB' },
    tip: 'Tip: attach every answer to one specific example from your classroom, and use a number where you can.'
  }
};
function initBank() {
  var U = BK_UI[LANG], BANK = window.TG_BANK || [];
  var f = { country: 'all', cur: 'all', cat: 'all', q: '' }, open = {};
  root.innerHTML = '<div class="panel active"><div class="panel-head"><h2>' + U.t + '</h2><p>' + U.note + '</p></div>' +
    '<div class="form-grid">' +
      field('bkCountry', U.country, { type: 'select', options: [['all', U.countries.all], ['qatar', U.countries.qatar], ['uae', U.countries.uae], ['saudi', U.countries.saudi]] }) +
      field('bkCur', U.cur, { type: 'select', options: [['all', U.curs.all], ['british', U.curs.british], ['american', U.curs.american], ['ib', U.curs.ib]] }) +
      field('bkQ', U.q, { ph: LANG === 'ar' ? 'مثال: تقييم، أولياء الأمور، IB' : 'e.g. assessment, parents, IB' }) +
    '</div>' +
    '<div class="chips" id="bkCats" style="margin-top:10px"></div>' +
    '<div class="actions"><button class="btn secondary" id="bkShowAll" type="button">' + U.showAll + '</button><button class="btn secondary" id="bkHideAll" type="button">' + U.hideAll + '</button></div>' +
    '<p class="hint">' + U.tip + '</p>' +
    '<p id="bkCount" role="status" style="font-weight:800;color:var(--navy)"></p><div id="bkList"></div></div>';
  function cats() {
    var c = {}; BANK.forEach(function (b) { if (b.country === f.country || b.country === 'all') if (b.cur === f.cur || b.cur === 'all') c[b.cat] = 1; });
    return Object.keys(c);
  }
  function renderCats() {
    var ks = cats();
    $('bkCats').innerHTML = '<button type="button" class="chip' + (f.cat === 'all' ? ' on' : '') + '" data-bkcat="all">' + U.all + '</button>' +
      ks.map(function (k) { return '<button type="button" class="chip' + (f.cat === k ? ' on' : '') + '" data-bkcat="' + k + '">' + esc(U.cats[k] || k) + '</button>'; }).join('');
  }
  function render() {
    var q = f.q.toLowerCase().trim();
    var items = BANK.filter(function (b) {
      if (f.country !== 'all' && b.country !== 'all' && b.country !== f.country) return false;
      if (f.cur !== 'all' && b.cur !== 'all' && b.cur !== f.cur) return false;
      if (f.cat !== 'all' && b.cat !== f.cat) return false;
      if (q && (b.q[LANG] + ' ' + b.a[LANG]).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    $('bkCount').textContent = items.length + ' ' + U.count;
    $('bkList').innerHTML = items.length ? items.map(function (b) {
      var isOpen = !!open[b.id];
      var tags = '<span class="badge gray">' + esc(U.cats[b.cat] || b.cat) + '</span>' +
        (b.country !== 'all' ? '<span class="badge">' + esc(U.countries[b.country]) + '</span>' : '') +
        (b.cur !== 'all' ? '<span class="badge warn">' + esc(U.curs[b.cur]) + '</span>' : '');
      return '<div class="question-card"><div class="meta">' + tags + '</div><h3 dir="auto">' + esc(b.q[LANG]) + '</h3>' +
        '<button type="button" class="btn secondary" data-bk="' + esc(b.id) + '">' + (isOpen ? U.hide : U.show) + '</button>' +
        '<div class="answer' + (isOpen ? ' show' : '') + '"><p dir="auto">' + esc(b.a[LANG]) + '</p></div></div>';
    }).join('') : '<div class="notice">' + U.none + '</div>';
    renderCats();
  }
  root.addEventListener('change', function (e) {
    if (e.target.id === 'bkCountry') { f.country = e.target.value; f.cat = 'all'; render(); }
    if (e.target.id === 'bkCur') { f.cur = e.target.value; f.cat = 'all'; render(); }
  });
  root.addEventListener('input', function (e) { if (e.target.id === 'bkQ') { f.q = e.target.value; render(); } });
  root.addEventListener('click', function (e) {
    var c = e.target.getAttribute && e.target.getAttribute('data-bkcat');
    if (c) { f.cat = c; render(); return; }
    var id = e.target.getAttribute && e.target.getAttribute('data-bk');
    if (id) { open[id] = !open[id]; render(); return; }
    if (e.target.id === 'bkShowAll') { BANK.forEach(function (b) { open[b.id] = true; }); render(); }
    if (e.target.id === 'bkHideAll') { open = {}; render(); }
  });
  render();
}


/* ====================================================== APPLY EMAIL PAGE */
var AP_UI = {
  ar: {
    t: 'إيميل التقديم', find: 'ابحث عن الوظيفة التي تقدّمت لها أو ستتقدّم لها', ph: 'اسم الوظيفة أو المدرسة أو المدينة',
    pick: 'اختر', chosen: 'الوظيفة المختارة', change: 'اختر وظيفة أخرى', open: 'افتح صفحة الوظيفة ←',
    form: 'بياناتك (تُكتب مرة واحدة وتُحفظ على جهازك)', go: 'أنشئ الإيميل', copy: 'نسخ', copied: 'تم النسخ ✓',
    out: 'الإيميل', note: 'كل شيء يعمل في متصفحك. لا نرسل الإيميل عنك ولا نحفظ بياناتك على أي خادم. راجع النص وأرسله إلى البريد المعلن في الإعلان الرسمي.',
    none: 'لا نتائج. جرّب كلمة أقصر.', load: 'جارٍ تحميل الوظائف…', need: 'اكتب اسمك وبريدك أولًا.',
    why: 'هذه الأداة تجهز الإيميل فقط؛ أنت من يرسله. ولو أردت تذكيرًا بالمتابعة بعد أسبوع، سجّل الطلب في متابعة الطلبات.',
    tracker: 'متابعة الطلبات ←', tip: 'أقصر وأدق أفضل: خمسة أسطر تكفي، ورقم واحد في كل سطر خبرة يرفع فرصتك.'
  },
  en: {
    t: 'Application email', find: 'Find the job you applied to or are about to apply for', ph: 'Job title, school or city',
    pick: 'Choose', chosen: 'Selected job', change: 'Choose another job', open: 'Open the job page →',
    form: 'Your details (typed once, kept on your device)', go: 'Write the email', copy: 'Copy', copied: 'Copied ✓',
    out: 'The email', note: 'Everything runs in your browser. We do not send the email for you and we store nothing on a server. Read it once and send it to the address in the official advert.',
    none: 'No results. Try a shorter word.', load: 'Loading jobs…', need: 'Add your name and email first.',
    why: 'This tool only prepares the email; you send it. If you want a reminder to follow up after a week, add the application to the tracker.',
    tracker: 'Application tracker →', tip: 'Short and specific wins: five lines are enough, and one number per achievement helps.'
  }
};
function initApply() {
  var U = AP_UI[LANG], rows = null, chosen = null;
  var v = store('je_v') || {};
  root.innerHTML = '<div class="panel active"><div class="panel-head"><h2>' + U.t + '</h2><p>' + U.note + '</p></div>' +
    '<div id="apPick"><div class="field"><label for="apQ">' + U.find + '</label><input id="apQ" type="search" placeholder="' + esc(U.ph) + '"></div>' +
    '<p class="hint" id="apMsg" role="status"></p><div class="results" id="apRes"></div></div>' +
    '<div id="apBox" hidden></div>' +
    '<div class="notice" style="margin-top:16px">' + U.why + ' <a href="' + (LANG === 'en' ? '/en/services/tracker/' : '/services/tracker/') + '" style="font-weight:800;color:var(--blue)">' + U.tracker + '</a></div></div>';

  function load() {
    if (rows) return Promise.resolve(rows);
    $('apMsg').textContent = U.load;
    return Promise.all([
      fetch('/data/jobs.json').then(function (r) { return r.json(); }),
      fetch('/data/jobs-extra.json').then(function (r) { return r.ok ? r.json() : { rows: [] }; }).catch(function () { return { rows: [] }; })
    ]).then(function (files) {
      var seen = {}, all = [];
      files.forEach(function (file) {
        (((file || {}).rows) || []).forEach(function (x) { if (x && !seen[String(x.id)]) { seen[String(x.id)] = 1; all.push(x); } });
      });
      var today = new Date(); today = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
      rows = all.filter(function (x) { var dl = String(x.deadline || '').slice(0, 10); return !dl || dl >= today; });
      $('apMsg').textContent = '';
      return rows;
    }).catch(function () { $('apMsg').textContent = U.none; return []; });
  }
  function facts(row) {
    var loc = String(row.location || '');
    var bits = loc.split(/،|,/).map(function (s) { return s.trim(); }).filter(Boolean);
    return {
      id: row.id, title: row.title || '', school: row.company || '',
      city: bits[0] || '', country: bits.length > 1 ? bits[bits.length - 1] : '',
      deadline: String(row.deadline || '').slice(0, 10), url: location.origin + '/job/' + encodeURIComponent(String(row.id)) + '/'
    };
  }
  function search() {
    var q = ($('apQ').value || '').toLowerCase().trim();
    load().then(function (all) {
      var res = all.filter(function (x) {
        if (!q) return true;
        return (String(x.title || '') + ' ' + String(x.company || '') + ' ' + String(x.location || '')).toLowerCase().indexOf(q) > -1;
      }).slice(0, 12);
      $('apRes').innerHTML = res.length ? res.map(function (x, i) {
        return '<article class="result-card"><h3>' + esc(x.title || '') + '</h3><p>' + esc([x.company, x.location].filter(Boolean).join(' · ')) + '</p>' +
          (x.deadline ? '<p class="hint">' + String(x.deadline).slice(0, 10) + '</p>' : '') +
          '<button type="button" class="btn" data-ap="' + esc(String(x.id)) + '">' + U.pick + '</button></article>';
      }).join('') : '<div class="notice" style="grid-column:1/-1">' + U.none + '</div>';
    });
  }
  function pick(id) {
    load().then(function (all) {
      var row = all.filter(function (x) { return String(x.id) === String(id); })[0];
      if (!row) return;
      chosen = facts(row);
      $('apPick').hidden = true;
      $('apBox').hidden = false;
      $('apBox').innerHTML = '<div class="seo" style="padding:14px;margin:0 0 14px"><strong>' + U.chosen + ':</strong> ' + esc(chosen.title) +
        ' — ' + esc([chosen.school, chosen.city, chosen.country].filter(Boolean).join(' · ')) +
        '<div class="actions" style="margin-top:8px"><a class="btn secondary" href="' + esc(chosen.url) + '">' + U.open + '</a><button type="button" class="btn secondary" id="apAgain">' + U.change + '</button></div></div>' +
        '<div class="seo" style="padding:14px"><strong>' + U.form + '</strong><div class="form-grid" style="margin-top:8px">' +
        field('apName', LANG === 'ar' ? 'اسمك الكامل' : 'Your full name') + field('apEmail', LANG === 'ar' ? 'بريدك الإلكتروني' : 'Your email', { type: 'email' }) +
        field('apPhone', LANG === 'ar' ? 'رقم الهاتف (اختياري)' : 'Phone (optional)') + field('apYears', LANG === 'ar' ? 'سنوات الخبرة' : 'Years of experience', { type: 'number' }) +
        field('apDegree', LANG === 'ar' ? 'مؤهلك وتخصصك' : 'Qualification and subject', { full: true }) +
        field('apExtra', LANG === 'ar' ? 'سطر عن خبرتك (اختياري)' : 'One line about your experience (optional)', { full: true }) +
        '</div><div class="actions"><button type="button" class="btn" id="apGo">' + U.go + '</button></div><p class="hint" id="apMsg2" role="status"></p>' +
        '<div id="apOut"></div><p class="hint">' + U.tip + '</p></div>';
      ['Name', 'Email', 'Phone', 'Years', 'Degree', 'Extra'].forEach(function (k) { var el = $('ap' + k); if (el && v[k.toLowerCase()] != null) el.value = v[k.toLowerCase()]; });
      $('apGo').addEventListener('click', gen);
    });
  }
  function vals() {
    v = { name: $('apName').value.trim(), email: $('apEmail').value.trim(), phone: $('apPhone').value.trim(), years: $('apYears').value.trim(), degree: $('apDegree').value.trim(), extra: $('apExtra').value.trim() };
    store('je_v', v);
    return v;
  }
  function gen() {
    var vv = vals();
    if (!vv.name || !vv.email) { $('apMsg2').textContent = U.need; return; }
    $('apMsg2').textContent = '';
    if (!window.TGApplyEmail) { $('apMsg2').textContent = U.need; return; }
    var mail = window.TGApplyEmail.build(chosen, vv);
    $('apOut').innerHTML = '<div class="tgje-block"><div class="tgje-bh"><span>' + (LANG === 'ar' ? 'النسخة العربية' : 'Arabic version') + '</span><button type="button" class="tgje-copy" data-apc="apAr">' + U.copy + '</button></div><textarea id="apAr" readonly dir="rtl" style="width:100%;min-height:180px;border:1px solid #d6e0ec;border-radius:10px;padding:10px;font:inherit;line-height:1.8"></textarea></div>' +
      '<div class="tgje-block"><div class="tgje-bh"><span>English version</span><button type="button" class="tgje-copy" data-apc="apEn">' + U.copy + '</button></div><textarea id="apEn" readonly dir="ltr" style="width:100%;min-height:180px;border:1px solid #d6e0ec;border-radius:10px;padding:10px;font:inherit;line-height:1.8"></textarea></div>' +
      '<div class="actions"><a class="btn secondary" href="mailto:?subject=' + encodeURIComponent(mail.subjectEn) + '&body=' + encodeURIComponent(mail.en + '\n\n' + mail.ar) + '">' + (LANG === 'ar' ? 'افتح في بريدك' : 'Open in your mail app') + '</a>' +
      '<a class="btn secondary" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(mail.subjectEn) + '&body=' + encodeURIComponent(mail.en + '\n\n' + mail.ar) + '">Gmail</a></div>';
    $('apAr').value = mail.subjectAr + '\n\n' + mail.ar;
    $('apEn').value = mail.subjectEn + '\n\n' + mail.en;
    $('apOut').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  root.addEventListener('input', function (e) { if (e.target.id === 'apQ') search(); });
  root.addEventListener('click', function (e) {
    var ap = e.target.getAttribute && e.target.getAttribute('data-ap');
    if (ap) { pick(ap); return; }
    if (e.target.id === 'apAgain') { $('apBox').hidden = true; $('apPick').hidden = false; $('apQ').focus(); return; }
    var cp = e.target.getAttribute && e.target.getAttribute('data-apc');
    if (cp) {
      var ta = $(cp); ta.removeAttribute('readonly'); ta.select();
      var done = function () { ta.setAttribute('readonly', ''); var o = e.target.textContent; e.target.textContent = U.copied; setTimeout(function () { e.target.textContent = o; }, 1500); };
      try { if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, done); else { document.execCommand('copy'); done(); } } catch (x) { }
      ta.setAttribute('readonly', '');
    }
  });
  load().then(function () { search(); });
}


var inits = { cv: initCV, letter: initLetter, finder: initFinder, interview: initInterview, sheet: initWorksheet, match: initMatch, tracker: initTracker, bank: initBank, apply: initApply };
if (inits[TOOL]) inits[TOOL]();
})();
