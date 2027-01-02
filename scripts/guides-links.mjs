// Related-guides links for listing pages.
//
// Why this exists: the /guides/ cluster is the site's only long-form content, but until now
// almost nothing linked to it. Search Console showed the hub and 26 of 29 guides as
// "Discovered - currently not indexed" with no referring pages, because the 1,271 job pages
// Google crawls every day carried a two-link nav and no guide links at all. These helpers put
// two to four topically chosen guides on every job page, school page, country page and subject
// page, so the crawler reaches the guides from pages it already reads.

export const GUIDES = {
  'uae-teacher-licence': { label: 'رخصة المعلم في الإمارات', desc: 'أنواع الرخص وخطوات التسجيل.' },
  'dubai-khda-teacher-hiring': { label: 'قواعد KHDA للتعيين في دبي', desc: 'إشعار التعيين والفحوصات قبل المقابلة.' },
  'uae-public-schools-teaching': { label: 'مدارس الإمارات الحكومية', desc: 'الشروط وكيف تتقدم.' },
  'apply-uae-schools': { label: 'التقديم لمدارس الإمارات', desc: 'خطوات من الإعلان إلى المقابلة والمستندات.' },
  'switching-schools-uae': { label: 'الانتقال بين مدارس الإمارات', desc: 'الإشعار ومستحقات نهاية الخدمة.' },
  'sponsorship-transfer-gulf': { label: 'نقل الكفالة بين المدارس', desc: 'تصريح الانتقال ونقل الخدمات وتغيير صاحب العمل.' },
  'qatar-teacher-licence': { label: 'الترخيص المهني في قطر', desc: 'ما أعلنته الوزارة عن نظام الترخيص.' },
  'saudi-teacher-licence': { label: 'الرخصة المهنية في السعودية', desc: 'ما تقوله المصادر عن الرخصة والتغييرات.' },
  'saudi-work-conditions-egyptian-teachers': { label: 'شروط العمل في السعودية للمصريين', desc: 'العقد والإقامة والرخصة ونقل الخدمة.' },
  'gulf-teacher-work-visa': { label: 'تأشيرة العمل والإقامة', desc: 'من العرض إلى البطاقة، والمستندات المطلوبة.' },
  'gulf-teacher-salary-benefits': { label: 'كيف تقرأ عرض العمل', desc: 'الأساسي والبدلات ومكافأة نهاية الخدمة.' },
  'gulf-teacher-salaries-comparison': { label: 'مقارنة الرواتب الرسمية', desc: 'ما هو منشور رسميًا وما لا يُنشر.' },
  'gulf-teacher-job-sites': { label: 'أين تبحث عن وظيفة خليجية', desc: 'البوابات وصفحات المدارس بلا وسطاء.' },
  'oman-teacher-jobs': { label: 'وظائف المعلمين في سلطنة عُمان', desc: 'مسار الوافدين والمدارس الخاصة والوثائق والتأشيرة.' },
  'certificate-attestation': { label: 'تصديق الشهادات ومعادلتها', desc: 'الفرق بينهما وأين يتأخر الملف عادة.' },
  'police-clearance-certificate': { label: 'شهادة حسن السيرة (الفيش)', desc: 'لماذا تُطلب وكيف تستخرجها.' },
  'teacher-family-relocation': { label: 'الانتقال مع الأسرة', desc: 'تأشيرات المرافقين ومدارس الأبناء.' },
  'probation-notice-first-year': { label: 'فترة التجربة والإشعار', desc: 'ما تخسره لو استقلت في السنة الأولى.' },
  'international-curricula': { label: 'المناهج في مدارس الخليج', desc: 'ما يعنيه كل منهج لك كمعلم.' },
  'international-school-recruitment-cycle': { label: 'تقويم التوظيف في الخليج', desc: 'متى تتقدم فعلاً، شهرًا بشهر.' },
  'read-teaching-job-advert': { label: 'كيف تقرأ إعلان الوظيفة', desc: 'المؤهل والمنهج والخبرة والعقد.' },
  'teacher-cv-guide': { label: 'سيرة ذاتية قوية للمعلم', desc: 'الهيكل والإنجازات والأرقام.' },
  'english-cv-international-schools': { label: 'السيرة بالإنجليزية للمدارس الدولية', desc: 'ما يتغيّر وما لا يُترجم.' },
  'teacher-cover-letter': { label: 'خطاب التقديم', desc: 'ما يقرأه مدير المدرسة فعلاً.' },
  'teacher-interview-questions': { label: 'أسئلة المقابلة وإجاباتها', desc: 'أسئلة شائعة وطريقة التحضير لها.' },
  'demo-lesson-interview': { label: 'الدرس التجريبي', desc: 'كيف تحضّره وتديره في المقابلة.' },
  'remote-teacher-interview': { label: 'المقابلة عن بُعد', desc: 'التوقيت والتقنية والأسئلة المتوقعة.' },
  'english-language-requirements-teachers': { label: 'متطلبات IELTS وTOEFL', desc: 'الدرجة التي تطلبها المدارس فعلاً.' },
  'teacher-professional-development': { label: 'التطوير المهني المعتمد', desc: 'شهادات تفتح أبواب المدارس الدولية.' },
  'fully-funded-masters-scholarship-steps': { label: 'خطوات منحة ماجستير ممولة', desc: 'من فحص الأهلية إلى التأشيرة.' },
  'scholarship-application-rejection-mistakes': { label: 'أخطاء ترفض طلب المنحة', desc: 'الأهلية والنموذج والمقال.' },
  'mbzuai-scholarship': { label: 'منحة MBZUAI للذكاء الاصطناعي', desc: 'البدل والشرط العلمي وطريقة التقديم.' },
  'fulbright-tea-teachers': { label: 'زمالة فولبرايت للمعلمين (TEA)', desc: 'ستة أسابيع في أمريكا: الشروط والمواعيد.' },
  'qatar-graduate-scholarships': { label: 'منح الدراسات العليا في قطر', desc: 'جامعة قطر وجامعة حمد بن خليفة: الفئات والمواعيد.' },
  'saudi-scholarships-non-saudis': { label: 'منح الجامعات السعودية لغير السعوديين', desc: 'الداخلية والخارجية والماجستير: الشروط والمزايا.' },
  'uae-graduate-scholarships-expats': { label: 'منح الدراسات العليا في الإمارات للوافدين', desc: 'خليفة وجامعة الإمارات: الفئات والشروط.' },
  'chevening-scholarship-teachers': { label: 'منحة تشيفنينج البريطانية', desc: 'ماجستير كامل في أي تخصص: الشروط والمواعيد.' },
  'goi-ies-ireland-scholarship': { label: 'منحة الحكومة الأيرلندية GOI-IES', desc: 'الشروط والمبالغ وتوزيع الدرجات.' },
  'si-scholarship-sweden': { label: 'منحة المعهد السويدي SI', desc: 'ماجستير كامل في السويد: الشروط والمبالغ والمواعيد.' },
  'daad-masters-scholarship': { label: 'منحة DAAD للماجستير', desc: 'برنامجا المنح: الشروط والمبالغ والوثائق.' },
  'korea-gks-graduate-scholarship': { label: 'منحة كوريا GKS للدراسات العليا', desc: 'المقاعد والمبالغ والوثائق والمواعيد.' },
  'auc-graduate-fellowships': { label: 'زمالات الجامعة الأمريكية بالقاهرة', desc: 'الرسوم والزمالات والمواعيد.' },
};

