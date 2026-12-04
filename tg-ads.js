/* Ad loading policy (loaded in <head> before any ad code runs):
   - Adsterra banner/native units are not started until the page has fully loaded, one at a time,
     so they never compete with listings, fonts or images. Each unit gets its own atOptions back
     when it runs (the network reads that global at execution time).
   - Set window.TG_BLOCK_SOCIAL_BAR = true before this file to drop the social bar (abscloud.org) only. */
(function (w) {
  // Social bar (abscloud.org) disabled Dec 4 2026: on the owner's phone any tap on the live site opened an ad page.
  w.TG_BLOCK_SOCIAL_BAR = true;
  try { var st = document.createElement('style'); st.textContent = '#tg-visitor-ad{display:none!important}'; document.head.appendChild(st); } catch (e) {}
  var orig = Node.prototype.appendChild, queue = [], running = false, started = false;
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
  Node.prototype.appendChild = function (n) {
    if (!adHost(n)) return orig.call(this, n);
    if (/\/22\/78266c4832fe41249a5bd02e3f9ee8cd/.test(n.src)) {
      // 300x250 unit removed (owner decision, Dec 4 2026): hide its now-empty box instead of leaving a gap.
      var box = this.closest && this.closest('#tg-visitor-ad,.tg-page-ad,.teachgrant-ad-slot');
      if (box) box.style.display = 'none';
      return n;
    }
    if (w.TG_BLOCK_SOCIAL_BAR && /\/\/abscloud\.org\//.test(n.src)) return n;
    queue.push({ parent: this, node: n, opts: w.atOptions });
    if (started) start();
    return n;
  };
  if (document.readyState === 'complete') setTimeout(start, 300);
  else w.addEventListener('load', function () { setTimeout(start, 1200); });
})(window);
