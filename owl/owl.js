/* TeachGrant owl guide: small floating character. No libraries. */
(function () {
  'use strict';
  if (window.__tgOwl) return;
  window.__tgOwl = true;
  var path = location.pathname;
  var en = /^\/en(\/|$)/.test(path) || document.documentElement.lang === 'en';
  var T = en ? {
    hello: 'Hi! I am the TeachGrant owl. Looking for a teaching job or a scholarship?',
    back: 'I am back! Where to?',
    jobs: 'Find a job', sch: 'Find a scholarship', wa: 'WhatsApp us',
    close: 'Hide the owl', aria: 'TeachGrant owl guide. Tap to make it fly.',
    jobsUrl: '/jobs/', schUrl: '/scholarships/',
    scrollTip: 'See the latest jobs below!', search: 'Searching...',
    tipJobs: 'Tip: filter by country, then tap Show more.', tipSch: 'Tip: check the deadline and eligibility before applying.', none: 'Nothing found. Try another word or country.', found: 'Found %n for you!', leave: 'Before you go: see the latest jobs?', idle: 'Need a hand?'
  } : {
    hello: 'أهلاً! أنا بومة TeachGrant. بتدور على وظيفة تدريس أو منحة؟',
    back: 'رجعت! تحب نروح فين؟',
    jobs: 'دوّر على وظيفة', sch: 'دوّر على منحة', wa: 'كلمنا واتساب',
    close: 'إخفاء البومة', aria: 'بومة TeachGrant المرشدة. اضغط عليها لتطير.',
    jobsUrl: '/jobs/', schUrl: '/scholarships/',
    scrollTip: 'شوف أحدث الوظائف تحت!', search: 'بدوّر...',
    tipJobs: 'نصيحة: فلتر بالدولة وبعدها اضغط عرض المزيد.', tipSch: 'نصيحة: راجع الموعد النهائي وشروط الأهلية قبل ما تقدّم.', none: 'مفيش نتائج. جرّب كلمة أو دولة تانية.', found: 'لقيت %n نتيجة ليك!', leave: 'قبل ما تمشي، تحب تشوف أحدث الوظائف؟', idle: 'محتاج مساعدة؟'
  };
  try {
    var off = parseInt(localStorage.getItem('tg_owl_off') || '0', 10);
    if (off && Date.now() - off < 86400000) return;
  } catch (e) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = '/owl/';
  var css = '' +
    '#tg-owl{position:fixed;left:10px;bottom:70px;z-index:9990;width:50px;direction:ltr;-webkit-tap-highlight-color:transparent}' +
    '#tg-owl .o-btn{display:block;width:100%;padding:0;border:0;background:none;cursor:pointer;position:relative;outline-offset:4px}' +
    '#tg-owl .o-img{display:block;width:100%;height:auto;filter:drop-shadow(0 6px 8px rgba(10,40,100,.28)) drop-shadow(0 0 1px rgba(255,255,255,.6));transform-origin:50% 90%;will-change:transform;transition:transform .25s}' +
    '#tg-owl.idle .o-img{animation:tgBob 3.2s ease-in-out infinite}' +
    '#tg-owl .o-btn:hover .o-img{transform:scale(1.1) rotate(-4deg)}' +
    '#tg-owl .o-shadow{position:absolute;left:18%;right:18%;bottom:-4px;height:7px;border-radius:50%;background:rgba(10,40,100,.18);filter:blur(3px)}' +
    '#tg-owl .o-bubble{position:absolute;bottom:calc(100% + 8px);left:0;width:230px;max-width:calc(100vw - 28px);background:#fff;color:#0a2864;border:1px solid #cfe0f5;border-radius:16px 16px 16px 4px;box-shadow:0 10px 30px rgba(10,40,100,.22);padding:12px 12px 10px;font:600 .88rem/1.6 Cairo,Arial,sans-serif;display:none;direction:' + (en ? 'ltr' : 'rtl') + ';text-align:' + (en ? 'left' : 'right') + '}' +
    '#tg-owl.open .o-bubble{display:block;animation:tgPop .25s ease-out}' +
    '#tg-owl .o-bubble p{margin:0 0 8px;padding-inline-end:18px}' +
    '#tg-owl .o-act{display:flex;flex-direction:column;gap:6px}' +
    '#tg-owl .o-act a{display:block;text-align:center;padding:8px 10px;border-radius:10px;background:#1e6fd0;color:#fff;font-weight:800;text-decoration:none}' +
    '#tg-owl .o-act a.wa{background:#25d366;color:#073b1b}' +
    '#tg-owl .o-act a.gold{background:#ffcd3c;color:#0a2864}' +
    '#tg-owl .o-x{position:absolute;top:4px;' + (en ? 'right' : 'left') + ':6px;width:24px;height:24px;border:0;border-radius:50%;background:#eef4fc;color:#0a2864;cursor:pointer;font-size:14px;line-height:24px;padding:0}' +
    '#tg-owl .o-feather{position:absolute;left:50%;top:40%;width:9px;height:16px;border-radius:60% 60% 60% 60%/80% 80% 40% 40%;background:#6aa8e8;opacity:0;pointer-events:none}' +
    '#tg-owl.flapping .o-img{width:210%;max-width:none;margin:-34% 0 0 -55%;height:auto}#tg-owl.flapping .o-btn{overflow:visible}' +
    '#tg-owl .o-img2{position:absolute;left:0;top:0;opacity:0;display:none;pointer-events:none;animation:none!important;transition:opacity .09s linear}#tg-owl.flapping .o-img2{display:block;width:210%;max-width:none;margin:-34% 0 0 -55%;height:auto}' +
    '#tg-owl .o-btn{transition:transform .2s}#tg-owl.hop .o-btn{animation:tgHop .5s ease-out}#tg-owl.wave .o-btn{animation:tgWave 1.2s ease-in-out 2}' +
    '@keyframes tgHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-14px)}70%{transform:translateY(0)}85%{transform:translateY(-4px)}}@keyframes tgWave{0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg)}75%{transform:rotate(9deg)}}' +
    '#tg-owl.gone .o-btn{pointer-events:none}' +
    '@keyframes tgBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '@keyframes tgPop{from{opacity:0;transform:translateY(6px) scale(.96)}to{opacity:1;transform:none}}' +
    '@media(min-width:769px){#tg-owl{width:66px;left:18px;bottom:78px}#tg-owl .o-bubble{width:260px}}' +
    '@media print{#tg-owl{display:none}}' +
    '@media(prefers-reduced-motion:reduce){#tg-owl.idle .o-img{animation:none}#tg-owl .o-btn:hover .o-img{transform:none}}' +
    '.tg-owl-empty{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#64748b;padding:18px 8px;width:100%;grid-column:1/-1}.tg-owl-empty img{width:110px;height:auto}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var root = document.createElement('div'); root.id = 'tg-owl'; root.className = 'idle';
  root.innerHTML = '<div class="o-bubble" role="dialog" aria-live="polite"><button type="button" class="o-x" aria-label="' + T.close + '">×</button><p class="o-msg"></p><div class="o-act"></div></div>' +
    '<button type="button" class="o-btn" aria-label="' + T.aria + '"><img class="o-img" alt="" width="271" height="420" decoding="async"><img class="o-img o-img2" alt="" aria-hidden="true" decoding="async"><span class="o-shadow"></span></button>';
  document.body.appendChild(root);
  var img = root.querySelector('.o-img'), img2 = root.querySelector('.o-img2'), btn = root.querySelector('.o-btn'), bub = root.querySelector('.o-bubble'),
      msg = root.querySelector('.o-msg'), act = root.querySelector('.o-act');
  var poses = { t1: base + 't1.webp', t2: base + 't2.webp', t3: base + 't3.webp', t4: base + 't4.webp' };
  Object.keys(poses).forEach(function (k) { var i = new Image(); i.src = poses[k]; });
  var FLY = ['f1', 'f2', 'f3', 'f4', 'f3', 'f2'], flyOk = true, flapT = null, flapI = 0;
  FLY.forEach(function (k) { var i = new Image(); i.onerror = function () { flyOk = false; }; i.src = base + k + '.webp'; });
  function pose(k) { img.src = poses[k]; }
  function startFlap() {
    if (reduce || !flyOk || flapT) return;
    root.classList.add('flapping'); img.src = base + FLY[0] + '.webp';
    flapT = setInterval(function () {
      flapI = (flapI + 1) % FLY.length;
      img2.src = base + FLY[flapI] + '.webp'; img2.style.opacity = '1';
      setTimeout(function () { if (flapT) { img.src = img2.src; img2.style.opacity = '0'; } }, 95);
    }, 100);
  }
  function stopFlap() { img2.style.opacity = '0'; root.classList.remove('flapping'); if (flapT) { clearInterval(flapT); flapT = null; } pose(root.classList.contains('open') ? 't4' : 't1'); }
  // 3D helper: perspective + tilt toward travel direction + scale for depth
  function tf(x, y, rot, sc, ry) { return 'perspective(520px) translate3d(' + x + 'px,' + y + 'px,0) rotateZ(' + rot + 'deg) rotateY(' + (ry || 0) + 'deg) scale(' + sc + ')'; }
  pose('t1');

  function waHref() {
    var a = document.getElementById('tg-whatsapp-float');
    var h = a && a.getAttribute('href');
    return h && h !== '#' ? h : '';
  }
  function buildActions() {
    var h = '<a class="gold" href="' + T.jobsUrl + '">' + T.jobs + '</a><a href="' + T.schUrl + '">' + T.sch + '</a>';
    var w = waHref();
    if (w) h += '<a class="wa" href="' + w.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener noreferrer">' + T.wa + '</a>';
    act.innerHTML = h;
  }
  var flying = false, timers = [], hidden = false;
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function openBubble(text, p) { if (hidden) return; msg.textContent = text; buildActions(); root.classList.add('open'); pose(p || 't4'); }
  function closeBubble() { root.classList.remove('open'); pose('t1'); }

  // first greeting
  later(function () { if (!flying) openBubble(T.hello, 't4'); }, 2500);
  later(function () { if (!flying && root.classList.contains('open') && !root.matches(':hover')) closeBubble(); }, 14000);

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pathPoints() {
    // offsets relative to home, kept inside the viewport and away from the bottom-right WhatsApp button
    var r = root.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, pts = [];
    for (var i = 0; i < 3; i++) {
      var tx = rand(10, vw * 0.55 - r.width), ty = rand(70, vh * 0.55);
      pts.push([tx - r.left, ty - r.top]);
    }
    pts.push([0, 0]);
    return pts;
  }
  function flyAround() {
    if (reduce || flying || root.classList.contains('open') || document.hidden) return;
    flying = true; root.classList.remove('idle'); startFlap();
    var pts = pathPoints(), kf = [{ transform: tf(0, 0, 0, 1, 0), offset: 0 }], prev = 0, n = pts.length;
    pts.forEach(function (p, i) {
      var dir = p[0] > prev ? 1 : -1, depth = i % 2 === 0 ? 1.25 : 0.85;
      kf.push({ transform: tf(p[0], p[1] + Math.sin(i) * 14, dir * 9, depth, dir * 28), offset: (i + 1) / n });
      prev = p[0];
    });
    kf[kf.length - 1].transform = tf(0, 0, 0, 1, 0);
    var a = root.animate(kf, { duration: 7000, easing: 'ease-in-out' });
    var sh = root.querySelector('.o-shadow');
    if (sh) sh.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: .25, transform: 'translateY(14px) scale(.55)', offset: .3 }, { opacity: .25, transform: 'translateY(14px) scale(.55)', offset: .8 }, { opacity: 1, transform: 'scale(1)' }], { duration: 7000 });
    a.onfinish = a.oncancel = function () { flying = false; root.classList.add('idle'); stopFlap(); };
  }
  if (!reduce) setInterval(function () { if (Math.random() < 0.7) flyAround(); }, 16000);

  // feathers + flutter away on tap, then come back
  function feathers() {
    for (var i = 0; i < 7; i++) {
      var f = document.createElement('i'); f.className = 'o-feather'; root.appendChild(f);
      var dx = rand(-70, 70), dy = rand(-90, 20);
      f.animate([{ opacity: 1, transform: 'translate(0,0) rotate(0)' }, { opacity: 0, transform: 'translate(' + dx + 'px,' + (dy + 90) + 'px) rotate(' + rand(-200, 200) + 'deg)' }],
        { duration: 1100, easing: 'ease-out' }).onfinish = (function (n) { return function () { n.remove(); }; })(f);
    }
  }
  function flutterAway() {
    if (flying && root.classList.contains('gone')) return;
    root.getAnimations().forEach(function (x) { x.cancel(); });
    root.classList.remove('open', 'idle'); flying = true; root.classList.add('gone');
    pose('t4');
    if (reduce) { root.style.opacity = '0'; later(comeBack, 1500); return; }
    startFlap(); feathers();
    var up = -(root.getBoundingClientRect().bottom + 140), dir = Math.random() < 0.5 ? -1 : 1, side = dir * 170;
    var a = root.animate([
      { transform: tf(0, 0, 0, 1, 0), opacity: 1, offset: 0 },
      { transform: tf(side * 0.25, -34, dir * 10, 1.25, dir * 30), opacity: 1, offset: 0.25 },
      { transform: tf(side, up, dir * 22, 0.35, dir * 55), opacity: 0, offset: 1 }
    ], { duration: 1400, easing: 'cubic-bezier(.45,0,.75,.55)', fill: 'forwards' });
    a.onfinish = function () { root.style.visibility = 'hidden'; stopFlap(); later(comeBack, 2600); };
  }
  function comeBack() {
    root.style.visibility = 'visible'; root.style.opacity = '1';
    root.getAnimations().forEach(function (x) { x.cancel(); });
    if (!reduce) {
      startFlap();
      var from = (Math.random() < 0.5 ? -1 : 1) * (innerWidth * 0.5), d = from > 0 ? 1 : -1;
      root.animate([
        { transform: tf(from, -(innerHeight * 0.5), d * 25, 0.4, d * 55), opacity: 0, offset: 0 },
        { transform: tf(from * 0.3, -40, -d * 8, 1.3, -d * 25), opacity: 1, offset: 0.7 },
        { transform: tf(0, 0, 0, 1, 0), opacity: 1, offset: 1 }
      ], { duration: 1600, easing: 'ease-out' });
    }
    later(function () {
      stopFlap(); root.classList.remove('gone'); root.classList.add('idle'); flying = false;
      openBubble(T.back, 't4');
    }, reduce ? 0 : 1600);
  }
  btn.addEventListener('click', flutterAway);

  root.querySelector('.o-x').addEventListener('click', function (e) {
    e.stopPropagation(); closeBubble();
    // second dismiss option: long hide for a day
    try { localStorage.setItem('tg_owl_off', String(Date.now())); } catch (er) {}
    root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 1 : 300, fill: 'forwards' }).onfinish = function () { hidden = true; root.remove(); timers.forEach(clearTimeout); };
  });

  // reactions: scroll and search
  var lastY = scrollY, scrollTipShown = false, tiltT;
  addEventListener('scroll', function () {
    if (flying || reduce) return;
    var dy = scrollY - lastY; lastY = scrollY;
    img.style.transform = 'rotate(' + Math.max(-14, Math.min(14, dy * 0.3)) + 'deg)';
    clearTimeout(tiltT); tiltT = setTimeout(function () { img.style.transform = ''; }, 250);
    if (!scrollTipShown && scrollY > innerHeight * 0.9 && !root.classList.contains('open')) {
      scrollTipShown = true; openBubble(T.scrollTip, 't4');
      later(function () { if (!root.matches(':hover')) closeBubble(); }, 5000);
    }
  }, { passive: true });
  var si = document.getElementById('searchInput') || document.getElementById('q');
  if (si) {
    si.addEventListener('focus', function () { if (!root.classList.contains('open')) pose('t2'); });
    si.addEventListener('blur', function () { if (!root.classList.contains('open')) pose('t1'); });
  }

  // ---- v3: polite extras (capped per session, never while flying or when the bubble is open) ----
  function nAuto() { try { return parseInt(sessionStorage.getItem('tg_owl_n') || '0', 10); } catch (e) { return 0; } }
  function bumpAuto() { try { sessionStorage.setItem('tg_owl_n', String(nAuto() + 1)); } catch (e) {} }
  function seenOnce(k) { try { if (sessionStorage.getItem('tg_owl_' + k)) return true; sessionStorage.setItem('tg_owl_' + k, '1'); } catch (e) {} return false; }
  function say(text, p, ms, actions) {
    if (hidden || flying || root.classList.contains('open') || nAuto() >= 6) return false;
    bumpAuto(); openBubble(text, p || 't4');
    if (!actions) act.innerHTML = '';
    later(function () { if (!root.matches(':hover') && !root.contains(document.activeElement)) closeBubble(); }, ms || 5000);
    return true;
  }
  // head/body follows the pointer or touch with a small 3D turn
  var btnEl = btn, lookRaf = 0, lx = 0, ly = 0;
  function look(x, y) {
    if (reduce || flying || root.classList.contains('open')) return;
    lx = x; ly = y;
    if (lookRaf) return;
    lookRaf = requestAnimationFrame(function () {
      lookRaf = 0;
      var r = root.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
      var dx = Math.max(-1, Math.min(1, (lx - cx) / 300)), dy = Math.max(-1, Math.min(1, (ly - cy) / 300));
      btnEl.style.transform = 'perspective(400px) rotateY(' + (dx * 22).toFixed(1) + 'deg) rotateX(' + (-dy * 10).toFixed(1) + 'deg)';
    });
  }
  addEventListener('pointermove', function (e) { look(e.clientX, e.clientY); touch(); }, { passive: true });
  addEventListener('pointerdown', function (e) { look(e.clientX, e.clientY); touch(); }, { passive: true });
  addEventListener('pointerleave', function () { btnEl.style.transform = ''; });
  // idle wave after 30s of no activity (once per page)
  var lastAct = Date.now(), waved = false;
  function touch() { lastAct = Date.now(); }
  addEventListener('keydown', touch); addEventListener('scroll', touch, { passive: true });
  if (!reduce) setInterval(function () {
    if (waved || document.hidden || flying || root.classList.contains('open')) return;
    if (Date.now() - lastAct > 30000 && say(T.idle, 't4', 5000, true)) {
      waved = true; root.classList.add('wave'); later(function () { root.classList.remove('wave'); }, 2600);
    }
  }, 3000);
  // exit intent (desktop only, once per session)
  if (matchMedia('(hover:hover)').matches) document.addEventListener('mouseout', function (e) {
    if (e.relatedTarget || e.clientY > 0 || seenOnce('leave')) return;
    if (!say(T.leave, 't4', 7000, true)) { try { sessionStorage.removeItem('tg_owl_leave'); } catch (er) {} }
    else if (!reduce) { root.classList.add('wave'); later(function () { root.classList.remove('wave'); }, 2600); }
  });
  // short tips on the hub pages
  if (/^\/jobs\/?$/.test(path) || /^\/scholarships\/?$/.test(path)) {
    later(function () { if (!seenOnce('tip' + path)) say(/^\/jobs/.test(path) ? T.tipJobs : T.tipSch, 't4', 6000, false); }, 6000);
  }
  // react to search results (hub pages) and empty results (home)
  function resultCount() {
    var el = document.getElementById('count'); if (!el) return null;
    var m = el.textContent.match(/[0-9]+/); return m ? parseInt(m[0], 10) : null;
  }
  var qIn = document.getElementById('q') || document.getElementById('searchInput'), qT;
  if (qIn) qIn.addEventListener('input', function () {
    clearTimeout(qT); qT = setTimeout(function () {
      if (!qIn.value.trim() || flying) return;
      var n = resultCount();
      if (n === 0 || (n === null && document.querySelector('.tg-owl-empty'))) { if (!root.classList.contains('open')) { pose('t3'); say(T.none, 't3', 4500, false); } }
      else if (n > 0) { root.classList.add('hop'); later(function () { root.classList.remove('hop'); }, 600); say(T.found.replace('%n', n), 't1', 3500, false); }
    }, 700);
  });
})();