// The one guide that fits a job in each country best. Countries without a licence guide of
// their own get the work-visa guide, which applies to all of them.
const COUNTRY_JOB_GUIDE = {
  AE: 'uae-teacher-licence',
  QA: 'qatar-teacher-licence',
  SA: 'saudi-teacher-licence',
  OM: 'oman-teacher-jobs',
  EG: 'gulf-teacher-job-sites',
};

// The guide that matches the teaching subject or role in the advert.
const SUBJECT_GUIDE = {
  'اللغة الإنجليزية': 'english-language-requirements-teachers',
  'القيادة والإدارة المدرسية': 'teacher-professional-development',
  'الطفولة المبكرة والمرحلة الابتدائية': 'demo-lesson-interview',
  'رياض الأطفال': 'demo-lesson-interview',
  'التربية البدنية': 'demo-lesson-interview',
  'الفنون': 'demo-lesson-interview',
  'الموسيقى': 'demo-lesson-interview',
  'دعم التعلم والاحتياجات الخاصة': 'teacher-cv-guide',
  'الحاسب الآلي': 'teacher-professional-development',
};

const COUNTRY_PAGE_GUIDES = {
  uae: ['uae-teacher-licence', 'apply-uae-schools', 'dubai-khda-teacher-hiring', 'uae-public-schools-teaching'],
  qatar: ['qatar-teacher-licence', 'gulf-teacher-salary-benefits', 'gulf-teacher-work-visa'],
  'saudi-arabia': ['saudi-teacher-licence', 'saudi-work-conditions-egyptian-teachers', 'gulf-teacher-salary-benefits'],
  egypt: ['gulf-teacher-job-sites', 'gulf-teacher-work-visa', 'saudi-work-conditions-egyptian-teachers'],
  kuwait: ['gulf-teacher-salary-benefits', 'gulf-teacher-work-visa', 'certificate-attestation'],
  bahrain: ['gulf-teacher-salary-benefits', 'gulf-teacher-work-visa', 'certificate-attestation'],
  oman: ['oman-teacher-jobs', 'gulf-teacher-work-visa', 'gulf-teacher-salary-benefits'],
  jordan: ['gulf-teacher-salary-benefits', 'gulf-teacher-work-visa', 'certificate-attestation'],
};

