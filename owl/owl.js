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
    scrollTip: 'See the latest jobs below!', search: 'Searching...'
  } : {
    hello: 'أهلاً! أنا بومة TeachGrant. بتدور على وظيفة تدريس أو منحة؟',
    back: 'رجعت! تحب نروح فين؟',
    jobs: 'دوّر على وظيفة', sch: 'دوّر على منحة', wa: 'كلمنا واتساب',
    close: 'إخفاء البومة', aria: 'بومة TeachGrant المرشدة. اضغط عليها لتطير.',
    jobsUrl: '/jobs/', schUrl: '/scholarships/',
    scrollTip: 'شوف أحدث الوظائف تحت!', search: 'بدوّر...'
  };
  try {
    var off = parseInt(localStorage.getItem('tg_owl_off') || '0', 10);
    if (off && Date.now() - off < 86400000) return;
  } catch (e) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = '/owl/';
  var css = '' +
    '#tg-owl{position:fixed;left:10px;bottom:72px;z-index:9990;width:70px;direction:ltr;-webkit-tap-highlight-color:transparent}' +
    '#tg-owl .o-btn{display:block;width:100%;padding:0;border:0;background:none;cursor:pointer;position:relative;outline-offset:4px}' +
    '#tg-owl .o-img{display:block;width:100%;height:auto;filter:drop-shadow(0 6px 8px rgba(10,40,100,.28));transform-origin:50% 90%;transition:transform .25s}' +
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
    '#tg-owl.gone .o-btn{pointer-events:none}' +
    '@keyframes tgBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '@keyframes tgPop{from{opacity:0;transform:translateY(6px) scale(.96)}to{opacity:1;transform:none}}' +
    '@media(min-width:769px){#tg-owl{width:92px;left:18px;bottom:80px}#tg-owl .o-bubble{width:260px}}' +
    '@media print{#tg-owl{display:none}}' +
    '@media(prefers-reduced-motion:reduce){#tg-owl.idle .o-img{animation:none}#tg-owl .o-btn:hover .o-img{transform:none}}' +
    '.tg-owl-empty{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#64748b;padding:18px 8px;width:100%;grid-column:1/-1}.tg-owl-empty img{width:110px;height:auto}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var root = document.createElement('div'); root.id = 'tg-owl'; root.className = 'idle';
  root.innerHTML = '<div class="o-bubble" role="dialog" aria-live="polite"><button type="button" class="o-x" aria-label="' + T.close + '">×</button><p class="o-msg"></p><div class="o-act"></div></div>' +
    '<button type="button" class="o-btn" aria-label="' + T.aria + '"><img class="o-img" alt="" width="271" height="420" decoding="async"><span class="o-shadow"></span></button>';
  document.body.appendChild(root);
  var img = root.querySelector('.o-img'), btn = root.querySelector('.o-btn'), bub = root.querySelector('.o-bubble'),
      msg = root.querySelector('.o-msg'), act = root.querySelector('.o-act');
  var poses = { t1: base + 't1.webp', t2: base + 't2.webp', t4: base + 't4.webp' };
  Object.keys(poses).forEach(function (k) { var i = new Image(); i.src = poses[k]; });
  function pose(k) { img.src = poses[k]; }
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
    flying = true; root.classList.remove('idle');
    var pts = pathPoints(), kf = [{ transform: 'translate(0,0) rotate(0)' }], prev = 0;
    pts.forEach(function (p, i) {
      kf.push({ transform: 'translate(' + p[0] + 'px,' + p[1] + 'px) rotate(' + (p[0] > prev ? 10 : -10) + 'deg)' });
      prev = p[0];
    });
    kf[kf.length - 1].transform = 'translate(0,0) rotate(0)';
    var a = root.animate(kf, { duration: 7000, easing: 'ease-in-out' });
    a.onfinish = a.oncancel = function () { flying = false; root.classList.add('idle'); };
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
    root.classList.remove('open', 'idle'); flying = true; root.classList.add('gone');
    pose('t4');
    if (reduce) { root.style.opacity = '0'; later(comeBack, 1500); return; }
    feathers();
    var up = -(root.getBoundingClientRect().bottom + 120), side = (Math.random() < 0.5 ? -1 : 1) * 160;
    var a = root.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
      { transform: 'translate(' + side * 0.3 + 'px,-30px) rotate(' + (side > 0 ? 14 : -14) + 'deg) scale(1.05)', opacity: 1, offset: 0.25 },
      { transform: 'translate(' + side + 'px,' + up + 'px) rotate(' + (side > 0 ? 40 : -40) + 'deg) scale(.45)', opacity: 0 }
    ], { duration: 1300, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' });
    a.onfinish = function () { root.style.visibility = 'hidden'; later(comeBack, 2600); };
  }
  function comeBack() {
    root.style.visibility = 'visible'; root.style.opacity = '1';
    root.getAnimations().forEach(function (x) { x.cancel(); });
    if (!reduce) {
      var from = (Math.random() < 0.5 ? -1 : 1) * (innerWidth * 0.5);
      root.animate([
        { transform: 'translate(' + from + 'px,-' + (innerHeight * 0.5) + 'px) rotate(' + (from > 0 ? 35 : -35) + 'deg) scale(.5)', opacity: 0 },
        { transform: 'translate(' + from * 0.3 + 'px,-40px) rotate(-12deg) scale(1.08)', opacity: 1, offset: 0.7 },
        { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 }
      ], { duration: 1500, easing: 'ease-out' });
    }
    later(function () {
      root.classList.remove('gone'); root.classList.add('idle'); flying = false;
      openBubble(T.back, 't4');
    }, reduce ? 0 : 1500);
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
})();
