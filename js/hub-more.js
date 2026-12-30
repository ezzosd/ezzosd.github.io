/* Country hub pagination.
 *
 * The hub ships its first page of adverts in the HTML, then this file appends the next 24 on each
 * click. The order of every id is in the page as JSON. The cards come from the files the build
 * writes — data/idx/jobs.json says where each id sits (country + position) and
 * data/cards/jobs/<country>/<n>.json holds 60 cards — so a click reads one or two small files
 * instead of asking the database for rows.
 */
(function () {
  var box = document.getElementById('jobs');
  var btn = document.getElementById('tg-more-jobs');
  var idsNode = document.getElementById('tg-more-ids');
  if (!box || !btn || !idsNode) return;

  var PAGE = 24;
  var CHUNK = 60;
  var FEAT = '<span class="tg-feat" style="display:inline-block;background:#d9a441;color:#172b43;font-weight:800;font-size:12px;line-height:1;padding:5px 10px;border-radius:999px;margin-inline-start:8px;vertical-align:middle">إعلان مميز</span>';
  var pending = [];
  try { pending = JSON.parse(idsNode.textContent || '[]'); } catch (e) { pending = []; }
  var shown = Number(btn.getAttribute('data-shown') || box.querySelectorAll('article.job').length);
  var total = Number(btn.getAttribute('data-total') || shown + pending.length);

  var indexPromise = null;
  var chunks = {};

  function loadIndex() {
    if (indexPromise) return indexPromise;
    indexPromise = fetch('/data/idx/jobs.json', { cache: 'force-cache' })
      .then(function (res) { if (!res.ok) throw new Error('index ' + res.status); return res.json(); })
      .then(function (json) {
        var map = {};
        ((json && json.rows) || []).forEach(function (row) { map[String(row.i)] = row; });
        return map;
      })
      .catch(function (error) { indexPromise = null; throw error; });
    return indexPromise;
  }

  function loadChunk(key) {
    if (chunks[key]) return chunks[key];
    chunks[key] = fetch('/data/cards/jobs/' + key + '.json', { cache: 'force-cache' })
      .then(function (res) { if (!res.ok) throw new Error('cards ' + res.status); return res.json(); })
      .then(function (json) { return (json && json.rows) || []; })
      .catch(function () { delete chunks[key]; return []; });
    return chunks[key];
  }

  // The index holds the listings the hub offers (those with an indexable page). A country page also
  // carries ids from the wider open set, so the batch is narrowed to what the index has: the label
  // then counts cards that really exist.
  function load(batch) {
    return loadIndex().then(function (map) {
      var usable = batch.filter(function (id) { return !!map[String(id)]; });
      var want = {};
      usable.forEach(function (id) {
        var row = map[String(id)];
        want[row.k + '/' + (Math.floor(row.p / CHUNK) + 1)] = 1;
      });
      var keys = Object.keys(want);
      return Promise.all(keys.map(loadChunk)).then(function (lists) {
        var byId = {};
        lists.forEach(function (rows) { rows.forEach(function (row) { byId[String(row.i)] = row; }); });
        return { rows: usable.map(function (id) { return byId[String(id)]; }).filter(Boolean), usable: usable };
      });
    });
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
    var apply = safeUrl(j.al);
    return '<article class="job"><h3><a class="job-title-link" href="/job/' + encodeURIComponent(j.i) + '/">' + esc(j.t || 'وظيفة تعليمية') + '</a>' +
      (j.f ? FEAT : '') +
      '</h3><p class="muted">' + esc(j.c || 'جهة العمل غير محددة') + '</p>' +
      '<p>الدولة: ' + esc(j.l || '') + '</p>' +
      '<p>المدينة: ' + esc(j.ci || 'غير محددة') + '</p>' +
      '<p>التخصص: ' + esc(j.sp || 'غير محدد') + '</p>' +
      '<p class="muted">' + esc(j.sn || '') + '</p>' +
      (apply !== '#' ? '<a class="apply" href="' + esc(apply) + '" target="_blank" rel="noopener noreferrer">التقديم على الوظيفة ↗</a>' : '') +
      '</article>';
  }
  function label() {
    btn.textContent = 'عرض المزيد (' + shown + ' من ' + total + ')';
  }

  var narrowed = false;
  btn.addEventListener('click', function () {
    if (!pending.length) return;
    btn.disabled = true;
    var batch = pending.slice(0, PAGE);
    load(batch).then(function (result) {
      var rows = result.rows;
      if (!narrowed) {
        // First click: drop the ids this country page lists that the hub does not offer, so the
        // remaining count matches the cards the visitor will actually get.
        narrowed = true;
        loadIndex().then(function (map) {
          pending = pending.filter(function (id) { return !!map[String(id)]; });
          total = shown + pending.length;
          label();
        });
      }
      var html = '';
      rows.forEach(function (row) { html += card(row); });
      if (!html) throw new Error('nothing rendered');
      box.insertAdjacentHTML('beforeend', html);
      pending = pending.slice(PAGE);
      shown += result.usable.length;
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
