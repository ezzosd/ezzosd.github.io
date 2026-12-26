/* Country hub pagination.
 *
 * The hub ships its first page of adverts in the HTML (so crawlers and first paint get a full
 * list), then this file appends the next page of 24 on each click. The order of every id is in
 * the page as JSON, so the client asks the database only for the ids it is about to show:
 * one small query per click instead of the 5 MB job snapshot.
 */
(function () {
  var box = document.getElementById('jobs');
  var btn = document.getElementById('tg-more-jobs');
  var idsNode = document.getElementById('tg-more-ids');
  if (!box || !btn || !idsNode) return;

  var PAGE = 24;
  var pending = [];
  try { pending = JSON.parse(idsNode.textContent || '[]'); } catch (e) { pending = []; }
  var shown = Number(btn.getAttribute('data-shown') || box.querySelectorAll('article.job').length);
  var total = Number(btn.getAttribute('data-total') || shown + pending.length);

  var SUPABASE_URL = 'https://dutpuwqybdzhjbiwrvcc.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_oB9EVKpBUfRJMKMtF60D4Q_cDFKwtFk';

  function meta(description) {
    var m = String(description || '').match(/<!--TG_JOB_META:([A-Za-z0-9+/=]+)-->/);
    if (!m) return {};
    try { return JSON.parse(decodeURIComponent(escape(atob(m[1])))); } catch (e) { return {}; }
  }
  function clean(s) {
    return String(s || '')
      .replace(/<!--TG_JOB_META:[A-Za-z0-9+/=]+-->/g, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function snippet(s, n) {
    var t = clean(s);
    if (t.length <= n) return t;
    var c = t.slice(0, n), i = c.lastIndexOf(' ');
    return (i > 40 ? c.slice(0, i) : c).replace(/[\s،,.:;!?\-–—]+$/, '');
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(u) {
    try { var x = new URL(u); return ['http:', 'https:'].indexOf(x.protocol) >= 0 ? x.href : '#'; } catch (e) { return '#'; }
  }
  function card(j) {
    var m = meta(j.description);
    var apply = safeUrl(j.apply_link || j.link || j.url);
    return '<article class="job"><h3><a class="job-title-link" href="/job/' + encodeURIComponent(j.id) + '/">' + esc(j.title || 'وظيفة تعليمية') + '</a>' +
      (m.featured === true ? '<span class="tg-feat" style="display:inline-block;background:#d9a441;color:#172b43;font-weight:800;font-size:12px;line-height:1;padding:5px 10px;border-radius:999px;margin-inline-start:8px;vertical-align:middle">إعلان مميز</span>' : '') +
      '</h3><p class="muted">' + esc(j.company || 'جهة العمل غير محددة') + '</p>' +
      '<p>الدولة: ' + esc(j.location || '') + '</p>' +
      '<p>المدينة: ' + esc(m.city || 'غير محددة') + '</p>' +
      '<p>التخصص: ' + esc(m.specialty || 'غير محدد') + '</p>' +
      '<p class="muted">' + esc(snippet(j.description, 240)) + '</p>' +
      (apply !== '#' ? '<a class="apply" href="' + esc(apply) + '" target="_blank" rel="noopener noreferrer">التقديم على الوظيفة ↗</a>' : '') +
      '</article>';
  }
  function label() {
    btn.textContent = 'عرض المزيد (' + shown + ' من ' + total + ')';
  }
  function load(batch) {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      var client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      return client.from('jobs').select('*').in('id', batch).then(function (r) {
        if (r.error) throw r.error;
        return r.data || [];
      });
    }
    return Promise.reject(new Error('no supabase client'));
  }

  btn.addEventListener('click', function () {
    if (!pending.length) return;
    btn.disabled = true;
    var batch = pending.slice(0, PAGE);
    load(batch).then(function (rows) {
      var byId = {};
      rows.forEach(function (r) { byId[String(r.id)] = r; });
      var html = '';
      batch.forEach(function (id) { var r = byId[String(id)]; if (r) html += card(r); });
      if (!html) throw new Error('nothing rendered');
      box.insertAdjacentHTML('beforeend', html);
      pending = pending.slice(PAGE);
      shown += batch.length;
      btn.disabled = false;
      if (!pending.length) {
        var wrap = btn.parentNode;
        if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
      } else {
        label();
      }
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = 'تعذر تحميل بقية الوظائف. اضغط للمحاولة مرة أخرى.';
    });
  });
})();
