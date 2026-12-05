/* Shared normalisation for the listing filters and the country counter.
   Works in the browser (window.TGFilters) and in Node (module.exports). */
(function (root) {
  var COUNTRIES = {
    'قطر': 'قطر', 'الإمارات': 'الإمارات', 'الإمارات العربية المتحدة': 'الإمارات',
    'دولة الإمارات العربية المتحدة': 'الإمارات', 'سلطنة عمان': 'سلطنة عمان', 'عُمان': 'سلطنة عمان',
    'عمان': 'سلطنة عمان', 'البحرين': 'البحرين', 'مملكة البحرين': 'البحرين',
    'السعودية': 'السعودية', 'المملكة العربية السعودية': 'السعودية', 'مصر': 'مصر', 'الكويت': 'الكويت',
    'الأردن': 'الأردن', 'المغرب': 'المغرب', 'تونس': 'تونس', 'الجزائر': 'الجزائر', 'العراق': 'العراق',
    'لبنان': 'لبنان', 'سوريا': 'سوريا', 'فلسطين': 'فلسطين', 'السودان': 'السودان', 'ليبيا': 'ليبيا',
    'تركيا': 'تركيا', 'ماليزيا': 'ماليزيا', 'الصين': 'الصين', 'المملكة المتحدة': 'المملكة المتحدة',
    'بريطانيا': 'المملكة المتحدة', 'الولايات المتحدة': 'الولايات المتحدة', 'أمريكا': 'الولايات المتحدة',
    'كندا': 'كندا', 'أستراليا': 'أستراليا', 'أيرلندا': 'أيرلندا', 'نيوزيلندا': 'نيوزيلندا',
    'سنغافورة': 'سنغافورة', 'هونغ كونغ': 'هونغ كونغ', 'اليابان': 'اليابان', 'كوريا الجنوبية': 'كوريا الجنوبية',
    'الهند': 'الهند', 'جنوب أفريقيا': 'جنوب أفريقيا', 'ألمانيا': 'ألمانيا', 'هولندا': 'هولندا',
    'فرنسا': 'فرنسا', 'إسبانيا': 'إسبانيا', 'إيطاليا': 'إيطاليا', 'السويد': 'السويد', 'النرويج': 'النرويج',
    'الدنمارك': 'الدنمارك', 'فنلندا': 'فنلندا', 'بلجيكا': 'بلجيكا', 'سويسرا': 'سويسرا', 'النمسا': 'النمسا',
    'بولندا': 'بولندا', 'التشيك': 'التشيك', 'المجر': 'المجر', 'رومانيا': 'رومانيا', 'روسيا': 'روسيا',
    'أوكرانيا': 'أوكرانيا', 'اليونان': 'اليونان', 'البرتغال': 'البرتغال', 'قبرص': 'قبرص', 'مالطا': 'مالطا',
    'تايلاند': 'تايلاند', 'فيتنام': 'فيتنام', 'إندونيسيا': 'إندونيسيا', 'الفلبين': 'الفلبين',
    'الإكوادور': 'الإكوادور', 'البرازيل': 'البرازيل', 'المكسيك': 'المكسيك', 'الأرجنتين': 'الأرجنتين',
    'تشيلي': 'تشيلي', 'كوستاريكا': 'كوستاريكا'
  };
  var CITIES = {
    'دبي': 'دبي', 'دبي (أبراج بحيرات جميرا)': 'دبي', 'أبوظبي': 'أبوظبي', 'ابوظبي': 'أبوظبي',
    'الشارقة': 'الشارقة', 'عجمان': 'عجمان', 'العين': 'العين', 'رأس الخيمة': 'رأس الخيمة',
    'الفجيرة': 'الفجيرة', 'أم القيوين': 'أم القيوين', 'الدوحة': 'الدوحة', 'الدوحة (الغرافة)': 'الدوحة',
    'الوكرة': 'الوكرة', 'مسيعيد': 'مسيعيد', 'دخان': 'دخان', 'الريان': 'الريان', 'الخور': 'الخور',
    'اللؤلؤة': 'اللؤلؤة', 'جزيرة اللؤلؤة': 'اللؤلؤة', 'لوسيل': 'لوسيل',
    'مسقط': 'مسقط', 'صلالة': 'صلالة', 'بركاء': 'بركاء', 'صحار': 'صحار', 'نزوى': 'نزوى',
    'المنامة': 'المنامة', 'المحرق': 'المحرق', 'الرفاع': 'الرفاع', 'حمالة': 'حمالة', 'دلمونيا': 'دلمونيا',
    'السلماباد': 'السلماباد', 'مدينة حمد': 'مدينة حمد', 'سترة': 'سترة', 'الرياض': 'الرياض',
    'جدة': 'جدة', 'الخبر': 'الخبر', 'الظهران': 'الظهران', 'الدمام': 'الدمام', 'مكة المكرمة': 'مكة المكرمة',
    'المدينة المنورة': 'المدينة المنورة', 'الجبيل': 'الجبيل', 'مدينة الكويت (شرق)': 'مدينة الكويت',
    'مدينة الكويت': 'مدينة الكويت', 'حولي': 'حولي', 'الفروانية': 'الفروانية', 'الأحمدي': 'الأحمدي',
    'الجهراء': 'الجهراء', 'القاهرة': 'القاهرة', 'الجيزة': 'الجيزة', 'الإسكندرية': 'الإسكندرية',
    'مدينة نصر': 'القاهرة', 'الشيخ زايد': 'الجيزة', '6 أكتوبر': 'الجيزة', 'المعادي': 'القاهرة',
    'التجمع الخامس': 'القاهرة', 'طنطا': 'طنطا', 'المنصورة': 'المنصورة', 'أسيوط': 'أسيوط'
  };
  var JOB_TYPES = [
    { re: /دوام\s*جزئي|part[\s-]*time/i, label: 'دوام جزئي' },
    { re: /مؤقت|بدل\s*إجازة|محدد\s*المدة|فصلان|شهران|3\s*أشهر|temporary|fixed[\s-]*term/i, label: 'عقد محدد المدة' },
    { re: /إداري|إدارة|administrative|administration/i, label: 'إداري' },
    { re: /دوام\s*كامل|full[\s-]*time|عقد\s*دائم|لمدة\s*سنتين/i, label: 'دوام كامل' },
    { re: /تدريس|تعليم|teaching|teacher|tgt|معلم|وظيفة\s*تعليمية|وظائف\s*تعليمية|education/i, label: 'تدريس' }
  ];
  var SUBJECTS = [
    { re: /إنجليزي|english/i, label: 'اللغة الإنجليزية' },
    { re: /عربي|arabic/i, label: 'اللغة العربية' },
    { re: /رياضيات|math/i, label: 'الرياضيات' },
    { re: /فيزياء|physics/i, label: 'الفيزياء' },
    { re: /كيمياء|chemistry/i, label: 'الكيمياء' },
    { re: /أحياء|biology/i, label: 'الأحياء' },
    { re: /دراسات\s*ال?اجتماعية|اجتماعيات|تاريخ|جغرافيا|سياسية|social\s*studies/i, label: 'الدراسات الاجتماعية' },
    { re: /علوم|science/i, label: 'العلوم' },
    { re: /حاسب|كمبيوتر|computer|ict/i, label: 'الحاسب الآلي' },
    { re: /موسيقى|music/i, label: 'الموسيقى' },
    { re: /فنون|art\b/i, label: 'الفنون' },
    { re: /تربية\s*بدنية|رياضة|physical/i, label: 'التربية البدنية' },
    { re: /دعم\s*التعلم|special|sen\b|احتياجات/i, label: 'دعم التعلم والاحتياجات الخاصة' },
    { re: /قيادة|إدارة\s*مدرسية|principal|leadership|إرشاد/i, label: 'القيادة والإدارة المدرسية' },
    { re: /نفس|psycholog/i, label: 'علم النفس والإرشاد' },
    { re: /رياض\s*أطفال|kindergarten|kg\b/i, label: 'رياض الأطفال' },
    { re: /طفولة\s*مبكرة|early\s*years|pyp|ابتدائي|primary|homeroom/i, label: 'الطفولة المبكرة والمرحلة الابتدائية' }
  ];

  // English labels for the canonical Arabic values above.
  var EN = {
    'الإمارات': 'UAE', 'البحرين': 'Bahrain', 'السعودية': 'Saudi Arabia', 'الكويت': 'Kuwait',
    'سلطنة عمان': 'Oman', 'قطر': 'Qatar', 'مصر': 'Egypt', 'الأردن': 'Jordan', 'المغرب': 'Morocco',
    'تونس': 'Tunisia', 'الجزائر': 'Algeria', 'العراق': 'Iraq', 'لبنان': 'Lebanon', 'سوريا': 'Syria',
    'فلسطين': 'Palestine', 'السودان': 'Sudan', 'ليبيا': 'Libya', 'تركيا': 'Turkey', 'ماليزيا': 'Malaysia',
    'الصين': 'China', 'المملكة المتحدة': 'United Kingdom', 'الولايات المتحدة': 'United States',
    'كندا': 'Canada', 'أستراليا': 'Australia', 'أيرلندا': 'Ireland', 'نيوزيلندا': 'New Zealand',
    'سنغافورة': 'Singapore', 'هونغ كونغ': 'Hong Kong', 'اليابان': 'Japan', 'كوريا الجنوبية': 'South Korea',
    'الهند': 'India', 'جنوب أفريقيا': 'South Africa', 'ألمانيا': 'Germany', 'هولندا': 'Netherlands',
    'فرنسا': 'France', 'إسبانيا': 'Spain', 'إيطاليا': 'Italy', 'السويد': 'Sweden', 'النرويج': 'Norway',
    'الدنمارك': 'Denmark', 'فنلندا': 'Finland', 'بلجيكا': 'Belgium', 'سويسرا': 'Switzerland',
    'النمسا': 'Austria', 'بولندا': 'Poland', 'التشيك': 'Czechia', 'المجر': 'Hungary', 'رومانيا': 'Romania',
    'روسيا': 'Russia', 'أوكرانيا': 'Ukraine', 'اليونان': 'Greece', 'البرتغال': 'Portugal', 'قبرص': 'Cyprus',
    'مالطا': 'Malta', 'تايلاند': 'Thailand', 'فيتنام': 'Vietnam', 'إندونيسيا': 'Indonesia',
    'الفلبين': 'Philippines', 'الإكوادور': 'Ecuador', 'البرازيل': 'Brazil', 'المكسيك': 'Mexico',
    'الأرجنتين': 'Argentina', 'تشيلي': 'Chile', 'كوستاريكا': 'Costa Rica',
    'دبي': 'Dubai', 'أبوظبي': 'Abu Dhabi', 'الشارقة': 'Sharjah', 'عجمان': 'Ajman', 'العين': 'Al Ain',
    'رأس الخيمة': 'Ras Al Khaimah', 'الفجيرة': 'Fujairah', 'أم القيوين': 'Umm Al Quwain', 'الدوحة': 'Doha',
    'الوكرة': 'Al Wakrah', 'مسيعيد': 'Mesaieed', 'دخان': 'Dukhan', 'الريان': 'Al Rayyan', 'الخور': 'Al Khor',
    'اللؤلؤة': 'The Pearl', 'لوسيل': 'Lusail',
    'مسقط': 'Muscat', 'صلالة': 'Salalah', 'بركاء': 'Barka', 'صحار': 'Sohar', 'نزوى': 'Nizwa',
    'المنامة': 'Manama', 'المحرق': 'Muharraq', 'الرفاع': 'Riffa', 'حمالة': 'Hamala', 'دلمونيا': 'Dilmunia',
    'السلماباد': 'Salmabad', 'مدينة حمد': 'Hamad Town', 'سترة': 'Sitra', 'الرياض': 'Riyadh', 'جدة': 'Jeddah',
    'الخبر': 'Khobar', 'الظهران': 'Dhahran', 'الدمام': 'Dammam', 'مكة المكرمة': 'Makkah',
    'المدينة المنورة': 'Madinah', 'الجبيل': 'Jubail', 'مدينة الكويت': 'Kuwait City', 'حولي': 'Hawalli',
    'الفروانية': 'Farwaniya', 'الأحمدي': 'Ahmadi', 'الجهراء': 'Jahra', 'القاهرة': 'Cairo', 'الجيزة': 'Giza',
    'الإسكندرية': 'Alexandria', 'طنطا': 'Tanta', 'المنصورة': 'Mansoura', 'أسيوط': 'Asyut',
    'دوام كامل': 'Full time', 'دوام جزئي': 'Part time', 'تدريس': 'Teaching',
    'إداري': 'Administrative', 'عقد محدد المدة': 'Fixed-term contract',
    'الحاسب الآلي': 'Computer science', 'الدراسات الاجتماعية': 'Social studies', 'الرياضيات': 'Mathematics',
    'الطفولة المبكرة والمرحلة الابتدائية': 'Early years and primary', 'العلوم': 'Science',
    'الفيزياء': 'Physics', 'الكيمياء': 'Chemistry', 'الأحياء': 'Biology',
    'القيادة والإدارة المدرسية': 'Leadership and school management', 'اللغة الإنجليزية': 'English',
    'اللغة العربية': 'Arabic', 'الموسيقى': 'Music', 'الفنون': 'Art',
    'التربية البدنية': 'Physical education', 'دعم التعلم والاحتياجات الخاصة': 'Learning support and SEN',
    'علم النفس والإرشاد': 'Psychology and counselling', 'رياض الأطفال': 'Kindergarten'
  };

  function clean(v) {
    return String(v == null ? '' : v)
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\s+/g, ' ')
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .trim();
  }
  function parts(location) {
    return clean(location).split(/[،,]/).map(function (p) { return p.trim(); }).filter(Boolean);
  }
  function countryOf(location) {
    var list = parts(location);
    for (var i = list.length - 1; i >= 0; i--) {
      var hit = COUNTRIES[list[i]] || COUNTRIES[clean(list[i]).replace(/^دولة\s+/, '')];
      if (hit) return hit;
    }
    return '';
  }
  function cityOf(location) {
    var list = parts(location);
    for (var i = 0; i < list.length; i++) {
      var hit = CITIES[list[i]];
      if (hit) return hit;
    }
    return list.length > 1 ? list[0] : '';
  }
  function matchList(list, value) {
    var v = clean(value);
    if (!v) return '';
    for (var i = 0; i < list.length; i++) if (list[i].re.test(v)) return list[i].label;
    return '';
  }
  function jobTypeOf(type) { return matchList(JOB_TYPES, type); }
  function subjectOf(specialty) { return matchList(SUBJECTS, specialty); }

  function en(value) { return EN[clean(value)] || ''; }
  var api = { clean: clean, countryOf: countryOf, cityOf: cityOf, jobTypeOf: jobTypeOf, subjectOf: subjectOf, en: en };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TGFilters = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
