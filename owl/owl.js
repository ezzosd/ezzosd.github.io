/* TeachGrant owl guide: small floating character. No libraries. */
(function () {
  'use strict';
  if (window.__tgOwl) return;
  window.__tgOwl = true;
  // Start the owl only after the page has loaded and the browser is idle: the character is
  // decorative and its animation loop was competing with the first paint on mobile.
  function tgOwlBoot() {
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
    '#tg-owl .o-bubble.guide{max-height:calc(100vh - 200px);overflow:hidden;display:flex;flex-direction:column}#tg-owl .o-bubble.guide .o-act{overflow:auto;flex:1 1 auto;min-height:0}#tg-owl .o-chips{display:flex;flex-wrap:wrap;gap:6px}#tg-owl .o-chips button,#tg-owl .o-act button.gd{border:1px solid #cfe0f5;background:#eef4fc;color:#0a2864;border-radius:18px;padding:7px 12px;font:700 .82rem Cairo,Arial,sans-serif;cursor:pointer}#tg-owl .o-chips button:hover{background:#dcebfb}#tg-owl .o-act button.gd.gold{background:#ffcd3c;border-color:#ffcd3c;border-radius:10px;padding:8px 10px;font-weight:800;font-size:.88rem}' +
    '#tg-owl .o-bubble.guide .o-msg{flex:0 0 auto}#tg-owl .o-cmp{display:none}#tg-owl .o-bubble.guide .o-cmp{display:flex;flex:0 0 auto;margin-top:8px;padding:8px 0 2px;background:#fff;border-top:1px solid #e6eef8}#tg-owl .o-jl small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#tg-owl .o-memrow{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 6px}#tg-owl .o-memrow span{display:inline-flex;align-items:center;gap:4px;background:#eef4fc;border:1px solid #cfe0f5;border-radius:12px;padding:1px 8px;font:700 .72rem Cairo,Arial;color:#0a2864}#tg-owl .o-memrow i{font-style:normal;cursor:pointer;color:#8aa0bb;font-size:13px;line-height:1}#tg-owl .o-say{font:600 .86rem/1.75 Cairo,Arial;margin:0 0 8px;white-space:pre-wrap;overflow-wrap:anywhere}#tg-owl .o-bubble .o-say a{display:inline;padding:0;border:0;border-radius:0;background:none;color:#1e6fd0;font-weight:800;text-decoration:underline;word-break:break-all}#tg-owl .o-res{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}' +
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
  root.innerHTML = '<div class="o-bubble" role="dialog" aria-label="' + T.dlg + '" aria-live="polite"><button type="button" class="o-x" aria-label="' + T.close + '">×</button><p class="o-msg"></p><div class="o-act"></div><div class="o-gin o-cmp"><input type="text" maxlength="140" aria-label="' + T.g.ph + '"><button type="button" data-g="send">' + T.g.go + '</button></div></div>' +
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
    if (!k) return;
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
  // No popup on page load anywhere: the greeting only opens after the visitor actually scrolls.
  var greeted = false;
  function greetOnScroll() {
    if (greeted || hidden) return;
    if ((window.pageYOffset || document.documentElement.scrollTop || 0) < 300) return;
    greeted = true;
    window.removeEventListener('scroll', greetOnScroll);
    if (!flying && !root.classList.contains('open')) openBubble(T.hello, 't4');
  }
  if (!homeSmall) window.addEventListener('scroll', greetOnScroll, { passive: true });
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
  if (getComputedStyle(document.documentElement).direction === 'ltr') { root.style.left = 'auto'; root.style.right = '18px'; if (bub) { bub.style.left = 'auto'; bub.style.right = '0'; } }
  function flyAround() {
    if (reduce || parked || flying || guideOn || document.hidden) return;
    if (root.classList.contains('open')) closeBubble();
    if (!startFlap()) return;
    flying = true; root.classList.remove('idle');
    var vw = innerWidth, vh = innerHeight, r = root.getBoundingClientRect();
    var hx = r.left, hy = r.top;
    var contentEls = document.querySelectorAll('.tg-map-legend, .tg-hero-tabs, .tg-hero-actions, #heroSearch, .tg-hero input, main input[type=search], .tg-hero p, .tg-hero-sub, main section p');
    var cLeft = vw, cRight = 0, bandBottom = 0;
    for (var bi = 0; bi < contentEls.length; bi++) {
      var cb = contentEls[bi].getBoundingClientRect();
      if (cb.width > 0 && cb.height > 0 && cb.bottom > 0 && cb.top < vh) { cLeft = Math.min(cLeft, cb.left); cRight = Math.max(cRight, cb.right); bandBottom = Math.max(bandBottom, cb.bottom); }
    }
    var owlW = r.width * 1.5;
    var leftRoom = cLeft - owlW - 24, rightRoom = vw - cRight - owlW - 24;
    var boxMinX = 0, boxMaxX = Math.max(30, Math.min(vw * 0.58, vw - owlW - 18));
    if (rightRoom >= 80 && rightRoom >= leftRoom) { boxMinX = Math.round(cRight + 12); boxMaxX = Math.round(vw - owlW - 18); }
    else if (leftRoom >= 60) { boxMinX = 0; boxMaxX = Math.max(30, Math.round(cLeft - owlW - 12)); }
    var minY = Math.round(vh * 0.58);
    var anchorText = document.querySelector('.tg-hero p, .tg-hero-sub, main section p');
    if (anchorText) { var pb = anchorText.getBoundingClientRect(); if (pb.height && pb.bottom > 0 && pb.bottom < vh * 0.9) minY = Math.max(minY, Math.round(pb.bottom + 8)); }
    if (bandBottom && (vh - 140) - (bandBottom + 8) >= 60) minY = Math.max(minY, Math.round(bandBottom + 8));
    var maxY = Math.max(minY + 20, vh - 140);
    var cx = (boxMinX + boxMaxX) / 2, cy = (minY + maxY) / 2;
    var rx = Math.max(12, (boxMaxX - boxMinX) / 2), ry = Math.max(10, (maxY - minY) / 2);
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
      var small = vw <= 600, far = small ? 0.80 : 0.78, near = small ? 1.50 : 1.15;
      var s = far + (near - far) * z;
      var bank = Math.max(-17, Math.min(17, -vx * 150));
      var pitch = Math.max(-11, Math.min(11, vy * 110));
      var turn = Math.max(-26, Math.min(26, vx * 150));
      root.style.transform = 'perspective(720px) translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) rotateZ(' + bank.toFixed(1) + 'deg) rotateX(' + pitch.toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
      if (sh) { sh.style.transform = 'translateY(' + (14 - 9 * z).toFixed(1) + 'px) scale(' + (0.5 + 0.6 * z).toFixed(2) + ')'; sh.style.opacity = ((small ? 0.14 : 0.1) + (small ? 0.3 : 0.2) * z).toFixed(2); }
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
  // flights the visitor is sure to see: one shortly after load, one when the jobs section first comes into view
  if (!reduce) {
    setTimeout(function () { flyAround(); }, 2000);
    var seenJobs = false;
    var watchJobs = function () {
      var sec = document.querySelector('#jobs') || document.querySelector('#latest');
      if (!sec || !window.IntersectionObserver) return;
      var io = new IntersectionObserver(function (es) {
        for (var i = 0; i < es.length; i++) {
          if (es[i].isIntersecting && !seenJobs) { seenJobs = true; io.disconnect(); setTimeout(flyAround, 700); }
        }
      }, { threshold: 0.25 });
      io.observe(sec);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchJobs); else watchJobs();
  }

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
    muted = false;
    // a tap on Tiji opens the smarter guide; a second tap closes it
    if (root.classList.contains('open') && (guideOn || bub.classList.contains('guide'))) {
      guideOn = false; closeBubble(); return;
    }
    if (window.TGGuide && window.TGGuide.reply) {
      root.classList.remove('open'); bub.classList.remove('guide');
      if (window.tegyChat && window.tegyChat.isOpen()) window.tegyChat.close();
      gsend('');
      return;
    }
    if (window.tegyChat) {
      if (window.tegyChat.isOpen()) { window.tegyChat.close(); return; }
      root.classList.remove('open'); bub.classList.remove('guide');
      window.tegyChat.open();
      return;
    }
    if (!root.classList.contains('open')) { openBubble(T.hello, 't4', true); return; }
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

  // ---- v6: the guide. One conversation that remembers the visitor (subject, country, level, intent) ----
  // The listings come from the static files the build already writes for the hub pages
  // (/data/idx/jobs.json and /data/idx/scholarships.json). They used to be read from Supabase,
  // which left the guide with an empty list whenever the database refused a request.
  var IDX = '/data/idx/';
  var GX = { jobs: null, sch: null, busy: 0, q: [] };
  GX.st = { subj: null, country: null, level: null, degree: null, scy: null, sfield: null, intent: 'jobs' };
  try { var gsv = JSON.parse(sessionStorage.getItem('tg_guide') || 'null'); if (gsv && gsv.st) GX.st = gsv.st; } catch (e) {}
  function gsave() { try { sessionStorage.setItem('tg_guide', JSON.stringify({ st: GX.st })); } catch (e) {} }

  var SUBJ = [
    { k: 'math', ar: 'رياضيات', w: ['رياضيات', 'رياضه بحته', 'ماث', 'حساب', 'math', 'mathematics', 'maths'] , en: 'Maths' },
    { k: 'sci', ar: 'علوم', w: ['علوم', 'فيزياء', 'كيمياء', 'احياء', 'science', 'physics', 'chemistry', 'biology'] , en: 'Science' },
    { k: 'eng', ar: 'لغة إنجليزية', w: ['انجليزي', 'انجليزيه', 'لغة انجليزية', 'english', 'esl', 'efl', 'ielts'] , en: 'English' },
    { k: 'ara', ar: 'لغة عربية', w: ['عربي', 'عربيه', 'لغة عربية', 'arabic'] , en: 'Arabic' },
    { k: 'isl', ar: 'تربية إسلامية', w: ['اسلاميه', 'اسلامي', 'دين', 'قران', 'islamic', 'religion'] , en: 'Islamic studies' },
    { k: 'soc', ar: 'دراسات اجتماعية', w: ['اجتماعيات', 'دراسات اجتماعية', 'تاريخ', 'جغرافيا', 'social studies', 'history', 'geography'] , en: 'Social studies' },
    { k: 'cs', ar: 'حاسوب', w: ['حاسوب', 'كمبيوتر', 'تكنولوجيا', 'computer', 'ict', 'computing', 'coding', 'technology'] , en: 'Computer science' },
    { k: 'pri', ar: 'صف ابتدائي', w: ['صف ابتدائي', 'هوم رووم', 'homeroom', 'elementary'] , en: 'Primary' },
    { k: 'kg', ar: 'رياض أطفال', w: ['رياض اطفال', 'روضه', 'كي جي', 'kindergarten', 'early years', 'eyfs', 'nursery'] , en: 'Kindergarten' },
    { k: 'fre', ar: 'لغة فرنسية', w: ['فرنسي', 'فرنسيه', 'french'] , en: 'French' },
    { k: 'art', ar: 'فنون', w: ['فنون', 'فن ', 'art', 'design'] , en: 'Art' },
    { k: 'pe', ar: 'تربية رياضية', w: ['تربية رياضيه', 'رياضه بدنيه', 'بدنيه', 'physical education', ' pe '] , en: 'Physical education' },
    { k: 'mus', ar: 'موسيقى', w: ['موسيقى', 'موسيقي', 'music'] , en: 'Music' },
    { k: 'sen', ar: 'تربية خاصة', w: ['تربية خاصه', 'احتياجات خاصه', 'special needs', 'special education', ' sen '] , en: 'Special needs' },
    { k: 'lib', ar: 'أمين مكتبة', w: ['مكتبه', 'مكتبات', 'librarian', 'library'] , en: 'Librarian' },
    { k: 'lead', ar: 'قيادة مدرسية', w: ['مدير', 'وكيل', 'قياده', 'رئيس قسم', 'principal', 'head of', 'coordinator'] , en: 'School leadership' }
  ];
  var CTY = [
    { k: 'ae', ar: 'الإمارات', w: ['الامارات', 'امارات', 'دبي', 'ابوظبي', 'الشارقه', 'عجمان', 'uae', 'dubai', 'abu dhabi', 'sharjah'] , en: 'UAE' },
    { k: 'qa', ar: 'قطر', w: ['قطر', 'الدوحه', 'الوكره', 'qatar', 'doha'] , en: 'Qatar' },
    { k: 'sa', ar: 'السعودية', w: ['السعوديه', 'الرياض', 'جده', 'الدمام', 'مكه', 'saudi', 'riyadh', 'jeddah'] , en: 'Saudi Arabia' },
    { k: 'kw', ar: 'الكويت', w: ['الكويت', 'kuwait'] , en: 'Kuwait' },
    { k: 'om', ar: 'عمان', w: ['سلطنه عمان', 'مسقط', 'oman', 'muscat'] , en: 'Oman' },
    { k: 'bh', ar: 'البحرين', w: ['البحرين', 'المنامه', 'bahrain', 'manama'] , en: 'Bahrain' },
    { k: 'eg', ar: 'مصر', w: ['مصر', 'القاهره', 'الجيزه', 'الاسكندريه', 'egypt', 'cairo'] , en: 'Egypt' },
    { k: 'jo', ar: 'الأردن', w: ['الاردن', 'amman', 'jordan'] , en: 'Jordan' },
    { k: 'ma', ar: 'المغرب', w: ['المغرب', 'الرباط', 'الدار البيضاء', 'morocco', 'rabat', 'casablanca'] , en: 'Morocco' }
  ];
  var LVL = [
    { k: 'kg', ar: 'رياض أطفال', w: ['رياض اطفال', 'روضه', 'kindergarten', 'early years', 'eyfs'] , en: 'Kindergarten' },
    { k: 'pri', ar: 'ابتدائي', w: ['ابتدائي', 'primary', 'elementary', 'homeroom'] , en: 'Primary' },
    { k: 'mid', ar: 'إعدادي', w: ['اعدادي', 'متوسط', 'middle', 'preparatory'] , en: 'Middle school' },
    { k: 'sec', ar: 'ثانوي', w: ['ثانوي', 'secondary', 'high school'] , en: 'Secondary' }
  ];
  var DEG = [
    { k: 'b', ar: 'بكالوريوس', w: ['بكالوريوس', 'بachelor', 'undergraduate'] , en: 'Bachelor\'s' },
    { k: 'm', ar: 'ماجستير', w: ['ماجستير', 'master', 'msc'] , en: 'Master\'s' },
    { k: 'p', ar: 'دكتوراه', w: ['دكتوراه', 'phd', 'doctorate'] , en: 'PhD' }
  ];
  var SCY = [
    { k: 'uk', ar: 'بريطانيا', w: ['بريطانيا', 'المملكه المتحده', 'لندن', 'uk', 'united kingdom', 'britain', 'england'] , en: 'the UK' },
    { k: 'us', ar: 'أمريكا', w: ['امريكا', 'الولايات المتحده', 'usa', 'united states', 'america'] , en: 'the USA' },
    { k: 'ca', ar: 'كندا', w: ['كندا', 'canada'] , en: 'Canada' },
    { k: 'de', ar: 'ألمانيا', w: ['المانيا', 'germany', 'daad'] , en: 'Germany' },
    { k: 'tr', ar: 'تركيا', w: ['تركيا', 'turkiye', 'turkey'] , en: 'Turkey' },
    { k: 'cn', ar: 'الصين', w: ['الصين', 'china'] , en: 'China' },
    { k: 'au', ar: 'أستراليا', w: ['استراليا', 'australia'] , en: 'Australia' },
    { k: 'nl', ar: 'هولندا', w: ['هولندا', 'netherlands', 'holland'] , en: 'the Netherlands' },
    { k: 'se', ar: 'السويد', w: ['السويد', 'sweden'] , en: 'Sweden' },
    { k: 'fr', ar: 'فرنسا', w: ['فرنسا', 'france'] , en: 'France' },
    { k: 'jp', ar: 'اليابان', w: ['اليابان', 'japan'] , en: 'Japan' },
    { k: 'kr', ar: 'كوريا', w: ['كوريا', 'korea'] , en: 'Korea' },
    { k: 'my', ar: 'ماليزيا', w: ['ماليزيا', 'malaysia'] , en: 'Malaysia' },
    { k: 'eu', ar: 'أوروبا', w: ['اوروبا', 'europe'] , en: 'Europe' }
  ];
  function byKey(list, k) { for (var i = 0; i < list.length; i++) if (list[i].k === k) return list[i]; return null; }
  function nm(o) { return !o ? '' : (en ? (o.en || o.ar) : o.ar); }

  function gnorm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^\w\u0600-\u06FF ]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function hit(hay, w) {
    if (!w || !hay) return false;
    w = w.trim();
    if (/^[a-z0-9 ]+$/.test(w) && w.length <= 3) return new RegExp('(^|[^a-z])' + w + '([^a-z]|$)').test(hay);
    return hay.indexOf(w) > -1;
  }
  function detect(text) {
    var t = ' ' + gnorm(text) + ' ', out = { subj: null, country: null, level: null, degree: null, scy: null, intent: null };
    SUBJ.forEach(function (s) { if (!out.subj && s.w.some(function (w) { return hit(t, w); })) out.subj = s.k; });
    LVL.forEach(function (l) { if (!out.level && l.w.some(function (w) { return hit(t, w); })) out.level = l.k; });
    CTY.forEach(function (c) { if (!out.country && c.w.some(function (w) { return hit(t, w); })) out.country = c.k; });
    SCY.forEach(function (c) { if (!out.scy && c.w.some(function (w) { return hit(t, w); })) out.scy = c.k; });
    DEG.forEach(function (d) { if (!out.degree && d.w.some(function (w) { return hit(t, w); })) out.degree = d.k; });
    if (/(منح|بعث|scholar)/.test(t)) out.intent = 'sch';
    else if (/(وظاي|وظيف|شغل|job|vacanc|تدريس|teach)/.test(t)) out.intent = 'jobs';
    return out;
  }

  function gfetch(which, cb) {
    if (GX[which]) return cb(GX[which]);
    if (GX.busy === which) { GX.q.push(cb); return; }
    GX.busy = which; GX.q = [cb];
    // The English pages read the English data files, so the guide answers in English too.
    var url = en
      ? '/data/' + (which === 'jobs' ? 'jobs-en' : 'scholarships-en') + '.json'
      : IDX + (which === 'jobs' ? 'jobs' : 'scholarships') + '.json';
    fetch(url, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        var rows = (d && d.rows) || [];
        GX[which] = en
          ? (which === 'jobs'
            ? rows.filter(function (j) { return !j.closedNeutral; }).map(function (j) { return { id: j.id, title: j.title, company: j.company, location: j.location, type: j.type, deadline: j.deadline }; })
            : rows.map(function (s) { return { id: s.id, title: s.title, country: s.country, location: s.country, type: s.level, deadline: s.deadline, funding: s.funding }; }))
          : (which === 'jobs'
            ? rows.map(function (j) { return { id: j.i, title: j.t, company: j.c, location: j.l, type: j.ty, deadline: j.d }; })
            : rows.map(function (s) { return { id: s.id, title: s.title, country: s.country, location: s.location, type: s.type, deadline: s.deadline }; }));
      })
      .catch(function () { GX[which] = []; })
      .then(function () {
        GX.busy = 0;
        var q = GX.q || []; GX.q = [];
        q.forEach(function (f) { try { f(GX[which]); } catch (e) {} });
      });
  }
  function todayStr() { var d = new Date(); return d.toISOString().slice(0, 10); }
  function isOpen(x) { return !x.deadline || String(x.deadline) >= todayStr(); }

  function jobMatch(j) {
    var t = gnorm(j.title + ' ' + (j.type || '')), loc = gnorm(j.location);
    var s = GX.st.subj && byKey(SUBJ, GX.st.subj), l = GX.st.level && byKey(LVL, GX.st.level), c = GX.st.country && byKey(CTY, GX.st.country);
    if (s && !s.w.some(function (w) { return hit(t, w); })) return false;
    if (l && !l.w.some(function (w) { return hit(t, w); })) return false;
    if (c && !c.w.some(function (w) { return hit(loc, w); })) return false;
    return true;
  }
  function schMatch(s) {
    var t = gnorm(s.title + ' ' + (s.type || '') + ' ' + (s.country || '') + ' ' + (s.location || ''));
    var d = GX.st.degree && byKey(DEG, GX.st.degree), c = GX.st.scy && byKey(SCY, GX.st.scy), f = GX.st.sfield && byKey(SUBJ, GX.st.sfield);
    if (d && !d.w.some(function (w) { return hit(t, w); })) return false;
    if (c && !c.w.some(function (w) { return hit(t, w); })) return false;
    if (f && !f.w.some(function (w) { return hit(t, w); })) return false;
    return true;
  }
  function jobMatchNoLevel(j) {
    var t = gnorm(j.title + ' ' + (j.type || '')), loc = gnorm(j.location);
    var s = GX.st.subj && byKey(SUBJ, GX.st.subj), c = GX.st.country && byKey(CTY, GX.st.country);
    if (s && !s.w.some(function (w) { return hit(t, w); })) return false;
    if (c && !c.w.some(function (w) { return hit(loc, w); })) return false;
    return true;
  }
  function countJobsBy(field) {
    var out = {};
    (GX.jobs || []).forEach(function (j) {
      if (!isOpen(j) || !jobMatch(j)) return;
      var keys = [];
      if (field === 'country') CTY.forEach(function (c) { if (c.w.some(function (w) { return hit(gnorm(j.location), w); })) keys.push(c.k); });
      if (field === 'subj') SUBJ.forEach(function (s) { if (s.w.some(function (w) { return hit(gnorm(j.title + ' ' + (j.type || '')), w); })) keys.push(s.k); });
      keys.forEach(function (k) { out[k] = (out[k] || 0) + 1; });
    });
    return out;
  }

  function jobsUrl() {
    var qs = [];
    var s = GX.st.subj && byKey(SUBJ, GX.st.subj), c = GX.st.country && byKey(CTY, GX.st.country), l = GX.st.level && byKey(LVL, GX.st.level);
    if (s) { qs.push('t=' + encodeURIComponent(s.w.slice(0, 3).join(','))); qs.push('tl=' + encodeURIComponent(s.ar)); }
    if (l) { qs.push('t=' + encodeURIComponent(l.w.slice(0, 2).join(','))); qs.push('tl=' + encodeURIComponent((s ? s.ar + ' ' : '') + l.ar)); }
    if (c) qs.push('loc=' + encodeURIComponent(c.w.join(',')));
    return '/jobs/' + (qs.length ? '?' + qs.join('&') : '');
  }
  function schUrl() {
    var qs = [];
    var c = GX.st.scy && byKey(SCY, GX.st.scy), d = GX.st.degree && byKey(DEG, GX.st.degree);
    if (c) qs.push('loc=' + encodeURIComponent(c.w.join(',')));
    if (d) qs.push('t=' + encodeURIComponent(d.w.join(',')));
    return '/scholarships/' + (qs.length ? '?' + qs.join('&') : '');
  }
  function memItems() {
    var m = [];
    if (GX.st.intent === 'sch') {
      if (GX.st.sfield) m.push(['sfield', nm(byKey(SUBJ, GX.st.sfield))]);
      if (GX.st.degree) m.push(['degree', nm(byKey(DEG, GX.st.degree))]);
      if (GX.st.scy) m.push(['scy', nm(byKey(SCY, GX.st.scy))]);
      return m;
    }
    if (GX.st.subj) m.push(['subj', nm(byKey(SUBJ, GX.st.subj))]);
    if (GX.st.level) m.push(['level', nm(byKey(LVL, GX.st.level))]);
    if (GX.st.country) m.push(['country', nm(byKey(CTY, GX.st.country))]);
    return m;
  }

  // the reply: a sentence that shows what it remembers, three listings, and what it can do next
  function guideReply(text, opts) {
    var d = detect(text || '');
    var st = GX.st, changed = {};
    if (d.intent && d.intent !== st.intent) {
      st.intent = d.intent;
      changed.intent = 1;
      // a job subject is not a scholarship field: only carry it over when this message says it
      if (d.intent === 'sch') st.sfield = d.subj || null;
    }
    if (d.subj) {
      if (d.subj !== st.subj) { st.subj = d.subj; changed.subj = 1; }
      if (st.intent === 'sch') st.sfield = d.subj;
    }
    if (d.country && d.country !== st.country) { st.country = d.country; changed.country = 1; }
    if (d.level && d.level !== st.level) { st.level = d.level; changed.level = 1; }
    if (d.degree && d.degree !== st.degree) { st.degree = d.degree; changed.degree = 1; }
    if (d.scy && d.scy !== st.scy) { st.scy = d.scy; changed.scy = 1; }
    if (opts && opts.force) changed[opts.force] = 1;
    gsave();
    var R = { say: '', items: [], chips: [], more: '', moreLabel: '', ask: false, q: text, listAll: !!(opts && opts.listAll) };
    if (st.intent === 'sch') return replySch(R, changed, d);
    return replyJobs(R, changed, d);
  }

  function replyJobs(R, changed, d) {
    if (en) return replyJobsEn(R, changed, d);
    var st = GX.st, s = st.subj && byKey(SUBJ, st.subj), c = st.country && byKey(CTY, st.country), l = st.level && byKey(LVL, st.level);
    var all = (GX.jobs || []).filter(function (j) { return isOpen(j) && jobMatch(j); });
    var n = all.length;
    if (!GX.jobs || !GX.jobs.length) {
      R.say = 'تعذّر تحميل الوظائف الآن. يمكنك عرض كل الوظائف على صفحة الوظائف.';
      R.chips = [chip('كل الوظائف', 'jobs')];
      R.more = '/jobs/'; R.moreLabel = 'صفحة الوظائف';
      return R;
    }
    if (!st.subj && !st.country) {
      R.say = 'أهلًا! أنا تيجي. أخبرني بالمادة التي تدرّسها وسأبحث لك عن وظائف مفتوحة على الموقع.';
      R.chips = subjChips(6);
      return R;
    }
    if (!st.subj) {
      R.say = c.ar + ' عندها ' + n + ' وظيفة تعليمية مفتوحة. أي مادة تدرّس؟';
      R.chips = subjChips(6);
      R.more = jobsUrl(); R.moreLabel = 'عرض كل ' + n + ' وظيفة في ' + c.ar;
      return R;
    }
    if (!st.country && R.listAll) {
      R.say = s.ar + ' — عندي ' + n + ' وظيفة مفتوحة في كل الدول. أحدثها:';
      R.items = all.slice(0, 2).map(function (j) {
        return { url: '/job/' + encodeURIComponent(j.id) + '/', title: String(j.title || '').slice(0, 90), sub: String(j.company || '').slice(0, 46) + (j.location ? ' · ' + j.location : '') };
      });
      R.more = jobsUrl(); R.moreLabel = 'عرض كل ' + n + ' وظيفة';
      R.chips = [chip('دولة محددة', 'c:none'), chip('منح في نفس المجال', 'sch')];
      return R;
    }
    if (!st.country) {
      var cc = countJobsBy('country'), order = Object.keys(cc).sort(function (a, b) { return cc[b] - cc[a]; }).slice(0, 4);
      R.say = s.ar + ' — تمام. عندي ' + n + ' وظيفة ' + s.ar + ' مفتوحة في ' + order.length + ' دولة. أين تفضّل؟';
      R.chips = order.map(function (k) { return chip(byKey(CTY, k).ar + ' (' + cc[k] + ')', 'c:' + k); });
      R.chips.push(chip('كل الدول', 'c:any'));
      if (l) R.say = s.ar + ' ' + l.ar + ' — عندي ' + n + ' وظيفة مفتوحة. أي دولة تفضّل؟';
      return R;
    }
    if (!n) {
      var cc2 = countJobsBy('country'), alt = Object.keys(cc2).sort(function (a, b) { return cc2[b] - cc2[a]; })[0];
      var withoutLevel = 0;
      if (l) withoutLevel = (GX.jobs || []).filter(function (j) { return isOpen(j) && jobMatchNoLevel(j); }).length;
      R.say = 'لا توجد ' + s.ar + (l ? ' ' + l.ar : '') + ' في ' + c.ar + ' حاليًا.';
      if (l && withoutLevel) R.say += '، لكن توجد ' + withoutLevel + ' وظيفة ' + s.ar + ' في ' + c.ar + ' من غير شرط المرحلة.';
      else if (alt) R.say += ' الأقرب: ' + byKey(CTY, alt).ar + ' وفيها ' + cc2[alt] + ' وظيفة ' + s.ar + '.';
      R.chips = [];
      if (l && withoutLevel) R.chips.push(chip('إزالة شرط المرحلة', 'l:none'));
      if (alt) R.chips.push(chip(byKey(CTY, alt).ar, 'c:' + alt));
      R.chips.push(chip('غيّر المادة', 's:none'));
      return R;
    }
    var lead;
    if (changed.country && !changed.subj) lead = 'تمام، ' + c.ar + '. عندي ' + n + ' وظيفة ' + s.ar + (l ? ' ' + l.ar : '') + ' هناك.';
    else if (changed.subj && !changed.country) lead = s.ar + ' في ' + c.ar + ': ' + n + ' وظيفة مفتوحة.';
    else if (changed.level && l) lead = l.ar + ' بس في ' + c.ar + ': ' + n + ' وظيفة ' + s.ar + '.';
    else lead = s.ar + ' في ' + c.ar + ': ' + n + ' وظيفة مفتوحة.';
    R.say = lead + ' أحدثها:';
    R.items = all.slice(0, 2).map(function (j) {
      return { url: '/job/' + encodeURIComponent(j.id) + '/', title: String(j.title || '').slice(0, 90), sub: String(j.company || '').slice(0, 46) + (j.location ? ' · ' + j.location : '') };
    });
    R.more = jobsUrl(); R.moreLabel = 'عرض كل ' + n + ' وظيفة';
    var chipsOut = [];
    if (!l) chipsOut.push(chip('المرحلة الابتدائية', 'l:pri'));
    chipsOut.push(chip('منح في نفس المجال', 'sch'));
    chipsOut.push(chip('دولة أخرى', 'c:none'));
    R.chips = chipsOut;
    return R;
  }

  // English replies for the English pages: same flow and same design, English wording.
  function replyJobsEn(R, changed, d) {
    var st = GX.st, s = st.subj && byKey(SUBJ, st.subj), c = st.country && byKey(CTY, st.country), l = st.level && byKey(LVL, st.level);
    var all = (GX.jobs || []).filter(function (j) { return isOpen(j) && jobMatch(j); });
    var n = all.length;
    function cards(list) {
      return list.slice(0, 2).map(function (j) {
        return { url: '/job/' + encodeURIComponent(j.id) + '/', title: String(j.title || '').slice(0, 90), sub: String(j.company || '').slice(0, 46) + (j.location ? ' · ' + j.location : '') };
      });
    }
    if (!GX.jobs || !GX.jobs.length) {
      R.say = "Couldn't load the listings right now. You can browse all jobs on the jobs page.";
      R.chips = [chip('All jobs', 'jobs')];
      R.more = '/jobs/'; R.moreLabel = 'Jobs page';
      return R;
    }
    if (!st.subj && !st.country) {
      R.say = "Hi! I'm Tegy. Tell me the subject you teach and I'll find open jobs on the site.";
      R.chips = subjChips(6);
      return R;
    }
    if (!st.subj) {
      R.say = nm(c) + ' has ' + n + ' open teaching jobs. Which subject do you teach?';
      R.chips = subjChips(6);
      R.more = jobsUrl(); R.moreLabel = 'Show all ' + n + ' jobs in ' + nm(c);
      return R;
    }
    if (!st.country && R.listAll) {
      R.say = nm(s) + ' — I have ' + n + ' open jobs across all countries. Latest:';
      R.items = cards(all);
      R.more = jobsUrl(); R.moreLabel = 'Show all ' + n + ' jobs';
      R.chips = [chip('A specific country', 'c:none'), chip('Scholarships in the same field', 'sch')];
      return R;
    }
    if (!st.country) {
      var cc = countJobsBy('country'), order = Object.keys(cc).sort(function (a, b) { return cc[b] - cc[a]; }).slice(0, 4);
      R.say = nm(s) + ' — got it. I have ' + n + ' open ' + nm(s) + ' jobs in ' + order.length + ' countries. Where would you prefer?';
      R.chips = order.map(function (k) { return chip(nm(byKey(CTY, k)) + ' (' + cc[k] + ')', 'c:' + k); });
      R.chips.push(chip('All countries', 'c:any'));
      if (l) R.say = nm(s) + ' ' + nm(l) + ' — I have ' + n + ' open jobs. Which country?';
      return R;
    }
    if (!n) {
      var cc2 = countJobsBy('country'), alt = Object.keys(cc2).sort(function (a, b) { return cc2[b] - cc2[a]; })[0];
      var withoutLevel = 0;
      if (l) withoutLevel = (GX.jobs || []).filter(function (j) { return isOpen(j) && jobMatchNoLevel(j); }).length;
      R.say = 'No ' + nm(s) + (l ? ' ' + nm(l) : '') + ' jobs in ' + nm(c) + ' right now.';
      if (l && withoutLevel) R.say += ' There are ' + withoutLevel + ' ' + nm(s) + ' jobs in ' + nm(c) + ' without the stage filter.';
      else if (alt) R.say += ' Closest: ' + nm(byKey(CTY, alt)) + ' with ' + cc2[alt] + ' ' + nm(s) + ' jobs.';
      R.chips = [];
      if (l && withoutLevel) R.chips.push(chip('Remove the stage filter', 'l:none'));
      if (alt) R.chips.push(chip(nm(byKey(CTY, alt)), 'c:' + alt));
      R.chips.push(chip('Change subject', 's:none'));
      return R;
    }
    var lead;
    if (changed.country && !changed.subj) lead = 'Got it, ' + nm(c) + '. I have ' + n + ' ' + nm(s) + (l ? ' ' + nm(l) : '') + ' jobs there.';
    else if (changed.subj && !changed.country) lead = nm(s) + ' in ' + nm(c) + ': ' + n + ' open jobs.';
    else if (changed.level && l) lead = nm(l) + ' only in ' + nm(c) + ': ' + n + ' ' + nm(s) + ' jobs.';
    else lead = nm(s) + ' in ' + nm(c) + ': ' + n + ' open jobs.';
    R.say = lead + ' Latest:';
    R.items = cards(all);
    R.more = jobsUrl(); R.moreLabel = 'Show all ' + n + ' jobs';
    var chipsOut = [];
    if (!l) chipsOut.push(chip('Primary stage', 'l:pri'));
    chipsOut.push(chip('Scholarships in the same field', 'sch'));
    chipsOut.push(chip('Another country', 'c:none'));
    R.chips = chipsOut;
    return R;
  }

  function replySchEn(R, changed, d) {
    var st = GX.st, dg = st.degree && byKey(DEG, st.degree), cy = st.scy && byKey(SCY, st.scy), s = st.sfield && byKey(SUBJ, st.sfield);
    var all = (GX.sch || []).filter(function (x) { return isOpen(x) && schMatch(x); });
    var n = all.length;
    var where = cy ? ' in ' + nm(cy) : '';
    var what = (dg ? nm(dg) : 'scholarships') + (s ? ' ' + nm(s) : '');
    if (!n) {
      R.say = 'No ' + what + where + ' open right now.';
      R.chips = [chip('All scholarships', 'sch:any'), chip('Look for jobs', 'jobs')];
      return R;
    }
    R.say = what + where + ': ' + n + ' open scholarships. Closest deadlines:';
    var sorted = all.slice().sort(function (a, b) { return String(a.deadline || '9999').localeCompare(String(b.deadline || '9999')); });
    R.items = sorted.slice(0, 3).map(function (x) {
      return { url: '/scholarship/' + encodeURIComponent(x.id) + '/', title: String(x.title || '').slice(0, 90), sub: [x.country || x.location, x.deadline ? 'Deadline ' + x.deadline : ''].filter(Boolean).join(' · ') };
    });
    R.more = schUrl(); R.moreLabel = 'Show all ' + n + ' scholarships';
    var ch = [];
    if (!dg) ch.push(chip("Master's", 'dg:m'));
    if (!cy) ch.push(chip('the UK', 'sc:uk'), chip('the USA', 'sc:us'));
    ch.push(chip('Back to jobs', 'jobs'));
    R.chips = ch;
    return R;
  }

  function replySch(R, changed, d) {
    if (en) return replySchEn(R, changed, d);
    var st = GX.st, dg = st.degree && byKey(DEG, st.degree), cy = st.scy && byKey(SCY, st.scy), s = st.sfield && byKey(SUBJ, st.sfield);
    var all = (GX.sch || []).filter(function (x) { return isOpen(x) && schMatch(x); });
    var n = all.length;
    var where = cy ? ' في ' + cy.ar : '';
    var what = (dg ? dg.ar : 'منح') + (s ? ' ' + s.ar : '');
    if (!n) {
      R.say = 'لا توجد ' + what + where + ' مفتوحة الآن.';
      R.chips = [chip('كل المنح', 'sch:any'), chip('ابحث عن وظائف', 'jobs')];
      return R;
    }
    R.say = what + where + ': ' + n + ' منحة مفتوحة. أقرب المواعيد:';
    var sorted = all.slice().sort(function (a, b) { return String(a.deadline || '9999').localeCompare(String(b.deadline || '9999')); });
    R.items = sorted.slice(0, 3).map(function (x) {
      return { url: '/scholarship/' + encodeURIComponent(x.id) + '/', title: String(x.title || '').slice(0, 90), sub: [x.country || x.location, x.deadline ? 'آخر موعد ' + x.deadline : ''].filter(Boolean).join(' · ') };
    });
    R.more = schUrl(); R.moreLabel = 'عرض كل ' + n + ' منحة';
    var ch = [];
    if (!dg) ch.push(chip('ماجستير', 'dg:m'));
    if (!cy) ch.push(chip('بريطانيا', 'sc:uk'), chip('أمريكا', 'sc:us'));
    ch.push(chip('ارجع للوظائف', 'jobs'));
    R.chips = ch;
    return R;
  }

  function subjChips(n) {
    var cc = countJobsBy('subj'), order = Object.keys(cc).sort(function (a, b) { return cc[b] - cc[a]; }).slice(0, n);
    return order.map(function (k) { return chip(nm(byKey(SUBJ, k)) + ' (' + cc[k] + ')', 's:' + k); });
  }

  // ---- v6: guide UI inside the bubble ----
  var GS = en
    ? { ph: 'Type your subject or your question…', load: 'One moment, checking the latest listings…', ai: 'One moment…' }
    : { ph: 'اكتب تخصصك أو سؤالك…', load: 'لحظة، أراجع أحدث الوظائف…', ai: 'لحظة…' };

  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function chip(label, data) { return '<button type="button" data-g="' + esc(data) + '">' + esc(label) + '</button>'; }
  // The assistant writes its links as plain text; make them tappable without letting any other HTML through.
  function sayHtml(t) {
    return esc(t || '').replace(/https?:\/\/[^\s<]+/g, function (u) {
      var m = /^(.*?)([).,،]+)$/.exec(u);
      var url = m ? m[1] : u, tail = m ? m[2] : '';
      return '<a href="' + url + '" target="_blank" rel="noopener">' + url + '</a>' + tail;
    });
  }

  function gview(R) {
    guideOn = true;
    var mem = memItems();
    msg.innerHTML = mem.length ? '<span class="o-memrow">' + mem.map(function (m) {
      return '<span>' + esc(m[1]) + '<i data-g="rm:' + m[0] + '" role="button" aria-label="إزالة">×</i></span>';
    }).join('') + '</span>' : '';
    var h = '<p class="o-say">' + sayHtml(R.say) + '</p>';
    if (R.items && R.items.length) {
      h += '<div class="o-res">' + R.items.map(function (it) {
        return '<a class="o-jl" href="' + it.url + '">' + esc(it.title) + '<small>' + esc(it.sub) + '</small></a>';
      }).join('') + '</div>';
    }
    if (R.more) h += '<a class="gold" href="' + R.more + '">' + esc(R.moreLabel) + '</a>';
    if (R.chips && R.chips.length) h += '<div class="o-chips">' + R.chips.join('') + '</div>';
    act.innerHTML = h;
    bub.classList.add('guide'); root.classList.add('open');
    act.style.overflowAnchor = 'none'; act.scrollTop = 0; requestAnimationFrame(function () { act.scrollTop = 0; });
  }

  function needsSch(text) {
    var d = detect(text || '');
    return (d.intent || GX.st.intent) === 'sch';
  }
  function gsend(text, opts) {
    var q = String(text || '').trim();
    var isQ = /[?؟]/.test(q) || /^(كيف|هل|ايه|ما |ماذا|لماذا|ليه|ليش|امتى|متى|فين|أي|اي |where|how|what|when|why|can |do |is )/.test(q);
    var d = detect(q);
    var filterish = d.subj || d.country || d.level || d.degree || d.scy || d.intent;
    if (isQ && !filterish && q) {
      gview({ say: GS.ai, chips: [] });
      askAI(q, function (ans) {
        // When the assistant answers that it has nothing, answer from the site's own listings instead:
        // an empty answer from that service is not proof that the site has no matching job or scholarship.
        if (aiNoData(ans)) {
          gfetch('jobs', function () {
            if (needsSch(q)) gfetch('sch', function () { gview(guideReply(q, opts)); pose('t4'); });
            else { gview(guideReply(q, opts)); pose('t4'); }
          });
          return;
        }
        var R = guideReply('');
        R.say = ans;
        R.items = [];
        R.chips = [chip('وظائف ' + (GX.st.subj ? byKey(SUBJ, GX.st.subj).ar : 'تعليمية'), 'jobs'), chip('منح', 'sch')];
        gview(R);
      });
      return;
    }
    gview({ say: GS.load, chips: [] });
    gfetch('jobs', function () {
      if (needsSch(q)) gfetch('sch', function () { gview(guideReply(q, opts)); pose('t4'); });
      else { gview(guideReply(q, opts)); pose('t4'); }
    });
  }

  function aiNoData(a) {
    if (!a) return true;
    return /(لا توجد|لا يوجد|لا تتوفر|لم\s*(?:أ|ا|ن)جد|لا نملك|couldn't find|could not find|no (?:matching|available)|not find any)/i.test(String(a));
  }

  function askAI(text, cb) {
    var mem = memItems().map(function (m) { return m[1]; }).join('، ');
    var ctx = (en ? 'Visitor context in this chat on TeachGrant: ' : 'سياق الزائر في هذه المحادثة على تيتش جرانت: ') +
      (mem ? (en ? 'looking for ' + mem + '. ' : 'يبحث عن ' + mem + '. ') : (en ? 'no filters yet. ' : 'لم يحدد تخصصه بعد. '));
    fetch('https://tegy-chat.ezzoabdo17.workers.dev/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: ctx + (en ? 'Their question now: ' : 'سؤاله الآن: ') + text, lang: en ? 'en' : 'ar' })
    }).then(function (r) { return r.json(); })
      .then(function (d) { cb(d && d.reply ? String(d.reply) : ''); })
      .catch(function () { cb(''); });
  }

  root.querySelector('.o-cmp input').setAttribute('placeholder', GS.ph);

  function gStart() {
    if (GX.jobs) { gview(guideReply('')); pose('t4'); return; }
    gview({ say: GS.load, chips: [] });
    gfetch('jobs', function () { gview(guideReply('')); pose('t4'); });
  }

  function gact(d) {
    if (d === 'send') { var inp = root.querySelector('.o-cmp input'); var v = inp && inp.value.trim(); if (v) { inp.value = ''; gsend(v); } return; }
    if (d.indexOf('s:') === 0) { GX.st.subj = d.slice(2); gsave(); gsend(byKey(SUBJ, GX.st.subj) ? byKey(SUBJ, GX.st.subj).ar : '', { force: 'subj' }); return; }
    if (d.indexOf('c:') === 0) { GX.st.country = d.slice(2); gsave(); gsend(byKey(CTY, GX.st.country) ? byKey(CTY, GX.st.country).ar : '', { force: 'country' }); return; }
    if (d === 'l:none') { GX.st.level = null; gsave(); gsend('', { force: 'level' }); return; }
    if (d.indexOf('l:') === 0) { GX.st.level = d.slice(2); gsave(); gsend(byKey(LVL, GX.st.level).ar, { force: 'level' }); return; }
    if (d.indexOf('dg:') === 0) { GX.st.degree = d.slice(3); gsave(); gsend(byKey(DEG, GX.st.degree).ar, { force: 'degree' }); return; }
    if (d.indexOf('sc:') === 0) { GX.st.scy = d.slice(3); gsave(); gsend(byKey(SCY, GX.st.scy).ar, { force: 'scy' }); return; }
    if (d === 'sch') { GX.st.intent = 'sch'; GX.st.sfield = null; gsave(); gsend('منح', { force: 'intent' }); return; }
    if (d === 'jobs') { GX.st.intent = 'jobs'; gsave(); gsend('وظائف', { force: 'intent' }); return; }
    if (d === 's:none') { GX.st.subj = null; gsave(); gsend('', { force: 'subj' }); return; }
    if (d === 'c:none') { GX.st.country = null; gsave(); gsend(''); return; }
    if (d === 'c:any') { GX.st.country = null; gsave(); gsend('', { listAll: true }); return; }
    if (d === 'sch:any') { GX.st.degree = null; GX.st.scy = null; gsave(); gsend('منح'); return; }
    if (d.indexOf('rm:') === 0) {
      var k = d.slice(3);
      if (k === 'subj') GX.st.subj = null; else if (k === 'level') GX.st.level = null;
      else if (k === 'country') GX.st.country = null; else if (k === 'degree') GX.st.degree = null;
      else if (k === 'scy') GX.st.scy = null;
      else if (k === 'sfield') GX.st.sfield = null;
      gsave(); gsend(''); return;
    }
    if (d === 'again') { GX.st = { subj: null, country: null, level: null, degree: null, scy: null, intent: 'jobs' }; gsave(); gview(guideReply('')); return; }
    if (d === 'start') { gStart(); return; }
  }

  act.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-g]'); if (!b) return;
    e.preventDefault();
    gact(b.getAttribute('data-g'));
  });
  var cmp = root.querySelector('.o-cmp');
  cmp.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-g]'); if (b) { e.preventDefault(); gact(b.getAttribute('data-g')); } });
  cmp.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); var v = e.target.value.trim(); if (v) { e.target.value = ''; gsend(v); } }
  });

  // the chat panel (tegy-chat.js) uses the same brain, so both surfaces remember the same visitor
  window.TGGuide = {
    state: GX.st,
    reply: function (text, cb) {
      gfetch('jobs', function () {
        if (needsSch(text)) gfetch('sch', function () { cb(guideReply(text)); });
        else cb(guideReply(text));
      });
    },
    askAI: askAI
  };

  }
  function tgOwlSchedule() {
    if ('requestIdleCallback' in window) window.requestIdleCallback(tgOwlBoot, { timeout: 800 });
    else window.setTimeout(tgOwlBoot, 0);
  }
  if (document.readyState === 'complete') tgOwlSchedule();
  else window.addEventListener('load', tgOwlSchedule, { once: true });
})();
