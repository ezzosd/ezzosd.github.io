// Builds the TeachGrant tools pages (hub + 4 tools, Arabic and English).
// Usage: node scripts/build-tools.mjs
// The tool logic itself lives in services/tools.js, services/interview-data.js and services/tools.css.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://teachgrant.tech';
const V = '9';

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
  },
  match: {
    slug: 'cv-match', key: 'match', ico: '◈',
    ar: { name: 'مطابقة السيرة بالوظائف', short: 'سيرتك مقابل الوظائف المفتوحة ونسبة تطابق', title: 'طابق سيرتك الذاتية مع الوظائف التعليمية المفتوحة | TeachGrant', desc: 'ارفع سيرتك (PDF أو DOCX) أو الصق نصها، فنقرأ موادك وسنوات خبرتك ومناهجك ونقارنها بالوظائف المفتوحة على الموقع: أنسب خمس وظائف بنسبة تطابق، وأهم ثلاث ثغرات في سيرتك. كل شيء داخل متصفحك.',
      intro: 'ارفع سيرتك أو الصق نصها. نستخرج منها المادة وسنوات الخبرة والمؤهل والمناهج والمراحل، ونقارنها بالوظائف المفتوحة فعلًا على الموقع، فنعرض أنسب خمس وظائف بنسبة تطابق وسبب واضح، وأهم ما ينقص سيرتك. الملف لا يُرفع إلى أي خادم.',
      faq: [['هل يُرفع ملف سيرتي إلى الموقع؟', 'لا. يُقرأ الملف داخل متصفحك فقط، ولا يُرسل إلى أي خادم ولا يُخزَّن. بمجرد إغلاق الصفحة يُنسى الملف.'], ['كيف تُحسب نسبة التطابق؟', 'من نص سيرتك ومن بيانات الإعلانات المنشورة: المادة، والمرحلة، والمنهج، وسنوات الخبرة إن ذكرها الإعلان، وشهادة اللغة. الحقول التي لا يذكرها الإعلان لا تُحسب في النسبة، وهي مؤشر للإرشاد لا حكم على القبول.'], ['سيرتي صورة ممسوحة ولا يقرأها.', 'الملفات المصورة بلا نص لا يمكن قراءتها. افتح الملف وانسخ نصه ثم الصقه في الأداة، وستعمل المطابقة نفسها.'], ['هل تُعدّل الأداة سيرتي؟', 'لا. تبني سيرتك من أدوات الموقع الأخرى (منشئ السيرة)، وهذه الأداة تقرأ وتقارن فقط.']] },
    en: { name: 'CV to Job Match', short: 'Your CV against the open jobs, with a match score', title: 'Match Your CV Against Open Teaching Jobs | TeachGrant', desc: 'Upload your CV (PDF or DOCX) or paste its text. We read your subjects, years of experience and curricula, compare them with the jobs open on the site, and show the five closest matches with a score and the three biggest gaps in your CV. Everything runs in your browser.',
      intro: 'Upload your CV or paste its text. We extract your subject, years of experience, qualification, curricula and levels, compare them with the jobs actually open on the site, and show the five closest matches with a score and a clear reason, plus what your CV is missing. The file is never uploaded.',
      faq: [['Is my CV file uploaded?', 'No. The file is read inside your browser only. It is not sent to any server and not stored, and it is forgotten when you close the page.'], ['How is the match score calculated?', 'From your CV text and the published advert data: subject, level, curriculum, years of experience where the advert states them, and a language certificate. Fields an advert does not state are left out of the score. It is guidance, not a decision on your application.'], ['My CV is a scan and it does not read.', 'Scanned images with no text layer cannot be read. Open the file, copy its text and paste it here; the matching works the same.'], ['Does it change my CV?', 'No. You build a CV with the site CV builder; this tool only reads and compares.']] }
  },
  apply: {
    slug: 'apply-email', key: 'apply', ico: '✉',
    ar: { name: 'إيميل التقديم', short: 'رسالة قصيرة عربي وإنجليزي من بيانات الإعلان', title: 'اكتب إيميل تقديم لوظيفة تعليمية بالعربي والإنجليزي | TeachGrant', desc: 'اختر الوظيفة من الوظائف المفتوحة، واكتب بياناتك مرة واحدة، فتحصل على إيميل تقديم قصير بالعربية والإنجليزية مبني على بيانات الإعلان نفسه، جاهز للنسخ. ويعمل الزر نفسه داخل صفحة كل وظيفة.',
      intro: 'اختر وظيفة من المفتوحة على الموقع، واكتب اسمك وبريدك وخبرتك مرة واحدة، فتحصل على رسالة من خمسة إلى سبعة أسطر بالعربية والإنجليزية، مبنية على بيانات الإعلان نفسه: المدرسة والمادة والمدينة وآخر موعد. الزر نفسه موجود في صفحة كل وظيفة.',
      faq: [['هل ترسل الأداة الإيميل عني؟', 'لا. تجهز النص فقط وتنسخه لك. أنت من يرسله من بريدك إلى العنوان المعلن في الإعلان الرسمي.'], ['هل تُضاف معلومات ليست من عندي؟', 'لا. الرسالة تستخدم بيانات الإعلان وبياناتك التي تكتبها فقط، بلا اختلاق خبرات أو شهادات.'], ['أين أجد الزر داخل صفحة الوظيفة؟', 'في أعلى صفحة الوظيفة بين أزرار المشاركة: «اكتب إيميل التقديم». ويحفظ بياناتك على جهازك حتى لا تعيد كتابتها في كل وظيفة.'], ['هل تُحفظ بياناتي؟', 'في متصفحك فقط (localStorage) حتى لا تعيد كتابتها، ولا تُرسل إلى أي خادم.']] },
    en: { name: 'Application Email', short: 'A short Arabic and English email from the advert itself', title: 'Write a Teaching Job Application Email in Arabic and English | TeachGrant', desc: 'Pick an open job, enter your details once, and get a short application email in Arabic and English built from the advert itself, ready to copy. The same button sits on every job page.',
      intro: 'Pick one of the jobs open on the site, enter your name, email and experience once, and get a five to seven line email in Arabic and English built from the advert itself: school, subject, city and closing date. The same button sits on every job page.',
      faq: [['Does it send the email for me?', 'No. It prepares the text and copies it. You send it from your own mailbox to the address in the official advert.'], ['Does it add facts that are not mine?', 'No. The message uses the advert data and what you type, with no invented experience or certificates.'], ['Where is the button on a job page?', 'At the top of the job page among the share buttons: "Write the application email". It keeps your details on your device so you do not retype them for every job.'], ['Are my details saved?', 'In your browser only (localStorage), so you do not retype them. Nothing is sent to a server.']] }
  },
  tracker: {
    slug: 'tracker', key: 'tracker', ico: '✓',
    ar: { name: 'متابعة الطلبات', short: 'سجّل طلباتك وذكّرك بمتابعتها بعد أسبوع', title: 'متابعة طلبات الوظائف: سجّل تقديمك وذكّر نفسك بالمتابعة | TeachGrant', desc: 'سجّل كل وظيفة تقدّمت لها بتاريخها، وسيحسب الموقع موعد المتابعة بعد أسبوع ويعرض المتأخر منها، مع تنبيه داخل الصفحة ورابط تقويم جوجل وتصدير CSV. التخزين على جهازك فقط بلا حساب.',
      intro: 'سجّل الوظائف التي تقدّمت لها بتاريخها، وسيحسب الموقع موعد المتابعة بعد أسبوع ويعرض ما يحتاج متابعة اليوم. كل شيء محفوظ على جهازك بلا حساب وبلا بريد، ويمكنك تصدير القائمة أو إضافتها إلى تقويم جوجل.',
      faq: [['أين تُحفظ طلباتي؟', 'على جهازك فقط، في ذاكرة المتصفح (localStorage). لا حساب ولا بريد ولا خادم. لو مسحت بيانات المتصفح ستُمسح القائمة.'], ['كيف يعمل التذكير؟', 'يحسب الموقع موعد المتابعة بعد سبعة أيام من تاريخ التقديم، ويعرض الطلبات المستحقة في أعلى القائمة مع تنبيه. وزر «أضف للمتقويم» ينشئ حدثًا في تقويم جوجل.'], ['هل يمكنني إضافة طلب من صفحة الوظيفة؟', 'نعم. في نافذة «اكتب إيميل التقديم» داخل صفحة الوظيفة يوجد زر «سجّل هذا الطلب في المتابعة».']] },
    en: { name: 'Application Tracker', short: 'Log your applications and get a one-week follow-up nudge', title: 'Job Application Tracker with a One-Week Follow-Up Reminder | TeachGrant', desc: 'Log every job you applied to with its date. The site works out a follow-up date one week later, shows what is overdue, and gives you an in-page reminder, a Google Calendar link and a CSV export. Stored on your device only.',
      intro: 'Log the jobs you applied to with their dates. The site works out a follow-up date a week later and shows what needs a nudge today. Everything is stored on your device with no account and no email, and you can export the list or add it to Google Calendar.',
      faq: [['Where are my applications stored?', 'On your device only, in browser storage (localStorage). No account, no email, no server. Clearing your browser data clears the list.'], ['How does the reminder work?', 'The site sets the follow-up date seven days after you applied and lists what is due at the top with a badge. The calendar button creates a Google Calendar event.'], ['Can I add an application from a job page?', 'Yes. The "Write the application email" panel on each job page has an "Add this application to my tracker" button.']] }
  },
  bank: {
    slug: 'interview-bank', key: 'bank', ico: '≡',
    ar: { name: 'بنك أسئلة المقابلات', short: 'أسئلة حسب الدولة والمنهج مع إجابة نموذجية', title: 'أسئلة مقابلات المدارس الدولية حسب الدولة والمنهج | TeachGrant', desc: 'أسئلة مقابلات حقيقية شائعة في المدارس الدولية في قطر والإمارات والسعودية، حسب المنهج (بريطاني، أمريكي، IB)، مع إجابة نموذجية قصيرة لكل سؤال بالعربية والإنجليزية.',
      intro: 'أسئلة تُسأل فعلًا في مقابلات المدارس الدولية، مرتبة بالبلد والمنهج ونوع السؤال، ومع كل سؤال إجابة نموذجية قصيرة تفهم منها شكل الإجابة الجيدة. استخدم أمثلة من تجربتك أنت، فالمحاور يفرّق بين المحفوظ والصادق.',
      faq: [['هل هذه إجابات أحفظها؟', 'لا. هي نماذج قصيرة تريك شكل الإجابة الجيدة. الإجابة التي تُقنع هي التي تحمل مثالًا واحدًا محددًا من صفك ورقمًا إن أمكن.'], ['هل الأسئلة خاصة ببلد معين؟', 'قسم منها عام لأي مدرسة دولية، وقسم لكل بلد (قطر، الإمارات، السعودية) عن الترخيص والإقامة والتفتيش والسياق المحلي، وقسم لكل منهج (بريطاني، أمريكي، IB).'], ['هل تُرسل إجاباتي إلى خادم؟', 'لا. البنك محتوى ثابت داخل الصفحة، ولا تُرسل أي بيانات.']] },
    en: { name: 'Interview Question Bank', short: 'Questions by country and curriculum, with model answers', title: 'International School Interview Questions by Country and Curriculum | TeachGrant', desc: 'Common, real interview questions from international schools in Qatar, the UAE and Saudi Arabia, grouped by curriculum (British, American, IB), each with a short model answer in Arabic and English.',
      intro: 'Questions that international schools actually ask, grouped by country, curriculum and type, each with a short model answer so you can see the shape of a good reply. Use your own examples, because interviewers can tell a memorised answer.',
      faq: [['Are these answers to memorise?', 'No. They are short models that show the shape of a good answer. The reply that convinces carries one specific example from your classroom and a number where you can.'], ['Are the questions country specific?', 'Some are general to any international school, some are per country (Qatar, the UAE, Saudi Arabia) on licensing, relocation, inspection and local context, and some are per curriculum (British, American, IB).'], ['Is anything sent to a server?', 'No. The bank is fixed content inside the page and no data is sent.']] }
  }
};
const ORDER = ['cv', 'letter', 'finder', 'interview', 'sheet', 'match', 'apply', 'tracker', 'bank'];
const HUB = {
  ar: { title: 'مركز الأدوات التعليمية والمهنية | TeachGrant', desc: 'أدوات TeachGrant المجانية: منشئ السيرة الذاتية، خطابات التقديم، مساعد البحث عن المنح، الاستعداد للمقابلات، منشئ أوراق العمل، مطابقة السيرة بالوظائف، إيميل التقديم، ومتابعة الطلبات.', h1: 'أدوات عملية لخطوتك القادمة', eyebrow: 'مركز الأدوات', p: 'ثماني أدوات مجانية تعمل داخل متصفحك، وبياناتك تبقى على جهازك.', open: 'افتح الأداة ←' },
  en: { title: 'Education & Career Tools Hub | TeachGrant', desc: 'Free TeachGrant tools: CV builder, cover letters, scholarship finder, interview prep, worksheet generator, CV to job match, application email and an application tracker.', h1: 'Practical tools for your next step', eyebrow: 'Tools hub', p: 'Eight free tools that run in your browser. Your data stays on your device.', open: 'Open tool →' }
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
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${url(lang, slug)}"><meta property="og:image" content="${SITE}/owl/og.png?v=2">
<link rel="icon" href="/teachgrant-banner.png?v=2">
<link rel="stylesheet" href="/services/tools.css?v=${V}">
${extra}</head>
<body>
<header class="top"><div class="top-inner"><a class="brand" href="${lang === 'en' ? '/en/' : '/'}">TeachGrant</a><nav class="nav"><a href="${lang === 'en' ? '/en/' : '/'}">${U.home}</a><a href="${lang === 'en' ? '/en/#jobs' : '/#jobs'}">${lang === 'en' ? 'Jobs' : 'الوظائف'}</a><a href="${lang === 'en' ? '/en/#scholarships' : '/#scholarships'}">${lang === 'en' ? 'Scholarships' : 'المنح'}</a><a href="${U.base}">${U.hub}</a><a href="${lang === 'en' ? '/en/guides/' : '/guides/'}">${lang === 'en' ? 'Guides' : 'الأدلة'}</a><a href="${lang === 'en' ? '/en/about/' : '/about/'}">${lang === 'en' ? 'About' : 'من نحن'}</a><a href="${lang === 'en' ? '/en/contact/' : '/contact/'}">${lang === 'en' ? 'Contact' : 'تواصل معنا'}</a><a href="${slug ? UI[other].base + slug + '/' : UI[other].base}" lang="${other}">${U.other}</a></nav></div></header>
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
    p += foot(lang, (k === 'interview' ? `<script src="/services/interview-data.js?v=${V}"></script>\n` : '') + (k === 'sheet' ? `<script src="/services/worksheet-data.js?v=${V}"></script>\n` : '') + (k === 'bank' ? `<script src="/services/interview-bank-data.js?v=${V}"></script>\n` : '') + (k === 'apply' ? `<script src="/services/job-email.js?v=${V}"></script>\n` : '') + `<script src="/services/tools.js?v=${V}"></script>\n`);
    await write(`${dirRel}/${T.slug}/index.html`, p);
  }
}
console.log('tools pages built');
