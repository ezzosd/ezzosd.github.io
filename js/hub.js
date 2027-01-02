/* The all-jobs hub (/jobs/).
 *
 * Cards and filters come from files the build writes, never from the database:
 *   /data/idx/jobs.json              one compact record per open job, no description
 *   /data/cards/jobs/<cc>/<n>.json   60 card records per file, one folder per country
 * The index is fetched when the visitor acts (a filter, a search, "عرض المزيد") and the card files
 * only for the rows about to be drawn, so the first screen costs nothing beyond the HTML that is
 * already in the page. The record shapes and the card markup are the ones the page has always used.
 */
(function () {
  'use strict';

  var grid = document.getElementById('grid');
  var moreBtn = document.getElementById('more');
  var qInput = document.getElementById('q');
  var countrySel = document.getElementById('country');
  var roleSel = document.getElementById('role');
  var curSel = document.getElementById('curriculum');
  var countEl = document.getElementById('count');
  if (!grid || !moreBtn) return;

  var PAGE = 120;
  var CHUNK = 60;
  var CUR = { british: 'بريطاني', american: 'أمريكي', ib: 'البكالوريا الدولية (IB)', indian: 'هندي', national: 'وطني' };
  var EMPTY = '<div class="empty tg-owl-empty"><img src="/owl/t3.webp" alt="" width="110" height="165"><span>لا توجد نتائج مطابقة الآن.</span></div>';
  var BADGE = '<span class="tg-feat" style="display:inline-block;background:#d9a441;color:#172b43;font-weight:800;font-size:12px;line-height:1;padding:5px 10px;border-radius:999px;margin-inline-start:8px;vertical-align:middle">إعلان مميز</span>';

  // The number the build printed into the page (the count of listings that have an indexable page).
  // The heading above the filters carries the same figure, so an unfiltered view must not replace it
  // with the number of rows the index happens to hold.
  var buildCount = countEl ? countEl.textContent : '';
  var state = { index: null, pending: null, cards: {}, chunks: {}, limit: PAGE };
  var loc = [];   // URL filter: a city/region list
  var tf = [];    // URL filter: subject words
  var tl = '';

  // A record's location is a full place string ('الدوحة، قطر'); the country filter groups them by
  // country, so one option per country, the way the page has always listed them.
  function countryOf(location) {
    if (window.TGFilters && window.TGFilters.countryOf) return window.TGFilters.countryOf(location);
    return location || '';
  }

  function safe(x) {
    return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(x) {
    return String(x || '').toLocaleLowerCase('ar').normalize('NFKC')
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  }
  // The site's Arabic-aware matcher: folds the endings that differ between «معلمة» and «معلمات».
  function qm(haystack, query) {
    var n = function (x) {
      return String(x || '').toLocaleLowerCase('ar').normalize('NFKC')
        .replace(/[\u064B-\u0652\u0640]/g, '')
        .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/[\u0649\u0626]/g, '\u064A')
        .replace(/\u0624/g, '\u0648').replace(/\u0629/g, '\u0647')
        .replace(/(^|[^a-z])kg\s*[-\u2013]?\s*/g, '$1kg').replace(/\s+/g, ' ').trim();
    };
    var H = n(haystack), Q = n(query);
    if (!Q) return true;
    if (H.indexOf(Q) >= 0) return true;
    return Q.split(' ').every(function (w) {
      if (w.length < 3) return H.indexOf(w) >= 0;
      var stems = [w];
      ['\u0627\u062A', '\u064A\u0646', '\u0648\u0646', '\u0627\u0646', '\u0647\u0627', '\u0647', '\u0627', '\u064A'].forEach(function (s) {
        if (w.length - s.length >= 3 && w.slice(-s.length) === s) stems.push(w.slice(0, -s.length));
      });
      if (stems.some(function (x) { return H.indexOf(x) >= 0; })) return true;
      if (/^kg\d*$/.test(w)) return ['kg', '\u0631\u064A\u0627\u0636 \u0627\u0644\u0623\u0637\u0641\u0627\u0644'].some(function (x) { return H.indexOf(n(x)) >= 0; });
      return false;
    });
  }
  function categoryOf(record) {
    if (window.TGFilters && window.TGFilters.jobCategoryOf) return window.TGFilters.jobCategoryOf(record.t, record.ty, record.sp);
    return 'أخرى';
  }
  function searchText(record) {
    return norm([record.t, record.c, record.l, record.ty, record.sp, record.ci].join(' '));
  }
  function cardHtml(card) {
    var id = encodeURIComponent(card.i);
    return '<article class="card"><h2><a class="scholarship-title" href="/job/' + id + '/">' + safe(card.t || 'وظيفة تعليمية') + '</a>' + (card.f ? BADGE : '') + '</h2>' +
      '<div class="muted">' + safe(card.c || 'الجهة المعلنة') + '</div>' +
      '<div class="tags"><span class="tag">' + safe(card.l || 'غير محدد') + '</span>' + (card.ty ? '<span class="tag">' + safe(card.ty) + '</span>' : '') + '</div>' +
      (card.sn ? '<p class="muted">' + safe(card.sn) + '…</p>' : '') +
      '<a class="apply" href="/job/' + id + '/">عرض تفاصيل الوظيفة ←</a></article>';
  }

  function addOption(select, value, label) {
    if (!select) return;
    var option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  }

  function fillFilters() {
    var locations = {}, roles = {}, curricula = {}, curriculumCount = {};
    state.index.forEach(function (r) {
      var co = countryOf(r.l);
      if (co && !locations[co]) { locations[co] = 1; addOption(countrySel, co, co); }
      var role = categoryOf(r);
      if (role && !roles[role]) { roles[role] = 1; addOption(roleSel, role, role); }
      if (r.cu && !curricula[r.cu]) { curricula[r.cu] = 1; curriculumCount[r.cu] = 0; }
      if (r.cu) curriculumCount[r.cu] = (curriculumCount[r.cu] || 0) + 1;
    });
    // Most common curriculum first, the way the page has always listed them.
    Object.keys(curricula).sort(function (a, b) { return curriculumCount[b] - curriculumCount[a]; }).forEach(function (key) {
      addOption(curSel, key, CUR[key] || key);
    });
    if (curSel && Object.keys(curricula).length) curSel.hidden = false;
  }

  function loadIndex() {
    if (state.index) return Promise.resolve(state.index);
    if (state.pending) return state.pending;
    state.pending = fetch('/data/idx/jobs.json', { cache: 'force-cache' })
      .then(function (res) { if (!res.ok) throw new Error('index ' + res.status); return res.json(); })
      .then(function (json) {
        state.index = (json && json.rows) || [];
        fillFilters();
        return state.index;
      })
      .catch(function (error) { state.pending = null; throw error; });
    return state.pending;
  }

  // Only the card files covering the rows about to be drawn are fetched, once each. With no country
  // picked the rows are spread over every country, so the global order (data/cards/jobs/all/) gives
  // two files for a screen instead of a dozen; a country filter reads that country's own folder.
  function chunkOf(record, global) {
    return global ? 'all/' + (Math.floor(record.g / CHUNK) + 1) : record.k + '/' + (Math.floor(record.p / CHUNK) + 1);
  }
  function loadCards(records, global) {
    var want = {};
    records.forEach(function (r) { if (!state.cards[r.i]) want[chunkOf(r, global)] = 1; });
    var jobs = Object.keys(want).map(function (key) {
      if (state.chunks[key]) return state.chunks[key];
      state.chunks[key] = fetch('/data/cards/jobs/' + key + '.json', { cache: 'force-cache' })
        .then(function (res) { if (!res.ok) throw new Error('cards ' + res.status); return res.json(); })
        .then(function (json) {
          ((json && json.rows) || []).forEach(function (card) { state.cards[card.i] = card; });
        })
        .catch(function () { delete state.chunks[key]; });
      return state.chunks[key];
    });
    return Promise.all(jobs);
  }

  function matches() {
    var q = qInput ? qInput.value : '';
    var country = countrySel ? countrySel.value : '';
    var role = roleSel ? roleSel.value : '';
    var curriculum = curSel ? curSel.value : '';
    return state.index.filter(function (r) {
      if (country && countryOf(r.l) !== country) return false;
      if (role && categoryOf(r) !== role) return false;
      if (curriculum && r.cu !== curriculum) return false;
      if (loc.length && !loc.some(function (w) { return norm(r.l).indexOf(w) >= 0; })) return false;
      if (tf.length && !tf.some(function (w) {
        return new RegExp('(^|[^\\u0600-\\u06FFa-z0-9])(ال)?' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(norm(r.t + ' ' + (r.ty || '')));
      })) return false;
      if (q && !qm(searchText(r), q)) return false;
      return true;
    });
  }

  function draw(list) {
    var html = '';
    for (var i = 0; i < list.length; i += 1) {
      var card = state.cards[list[i].i];
      if (card) html += cardHtml(card);
    }
    grid.innerHTML = html || EMPTY;
  }

  function render() {
    if (!state.index) return;
    var list = matches();
    if (window.tgSetHubCount) window.tgSetHubCount(list.length);
    var filtered = !!(qInput && qInput.value) || !!(countrySel && countrySel.value) ||
      !!(roleSel && roleSel.value) || !!(curSel && curSel.value) || loc.length > 0 || tf.length > 0;
    if (countEl) {
      // Unfiltered: keep the build's figure, which the heading repeats. Filtered: the number of
      // listings that match what the visitor asked for.
      countEl.textContent = filtered
        ? 'الوظائف المتاحة: ' + list.length + (tf.length && tl ? ' · المادة: ' + tl : '')
        : buildCount;
    }
    if (!list.length) { grid.innerHTML = EMPTY; moreBtn.hidden = true; return; }
    var visible = list.slice(0, state.limit);
    loadCards(visible, !(countrySel && countrySel.value)).then(function () {
      draw(visible);
      moreBtn.hidden = list.length <= state.limit;
      moreBtn.textContent = 'عرض المزيد (' + Math.max(list.length - state.limit, 0) + ')';
    }).catch(function () {
      moreBtn.disabled = false;
      moreBtn.textContent = 'تعذر تحميل بقية الوظائف. اضغط للمحاولة مرة أخرى.';
    });
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    moreBtn.textContent = 'جارٍ التحميل…';
    loadIndex().then(render).catch(function () {
      moreBtn.textContent = 'تعذر تحميل الوظائف. اضغط للمحاولة مرة أخرى.';
      started = false;
    });
  }

  moreBtn.hidden = false;
  moreBtn.textContent = 'عرض المزيد';
  moreBtn.addEventListener('click', function () {
    if (!state.index) { start(); return; }
    state.limit += PAGE;
    render();
  });
  function onFilter() { state.limit = PAGE; if (!state.index) { start(); return; } render(); }
  if (qInput) {
    var timer = null;
    qInput.addEventListener('input', function () {
      tf = []; tl = '';
      clearTimeout(timer);
      timer = setTimeout(onFilter, 180);
    });
  }
  if (countrySel) countrySel.addEventListener('change', function () { loc = []; onFilter(); });
  if (roleSel) roleSel.addEventListener('change', onFilter);
  if (curSel) curSel.addEventListener('change', onFilter);

  try {
    var params = new URLSearchParams(location.search);
    if (qInput && params.get('q')) qInput.value = params.get('q');
    if (params.get('t')) { tf = params.get('t').split(',').map(norm).filter(function (x) { return x.length > 1; }); tl = (params.get('tl') || '').slice(0, 40); }
    if (params.get('loc')) loc = params.get('loc').split(',').map(norm).filter(function (x) { return x.length > 1; });
  } catch (e) { /* An unreadable query string just means no filters. */ }
  // A page opened with a filter in its URL has to load the index at once. A plain visit keeps the
  // cards that are already in the HTML and fills in the rest once the page is idle: the same 120
  // cards the page always showed, but fetched after the first screen instead of before it.
  if (qInput && qInput.value) {
    start();
  } else {
    var idle = function () {
      if (started) return;
      if (window.requestIdleCallback) window.requestIdleCallback(function () { if (!started) start(); }, { timeout: 2500 });
      else setTimeout(function () { if (!started) start(); }, 1200);
    };
    if (document.readyState === 'complete') setTimeout(idle, 600);
    else window.addEventListener('load', function () { setTimeout(idle, 600); });
  }
})();
