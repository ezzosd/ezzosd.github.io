/* Ad loading policy (loaded in <head> before any ad code runs).
   - Every Adsterra unit waits for the page's load event (+1.2 s) and then starts one at a time, each with
     its own atOptions (the network reads that global at run time). Nothing competes with listings.
   - Social bar (abscloud.org): disabled (owner decision, Dec 4 2026).
   - 300x250 unit (key 78266c48...): disabled (owner decision, Dec 4 2026). On pages that have a content ad box
     (#tg-page-ad-slot) a width-matched banner runs there instead; elsewhere its box is hidden.
   - Banner slots: pages without an ad box get one inserted above the footer with its height reserved up
     front, so nothing moves when the ad arrives. Phones: 320x50. 768-899px: 468x60. 900px+: 728x90.
   - The homepage keeps its own units. Legal, contact, about and admin pages carry no ads. */
(function (w) {
  w.TG_BLOCK_SOCIAL_BAR = true;
  var d = document, orig = Node.prototype.appendChild, queue = [], running = false, started = false;
  var UNITS = {
    s: { key: '46faab192c449aa12daeec954acec581', w: 320, h: 50 },
    m: { key: '76d1317c7ba136f5c70dd4fa335e2beb', w: 468, h: 60 },
    l: { key: '84072b8f7fcb8babdc4eafc32d11ee83', w: 728, h: 90 }
  };
  var vw = Math.min(w.screen && w.screen.width || 9999, w.innerWidth || 9999), unit = vw < 768 ? UNITS.s : (vw < 900 ? UNITS.m : UNITS.l);
  var path = location.pathname.replace(/^\/en(?=\/)/, '') || '/';
  var noAds = /^\/(admin|privacy-policy|terms|contact|about|404\.html|job\.html|scholarship\.html)(\/|$)/.test(path) || path === '/';
  var admin = false; try { admin = sessionStorage.getItem('tb_admin_mode') === '1'; } catch (e) {}

  try {
    var st = d.createElement('style');
    st.textContent = '#tg-visitor-ad{display:none!important}' +
      '.tg-page-ad{direction:rtl;text-align:center;margin:24px auto;padding:12px 10px;border:1px solid #e7edf3;border-radius:14px;background:#f8fafc;max-width:100%;overflow:hidden}' +
      '.tg-page-ad-label{display:block;color:#8492a1;font-size:11px;margin-bottom:8px}' +
      '.tg-page-ad-slot{margin:0 auto;display:flex;align-items:center;justify-content:center;overflow:hidden;max-width:100%}' +
      '.tg-page-ad{overflow:visible!important}' +
      '.tg-page-ad-slot{width:' + unit.w + 'px!important;min-height:' + unit.h + 'px!important;max-width:none!important;margin-left:calc((100% - ' + unit.w + 'px)/2)!important;margin-right:calc((100% - ' + unit.w + 'px)/2)!important}';
    (d.head || d.documentElement).appendChild(st);
  } catch (e) {}

  function adHost(n) { return n && n.tagName === 'SCRIPT' && /^https?:\/\/(bauval|abscloud)\.org\//.test(n.src || ''); }
  function next() {
    var it = queue.shift();
    if (!it) { running = false; return; }
    var done = false;
    function fin() { if (done) return; done = true; setTimeout(next, 50); }
    it.node.addEventListener('load', fin); it.node.addEventListener('error', fin);
    setTimeout(fin, 4000);
    try { w.atOptions = it.opts; orig.call(it.parent, it.node); } catch (e) { fin(); }
  }
  function go() { if (running || !queue.length) return; running = true; next(); }
  function start() { started = true; (w.requestIdleCallback || function (f) { setTimeout(f, 300); })(go, { timeout: 2000 }); }
  function bannerScript() {
    var s = d.createElement('script');
    s.setAttribute('data-cfasync', 'false');
    s.src = 'https://bauval.org/22/' + unit.key;
    return s;
  }
  function bannerOpts() { return { key: unit.key, format: 'iframe', height: unit.h, width: unit.w, params: {} }; }

  Node.prototype.appendChild = function (n) {
    if (!adHost(n)) return orig.call(this, n);
    if (/\/\/abscloud\.org\//.test(n.src)) { if (w.TG_BLOCK_SOCIAL_BAR) return n; }
    else if (/\/22\/78266c4832fe41249a5bd02e3f9ee8cd/.test(n.src)) {
      if (this.id === 'tg-page-ad-slot' && !noAds) {
        queue.push({ parent: this, node: bannerScript(), opts: bannerOpts() });
        if (started) start();
      } else {
        var box = this.closest && this.closest('#tg-visitor-ad,.tg-page-ad,.teachgrant-ad-slot');
        if (box) box.style.display = 'none';
      }
      return n;
    }
    queue.push({ parent: this, node: n, opts: w.atOptions });
    if (started) start();
    return n;
  };

  function inject() {
    if (admin || noAds || d.getElementById('tg-page-ad-slot')) return;
    var box = d.createElement('div');
    box.className = 'tg-page-ad';
    box.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Ad space' : 'مساحة إعلانية');
    var label = d.createElement('span'); label.className = 'tg-page-ad-label';
    label.textContent = (d.documentElement.lang || '').indexOf('en') === 0 ? 'Advertisement' : (document.documentElement.lang === 'en' ? 'Ad' : 'إعلان');
    var slot = d.createElement('div'); slot.className = 'tg-page-ad-slot'; slot.id = 'tg-page-ad-slot';
    box.appendChild(label); box.appendChild(slot);
    var foot = d.querySelector('body > footer') || d.querySelector('footer');
    if (foot && foot.parentNode) foot.parentNode.insertBefore(box, foot); else d.body.appendChild(box);
    queue.push({ parent: slot, node: bannerScript(), opts: bannerOpts() });
    if (started) start();
  }

  /* One extra banner inside the listing grid of /jobs/ and /scholarships/, after the 3rd card. The page re-renders
     the grid with innerHTML, so the same slot node is put back after every render (before paint). Height reserved. */
  if (/^\/(jobs|scholarships)\/?$/.test(path) && !admin) {
    var AFTER = 3, mid = null;
    var st2 = d.createElement('style');
    st2.textContent = '.tg-mid-ad{grid-column:1/-1;text-align:center;direction:rtl;padding:6px 0;min-height:' + (unit.h + 28) + 'px}' +
      '.tg-mid-ad .tg-page-ad-label{margin-bottom:4px}' +
      '.tg-mid-ad-slot{width:' + unit.w + 'px;height:' + unit.h + 'px;max-width:100%;margin:0 auto;overflow:hidden}';
    (d.head || d.documentElement).appendChild(st2);
    var place = function () {
      var g = d.getElementById('grid'); if (!g) return;
      var cards = g.querySelectorAll(':scope > article'); if (cards.length <= AFTER) { if (mid && mid.parentNode) mid.parentNode.removeChild(mid); return; }
      if (!mid) {
        mid = d.createElement('div'); mid.className = 'tg-mid-ad';
        var l = d.createElement('span'); l.className = 'tg-page-ad-label'; l.textContent = (d.documentElement.lang || '').indexOf('en') === 0 ? 'Advertisement' : (document.documentElement.lang === 'en' ? 'Ad' : 'إعلان');
        var sl = d.createElement('div'); sl.className = 'tg-mid-ad-slot'; sl.id = 'tg-mid-ad-slot';
        mid.appendChild(l); mid.appendChild(sl);
        queue.push({ parent: sl, node: bannerScript(), opts: bannerOpts() });
        if (started) start();
      }
      var ref = cards[AFTER - 1];
      if (mid.previousElementSibling !== ref) g.insertBefore(mid, ref.nextSibling);
    };
    var wire = function () {
      var g = d.getElementById('grid'); if (!g) return;
      place(); new MutationObserver(place).observe(g, { childList: true });
    };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', wire); else wire();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', inject); else inject();

  if (d.readyState === 'complete') setTimeout(start, 300);
  else w.addEventListener('load', function () { setTimeout(start, 1200); });
})(window);
