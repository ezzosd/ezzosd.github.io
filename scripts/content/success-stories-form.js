/* Success-story form: builds the message in the visitor's own mail app.
   There is no server behind this form on purpose. The site is static, and a story only counts
   after a person at TeachGrant has read it, checked it and got an explicit yes to publish it,
   so the message has to land in the mailbox a human reads: jobs@teachgrant.tech.
   The copy button is the fallback for a phone or desktop with no mail app set up. */
(function () {
  var f = document.getElementById('storyForm');
  if (!f) return;
  var note = document.getElementById('formNote');
  var MAIL = 'contact@teachgrant.tech'; // the FormSubmit-activated address

  function val(id) {
    var el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }
  function say(msg, cls) {
    if (!note) return;
    note.className = 'form-note ' + (cls || '');
    note.textContent = msg;
  }
  function build() {
    var pub = f.querySelector('input[name="publish"]:checked');
    var lines = [];
    lines.push('قصة نجاح لموقع TeachGrant');
    lines.push('');
    lines.push('الاسم: ' + (val('sName') || 'بدون اسم'));
    lines.push('البريد للتواصل: ' + (val('sEmail') || 'لم يُذكر'));
    lines.push('الوظيفة أو المنحة: ' + val('sRole'));
    lines.push('المدرسة أو الجامعة: ' + (val('sSchool') || 'لم تُذكر'));
    lines.push('الدولة: ' + val('sCountry'));
    lines.push('السنة: ' + val('sYear'));
    lines.push('نشر الاسم: ' + (pub ? pub.value : 'لم يُحدد'));
    lines.push('');
    lines.push('القصة:');
    lines.push(val('sStory'));
    return lines.join('\n');
  }
  function words(s) {
    return String(s || '').split(/\s+/).filter(Boolean).length;
  }

  f.addEventListener('submit', function (e) {
    // Only a failed check stops the submit; a complete story posts to FormSubmit natively.
    var need = ['sRole', 'sCountry', 'sYear', 'sStory'];
    for (var i = 0; i < need.length; i += 1) {
      var el = document.getElementById(need[i]);
      if (!el || !String(el.value || '').trim()) {
        e.preventDefault();
        say('اكتب «' + ((el && el.getAttribute('data-label')) || 'الحقول المطلوبة') + '» قبل الإرسال.', 'err');
        if (el) el.focus();
        return;
      }
    }
    if (words(val('sStory')) < 60) {
      e.preventDefault();
      say('القصة قصيرة جدًا. اكتب ٦٠ كلمة على الأقل (و٣٠٠ كلمة أفضل) لنعرف ما حدث فعلًا.', 'err');
      document.getElementById('sStory').focus();
      return;
    }
    var agree = document.getElementById('sAgree');
    if (!agree || !agree.checked) {
      e.preventDefault();
      say('يجب الموافقة على نشر القصة بعد التحقق منها.', 'err');
      return;
    }
    // Everything checks out: let the browser post the form to FormSubmit natively, so the story
    // reaches contact@teachgrant.tech even when the visitor has no mail app on the device.
    say('جارٍ إرسال القصة…', 'ok');
  });

  var copyBtn = document.getElementById('copyStory');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = build();
      function done() { say('نُسخ النص. أرسله إلى ' + MAIL + ' من بريدك.', 'ok'); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'readonly');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (err) { say('تعذّر النسخ تلقائيًا. انسخ النص من حقل القصة يدويًا.', 'err'); }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
    });
  }

  // FormSubmit sends the visitor back here with ?sent=1 once the story is on its way.
  if (/[?&]sent=1/.test(location.search)) {
    say('وصلتنا قصتك. نقرأها ونتواصل معك على البريد الذي كتبته قبل أي نشر.', 'ok');
    f.querySelectorAll('input,select,textarea,button').forEach(function (el) { el.disabled = true; });
  }
})();
