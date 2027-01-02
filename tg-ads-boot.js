/* Loads Google Analytics and AdSense only after the visitor shows intent (scroll, tap, key,
   wheel) or after 15 seconds of a genuinely passive visit. Before that the page paints with
   no third-party ad/analytics JavaScript at all, which is the single biggest main-thread cost
   on mobile. The inline Consent Mode defaults and the gtag()/adsbygoogle queues stay in the
   page head, so nothing is stored and no ad request is lost when the scripts do load. */
(function (w, d) {
  if (w.__tgAdsBoot) return;
  w.__tgAdsBoot = true;
  var GA = 'https://www.googletagmanager.com/gtag/js?id=G-SQS71M39V5';
  var AS = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9728671533248107';
  var done = false;
  var events = ['pointerdown', 'touchstart', 'keydown', 'wheel'];
  function add(s, cross) {
    var el = d.createElement('script');
    el.async = true;
    if (cross) el.crossOrigin = 'anonymous';
    el.src = s;
    d.head.appendChild(el);
  }
  function off() {
    for (var i = 0; i < events.length; i++) {
      w.removeEventListener(events[i], load, true);
    }
    w.removeEventListener('scroll', load, true);
  }
  // AdSense (and with it Auto ads) stays off the pages that carry too little of their own text.
  // A page under 300 words of its own visible text, or a page the build marked noindex, gets
  // analytics but no ad request, so the ad code never sits on a thin page.
  function thinPage() {
    try {
      var r = d.querySelector('meta[name="robots"]');
      if (r && /noindex/i.test(r.getAttribute('content') || '')) return true;
      var m = d.querySelector('main') || d.body;
      var text = m ? (m.innerText || m.textContent || '') : '';
      var words = text.match(/[\p{L}\p{N}]+/gu);
      return !words || words.length < 300;
    } catch (e) {
      return false;
    }
  }
  function load() {
    if (done) return;
    done = true;
    off();
    try { add(GA, false); } catch (e) {}
    if (thinPage()) return;
    try { add(AS, true); } catch (e) {}
  }
  for (var i = 0; i < events.length; i++) {
    w.addEventListener(events[i], load, { passive: true, capture: true });
  }
  // A scroll only counts when it is the page scrolling, not a scrollable box inside it.
  w.addEventListener('scroll', function (e) {
    var t = e && e.target;
    if (!t || t === d || t === w || t === d.scrollingElement || t === d.documentElement) load();
  }, { passive: true, capture: true });
  w.setTimeout(load, 15000);
})(window, document);