const SUBJECT_PAGE_GUIDES = {
  math: ['read-teaching-job-advert', 'teacher-cv-guide', 'demo-lesson-interview'],
  science: ['read-teaching-job-advert', 'teacher-cv-guide', 'demo-lesson-interview'],
  english: ['english-language-requirements-teachers', 'english-cv-international-schools', 'teacher-interview-questions'],
  arabic: ['read-teaching-job-advert', 'teacher-cv-guide', 'teacher-interview-questions'],
  primary: ['demo-lesson-interview', 'teacher-cv-guide', 'teacher-interview-questions'],
  'early-years': ['demo-lesson-interview', 'teacher-cv-guide', 'teacher-interview-questions'],
  leadership: ['teacher-professional-development', 'teacher-interview-questions', 'teacher-cv-guide'],
  'special-needs': ['teacher-cv-guide', 'read-teaching-job-advert', 'teacher-interview-questions'],
};

export const ALL_GUIDE_SLUGS = Object.keys(GUIDES);

const esc = (value) => String(value)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function pick(slugs) {
  const seen = new Set();
  return slugs.filter((slug) => {
    if (!GUIDES[slug] || seen.has(slug)) return false;
    seen.add(slug);
    return true;
  });
}

export function guidesForJob(isoCode, subjectText) {
  const country = COUNTRY_JOB_GUIDE[isoCode] || 'gulf-teacher-work-visa';
  const subject = SUBJECT_GUIDE[String(subjectText || '').trim()] || 'read-teaching-job-advert';
  // STEM teachers hold the degree MBZUAI asks for, so the funded-study guide belongs on their ads.
  const subj = String(subjectText || '').trim();
  const stem = ['الرياضيات', 'العلوم', 'الحاسب الآلي'].includes(subj);
  const extra = stem ? ['mbzuai-scholarship'] : [];
  // Fulbright TEA recruits these subjects; subject labels vary, so match on the words.
  const teaFit = /إنجليزي|انجليزي|الإنجليزية|رياضيات|علوم|كيمياء|فيزياء|أحياء|اجتماعيات|دراسات اجتماعية/.test(subj);
  const tea = teaFit ? ['fulbright-tea-teachers'] : [];
  // Egyptian teachers are the group most likely to apply for Chevening, and it funds education master's.
  const cheveningFit = (isoCode === 'EG' && /إنجليزي|انجليزي|الإنجليزية|لغة عربية|اللغة العربية|اجتماعيات|دراسات اجتماعية/.test(subj))
    ? ['chevening-scholarship-teachers'] : [];
  // DAAD's development-related courses fit science and computing teachers with two years in post.
  // GKS funds graduate study in Korea for teachers in the same countries DAAD targets.
  // AUC is in Cairo and its fellowships suit Egyptian teachers of English and Arabic.
  const aucFit = (isoCode === 'EG' && /إنجليزي|انجليزي|الإنجليزية|لغة عربية|اللغة العربية/.test(subj))
    ? ['auc-graduate-fellowships'] : [];
  const gksFit = (['EG', 'SD', 'JO', 'MA', 'TN', 'DZ', 'IQ', 'PS'].includes(isoCode)
    && ['الرياضيات', 'العلوم', 'الحاسب الآلي'].includes(subj))
    ? ['korea-gks-graduate-scholarship'] : [];
  const daadFit = (['EG', 'SD', 'JO', 'MA', 'TN', 'DZ', 'IQ', 'PS'].includes(isoCode)
    && ['الرياضيات', 'العلوم', 'الحاسب الآلي'].includes(subj))
    ? ['daad-masters-scholarship'] : [];
  // Qatar's graduate scholarships cover science and computing programs, so they fit those ads there.
  const qatarFunded = (isoCode === 'QA' && ['الرياضيات', 'العلوم', 'الحاسب الآلي'].includes(subj))
    ? ['qatar-graduate-scholarships'] : [];
  // Saudi graduate scholarships for non-Saudis cover science and computing programs too.
  const saudiFunded = (isoCode === 'SA' && ['الرياضيات', 'العلوم', 'الحاسب الآلي'].includes(subj))
    ? ['saudi-scholarships-non-saudis'] : [];
  // The UAE's funded graduate places are in science and technology programs.
  const uaeFunded = (isoCode === 'AE' && ['الرياضيات', 'العلوم', 'الحاسب الآلي'].includes(subj))
    ? ['uae-graduate-scholarships-expats'] : [];
  return pick([country, subject, ...cheveningFit, ...aucFit, ...gksFit, ...daadFit, ...extra, ...tea, ...qatarFunded, ...saudiFunded, ...uaeFunded, 'teacher-interview-questions', 'teacher-cv-guide']).slice(0, 4);
}

