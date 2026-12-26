/* Display-only application windows for opportunities whose official calendar has several rounds.
   Keyed by scholarship id. Dates are ISO (YYYY-MM-DD). Does not change database rows. */
(function (g) {
  var WINDOWS = { 57: [['2027-01-18', '2027-02-26'], ['2027-03-29', '2027-05-21']],
                  222: [['2027-01-01', '2027-03-01']],
                  73: [['2027-02-08', '2027-02-24']],
                  75: [['2027-01-10', '2027-02-20']],
                  180: [['2026-12-22', '2027-01-17'], ['2027-04-06', '2027-05-06']],
                  181: [['2026-12-15', '2027-02-15']],
                  182: [['2027-01-12', '2027-02-12']] };
  /* Opportunities whose next application window has not been announced yet. They must not read
     "open now": there is no date to show, so they read as upcoming with the embassy or provider
     named as the place the date will be published. No dates are invented here. */
  var PENDING = {
  224: {
    status_ar: 'قريبًا (لم يُعلن موعد فتح نافذة 2027 بعد)',
    status_en: 'Upcoming (2027 window not announced yet)',
    windows_ar: 'لم يُنشر دليل دورة 2027 على البوابة الرسمية حتى 24 ديسمبر 2026، ويُعلن في قسم الإشعارات على studyinkorea.go.kr',
    windows_en: 'The 2027 guideline had not been published on the official portal as of 24 December 2026; it appears in the notice board on studyinkorea.go.kr',
    card_ar: 'لم يُعلن الموعد',
    card_en: 'Date not announced',
    note_ar: 'طريقة التقديم: تُقرأ أولًا في دليل GKS الرسمي عند نشره على البوابة، ثم يُقدَّم عبر السفارة الكورية في بلد المتقدم أو عبر جامعة كورية معتمدة حسب ما يحدده الدليل. لا مواعيد ولا مبالغ هنا لأن دليل 2027 لم يُنشر بعد.',
    note_en: 'How to apply: read the official GKS guideline once it is published on the portal, then apply through the Korean embassy in your country or through a designated Korean university, as the guideline sets out. No dates or amounts are given here because the 2027 guideline has not been published yet.'
  },
  225: {
    status_ar: 'قريبًا (لم يُعلن موعد فتح نافذة 2027 بعد)',
    status_en: 'Upcoming (2027 window not announced yet)',
    windows_ar: 'لم يُعلن موعد دورة 2027 على الصفحة الرسمية لوزارة التعليم اليابانية حتى 24 ديسمبر 2026، ويصدر الإعلان أولًا عبر السفارة اليابانية في بلد المتقدم',
    windows_en: 'The 2027 round had not been announced on the Japanese ministry page as of 24 December 2026; the announcement comes first through the Japanese embassy in your country',
    card_ar: 'لم يُعلن الموعد',
    card_en: 'Date not announced',
    note_ar: 'طريقة التقديم: يبدأ الترشيح من إعلان السفارة أو القنصلية اليابانية في بلد المتقدم أو من الجامعة اليابانية المختارة، ثم تُستكمل استمارة الوزارة والوثائق. لا مواعيد ولا مبالغ هنا لأن إعلان 2027 لم يصدر بعد.',
    note_en: 'How to apply: selection starts with the announcement of the Japanese embassy or consulate in your country, or of the Japanese university you choose, then the ministry form and documents follow. No dates or amounts are given here because the 2027 announcement has not been issued yet.'
  },
  179: {
    status_ar: 'قريبًا (لم يُعلن موعد فتح النافذة بعد)',
    status_en: 'Upcoming (opening date not announced yet)',
    windows_ar: 'لم يُعلن موعد فتح نافذة دورة 2027-2028 بعد، ويُعلن عبر السفارة الأمريكية أو لجنة فولبرايت في بلدك',
    windows_en: 'The 2027-2028 window has not been announced yet; your local U.S. embassy or Fulbright commission publishes it',
    card_ar: 'لم يُعلن الموعد',
    card_en: 'Date not announced',
    note_ar: 'طريقة التقديم: التقديم على برنامج فولبرايت TEA يتم عبر السفارة الأمريكية أو لجنة فولبرايت في بلد المتقدم، وليس عبر رابط موحد. مصر من الدول المشاركة في البرنامج، لكن موعد التقديم المصري لدورة 2027-2028 لم يُعلن بعد على صفحة السفارة، فتابع إعلانات السفارة في بلدك قبل تجهيز الأوراق.',
    note_en: 'How to apply: applications for the Fulbright TEA program go through the U.S. embassy or Fulbright commission in your country, not through one central form. Egypt is a participating country, but the Egyptian deadline for the 2027-2028 cycle has not been published on the embassy page yet, so follow your embassy announcements before preparing documents.'
  } };
  var NOTES = { 222: {
    ar: 'طريقة التقديم: التقديم على نظام جامعة تونغجي الإلكتروني بين 1 يناير و1 مارس 2027، ثم التسجيل في نظام مجلس المنح الدراسية الصيني قبل 29 مارس 2027 بعد الحصول على إشعار القبول من الجامعة، واختيار النوع A ورمز الجهة 1563.',
    en: 'How to apply: apply through the Tongji University online application system between January 1 and March 1, 2027, then register in the China Scholarship Council system by March 29, 2027 once you hold the university admission notice, choosing Type A and organisation code 1563.'
  }, 73: {
    ar: 'طريقة التقديم: قدّم أولًا إلى برنامج ماجستير مؤهل عبر University Admissions في موعد أقصاه 15 يناير 2027. ثم قدّم طلب المنحة لدى المعهد السويدي من 8 إلى 24 فبراير 2027. تُغلق بوابة المنحة الساعة 14:59 بتوقيت وسط أوروبا في اليوم الأخير.',
    en: 'How to apply: First apply to an eligible master’s programme through University Admissions by January 15, 2027. Then submit your scholarship application to the Swedish Institute from February 8 to 24, 2027. The scholarship portal closes at 14:59 CET on the last day.'
  }, 180: {
    ar: 'طريقة التقديم: قدّم أولًا على برنامج ماجستير تدريس العربية لغير الناطقين بها (TAFL) في الجامعة الأمريكية بالقاهرة قبل موعد الزمالة بأسبوعين على الأقل، ثم املأ طلب الزمالة الإلكتروني داخل نافذة التقديم. الدورة الثانية لخريف 2027 تفتح في 6 أبريل وتغلق في 6 مايو 2027.',
    en: 'How to apply: apply first to the MA in Teaching Arabic as a Foreign Language (TAFL) at the American University in Cairo at least two weeks before the fellowship deadline, then submit the online fellowship application inside the window. The second Fall 2027 cycle opens 6 April and closes 6 May 2027.'
  }, 181: {
    ar: 'طريقة التقديم: التقديم إلكتروني عبر بوابة EDU_MIG الرسمية. نافذة المنح للعام 2027 تفتح في 15 ديسمبر 2026 وتغلق في 15 فبراير 2027، ثم تُفتح نافذة للطلاب غير الممولين في ربيع 2027؛ وصفحة البرنامج تذكر تاريخين مختلفين لبدايتها، فراجع صفحة البرنامج الرسمية للتأكد من الموعد.',
    en: 'How to apply: applications are submitted online through the official EDU_MIG portal. The 2027 scholarship window opens 15 December 2026 and closes 15 February 2027, followed by a self-funded window in spring 2027; the programme page gives two different start dates for it, so check the official programme page for that date.'
  }, 182: {
    ar: 'طريقة التقديم: التقديم مجاني وإلكتروني عبر الموقع الرسمي لبرنامج GLOBED. مواعيد نافذة دورة 2027-2029 معلنة على الموقع بشكل تقريبي (منتصف يناير إلى منتصف فبراير 2027)، فراجع صفحة التقديم الرسمية للتأكد قبل الإرسال.',
    en: 'How to apply: applications are free and submitted online through the official GLOBED website. The 2027-2029 window dates are announced as approximate (mid-January to mid-February 2027), so check the official admission page before submitting.'
  }, 75: {
    ar: 'طريقة التقديم: التقديم مجاني ويتم إلكترونيًا عبر بوابة Türkiye Bursları عند فتح النافذة، وتُقبل الطلبات في دورة واحدة سنويًا. راجع التقويم الرسمي للبرنامج للتأكد من مواعيد الدورة القادمة.',
    en: 'How to apply: applications are free and are submitted online through the Türkiye Bursları portal once the window opens, with one application round per year. Check the programme official calendar to confirm the dates of the next round.'
  } };
  var AR_M = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var EN_M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var AR_N = ['الأولى', 'الثانية', 'الثالثة'], EN_N = ['first', 'second', 'third'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayIso() {
    try {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      if (/^\d{4}-\d{2}-\d{2}$/.test(p)) return p;
    } catch (e) {}
    var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function fmt(iso, en) { var a = iso.split('-').map(Number); return en ? EN_M[a[1] - 1] + ' ' + a[2] + ', ' + a[0] : a[2] + ' ' + AR_M[a[1] - 1] + ' ' + a[0]; }
  function fmtShort(iso, en) { var a = iso.split('-').map(Number); return en ? EN_M[a[1] - 1] + ' ' + a[2] : a[2] + ' ' + AR_M[a[1] - 1]; }
  function range(w, en) {
    var y = w[1].slice(0, 4);
    return fmtShort(w[0], en) + (en ? ' to ' : ' – ') + fmtShort(w[1], en) + (en ? ', ' : ' ') + y;
  }
  function tgWin(id, lang, today) {
    var W = WINDOWS[Number(id)];
    if (!W) {
      var P = PENDING[Number(id)];
      if (!P) return null;
      var pe = lang === 'en';
      return { state: 'upcoming', status: pe ? P.status_en : P.status_ar, windowsText: pe ? P.windows_en : P.windows_ar, cardDeadline: pe ? P.card_en : P.card_ar, note: pe ? P.note_en : P.note_ar, applyLabel: pe ? 'Official program page ↗' : 'الصفحة الرسمية للبرنامج ↗', windows: [] };
    }
    var en = lang === 'en', t = today || todayIso(), i, cur = -1, next = -1;
    for (i = 0; i < W.length; i++) {
      if (t >= W[i][0] && t <= W[i][1]) { cur = i; break; }
      if (t < W[i][0] && next < 0) next = i;
    }
    var state, status, nextText = '';
    if (cur >= 0) {
      state = 'open';
      status = en ? 'Open now (' + EN_N[cur] + ' window closes ' + fmt(W[cur][1], true) + ')' : 'مفتوحة الآن (تنتهي النافذة ' + AR_N[cur] + ' في ' + fmt(W[cur][1]) + ')';
    } else if (next >= 0) {
      state = 'upcoming';
      nextText = en ? 'The ' + EN_N[next] + ' window opens ' + fmt(W[next][0], true) : 'تفتح النافذة ' + AR_N[next] + ' في ' + fmt(W[next][0]);
      status = en ? 'Upcoming (' + nextText + ')' : 'قريبًا (' + nextText + ')';
    } else { state = 'closed'; status = en ? 'Closed' : 'مغلقة'; }
    var list = W.map(function (w, k) { return (en ? 'Window ' + (k + 1) + ': ' : 'النافذة ' + AR_N[k] + ': ') + range(w, en); });
    var windowsText = list.join(en ? ' | ' : ' · ');
    var cardDeadline = state === 'upcoming' ? (en ? 'Opens: ' : 'تبدأ: ') + fmt(W[next][0], en) : state === 'open' ? (en ? 'Closes: ' : 'تنتهي: ') + fmt(W[cur][1], en) : '';
    var custom = NOTES[Number(id)];
    var note = custom ? (en ? custom.en : custom.ar) : (en
      ? 'How to apply: start with the university. The application form link is only sent to candidates who are admitted unconditionally (except for funding) to a participating master\'s program and shortlisted by that university. Contact the university offering your target program first, then apply in its window. Check the official World Bank page for the current list of programs per window.'
      : 'طريقة التقديم: ابدأ بالجامعة. لا يُنشر رابط استمارة المنحة للعامة، وإنما تُرسله الجامعة فقط للمرشحين المقبولين قبولًا غير مشروط (باستثناء التمويل) في أحد برامج الماجستير المشاركة والذين تدرجهم ضمن المؤهلين. تواصل أولًا مع الجامعة التي تقدم البرنامج الذي تستهدفه، ثم قدّم في نافذته. راجع صفحة البنك الدولي الرسمية لقائمة البرامج الحالية لكل نافذة.');
    return { state: state, status: status, windowsText: windowsText, cardDeadline: cardDeadline, note: note, applyLabel: en ? 'Official program page ↗' : 'الصفحة الرسمية للبرنامج ↗', windows: W };
  }
  g.tgWin = tgWin;
  if (typeof module !== 'undefined' && module.exports) module.exports = { tgWin: tgWin };
})(typeof window !== 'undefined' ? window : globalThis);
