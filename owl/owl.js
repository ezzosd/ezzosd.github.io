/* TeachGrant owl guide: small floating character. No libraries. */
(function () {
  'use strict';
  if (window.__tgOwl) return;
  window.__tgOwl = true;
  var path = location.pathname;
  var en = /^\/en(\/|$)/.test(path) || document.documentElement.lang === 'en';
  var T = en ? {
    hello: 'Hi! I am Tegy, the TeachGrant owl. Looking for a teaching job or a scholarship?',
    back: 'I am back! Where to?',
    jobs: 'Find a job', sch: 'Find a scholarship', wa: 'WhatsApp us',
    close: 'Hide the owl', dlg: 'Tegy, TeachGrant assistant', aria: 'Tegy, the TeachGrant owl guide. Tap to make it fly.',
    jobsUrl: '/jobs/', schUrl: '/scholarships/',
    g: { start: 'Help me find a job', q1: 'What do you teach?', q2: 'Which country?', any: 'Any', anyC: 'Any country', other: 'Other subject', ph: 'Type a subject', go: 'Go', load: 'One moment, checking the latest jobs...', err: 'Could not load jobs right now.', all: 'See all %n jobs', res: 'Found %n jobs for you:', res1: 'Found 1 job for you:', none: 'No jobs match that right now. Try another subject or country.', again: 'Start over', back: 'Back', subj: [['Math', 'math'], ['Science', 'sci'], ['English', 'eng'], ['Arabic', 'ara'], ['Primary / KG', 'pri'], ['Computer', 'cs']], cn: { 'الإمارات': 'UAE', 'قطر': 'Qatar', 'السعودية': 'Saudi Arabia', 'عمان': 'Oman', 'البحرين': 'Bahrain', 'الكويت': 'Kuwait', 'مصر': 'Egypt', 'الأردن': 'Jordan' } },
    scrollTip: 'See the latest jobs below!', search: 'Searching...',
    tipJobs: 'Tip: filter by country, then tap Show more.', tipSch: 'Tip: check the deadline and eligibility before applying.', none: 'Nothing found. Try another word or country.', found: 'Found %n for you!', leave: 'Before you go: see the latest jobs?', idle: 'Need a hand?'
  } : {
    hello: 'مرحبًا! أنا تيجي، بومة TeachGrant. هل تبحث عن وظيفة تدريس أو منحة دراسية؟',
    back: 'عدتُ! إلى أين تريد أن نذهب؟',
    jobs: 'ابحث عن وظيفة', sch: 'ابحث عن منحة', wa: 'تواصل معنا عبر واتساب',
    close: 'إخفاء البومة', dlg: 'تيجي، مساعد TeachGrant', aria: 'تيجي، بومة TeachGrant المرشدة. اضغط عليها لتطير.',
    jobsUrl: '/jobs/', schUrl: '/scholarships/',
    g: { start: 'ساعدني في العثور على وظيفة', q1: 'ما المادة التي تدرّسها؟', q2: 'في أي دولة تريد العمل؟', any: 'أي مادة', anyC: 'أي دولة', other: 'مادة أخرى', ph: 'اكتب اسم المادة', go: 'متابعة', load: 'لحظة من فضلك، أراجع أحدث الوظائف...', err: 'تعذّر تحميل الوظائف حاليًا.', all: 'عرض جميع الوظائف (%n)', res: 'وجدتُ وظائف مناسبة لك (%n):', res1: 'وجدتُ وظيفة مناسبة لك:', none: 'لا توجد وظائف مطابقة حاليًا. جرّب مادة أو دولة أخرى.', again: 'ابدأ من جديد', back: 'رجوع', subj: [['رياضيات', 'math'], ['علوم', 'sci'], ['اللغة الإنجليزية', 'eng'], ['اللغة العربية', 'ara'], ['المرحلة الابتدائية / رياض الأطفال', 'pri'], ['الحاسوب', 'cs']], cn: {} },
    scrollTip: 'اطّلع على أحدث الوظائف في الأسفل!', search: 'جارٍ البحث...',
    tipJobs: 'نصيحة: صفِّ النتائج حسب الدولة ثم اضغط «عرض المزيد».', tipSch: 'نصيحة: راجع الموعد النهائي وشروط الأهلية قبل التقديم.', none: 'لا توجد نتائج. جرّب كلمة أو دولة أخرى.', found: 'وجدتُ نتائج لك (%n)!', leave: 'قبل أن تغادر، هل تودّ الاطلاع على أحدث الوظائف؟', idle: 'هل تحتاج إلى مساعدة؟'
  };
  try {
    localStorage.removeItem('tg_owl_off');
  } catch (e) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = '/owl/';
  var css = '' +
    '#tg-owl{position:fixed;left:10px;bottom:70px;z-index:9990;width:62px;direction:ltr;-webkit-tap-highlight-color:transparent}' +
    '#tg-owl .o-btn{display:block;width:100%;padding:0;border:0;background:none;cursor:pointer;position:relative;outline-offset:4px}' +
    '#tg-owl .o-img{display:block;width:100%;height:auto;}#tg-owl .o-rig{position:relative;filter:drop-shadow(0 6px 8px rgba(10,40,100,.28)) drop-shadow(0 0 1px rgba(255,255,255,.6));transform-origin:50% 90%;will-change:transform;transition:transform .11s linear}#tg-owl .o-br{position:relative;transform-origin:50% 95%}#tg-owl .o-head{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;transform-origin:50% 43%;-webkit-mask-image:linear-gradient(to bottom,#000 42%,transparent 48%);mask-image:linear-gradient(to bottom,#000 42%,transparent 48%)}#tg-owl .o-br>.o-img{-webkit-mask-image:linear-gradient(to bottom,transparent 38%,#000 46%);mask-image:linear-gradient(to bottom,transparent 38%,#000 46%)}#tg-owl .o-head img{position:absolute;left:0;top:0;width:100%;height:auto;display:block}#tg-owl .o-head .h2{opacity:0}#tg-owl .o-lid{position:absolute;top:25%;width:10%;height:10%;border-radius:50%;background:radial-gradient(ellipse at 50% 25%,#f7f2ee,#e6ded7);border-bottom:2px solid #23396a;transform:scaleY(0);transform-origin:50% 0;opacity:0}#tg-owl .o-lid.l{left:35.4%}#tg-owl .o-lid.r{left:55.2%}#tg-owl.flapping .o-rig{visibility:hidden}' +
    '#tg-owl.idle .o-rig{animation:tgBob 3.2s ease-in-out infinite}' +
    '#tg-owl .o-btn:hover{transform:scale(1.08)}' +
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
    '#tg-owl .o-fly{position:absolute;left:-56%;top:-34%;width:212%;max-width:none;height:auto;display:none;pointer-events:none;filter:drop-shadow(0 8px 8px rgba(10,40,100,.28));opacity:1}#tg-owl .o-fly.b{opacity:0;transition:opacity .09s linear}#tg-owl.flapping .o-fly{display:block}#tg-owl.flapping .o-img,#tg-owl.flapping .o-img2{visibility:hidden}#tg-owl.flapping .o-btn{overflow:visible}' +
    '#tg-owl .o-img2{position:absolute;left:0;top:0;opacity:0;pointer-events:none;animation:none!important}#tg-owl .o-btn{touch-action:pan-y;-webkit-user-select:none;user-select:none}#tg-owl .o-img{-webkit-user-drag:none}' +
    '#tg-owl .o-btn{transition:transform .2s}#tg-owl.hop .o-btn{animation:tgHop .5s ease-out}#tg-owl.wave .o-btn{animation:tgWave 1.2s ease-in-out 2}' +
    '@keyframes tgHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-14px)}70%{transform:translateY(0)}85%{transform:translateY(-4px)}}@keyframes tgWave{0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg)}75%{transform:rotate(9deg)}}' +
    '#tg-owl.gone .o-btn{pointer-events:none}' +
    '#tg-owl .o-bubble.guide{max-height:62vh;overflow:auto}#tg-owl .o-chips{display:flex;flex-wrap:wrap;gap:6px}#tg-owl .o-chips button,#tg-owl .o-act button.gd{border:1px solid #cfe0f5;background:#eef4fc;color:#0a2864;border-radius:18px;padding:7px 12px;font:700 .82rem Cairo,Arial,sans-serif;cursor:pointer}#tg-owl .o-chips button:hover{background:#dcebfb}#tg-owl .o-act button.gd.gold{background:#ffcd3c;border-color:#ffcd3c;border-radius:10px;padding:8px 10px;font-weight:800;font-size:.88rem}' +
    '#tg-owl .o-gin{display:flex;gap:6px;margin-top:8px}#tg-owl .o-gin[hidden]{display:none}#tg-owl .o-gin input{flex:1;min-width:0;border:1px solid #cfe0f5;border-radius:10px;padding:7px 10px;font:600 .85rem Cairo,Arial,sans-serif;direction:inherit}#tg-owl .o-gin button{border:0;border-radius:10px;background:#1e6fd0;color:#fff;padding:0 14px;font:800 .85rem Cairo,Arial,sans-serif;cursor:pointer}' +
    '#tg-owl .o-act a.o-jl{display:block;text-align:start;padding:8px 10px;border-radius:10px;background:#f4f8fd;border:1px solid #e1ecf8;color:#0a2864;text-decoration:none;font-weight:700;font-size:.82rem;line-height:1.5}#tg-owl .o-act a.o-jl:hover{background:#e6f0fb}#tg-owl .o-act a.o-jl small{display:block;color:#5b6f8f;font-weight:600;font-size:.74rem}#tg-owl .o-lnk{background:none;border:0;color:#1e6fd0;font:700 .8rem Cairo,Arial,sans-serif;cursor:pointer;padding:4px 2px;margin-top:2px}' +
    '@keyframes tgBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '@keyframes tgPop{from{opacity:0;transform:translateY(6px) scale(.96)}to{opacity:1;transform:none}}' +
    '@media(max-width:600px){#tg-owl{width:44px;left:6px;bottom:64px}#tg-owl .o-bubble{width:210px}}' +
    '@media(min-width:769px){#tg-owl{width:82px;left:18px;bottom:78px}#tg-owl .o-bubble{width:260px}}' +
    '@media print{#tg-owl{display:none}}' +
    '@media(prefers-reduced-motion:reduce){#tg-owl.idle .o-rig{animation:none}#tg-owl .o-btn:hover{transform:none}}' +
    '.tg-owl-empty{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#64748b;padding:18px 8px;width:100%;grid-column:1/-1}.tg-owl-empty img{width:110px;height:auto}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var root = document.createElement('div'); root.id = 'tg-owl'; root.className = 'idle';
  root.innerHTML = '<div class="o-bubble" role="dialog" aria-label="' + T.dlg + '" aria-live="polite"><button type="button" class="o-x" aria-label="' + T.close + '">×</button><p class="o-msg"></p><div class="o-act"></div></div>' +
    '<button type="button" class="o-btn" aria-label="' + T.aria + '"><div class="o-rig"><div class="o-br"><img class="o-img" alt="" width="200" height="246" decoding="async"><img class="o-img o-img2" alt="" aria-hidden="true" decoding="async"><div class="o-head" aria-hidden="true"><img class="h1" alt="" decoding="async"><img class="h2" alt="" decoding="async"><i class="o-lid l"></i><i class="o-lid r"></i></div></div></div><span class="o-shadow"></span></button>';
  document.body.appendChild(root);
  var img = root.querySelector('.o-img'), img2 = root.querySelector('.o-img2'), btn = root.querySelector('.o-btn'), bub = root.querySelector('.o-bubble'),
      msg = root.querySelector('.o-msg'), act = root.querySelector('.o-act'),
      rig = root.querySelector('.o-rig'), br = root.querySelector('.o-br'), head = root.querySelector('.o-head'),
      h1 = head.querySelector('.h1'), h2 = head.querySelector('.h2'), lidL = head.querySelector('.o-lid.l'), lidR = head.querySelector('.o-lid.r');
  // ---- v4: real 3D turn. 8 pre-rendered views around the owl, blended by yaw angle ----
  var VIEWS = [[0, 'y000'], [20, 'y020'], [40, 'y040'], [90, 'y090'], [180, 'y180'], [270, 'y270'], [320, 'y320'], [340, 'y340']];
  var vOk = true, loaded = {};
  function loadView(k, cb) { if (loaded[k]) return cb && cb(); var i = new Image(); i.onload = function () { loaded[k] = 1; cb && cb(); }; i.onerror = function () { vOk = false; }; i.src = base + k + '.webp'; }
  var yaw = 0, yawT = 0, yawRaf = 0, shown1 = '', dragging = false, tilt = 0, breath = '';
  function norm(a) { a = a % 360; return a < 0 ? a + 360 : a; }
  function angDiff(a, b) { var d = norm(a - b); return d > 180 ? d - 360 : d; }
  // nearest pre-rendered view to this angle, plus how far the drawing still has to turn
  function nearestView(a) {
    var bi = 0, bd = 1e9, i, d;
    for (i = 0; i < VIEWS.length; i++) { d = Math.abs(angDiff(a, VIEWS[i][0])); if (d < bd) { bd = d; bi = i; } }
    return { i: bi, delta: angDiff(a, VIEWS[bi][0]) };
  }
  function composeRig() { rig.style.transform = tilt ? 'perspective(900px) rotateY(' + tilt.toFixed(2) + 'deg)' : ''; }
  function composeBr() { br.style.transform = breath; }
  function render() {
    var a = norm(yaw), n = nearestView(a), key = VIEWS[n.i][1];
    // the closest drawing takes a small real 3D turn, so the angle keeps moving between frames
    tilt = Math.max(-28, Math.min(28, -n.delta * 0.9));
    if (!loaded[key]) { loadView(key, render); if (!shown1) return; composeBr(); composeRig(); return; }
    if (shown1 !== key) {
      // swap drawings under a short dissolve instead of a hard cut (body and head together)
      if (shown1 && !reduce) {
        var oldSrc = base + shown1 + '.webp';
        var fade = 'opacity ' + (Math.abs(n.delta) > 30 ? '75ms' : '60ms') + ' linear';
        img2.src = oldSrc; h2.src = oldSrc;
        img2.style.transition = h2.style.transition = 'none';
        img2.style.opacity = h2.style.opacity = '1';
        void img2.offsetWidth;
        img2.style.transition = h2.style.transition = fade;
        img2.style.opacity = h2.style.opacity = '0';
      }
      img.src = base + key + '.webp';
      h1.src = img.src;
      shown1 = key;
    }
    composeBr(); composeRig();
  }
  function step() {
    yawRaf = 0;
    var d = yawT - yaw;
    if (Math.abs(d) < 0.35) { yaw = yawT; render(); return; }
    yaw += d * 0.18; render(); yawRaf = requestAnimationFrame(step);
  }
  function setYaw(a, instant) {
    yawT = a; if (reduce && !dragging) { yaw = a; render(); return; }
    if (instant) yaw = a;
    if (!yawRaf) yawRaf = requestAnimationFrame(step);
  }
  function snapHome() { var k = Math.round(yaw / 360); yaw = yaw - k * 360; yawT = 0; setYaw(0); }
  loadView('y000', function () { render(); VIEWS.forEach(function (v) { loadView(v[1], render); }); });
  // mood poses map to turn angles
  function pose(k) {
    if (dragging) return;
    if (k === 't4') setYaw(norm(yawT) > 180 ? yawT - norm(yawT) + 345 : yawT - norm(yawT) + 15);
    else if (k === 't2') setYaw(-28);
    else if (k === 't3') shake();
    else setYaw(0);
  }
  function shake() {
    if (reduce) return;
    var seq = [-30, 30, -20, 20, 0], i = 0;
    (function nx() { if (i >= seq.length) return; setYaw(seq[i++]); later(nx, 200); })();
  }
  function spin() { if (reduce || dragging) return; yaw = norm(yaw); if (yaw > 180) yaw -= 360; yawT = yaw + 360; setYaw(yawT); later(function () { snapHome(); }, 1300); }
  var FLYY = [0, -2, -4, -1, 1, 2], FLY = ['f1', 'f2', 'f3', 'f4', 'f3', 'f2'], flyOk = true, flapPhase = 0, flapI = -1, pool = null, flyRaf = 0;
  // one image per flap frame, shown one at a time (a hard cut, never two frames on top of each other)
  function flyPool() {
    if (pool) return pool;
    pool = ['f1', 'f2', 'f3', 'f4'].map(function (k) { var i = document.createElement('img'); i.className = 'o-fly'; i.alt = ''; i.setAttribute('aria-hidden', 'true'); i.decoding = 'async'; i.style.visibility = 'hidden'; i.onerror = function () { flyOk = false; }; i.src = base + k + '.webp'; btn.appendChild(i); return i; });
    return pool;
  }
  function showFrame(n, turn, blur) {
    var p = flyPool(), k = FLY[n], fy = FLYY[n];
    for (var j = 0; j < p.length; j++) p[j].style.visibility = ('f' + (j + 1) === k) ? 'visible' : 'hidden';
    var cur = p[parseInt(k.charAt(1), 10) - 1];
    cur.style.transform = 'perspective(600px) rotateY(' + (turn || 0).toFixed(1) + 'deg) translateY(' + fy.toFixed(1) + 'px) scale(' + (1 - fy * 0.004) + ',' + (1 + fy * 0.006) + ')';
    cur.style.filter = (blur || 0) > 0.05 ? 'drop-shadow(0 8px 8px rgba(10,40,100,.28)) blur(' + blur.toFixed(2) + 'px)' : '';
  }
  if (!reduce) setTimeout(function(){ if (window.requestIdleCallback) requestIdleCallback(flyPool,{timeout:8000}); else flyPool(); }, 7000);
  function startFlap() {
    if (reduce || !flyOk) return false;
    flyPool(); flapPhase = 0; flapI = -1; root.classList.add('flapping'); return true;
  }
  function stopFlap() { root.classList.remove('flapping'); if (pool) pool.forEach(function (i) { i.style.visibility = 'hidden'; }); snapHome(); }
  function stopFlight() {
    if (flyRaf) { cancelAnimationFrame(flyRaf); flyRaf = 0; }
    root.style.transform = '';
    var s2 = root.querySelector('.o-shadow'); if (s2) { s2.style.transform = ''; s2.style.opacity = ''; }
  }
  // 3D helper: perspective + tilt toward travel direction + scale for depth
  function tf(x, y, rot, sc, ry) { return 'perspective(520px) translate3d(' + x + 'px,' + y + 'px,0) rotateZ(' + rot + 'deg) rotateY(' + ((ry || 0) * 0.5) + 'deg) scale(' + sc + ')'; }
  function waHref() {
    var a = document.getElementById('tg-whatsapp-float');
    var h = a && a.getAttribute('href');
    return h && h !== '#' ? h : '';
  }
  function buildActions() {
    var h = '<button type="button" class="gd gold" data-g="start">' + T.g.start + '</button><a href="' + T.jobsUrl + '">' + T.jobs + '</a><a href="' + T.schUrl + '">' + T.sch + '</a>';
    var w = waHref();
    if (w) h += '<a class="wa" href="' + w.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener noreferrer">' + T.wa + '</a>';
    act.innerHTML = h;
  }
  var flying = false, timers = [], hidden = false;
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  var muted = false;
  function openBubble(text, p, force) { if (hidden || (muted && !force)) return; msg.textContent = text; buildActions(); root.classList.add('open'); pose(p || 't4'); }
  var guideOn = false;
  function closeBubble() { if (guideOn) return; root.classList.remove('open'); bub.classList.remove('guide'); pose('t1'); }

  if (!reduce) later(function () { if (!flying && !seenOnce('intro')) spin(); }, 900);
  // first greeting
  var homeSmall = /^\/(en\/)?(index\.html)?$/.test(location.pathname); // homepage: no auto popup over the hero, the scroll tip opens it
  if (!homeSmall) later(function () { if (!flying) openBubble(T.hello, 't4'); }, 2500);
  later(function () { if (!flying && root.classList.contains('open') && !root.matches(':hover')) closeBubble(); }, 14000);

  function rand(a, b) { return a + Math.random() * (b - a); }
  var parked = false; // true while the chat panel is open: Tegy settles at his corner
  window.tgOwlPark = function () {
    parked = true;
    root.getAnimations().forEach(function (x) { x.cancel(); });
    root.style.visibility = 'visible'; root.style.opacity = '1';
    root.classList.remove('open'); bub.classList.remove('guide');
    flying = false; root.classList.remove('gone'); root.classList.add('idle'); stopFlight(); stopFlap();
  };
  window.tgOwlUnpark = function () { parked = false; };
  function endFlight() {
    flying = false; stopFlight(); root.classList.add('idle'); stopFlap();
  }
  // continuous flight: one curved path through the safe zone, with depth, banking and pitch
  function flyAround() {
    if (reduce || parked || flying || root.classList.contains('open') || document.hidden) return;
    if (!startFlap()) return;
    flying = true; root.classList.remove('idle');
    var vw = innerWidth, vh = innerHeight, r = root.getBoundingClientRect();
    var hx = r.left, hy = r.top;
    var maxX = Math.max(30, Math.min(vw * 0.58, vw - r.width - 18));
    var minY = Math.round(vh * 0.58), maxY = Math.max(minY + 20, vh - 140);
    var cx = maxX / 2, cy = (minY + maxY) / 2;
    var rx = Math.max(12, (maxX - 14) / 2), ry = Math.max(10, (maxY - minY) / 2);
    var DUR = 11000, t0 = performance.now(), last = t0, sh = root.querySelector('.o-shadow');
    function frame(now) {
      if (!flying) return;
      var p = (now - t0) / DUR;
      if (p >= 1) { endFlight(); return; }
      var dt = Math.min(64, now - last); last = now;
      var a = p * Math.PI * 2;
      var wnd = Math.min(1, p / 0.08) * Math.min(1, (1 - p) / 0.08);
      wnd = wnd * wnd * (3 - 2 * wnd);
      var z = 0.5 - 0.5 * Math.cos(a);                    // 0 far, 1 near
      var x = hx + wnd * ((cx - hx) + rx * Math.sin(a));
      var y = hy + wnd * ((cy - hy) + ry * Math.sin(a * 2 + 0.9));
      var dx = x - hx, dy = y - hy;
      var vx = Math.cos(a) * rx * 2 * Math.PI / DUR * wnd;
      var vy = Math.cos(a * 2 + 0.9) * ry * 4 * Math.PI / DUR * wnd;
      var s = 0.78 + 0.34 * z;
      var bank = Math.max(-17, Math.min(17, -vx * 150));
      var pitch = Math.max(-11, Math.min(11, vy * 110));
      var turn = Math.max(-26, Math.min(26, vx * 150));
      root.style.transform = 'perspective(720px) translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) rotateZ(' + bank.toFixed(1) + 'deg) rotateX(' + pitch.toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
      if (sh) { sh.style.transform = 'translateY(' + (14 - 9 * z).toFixed(1) + 'px) scale(' + (0.5 + 0.6 * z).toFixed(2) + ')'; sh.style.opacity = (0.1 + 0.2 * z).toFixed(2); }
      var climb = Math.max(0, Math.min(1, 0.5 - vy * 60));
      flapPhase += dt / 1000 * (8 + 5 * climb);
      var fi = Math.floor(flapPhase) % FLY.length;
      flapI = fi;
      showFrame(fi, turn, (1 - z) * 0.8);
      flyRaf = requestAnimationFrame(frame);
    }
    flyRaf = requestAnimationFrame(frame);
  }
  if (!reduce) setInterval(function () { if (Math.random() < 0.45) flyAround(); }, 20000);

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
    stopFlight();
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
  btn.addEventListener('click', function () {
    if (guideOn) return;
    if (window.tegyChat) {
      muted = false;
      if (window.tegyChat.isOpen()) { window.tegyChat.close(); return; }
      root.classList.remove('open'); bub.classList.remove('guide');
      window.tegyChat.open();
      return;
    }
    if (!root.classList.contains('open')) { muted = false; openBubble(T.hello, 't4', true); return; }
    flutterAway();
  });

  root.querySelector('.o-x').addEventListener('click', function (e) {
    e.stopPropagation(); guideOn = false; closeBubble();
    muted = true; // only the bubble closes; the owl stays and a tap reopens the chat
  });

  // ---- v5: living motion: breathing, head sway, blinking (layered on the same art) ----
  var t0 = performance.now(), lastF = 0, blinkAt = t0 + 2200, blinkStart = 0, blinkDbl = false;
  function frontish() { var a = norm(yaw); return a < 8 || a > 352; }
  function lids(v) { var o = v > 0.02 ? '1' : '0', tr = 'scaleY(' + v.toFixed(2) + ')'; lidL.style.opacity = lidR.style.opacity = o; lidL.style.transform = lidR.style.transform = tr; }
  function alive(now) {
    requestAnimationFrame(alive);
    if (now - lastF < 33) return; lastF = now;
    if (hidden || flying || document.hidden) return;
    var t = (now - t0) / 1000, s = Math.sin(t * 6.283 / 3.4);
    breath = 'scale(' + (1 - 0.012 * s).toFixed(4) + ',' + (1 + 0.026 * s).toFixed(4) + ')'; composeBr();
    var ang = 3.2 * Math.sin(t * 0.8) + 1.8 * Math.sin(t * 1.9 + 1), dy = -1.2 * Math.sin(t * 6.283 / 3.4 - 0.9);
    head.style.transform = 'translate(' + (1.2 * Math.sin(t * 0.8 + 0.5)).toFixed(2) + 'px,' + dy.toFixed(2) + 'px) rotate(' + ang.toFixed(2) + 'deg)';
    if (!frontish()) { lids(0); return; }
    if (now >= blinkAt && !blinkStart) { blinkStart = now; }
    if (blinkStart) {
      var u = (now - blinkStart) / 170;
      if (u >= 1) { lids(0); blinkStart = 0; if (!blinkDbl && Math.random() < 0.2) { blinkDbl = true; blinkAt = now + 150; } else { blinkDbl = false; blinkAt = now + 2500 + Math.random() * 3500; } }
      else lids(Math.sin(u * Math.PI));
    }
  }
  if (!reduce) requestAnimationFrame(alive);

  // reactions: scroll and search
  var lastY = scrollY, scrollTipShown = false, tiltT;
  addEventListener('scroll', function () {
    if (flying || reduce) return;
    var dy = scrollY - lastY; lastY = scrollY;
    var lean = Math.max(-14, Math.min(14, dy * 0.3));
    rig.style.transform = 'perspective(900px) rotateY(' + tilt.toFixed(2) + 'deg) rotate(' + lean + 'deg)';
    clearTimeout(tiltT); tiltT = setTimeout(function () { composeRig(); }, 250);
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
    if (hidden || muted || flying || root.classList.contains('open') || nAuto() >= 6) return false;
    bumpAuto(); openBubble(text, p || 't4');
    if (!actions) act.innerHTML = '';
    later(function () { if (!root.matches(':hover') && !root.contains(document.activeElement)) closeBubble(); }, ms || 5000);
    return true;
  }
  // head/body follows the pointer or touch with a small 3D turn
  var btnEl = btn, lookRaf = 0, lx = 0, ly = 0, lastLook = 0;
  function look(x, y) {
    if (reduce || flying || dragging || root.classList.contains('open')) return;
    lx = x; ly = y;
    if (lookRaf) return;
    lookRaf = requestAnimationFrame(function () {
      lookRaf = 0;
      var r = root.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
      var dx = Math.max(-1, Math.min(1, (lx - cx) / 320)), dy = Math.max(-1, Math.min(1, (ly - cy) / 320));
      lastLook = Date.now(); setYaw(dx * 48);
      btnEl.style.transform = 'perspective(400px) rotateX(' + (-dy * 8).toFixed(1) + 'deg)';
    });
  }
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') look(e.clientX, e.clientY); touch(); }, { passive: true });
  addEventListener('pointerdown', function (e) { if (!btn.contains(e.target)) look(e.clientX, e.clientY); touch(); }, { passive: true });
  addEventListener('pointerleave', function () { btnEl.style.transform = ''; });
  // drag (mouse or finger) on the owl turns it all the way round
  var dX = 0, dStart = 0, moved = false, suppress = false, retT = 0;
  btn.addEventListener('pointerdown', function (e) {
    if (flying) return;
    dragging = true; moved = false; dX = e.clientX; dStart = e.clientX; clearTimeout(retT);
    yaw = norm(yaw); if (yaw > 180) yaw -= 360; yawT = yaw;
    try { btn.setPointerCapture(e.pointerId); } catch (er) {}
  });
  btn.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    if (Math.abs(e.clientX - dStart) > 6) moved = true;
    if (!moved) return;
    yawT += (e.clientX - dX) * 1.1; yaw = yawT; dX = e.clientX; render();
  });
  function endDrag() {
    if (!dragging) return; dragging = false;
    if (moved) { suppress = true; setTimeout(function () { suppress = false; }, 80); retT = setTimeout(function () { if (!flying) snapHome(); }, 2200); }
  }
  btn.addEventListener('pointerup', endDrag); btn.addEventListener('pointercancel', endDrag);
  btn.addEventListener('click', function (e) { if (suppress) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  // gentle idle sway, only when nobody is steering it
  if (!reduce) setInterval(function () {
    if (flying || dragging || document.hidden || root.classList.contains('open') || Date.now() - lastLook < 3000) return;
    setYaw(Math.sin(Date.now() / 2600) * 14);
  }, 400);
  // idle wave after 30s of no activity (once per page)
  var lastAct = Date.now(), waved = false;
  function touch() { lastAct = Date.now(); }
  addEventListener('keydown', touch); addEventListener('scroll', touch, { passive: true });
  if (!reduce) setInterval(function () {
    if (waved || document.hidden || flying || root.classList.contains('open')) return;
    if (Date.now() - lastAct > 30000 && say(T.idle, 't4', 5000, true)) {
      waved = true; spin();
    }
  }, 3000);
  // exit intent (desktop only, once per session)
  if (matchMedia('(hover:hover)').matches) document.addEventListener('mouseout', function (e) {
    if (e.relatedTarget || e.clientY > 0 || seenOnce('leave')) return;
    if (!say(T.leave, 't4', 7000, true)) { try { sessionStorage.removeItem('tg_owl_leave'); } catch (er) {} }
    else if (!reduce) { spin(); }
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

  // ---- v5: guide mode. Ask subject, then country, then show matching jobs from the live listings ----
  var SUPA = 'https://dutpuwqybdzhjbiwrvcc.supabase.co/rest/v1/jobs?select=id,title,company,location,type,description&order=created_at.desc&limit=500';
  var SKEY = 'sb_publishable_oB9EVKpBUfRJMKMtF60D4Q_cDFKwtFk', jobsData = null, gSubj = null, gSubjLabel = '';
  var SYN = {
    math: ['رياضيات', 'math'], sci: ['علوم', 'science', 'فيزياء', 'كيمياء', 'احياء', 'physics', 'chemistry', 'biology'],
    eng: ['انجليزي', 'english', 'esl', 'efl', 'ielts'], ara: ['عربيه', 'عربي', 'arabic', 'اسلاميه', 'islamic'],
    pri: ['ابتدائي', 'صفوف', 'primary', 'homeroom', 'kg', 'رياض', 'طفوله', 'eyfs', 'kindergarten', 'early years'], cs: ['حاسب', 'كمبيوتر', 'computer', 'تكنولوجيا', 'coding', 'programming']
  };
  function gn(x) { return String(x || '').toLowerCase().replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
  var COUNTRIES = [['الإمارات', ['الامارات', 'dubai', 'uae', 'دبي', 'ابوظبي', 'الشارقه']], ['قطر', ['قطر', 'qatar', 'الدوحه']], ['السعودية', ['السعوديه', 'saudi', 'الرياض', 'جده']], ['عمان', ['سلطنه عمان', 'oman', 'مسقط']], ['البحرين', ['البحرين', 'bahrain', 'المنامه']], ['الكويت', ['الكويت', 'kuwait']], ['مصر', ['مصر', 'egypt', 'القاهره']], ['الأردن', ['الاردن', 'jordan']]];
  function subjMatch(j) {
    if (!gSubj) return true;
    var t = gn(j.title + ' ' + (j.type || ''));
    return gSubj.some(function (w) { return new RegExp('(^|[^\\u0600-\\u06FFa-z0-9])(ال)?' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(t); });
  }
  function ctyMatch(j, c) { if (!c) return true; var l = gn(j.location); return c[1].some(function (w) { return l.indexOf(w) > -1; }); }
  function cname(c) { return en && T.g.cn[c[0]] ? T.g.cn[c[0]] : c[0]; }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function gset(q, html) { guideOn = true; msg.textContent = q; act.innerHTML = html; bub.classList.add('guide'); root.classList.add('open'); }
  function gchips(items) { return '<div class="o-chips">' + items.join('') + '</div>'; }
  function chip(label, data) { return '<button type="button" data-g="' + esc(data) + '">' + esc(label) + '</button>'; }
  function gLoad(cb) {
    if (jobsData) return cb(true);
    gset(T.g.load, '');
    var done = false, to = setTimeout(function () { if (!done) { done = true; cb(false); } }, 9000);
    fetch(SUPA, { headers: { apikey: SKEY, Authorization: 'Bearer ' + SKEY } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { if (done) return; done = true; clearTimeout(to); jobsData = d || []; cb(true); }).catch(function () { if (!done) { done = true; clearTimeout(to); cb(false); } });
  }
  function gStep1() {
    gSubj = null; pose('t4');
    var list = T.g.subj.map(function (s) { return chip(s[0], 's:' + s[1] + ':' + s[0]); });
    list.push(chip(T.g.any, 's:any:' + T.g.any)); list.push(chip(T.g.other, 'other'));
    gset(T.g.q1, gchips(list) + '<div class="o-gin" hidden><input type="text" maxlength="40" placeholder="' + esc(T.g.ph) + '" aria-label="' + esc(T.g.ph) + '"><button type="button" data-g="otherGo">' + T.g.go + '</button></div>');
  }
  function gStep2() {
    var subjJobs = jobsData.filter(subjMatch), cs = [];
    COUNTRIES.forEach(function (c, i) { var n = subjJobs.filter(function (j) { return ctyMatch(j, c); }).length; if (n) cs.push([n, i]); });
    cs.sort(function (a, b) { return b[0] - a[0]; });
    var list = cs.slice(0, 6).map(function (x) { return chip(cname(COUNTRIES[x[1]]) + ' (' + x[0] + ')', 'c:' + x[1]); });
    list.push(chip(T.g.anyC + ' (' + subjJobs.length + ')', 'c:-1'));
    gset(T.g.q2, gchips(list) + '<button type="button" class="o-lnk" data-g="again">' + T.g.back + '</button>');
    pose('t4');
  }
  function gResult(ci) {
    var c = ci >= 0 ? COUNTRIES[ci] : null, arr = jobsData.filter(function (j) { return subjMatch(j) && ctyMatch(j, c); }), n = arr.length;
    if (!n) { gset(T.g.none, '<button type="button" class="gd gold" data-g="again">' + T.g.again + '</button>'); pose('t3'); return; }
    var h = arr.slice(0, 3).map(function (j) {
      return '<a class="o-jl" href="/job/' + encodeURIComponent(j.id) + '/">' + esc(String(j.title || '').slice(0, 90)) + '<small>' + esc(String(j.company || '').slice(0, 50)) + (j.location ? ' · ' + esc(j.location) : '') + '</small></a>';
    }).join('');
    var qs = [];
    if (gSubj) { qs.push('t=' + encodeURIComponent(gSubj.join(','))); qs.push('tl=' + encodeURIComponent(gSubjLabel)); }
    if (c) qs.push('loc=' + encodeURIComponent(c[1].join(',')));
    h += '<a class="gold" href="/jobs/' + (qs.length ? '?' + qs.join('&') : '') + '" style="display:block;text-align:center;padding:8px 10px;border-radius:10px;background:#ffcd3c;color:#0a2864;font-weight:800;text-decoration:none;margin-top:4px">' + T.g.all.replace('%n', n) + '</a><button type="button" class="o-lnk" data-g="again">' + T.g.again + '</button>';
    gset(n === 1 ? T.g.res1 : T.g.res.replace('%n', n), h);
    if (!reduce) { root.classList.add('hop'); later(function () { root.classList.remove('hop'); }, 600); spin(); }
  }
  function gStart() {
    gLoad(function (ok) {
      if (!ok) { gset(T.g.err, '<a class="gold" href="' + T.jobsUrl + '" style="display:block;text-align:center;padding:8px 10px;border-radius:10px;background:#ffcd3c;color:#0a2864;font-weight:800;text-decoration:none">' + T.jobs + '</a>'); return; }
      gStep1();
    });
  }
  act.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-g]'); if (!b) return;
    var d = b.getAttribute('data-g');
    if (d === 'start') gStart();
    else if (d.indexOf('s:') === 0) { var p = d.split(':'); gSubj = p[1] === 'any' ? null : SYN[p[1]]; gSubjLabel = gSubj ? p.slice(2).join(':') : ''; gStep2(); }
    else if (d === 'other') { var box = act.querySelector('.o-gin'); box.hidden = false; box.querySelector('input').focus(); }
    else if (d === 'otherGo') { var inp = act.querySelector('.o-gin input'), v = gn(inp.value).trim(); if (v.length < 2) return; gSubj = [v]; gSubjLabel = inp.value.trim(); gStep2(); }
    else if (d.indexOf('c:') === 0) gResult(parseInt(d.slice(2), 10));
    else if (d === 'again') gStep1();
  });
  act.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); var b = act.querySelector('[data-g=otherGo]'); if (b) b.click(); } });
})();