export function guidesForSchool(isoCode) {
  const local = { AE: 'apply-uae-schools', QA: 'qatar-teacher-licence', SA: 'saudi-teacher-licence' }[isoCode] || 'teacher-cv-guide';
  // Schools in the UAE sit in the same emirate market as MBZUAI in Abu Dhabi.
  const funded = isoCode === 'AE' ? ['mbzuai-scholarship'] : [];
  return pick(['international-curricula', 'international-school-recruitment-cycle', local, ...funded]);
}

export function guidesForCountryPage(slug) {
  return pick(COUNTRY_PAGE_GUIDES[slug] || ['gulf-teacher-salary-benefits', 'gulf-teacher-work-visa', 'read-teaching-job-advert']).slice(0, 4);
}

export function guidesForSubjectPage(slug) {
  return pick(SUBJECT_PAGE_GUIDES[slug] || ['read-teaching-job-advert', 'teacher-cv-guide', 'teacher-interview-questions']);
}

export function guidesBlock(slugs, heading) {
  const list = pick(slugs || []);
  if (!list.length) return '';
  const items = list.map((slug) => {
    const guide = GUIDES[slug];
    return '<a class="guides-item" href="/guides/' + slug + '/"><strong>' + esc(guide.label) + '</strong><span>' + esc(guide.desc) + '</span></a>';
  }).join('');
  return '<!-- guides-block --><section class="guides-block"><h2>' + esc(heading || 'أدلة ذات صلة') +
    '</h2><div class="guides-list">' + items + '</div></section>';
}

export const GUIDES_CSS = '.guides-block{margin:26px 0 4px;padding-top:20px;border-top:1px solid #e5ebf3}.guides-block h2{font-size:1.05rem;margin:0 0 10px;padding-bottom:8px;border-bottom:1px solid #e8edf4;color:#102b46}.guides-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.guides-item{display:block;padding:13px 15px;border:1px solid #e2eaf3;border-radius:12px;background:#f7f9fc;text-decoration:none}.guides-item strong{display:block;color:#102b46;line-height:1.6}.guides-item span{display:block;color:#64748b;font-size:.85rem;margin-top:4px}.guides-item:hover{border-color:#b8ccec;background:#fff}';
