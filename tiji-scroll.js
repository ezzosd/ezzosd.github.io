/* Tiji rides the home page: one hop per row of cards, down as the visitor
   scrolls down and back up when they scroll up.
   Off unless the URL carries ?tiji=1, so it can be reviewed before it ships.
   Nothing is added to the layout: the mascot is a fixed, click-through image
   created only when the flag is set and JavaScript runs. */
(function () {
  'use strict';
  if (!/[?&]tiji=1(?:&|$)/.test(location.search)) return;
  if (location.pathname !== '/' && location.pathname !== '/en/' && location.pathname !== '/index.html' && location.pathname !== '/en/index.html') return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce && reduce.matches) return;

  var SIZE_DESK = 64, SIZE_PHONE = 40, MIN_GUTTER = 38;
  var HOP_MS = 420, SETTLE_MS = 220, LIFT = 46, SWING = 14;
  var el = null, img = null, raf = 0, rows = [], size = SIZE_DESK, x = 0;
  var vh = window.innerHeight, curRow = -1, yNow = null;
  var hopFrom = 0, hopTo = 0, hopStart = 0, swing = 1, landAt = 0;
  var frameSamples = [], perfChecked = false, disabled = false;

  function build() {
    if (el) return true;
    var host = document.querySelector('#jobs') || document.querySelector('#latest');
    if (!host) return false;
    el = document.createElement('div');
    el.id = 'tg-tiji';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;left:0;top:0;width:' + size + 'px;height:' + size + 'px;' +
      'pointer-events:none;user-select:none;z-index:40;will-change:transform;opacity:0;transition:opacity .3s ease';
    img = document.createElement('img');
    img.src = '/owl/tegy-face.webp';
    img.alt = '';
    img.setAttribute('decoding', 'async');
    img.style.cssText = 'width:100%;height:100%;display:block;pointer-events:none';
    el.appendChild(img);
    document.body.appendChild(el);
    return true;
  }

  // the card's rectangle as the visitor sees it: the rails clip their cards,
  // and an unclipped rect would report cards that are painted nowhere
  function clip(el) {
    var r = el.getBoundingClientRect();
    var box = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    var vw = document.documentElement.clientWidth;
    box.left = Math.max(box.left, 0);
    box.right = Math.min(box.right, vw);
    var p = el.parentNode;
    while (p && p.nodeType === 1 && p !== document.body) {
      var cs = getComputedStyle(p);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
        var pr = p.getBoundingClientRect();
        box.left = Math.max(box.left, pr.left);
        box.right = Math.min(box.right, pr.right);
      }
      p = p.parentNode;
    }
    return box;
  }

  // true when an ad is actually rendered inside the margin we would use
  function adInLane(useRight, vw, cardLeft, cardRight) {
    var from = useRight ? cardRight : 0, to = useRight ? vw : cardLeft;
    var boxes = document.querySelectorAll('[class*="side-ad"], [class*="ad-slot"]');
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i].getBoundingClientRect();
      if (b.width < 2 || b.height < 2) continue;
      if (b.right < from || b.left > to) continue;
      var kids = boxes[i].querySelectorAll('iframe, ins, img, a');
      for (var j = 0; j < kids.length; j++) {
        var k = kids[j].getBoundingClientRect();
        if (k.width > 40 && k.height > 40) return true;
      }
    }
    return false;
  }

  function measure() {
    vh = window.innerHeight;
    var vw = document.documentElement.clientWidth;
    var cards = [].slice.call(document.querySelectorAll('[class*="card"]')).filter(function (c) {
      var r = c.getBoundingClientRect();
      // only cards the visitor can actually see: the rails run off-screen
      return c.offsetParent !== null && c.querySelector('a') && r.width > 120 && r.left < vw && r.right > 0;
    });
    if (!cards.length) return false;
    var left = Infinity, right = -Infinity, tops = [];
    cards.forEach(function (c) {
      var r = clip(c);
      if (r.right <= r.left) return;
      left = Math.min(left, r.left);
      right = Math.max(right, r.right);
      tops.push(Math.round(r.top + window.pageYOffset));
    });
    if (!isFinite(left)) return false;
    var rightGutter = vw - right, leftGutter = left;
    size = vw < 700 ? SIZE_PHONE : SIZE_DESK;
    // the side margins also carry the page's ad columns, so take a margin wide
    // enough for the mascot that holds no rendered ad; the chat bubble owns the
    // bottom-left corner, so the right margin is tried first
    var lanes = [];
    if (rightGutter >= MIN_GUTTER) lanes.push({ right: true, w: rightGutter });
    if (leftGutter >= MIN_GUTTER) lanes.push({ right: false, w: leftGutter });
    lanes.sort(function (a, b) { return a.right !== b.right ? (a.right ? -1 : 1) : b.w - a.w; });
    var lane = null;
    for (var li = 0; li < lanes.length; li++) {
      if (!adInLane(lanes[li].right, vw, left, right)) { lane = lanes[li]; break; }
    }
    if (!lane) return false;
    x = lane.right ? (right + lane.w / 2 - size / 2) : (left / 2 - size / 2);
    // keep the swing inside the margin, away from the cards
    x = Math.max(2, Math.min(vw - size - 2, x));
    // one landing per row of cards, not per card
    tops.sort(function (a, b) { return a - b; });
    rows = tops.filter(function (t, i) { return i === 0 || t - tops[i - 1] > 40; });
    if (el) { el.style.width = size + 'px'; el.style.height = size + 'px'; }
    return rows.length > 1;
  }

  // landings alternate high and low so every hop is a long, readable flight
  function landing(i) {
    var base = (i % 2 === 0) ? vh * 0.30 : vh * 0.70;
    return Math.max(8, Math.min(vh - size - 8, base));
  }

  function frame(ts) {
    raf = 0;
    if (disabled || !el) return;
    var mid = window.pageYOffset + vh * 0.5, best = 0, dist = Infinity;
    for (var i = 0; i < rows.length; i++) {
      var d = Math.abs(rows[i] - mid);
      if (d < dist) { dist = d; best = i; }
    }
    if (best !== curRow) {
      if (curRow === -1 || yNow == null) {
        yNow = landing(best);
      } else {
        hopFrom = yNow;
        hopTo = landing(best);
        hopStart = ts;
        swing = -swing;
      }
      curRow = best;
    }

    var lift = 0, dx = 0, rot = 0, sx = 1, sy = 1, flying = false;
    if (hopStart) {
      var p = (ts - hopStart) / HOP_MS;
      if (p >= 1) p = 1;
      var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      yNow = hopFrom + (hopTo - hopFrom) * e;
      var air = Math.sin(Math.PI * p);
      lift = air * LIFT;
      dx = air * SWING * swing;
      rot = air * 13 * (hopTo > hopFrom ? 1 : -1) * swing;
      flying = p < 1;
      if (!flying) { hopStart = 0; landAt = ts; }
    } else if (landAt) {
      var q = (ts - landAt) / SETTLE_MS;
      if (q < 1) {
        var s = Math.sin(Math.PI * q) * (1 - q);
        sy = 1 - 0.18 * s;
        sx = 1 + 0.18 * s;
        flying = true;
      } else {
        landAt = 0;
      }
    }

    el.style.transform = 'translate3d(' + (x + dx).toFixed(1) + 'px,' + (yNow - lift).toFixed(1) + 'px,0) rotate(' +
      rot.toFixed(1) + 'deg) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
    if (el.style.opacity !== '1') el.style.opacity = '1';

    // frame cost guard: if a machine cannot hold ~45fps, drop the mascot
    if (!perfChecked && document.visibilityState === 'visible') {
      var prev = frameSamples.length ? frameSamples[frameSamples.length - 1] : 0;
      // gaps over 100ms are the page being idle or a hidden tab, not slow frames
      if (!prev || ts - prev < 100) frameSamples.push(ts);
      if (frameSamples.length >= 40) {
        var span = frameSamples[frameSamples.length - 1] - frameSamples[0];
        var avg = span / (frameSamples.length - 1);
        perfChecked = true;
        if (avg > 22) kill();
      }
    }
    if (flying && !disabled) raf = requestAnimationFrame(frame);
  }

  function onScroll() {
    if (disabled || !el || raf) return;
    raf = requestAnimationFrame(frame);
  }

  function kill() {
    disabled = true;
    if (el && el.parentNode) el.parentNode.removeChild(el);
    el = null;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
  }

  var rt = 0;
  function onResize() {
    clearTimeout(rt);
    rt = setTimeout(function () { if (!measure()) kill(); else { curRow = -1; onScroll(); } }, 150);
  }

  var tries = 0;
  (function start() {
    if (disabled) return;
    if (!build() || !measure()) {
      if (++tries < 12) return setTimeout(start, 400);
      // no room beside the cards: leave the page exactly as it was
      return kill();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    onScroll();
  })();
})();
