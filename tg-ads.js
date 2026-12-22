/* Ad loading policy (loaded in <head> before any ad code runs).
   - Every Adsterra unit is mounted inline, inside the page itself, with the network's standard snippet
     (window.atOptions + the unit's own script). There is no wrapper iframe and no second ad host:
     the ad renders in the page the visitor is reading.
   - Social bar (abscloud.org): disabled (owner decision, Dec 4 2026).
   - 300x250 unit (key 78266c48...): disabled (owner decision, Dec 4 2026). On pages that have a content ad box
     (#tg-page-ad-slot) a width-matched banner runs there instead; elsewhere its box is hidden.
   - Banner slots: pages without an ad box get one inserted above the footer with its height reserved up
     front, so nothing moves when the ad arrives. Phones: 320x50. 768-899px: 468x60. 900px+: 728x90.
   - The homepage keeps its own units. Legal, contact, about and admin pages carry no ads.
   - A box is hidden only while it has no ad in it. The moment a creative paints, the box is shown. */
(function (w) {
  var d = document;
  w.TG_BLOCK_SOCIAL_BAR = true;
  var ADS_ENABLED = true;
  var AD_BOXES = '#tg-visitor-ad,.teachgrant-desktop-ad,.teachgrant-side-ad,.teachgrant-ad-slot,.tg-page-ad,.tg-mid-ad,#tg-page-ad-slot,#tg-300x250-slot,#tg-native-ad-slot';
  var UNITS = {
    s: { key: '46faab192c449aa12daeec954acec581', w: 320, h: 50 },
    m: { key: '76d1317c7ba136f5c70dd4fa335e2beb', w: 468, h: 60 },
    l: { key: '84072b8f7fcb8babdc4eafc32d11ee83', w: 728, h: 90 }
  };
  var vw = Math.min(w.screen && w.screen.width || 9999, w.innerWidth || 9999), unit = vw < 768 ? UNITS.s : (vw < 900 ? UNITS.m : UNITS.l);
  var path = location.pathname.replace(/^\/en(?=\/)/, '') || '/';
  /* Job pages carry no ad: the network served affiliate creatives (AliExpress) there and the owner
     asked for the affiliate link to go (22 Dec 2026). The listing and hub pages keep their ads. */
  var noAds = /^\/(admin|job|privacy-policy|terms|contact|about|404\.html|scholarship\.html)(\/|$)/.test(path) || path === '/';
  var admin = false; try { admin = sessionStorage.getItem('tb_admin_mode') === '1'; } catch (e) {}
  function consentOk() { return w.TG_CONSENT_OK === true; }
  function adBox(slot) { return (slot.closest && slot.closest('.teachgrant-desktop-ad, .teachgrant-side-ad, .tg-page-ad, .tg-mid-ad')) || slot; }

  /* Adsterra loads one unit per atOptions; a page can carry two (content banner + the listing-grid
     banner), so the units are queued and each script finishes before the next one starts. */
  var queue = [], running = false;

  function markLive(box) {
    if (!box) return;
    if (box.style) { box.style.removeProperty('display'); box.style.removeProperty('visibility'); }
    if (box.classList) box.classList.add('tg-ad-live');
    try { box.removeAttribute('aria-hidden'); } catch (e) {}
  }
  function giveUp(box, host, slot) {
    try { host && host.parentNode && host.parentNode.removeChild(host); } catch (e) {}
    if (box && box.classList) box.classList.remove('tg-ad-live');
    // A box with no ad in it collapses, so the page never shows a labelled empty rectangle.
    if (box && box.style) { box.style.setProperty('display', 'none', 'important'); }
    if (box) { try { box.setAttribute('aria-hidden', 'true'); } catch (e) {} }
    try { slot.removeAttribute('data-tg-ad'); } catch (e) {}
  }

  function run(job) {
    var slot = job.slot, key = job.key, cw = job.cw, ch = job.ch;
    var box = adBox(slot);
    if (box && box.style) { box.style.removeProperty('display'); box.style.removeProperty('visibility'); }
    var host = d.createElement('div');
    host.className = 'tg-ad-inline';
    host.setAttribute('data-tg-ad-host', key);
    host.style.cssText = 'width:' + cw + 'px;max-width:100%;min-height:' + ch + 'px;margin:0 auto;overflow:hidden';
    slot.appendChild(host);

    var settled = false, poll = null, timer = null;
    function painted() {
      var f = host.getElementsByTagName('iframe');
      for (var i = 0; i < f.length; i++) {
        if ((f[i].offsetHeight > 10 && f[i].offsetWidth > 10) || (f[i].height > 10 && f[i].width > 10)) return true;
      }
      var img = host.getElementsByTagName('img');
      for (var j = 0; j < img.length; j++) { if (img[j].naturalWidth > 2 && img[j].naturalHeight > 2) return true; }
      return false;
    }
    function finish(ok) {
      if (settled) return;
      settled = true;
      clearInterval(poll); clearTimeout(timer);
      if (ok) { markLive(box); } else { giveUp(box, host, slot); }
      running = false;
      setTimeout(pump, 200);
    }
    poll = setInterval(function () { if (painted()) finish(true); }, 400);
    timer = setTimeout(function () { finish(painted()); }, 15000);

    try {
      w.atOptions = { key: key, format: 'iframe', height: ch, width: cw, params: {} };
    } catch (e) {}
    var s = d.createElement('script');
    s.type = 'text/javascript';
    s.async = true;
    s.setAttribute('data-cfasync', 'false');
    s.src = 'https://bauval.org/22/' + key;
    s.onerror = function () { finish(false); };
    host.appendChild(s);
  }

  function pump() {
    if (running || !queue.length) return;
    running = true;
    run(queue.shift());
  }
  function mount(slot, key, cw, ch) {
    if (!ADS_ENABLED) return null;
    if (!consentOk()) return null;  /* no ad request before the visitor's choice (/consent.js) */
    if (!slot || !key || !slot.appendChild) return null;
    if (slot.getAttribute && slot.getAttribute('data-tg-ad') === key) return null;
    try { slot.setAttribute('data-tg-ad', key); } catch (e) {}
    queue.push({ slot: slot, key: key, cw: cw, ch: ch });
    pump();
    return slot;
  }
  w.TGAD = { mount: mount, unit: unit };

  try {
    var st = d.createElement('style');
    /* A box stays out of the way until a creative has painted in it, then .tg-ad-live brings it back.
       Only boxes with no ad collapse; a box with a live ad is never hidden. */
    st.textContent = '.teachgrant-desktop-ad:not(.tg-ad-live),.teachgrant-side-ad:not(.tg-ad-live),.tg-page-ad:not(.tg-ad-live),.tg-mid-ad:not(.tg-ad-live),.teachgrant-ad-slot:not(.tg-ad-live){display:none!important}' +
      '#tg-visitor-ad{display:none!important}' +
      '.tg-page-ad{direction:rtl;text-align:center;margin:24px auto;padding:12px 10px;border:1px solid #e7edf3;border-radius:14px;background:#f8fafc;max-width:100%;overflow:hidden}' +
      '.tg-page-ad-label{display:block;color:#8492a1;font-size:11px;margin-bottom:8px}' +
      '.tg-page-ad-slot{margin:0 auto;display:flex;align-items:center;justify-content:center;overflow:hidden;max-width:100%}' +
      '.tg-page-ad{overflow:visible!important}' +
      '.tg-page-ad-slot{width:' + unit.w + 'px!important;min-height:' + unit.h + 'px!important;max-width:none!important;margin-left:calc((100% - ' + unit.w + 'px)/2)!important;margin-right:calc((100% - ' + unit.w + 'px)/2)!important}' +
      '.tg-ad-inline iframe{border:0;display:block;margin:0 auto;max-width:100%}';
    (d.head || d.documentElement).appendChild(st);
  } catch (e) {}

  /* Pages that already carry a content ad box (#tg-page-ad-slot) get the width-matched unit in it. */
  function fillExisting() {
    if (admin || noAds) return;
    var slot = d.getElementById('tg-page-ad-slot');
    if (slot) mount(slot, unit.key, unit.w, unit.h);
  }

  function inject() {
    if (!ADS_ENABLED || admin || noAds || d.getElementById('tg-page-ad-slot')) return;
    var box = d.createElement('div');
    box.className = 'tg-page-ad';
    box.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Ad space' : 'مساحة إعلانية');
    var label = d.createElement('span'); label.className = 'tg-page-ad-label';
    label.textContent = (d.documentElement.lang || '').indexOf('en') === 0 ? 'Advertisement' : 'إعلان';
    var slot = d.createElement('div'); slot.className = 'tg-page-ad-slot'; slot.id = 'tg-page-ad-slot';
    box.appendChild(label); box.appendChild(slot);
    var foot = d.querySelector('body > footer') || d.querySelector('footer');
    if (foot && foot.parentNode) foot.parentNode.insertBefore(box, foot); else d.body.appendChild(box);
    mount(slot, unit.key, unit.w, unit.h);
  }

  /* One extra banner inside the listing grid of /jobs/ and /scholarships/, after the 3rd card. The page re-renders
     the grid with innerHTML, so the same slot node is put back after every render (before paint). Height reserved. */
  if (ADS_ENABLED && /^\/(jobs|scholarships)\/?$/.test(path) && !admin) {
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
        var l = d.createElement('span'); l.className = 'tg-page-ad-label'; l.textContent = (d.documentElement.lang || '').indexOf('en') === 0 ? 'Advertisement' : 'إعلان';
        var sl = d.createElement('div'); sl.className = 'tg-mid-ad-slot'; sl.id = 'tg-mid-ad-slot';
        mid.appendChild(l); mid.appendChild(sl);
        mount(sl, unit.key, unit.w, unit.h);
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

  /* Fail closed for containers that never get an ad: any ad container with no mounted unit and no
     creative collapses, on load and again after the mount timeout, so a page never shows a labelled
     empty rectangle. A container with a live ad (.tg-ad-live) is left alone. */
  function collapseEmpty() {
    var nodes = d.querySelectorAll(AD_BOXES);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.classList && el.classList.contains('tg-ad-live')) continue;
      if (el.querySelector('iframe') || el.querySelector('.tg-ad-inline') || el.getAttribute('data-tg-ad')) continue;
      if (el.offsetHeight > 0) {
        el.style.setProperty('display', 'none', 'important');
        el.setAttribute('aria-hidden', 'true');
      }
    }
  }

  var boot = function () { fillExisting(); inject(); collapseEmpty(); setTimeout(collapseEmpty, 16000); };
  /* The visitor's consent may arrive after this script runs (the banner is deferred), so the
     units are mounted again the moment consent is granted. */
  w.addEventListener('tg-consent-change', function () { if (consentOk()) boot(); else collapseEmpty(); });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
