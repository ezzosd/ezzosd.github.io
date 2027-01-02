/* TeachGrant — "Write the application email" widget for job pages.
   Loaded with a plain <script defer> on /job/<id>/ and /en/job/<id>/ pages, and on
   /services/apply-email/ where only the shared builder (window.TGApplyEmail) is used.
   Reads the advert's own facts from the page, takes the visitor's details once
   (kept in localStorage on their device), and writes a short Arabic and English
   email. Nothing is uploaded and no server is contacted. */
(function () {
  'use strict';
  var L = document.documentElement.lang === 'en' ? 'en' : 'ar';

  var TXT = {
    ar: {
      btn: '✉ اكتب إيميل التقديم', title: 'إيميل تقديم جاهز لهذه الوظيفة',
      note: 'مبني على بيانات الإعلان نفسه (المدرسة، المادة، المدينة، آخر موعد). بياناتك تُحفظ على جهازك فقط ولا تُرسل إلى أي خادم.',
      name: 'اسمك الكامل', email: 'بريدك الإلكتروني', phone: 'رقم الهاتف (اختياري)',
      years: 'سنوات الخبرة في التدريس', degree: 'مؤهلك وتخصصك',
      extra: 'سطر عن خبرتك (اختياري)', extraPh: 'مثال: درّست الرياضيات للمرحلة الثانوية بالمنهج البريطاني 4 سنوات',
      go: 'أنشئ الإيميل', track: 'سجّل هذا الطلب في المتابعة', tracked: 'تم التسجيل في متابعة الطلبات ✓',
      openTracker: 'افتح متابعة الطلبات ←', copy: 'نسخ', copied: 'تم النسخ ✓',
      need: 'اكتب اسمك وبريدك الإلكتروني أولًا.', close: 'إغلاق',
      outAr: 'النسخة العربية', outEn: 'English version', mail: 'افتح في بريدك',
      gmail: 'إرسال من Gmail', note2: 'راجع الإيميل قبل الإرسال، وأرسله إلى بريد المدرسة المعلن في الإعلان الرسمي.'
    },
    en: {
      btn: '✉ Write the application email', title: 'An application email for this job',
      note: 'Built from this advert\'s own facts (school, subject, city, closing date). Your details stay on your device and are never sent to a server.',
      name: 'Your full name', email: 'Your email', phone: 'Phone (optional)',
      years: 'Years of teaching experience', degree: 'Your qualification and subject',
      extra: 'One line about your experience (optional)', extraPh: 'e.g. Taught secondary maths on the British curriculum for 4 years',
      go: 'Write the email', track: 'Add this application to my tracker', tracked: 'Added to your tracker ✓',
      openTracker: 'Open the application tracker →', copy: 'Copy', copied: 'Copied ✓',
      need: 'Add your name and email first.', close: 'Close',
      outAr: 'النسخة العربية', outEn: 'English version', mail: 'Open in your mail app',
      gmail: 'Send from Gmail', note2: 'Read it once before you send, and send it to the address printed in the school\'s own advert.'
    }
  }[L];

  function store(k, v) {
    try {
      if (v === undefined) { var r = localStorage.getItem('tg_' + k); return r ? JSON.parse(r) : null; }
      localStorage.setItem('tg_' + k, JSON.stringify(v));
    } catch (e) { return null; }
  }

  /* ---------- shared builder: used here and by /services/apply-email/ ---------- */
  function build(job, vis) {
    vis = vis || {};
    var AR = /[\u0600-\u06FF]/;
    /* the advert data is Arabic; the English version names the role in English instead of
       pasting the Arabic title into an English sentence */
    var SUBJ_EN = [
      [/رياضيات|حساب|mathemat/, 'mathematics'],
      [/انجليز|english/, 'English'],
      [/عرب|arabic/, 'Arabic'],
      [/فيزياء|physics/, 'physics'],
      [/كيمياء|chemistry/, 'chemistry'],
      [/احياء|biology/, 'biology'],
      [/علوم|science/, 'science'],
      [/دراسات|اجتماع|تاريخ|جغراف|social studies/, 'social studies'],
      [/حاسب|حاسوب|تقني|computer|\bict\b/, 'computing'],
      [/موسيق|music/, 'music'],
      [/فنون|\bart\b/, 'art'],
      [/بدني|physical education|\bpe\b/, 'physical education'],
      [/احتياج|دعم التعلم|تربيه خاص|learning support|\bsen\b/, 'learning support'],
      [/قياد|مدير|نائب|principal|leadership/, 'leadership'],
      [/رياض الاطفال|روض|kindergarten|early years/, 'early years'],
      [/اسلام|islamic/, 'Islamic studies'],
      [/ارشاد|نفس|counsel/, 'counselling'],
      [/فرنس|french/, 'French'],
      [/ابتدائ|primary/, 'primary'],
      [/ثانو|secondary/, 'secondary']
    ];
    function normAr(t) { return String(t || '').toLowerCase().replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
    function subjectEnOf(job) {
      /* the subject sits in the first part of the Arabic title; the school name follows the dash
         and often contains a subject word of its own ("الكلية الإنجليزية"), so only the head counts */
      var head = String(job.title || '').split(/[\u2013\u2014]|\s-\s/)[0];
      var t = normAr(job.subject || head);
      for (var i = 0; i < SUBJ_EN.length; i++) { if (SUBJ_EN[i][0].test(t)) return SUBJ_EN[i][1]; }
      return '';
    }
    function yearWord(n, lang) {
      n = parseInt(n, 10);
      if (!n) return '';
      if (lang === 'en') return n + (n === 1 ? ' year' : ' years');
      return n + (n === 1 ? ' سنة' : n === 2 ? ' سنتان' : n <= 10 ? ' سنوات' : ' سنة');
    }
    /* each version is written in its own language: an Arabic city or title never lands inside the
       English sentence as a bare fragment */
    var whereAr = [job.city, job.country].filter(Boolean).join('، ');
    var whereEn = [AR.test(job.city || '') ? '' : job.city, AR.test(job.country || '') ? '' : job.country].filter(Boolean).join(', ');
    var titleAr = job.title || '';
    var subjEn = subjectEnOf(job);
    /* keep the Latin part of a school name: "ISP Middle East (شبكة مدارس في الإمارات)" -> "ISP Middle East" */
    function latinSchool(v) {
      return String(v || '')
        .replace(/\([^)]*[\u0600-\u06FF][^)]*\)/g, ' ')
        .replace(/[\u0600-\u06FF]+/g, ' ')
        .replace(/[\s,;:\-–—]+/g, ' ').replace(/\s+/g, ' ').trim();
    }
    var schoolEn = latinSchool(job.school);
    var roleEn = subjEn ? 'the ' + subjEn + ' teaching position' : 'the advertised teaching position';
    var titleEn = roleEn + (schoolEn ? ' at ' + schoolEn : '');
    var yearsAr = yearWord(vis.years, 'ar');
    var yearsEn = yearWord(vis.years, 'en');
    /* the English version reads a date the page published in Arabic */
    var MON = { 'يناير': 'January', 'فبراير': 'February', 'مارس': 'March', 'أبريل': 'April', 'ابريل': 'April', 'مايو': 'May', 'يونيو': 'June', 'يوليو': 'July', 'أغسطس': 'August', 'اغسطس': 'August', 'سبتمبر': 'September', 'أكتوبر': 'October', 'اكتوبر': 'October', 'نوفمبر': 'November', 'ديسمبر': 'December' };
    function latinDate(v) {
      var t = String(v || '').replace(/[\u0660-\u0669]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 1584); });
      Object.keys(MON).forEach(function (k) { t = t.split(k).join(MON[k]); });
      return AR.test(t) ? '' : t;
    }
    var deadlineEn = latinDate(job.deadline);

    var A = [];
    A.push('السادة/ ' + (job.school || 'المسؤولين عن التوظيف') + ' المحترمين،');
    A.push('أتقدم إليكم بطلبي لشغل وظيفة «' + titleAr + '»' + (whereAr ? ' في ' + whereAr : '') + (job.deadline ? '، المعلنة حتى ' + job.deadline : '') + '.');
    var me = [];
    if (yearsAr) me.push('لديّ ' + yearsAr + ' من الخبرة في التدريس');
    if (vis.degree) me.push((me.length ? 'وحاصل/ة على ' : 'أحمل ') + vis.degree);
    if (me.length) A.push(me.join('، ') + '.');
    if (vis.extra) A.push(vis.extra.replace(/[.。]$/, '') + '.');
    A.push('يسعدني إرفاق سيرتي الذاتية وشهاداتي، وأتطلع إلى مناقشة طلبي في مقابلة في الوقت الذي يناسبكم.');
    A.push('وتفضلوا بقبول فائق الاحترام،');
    A.push([vis.name, vis.phone, vis.email].filter(Boolean).join(' · '));
    if (job.url) A.push(job.url);

    var E = [];
    E.push('Dear ' + (schoolEn || 'Hiring Team') + ',');
    E.push('I am writing to apply for ' + titleEn + (whereEn ? ' in ' + whereEn : '') + (deadlineEn ? ', closing on ' + deadlineEn : '') + '.');
    var meEn = [];
    if (yearsEn) meEn.push('I have ' + yearsEn + ' of teaching experience');
    if (vis.degree) meEn.push((meEn.length ? 'and hold ' : 'I hold ') + vis.degree);
    if (meEn.length) E.push(meEn.join(' ') + '.');
    if (vis.extra) E.push(vis.extra.replace(/[.。]$/, '') + '.');
    E.push('I would be glad to send my CV and certificates, and I am available for an interview at your convenience.');
    E.push('Kind regards,');
    E.push([vis.name, vis.phone, vis.email].filter(Boolean).join(' · '));
    if (job.url) E.push(job.url);

    return {
      ar: A.join('\n'), en: E.join('\n'),
      subjectAr: 'التقديم على وظيفة ' + titleAr + (vis.name ? ' — ' + vis.name : ''),
      subjectEn: 'Application for ' + titleEn + (vis.name ? ' — ' + vis.name : '')
    };
  }
  window.TGApplyEmail = { build: build, txt: TXT };

  /* ---------- the widget itself (job pages only) ---------- */
  var art = document.querySelector('article');
  if (!art) return;

  function start() {
    var actions = art.querySelector('.actions') || art.querySelector('.tg-detail-actions');
    if (!actions) {
      var anchor = art.querySelector('.org') || art.querySelector('h1');
      if (!anchor) return;
      actions = document.createElement('div');
      actions.className = 'actions';
      anchor.parentNode.insertBefore(actions, anchor.nextSibling);
    }

    function txt(sel) { var e = art.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
    function fact(label) {
      var out = '';
      Array.prototype.forEach.call(art.querySelectorAll('.facts .fact'), function (f) {
        var b = f.querySelector('b'), s = f.querySelector('span');
        if (b && s && b.textContent.trim() === label) out = s.textContent.replace(/\s+/g, ' ').trim();
      });
      return out;
    }
    var JOB = {
      title: txt('h1'),
      school: (function () { var o = art.querySelector('.org'); return o ? o.textContent.replace(/\s+/g, ' ').trim() : ''; })(),
      country: L === 'en' ? fact('Country') : fact('الدولة'),
      city: L === 'en' ? fact('City') : fact('المدينة'),
      subject: L === 'en' ? (function () { var m = (art.textContent || '').match(/Subject as stated in the advert:\s*([^.]{2,80})\./); return m ? m[1].trim() : ''; })() : fact('التخصص'),
      curriculum: L === 'en' ? fact('Curriculum') : fact('المنهج'),
      deadline: (L === 'en' ? fact('Deadline') : fact('آخر موعد للتقديم')).replace(/\s*\(.*?\)\s*$/, ''),
      url: location.href.split('#')[0]
    };

    var v = store('je_v') || {};

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tgje-open';
    btn.textContent = TXT.btn;
    actions.appendChild(btn);

    var box = document.createElement('div');
    box.className = 'tgje';
    box.hidden = true;
    box.innerHTML =
      '<div class="tgje-head"><strong>' + TXT.title + '</strong><button type="button" class="tgje-x" aria-label="' + TXT.close + '">×</button></div>' +
      '<p class="tgje-note">' + TXT.note + '</p>' +
      '<div class="tgje-grid">' +
        '<label>' + TXT.name + '<input id="tgjeName" type="text" autocomplete="name"></label>' +
        '<label>' + TXT.email + '<input id="tgjeEmail" type="email" autocomplete="email" dir="ltr"></label>' +
        '<label>' + TXT.phone + '<input id="tgjePhone" type="tel" autocomplete="tel" dir="ltr"></label>' +
        '<label>' + TXT.years + '<input id="tgjeYears" type="number" min="0" max="50" step="1" inputmode="numeric"></label>' +
        '<label class="full">' + TXT.degree + '<input id="tgjeDegree" type="text"></label>' +
        '<label class="full">' + TXT.extra + '<input id="tgjeExtra" type="text" placeholder="' + TXT.extraPh.replace(/"/g, '&quot;') + '"></label>' +
      '</div>' +
      '<div class="tgje-actions"><button type="button" class="tgje-go">' + TXT.go + '</button><button type="button" class="tgje-track">' + TXT.track + '</button></div>' +
      '<p class="tgje-msg" role="status"></p>' +
      '<div class="tgje-out" hidden>' +
        '<div class="tgje-block"><div class="tgje-bh"><span>' + TXT.outAr + '</span><button type="button" class="tgje-copy" data-t="tgjeAr">' + TXT.copy + '</button></div><textarea id="tgjeAr" readonly dir="rtl"></textarea></div>' +
        '<div class="tgje-block"><div class="tgje-bh"><span>' + TXT.outEn + '</span><button type="button" class="tgje-copy" data-t="tgjeEn">' + TXT.copy + '</button></div><textarea id="tgjeEn" readonly dir="ltr"></textarea></div>' +
        '<div class="tgje-links"><a class="tgje-mail" href="#">' + TXT.mail + '</a><a class="tgje-gmail" href="#" target="_blank" rel="noopener">' + TXT.gmail + '</a></div>' +
        '<p class="tgje-note">' + TXT.note2 + '</p>' +
      '</div>';
    actions.parentNode.insertBefore(box, actions.nextSibling);

    var css = document.createElement('style');
    css.textContent = [
      '.tgje-open{border:1px solid #dce6f1;background:#fff;color:#29445f;border-radius:10px;padding:8px 13px;font:inherit;font-weight:800;cursor:pointer}',
      '.tgje-open:hover{background:#f2f7fd}',
      '.tgje{margin:0 0 22px;padding:16px 18px;border:1px solid #cfe3f7;border-radius:16px;background:linear-gradient(135deg,#f6faff,#fbfdff)}',
      '.tgje-head{display:flex;justify-content:space-between;align-items:center;gap:10px}',
      '.tgje-head strong{color:#102b46;font-size:1.02rem}',
      '.tgje-x{border:0;background:none;font-size:1.4rem;line-height:1;color:#64748b;cursor:pointer;padding:0 4px}',
      '.tgje-note{color:#52657b;font-size:.86rem;line-height:1.7;margin:6px 0 12px}',
      '.tgje-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
      '.tgje-grid label{display:flex;flex-direction:column;gap:4px;font-size:.86rem;font-weight:800;color:#29445f}',
      '.tgje-grid label.full{grid-column:1/-1}',
      '.tgje-grid input{border:1px solid #d6e0ec;border-radius:9px;padding:9px 11px;font:inherit;background:#fff;color:#172b43}',
      '.tgje-grid input:focus{outline:none;border-color:#75a5e8;box-shadow:0 0 0 3px rgba(37,99,235,.12)}',
      '.tgje-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
      '.tgje-go{border:0;border-radius:10px;padding:10px 16px;background:#2563eb;color:#fff;font:inherit;font-weight:800;cursor:pointer}',
      '.tgje-track{border:1px solid #dce6f1;border-radius:10px;padding:10px 16px;background:#fff;color:#29445f;font:inherit;font-weight:800;cursor:pointer}',
      '.tgje-msg{font-size:.86rem;font-weight:700;color:#0f766e;margin:8px 0 0;min-height:1em}',
      '.tgje-msg a{color:#1d5cc2;text-decoration:underline}',
      '.tgje-out{margin-top:14px}',
      '.tgje-block{margin-bottom:12px}',
      '.tgje-bh{display:flex;justify-content:space-between;align-items:center;font-size:.86rem;font-weight:800;color:#29445f;margin-bottom:4px}',
      '.tgje-copy{border:1px solid #dce6f1;background:#fff;border-radius:8px;padding:4px 10px;font:inherit;font-size:.8rem;font-weight:800;color:#1d5cc2;cursor:pointer}',
      '.tgje textarea{width:100%;box-sizing:border-box;min-height:190px;border:1px solid #d6e0ec;border-radius:10px;padding:10px 12px;font:inherit;font-size:.9rem;line-height:1.8;background:#fff;color:#172b43;resize:vertical}',
      '.tgje-links{display:flex;gap:10px;flex-wrap:wrap;margin:4px 0 0}',
      '.tgje-links a{font-size:.86rem;font-weight:800;color:#1d5cc2;text-decoration:underline}',
      '@media(max-width:600px){.tgje-grid{grid-template-columns:1fr}.tgje{padding:14px}}',
      '@media print{.tgje,.tgje-open{display:none!important}}'
    ].join('');
    document.head.appendChild(css);

    function el(id) { return box.querySelector('#' + id); }
    ['Name', 'Email', 'Phone', 'Years', 'Degree', 'Extra'].forEach(function (k) {
      var i = el('tgje' + k);
      if (v[k.toLowerCase()] != null) i.value = v[k.toLowerCase()];
      i.addEventListener('input', save);
      i.addEventListener('change', save);
    });
    function save() {
      v = { name: el('tgjeName').value.trim(), email: el('tgjeEmail').value.trim(), phone: el('tgjePhone').value.trim(), years: el('tgjeYears').value.trim(), degree: el('tgjeDegree').value.trim(), extra: el('tgjeExtra').value.trim() };
      store('je_v', v);
    }

    btn.addEventListener('click', function () {
      box.hidden = false;
      el('tgjeName').focus();
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    box.addEventListener('click', function (e) {
      var t = e.target;
      if (t.classList.contains('tgje-x')) { box.hidden = true; return; }
      if (t.classList.contains('tgje-go')) {
        save();
        if (!v.name || !v.email) { box.querySelector('.tgje-msg').textContent = TXT.need; return; }
        box.querySelector('.tgje-msg').textContent = '';
        var mail = build(JOB, v);
        el('tgjeAr').value = mail.subjectAr + '\n\n' + mail.ar;
        el('tgjeEn').value = mail.subjectEn + '\n\n' + mail.en;
        box.querySelector('.tgje-out').hidden = false;
        var s = encodeURIComponent(mail.subjectEn);
        var b = encodeURIComponent(mail.en + '\n\n' + mail.ar);
        box.querySelector('.tgje-mail').href = 'mailto:?subject=' + s + '&body=' + b;
        box.querySelector('.tgje-gmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&su=' + s + '&body=' + b;
        return;
      }
      if (t.classList.contains('tgje-copy')) {
        var ta = el(t.getAttribute('data-t'));
        ta.removeAttribute('readonly'); ta.select();
        var done = function () { ta.setAttribute('readonly', ''); var o = t.textContent; t.textContent = TXT.copied; setTimeout(function () { t.textContent = o; }, 1500); };
        try {
          if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, function () { document.execCommand('copy'); done(); });
          else { document.execCommand('copy'); done(); }
        } catch (x) { }
        ta.setAttribute('readonly', '');
        return;
      }
      if (t.classList.contains('tgje-track')) {
        var list = store('track') || [];
        if (!Array.isArray(list)) list = [];
        var id = (JOB.url.match(/\/job\/(\d+)\//) || [])[1] || JOB.url;
        if (!list.some(function (x) { return x && String(x.link) === JOB.url; })) {
          list.push({ id: String(id), title: JOB.title, company: JOB.school, country: [JOB.city, JOB.country].filter(Boolean).join('، '), date: new Date().toISOString().slice(0, 10), link: JOB.url, method: 'email', notes: '' });
          store('track', list);
        }
        box.querySelector('.tgje-msg').innerHTML = TXT.tracked + ' <a href="' + (L === 'en' ? '/en/services/tracker/' : '/services/tracker/') + '">' + TXT.openTracker + '</a>';
        return;
      }
    });
  }

  /* Generated job pages carry the title in the HTML; /en/job.html renders it after load. */
  if (art.querySelector('h1')) start();
  else {
    var tries = 0;
    var iv = setInterval(function () {
      if (art.querySelector('h1') || ++tries > 50) {
        clearInterval(iv);
        if (art.querySelector('h1')) start();
      }
    }, 150);
  }
})();
