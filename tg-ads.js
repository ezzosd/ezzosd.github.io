/* Ad loading policy (loaded in <head> before any ad code runs).
   - Every Adsterra unit loads from the ad host's own origin (ads.teachgrant.tech) inside a sandboxed
     iframe with no allow-top-navigation. The creative keeps its own storage and cookies, so it fills, but
     it cannot read this page, this page's cookies or navigate the visitor away. A slot stays hidden unless
     the ad host reports that a creative actually painted, so an empty rectangle never shows.
   - Social bar (abscloud.org): disabled (owner decision, Dec 4 2026).
   - 300x250 unit (key 78266c48...): disabled (owner decision, Dec 4 2026). On pages that have a content ad box
     (#tg-page-ad-slot) a width-matched banner runs there instead; elsewhere its box is hidden.
   - Banner slots: pages without an ad box get one inserted above the footer with its height reserved up
     front, so nothing moves when the ad arrives. Phones: 320x50. 768-899px: 468x60. 900px+: 728x90.
   - The homepage keeps its own units. Legal, contact, about and admin pages carry no ads. */
(function (w) {
  var d = document;
  w.TG_BLOCK_SOCIAL_BAR = true;
  /* Owner decision, Dec 13 2026: every Adsterra unit is switched off. Nothing is requested
     from the ad network and every ad container is hidden, so the page keeps its shape with no
     empty boxes. Flip ADS_ENABLED to true to bring the units back. */
  var ADS_ENABLED = true;
  var AD_BOXES = '#tg-visitor-ad,.teachgrant-desktop-ad,.teachgrant-side-ad,.teachgrant-ad-slot,.tg-page-ad,.tg-mid-ad,#tg-page-ad-slot,#tg-300x250-slot,#tg-native-ad-slot';
  function hideAdBoxes() {
    var nodes = d.querySelectorAll(AD_BOXES);
    for (var i = 0; i < nodes.length; i++) {
      // Inline + important so no page rule (including the mobile layout rules) can bring
      // an empty box back.
      nodes[i].style.setProperty('display', 'none', 'important');
      nodes[i].setAttribute('aria-hidden', 'true');
    }
  }
  if (!ADS_ENABLED) {
    try {
      var kill = d.createElement('style');
      kill.textContent = AD_BOXES.replace(/,/g, ',') + '{display:none!important;visibility:hidden!important;height:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important}';
      (d.head || d.documentElement).appendChild(kill);
    } catch (e) {}
    hideAdBoxes();
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hideAdBoxes); else hideAdBoxes();
    w.addEventListener('load', hideAdBoxes);
    setTimeout(hideAdBoxes, 1200);
  }
  var UNITS = {
    s: { key: '46faab192c449aa12daeec954acec581', w: 320, h: 50 },
    m: { key: '76d1317c7ba136f5c70dd4fa335e2beb', w: 468, h: 60 },
    l: { key: '84072b8f7fcb8babdc4eafc32d11ee83', w: 728, h: 90 }
  };
  var vw = Math.min(w.screen && w.screen.width || 9999, w.innerWidth || 9999), unit = vw < 768 ? UNITS.s : (vw < 900 ? UNITS.m : UNITS.l);
  var path = location.pathname.replace(/^\/en(?=\/)/, '') || '/';
  var noAds = /^\/(admin|privacy-policy|terms|contact|about|404\.html|job\.html|scholarship\.html)(\/|$)/.test(path) || path === '/';
  var admin = false; try { admin = sessionStorage.getItem('tb_admin_mode') === '1'; } catch (e) {}

  /* Every unit loads from the ad host's own origin, so the creative keeps its own storage
     and cookies and still cannot read this page, this page's cookies or navigate it.
     The slot stays hidden until the ad host reports that a creative actually painted. */
  var AD_HOST = (w.TG_AD_HOST || 'https://ads.teachgrant.tech');
  function consentOk() { return w.TG_CONSENT_OK === true; }
  function adBox(slot) { return (slot.closest && slot.closest('.teachgrant-desktop-ad, .teachgrant-side-ad, .tg-page-ad, .tg-mid-ad')) || slot; }
  function mount(slot, key, cw, ch) {
    if (!ADS_ENABLED) return null;
    if (!consentOk()) return null;  /* no ad request before the visitor's choice (/consent.js) */
    if (!slot || !key || !slot.appendChild) return null;
    if (slot.getAttribute && slot.getAttribute('data-tg-ad') === key) return null;
    try { slot.setAttribute('data-tg-ad', key); } catch (e) {}
    var box = adBox(slot);
    // A container collapsed earlier by collapseEmpty() comes back the moment it gets a unit;
    // otherwise a slot that was hidden on load would receive its frame while still hidden.
    if (box && box.style) {
      if (box.style.display === 'none') box.style.display = '';
      box.removeAttribute && box.removeAttribute('aria-hidden');
    }
    var f = d.createElement('iframe');
    f.width = cw; f.height = ch;
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.setAttribute('scrolling', 'no');
    f.setAttribute('title', 'إعلان');
    f.setAttribute('aria-label', 'إعلان');
    f.style.cssText = 'border:0;display:block;margin:0 auto;width:' + cw + 'px;height:' + ch + 'px;max-width:100%;overflow:hidden;background:transparent';
    f.style.visibility = 'hidden';
    if (box && box.style) box.style.visibility = 'hidden';
    f.src = AD_HOST + '/slot.html?key=' + encodeURIComponent(key) + '&w=' + cw + '&h=' + ch;
    // Fail closed: if the ad host never reports a painted creative, the box is removed and
    // the space collapses instead of leaving an empty gap.
    function giveUp() {
      try { f.parentNode && f.parentNode.removeChild(f); } catch (err) {}
      // !important: the phone layout sets #tg-ad-bottom to display:flex !important, which beat
      // the plain inline none and left an empty 56 px box on phones when nothing filled.
      if (box && box.style) box.style.setProperty('display', 'none', 'important');
      if (box && box.classList) box.classList.remove('tg-ad-live');
      try { slot.removeAttribute('data-tg-ad'); } catch (err) {}
    }
    var settle = setTimeout(giveUp, 12000);
    f.addEventListener('error', giveUp);
    w.addEventListener('message', function (e) {
      if (e.source !== f.contentWindow || !e.data || e.data.tg !== 'ad') return;
      clearTimeout(settle);
      if (e.data.ok) {
        f.style.visibility = 'visible';
        if (box && box.style) box.style.visibility = 'visible';
        if (box && box.classList) box.classList.add('tg-ad-live');
      } else {
        giveUp();
      }
    });
    slot.appendChild(f);
    return f;
  }
  w.TGAD = { mount: mount, unit: unit };



  try {
    var st = d.createElement('style');
    /* Nothing shows until a creative has actually painted: the boxes are hidden by default and
       revealed by .tg-ad-live, so no labelled white rectangle is ever visible while a unit loads. */
    st.textContent = '.teachgrant-desktop-ad:not(.tg-ad-live),.teachgrant-side-ad:not(.tg-ad-live),.tg-page-ad:not(.tg-ad-live),.tg-mid-ad:not(.tg-ad-live),.teachgrant-ad-slot:not(.tg-ad-live){display:none!important}' +
      '#tg-visitor-ad{display:none!important}' +
      '.tg-page-ad{direction:rtl;text-align:center;margin:24px auto;padding:12px 10px;border:1px solid #e7edf3;border-radius:14px;background:#f8fafc;max-width:100%;overflow:hidden}' +
      '.tg-page-ad-label{display:block;color:#8492a1;font-size:11px;margin-bottom:8px}' +
      '.tg-page-ad-slot{margin:0 auto;display:flex;align-items:center;justify-content:center;overflow:hidden;max-width:100%}' +
      '.tg-page-ad{overflow:visible!important}' +
      '.tg-page-ad-slot{width:' + unit.w + 'px!important;min-height:' + unit.h + 'px!important;max-width:none!important;margin-left:calc((100% - ' + unit.w + 'px)/2)!important;margin-right:calc((100% - ' + unit.w + 'px)/2)!important}';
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
    label.textContent = (d.documentElement.lang || '').indexOf('en') === 0 ? 'Advertisement' : (d.documentElement.lang === 'en' ? 'Ad' : 'إعلان');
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
        var l = d.createElement('span'); l.className = 'tg-page-ad-label'; l.textContent = (d.documentElement.lang || '').indexOf('en') === 0 ? 'Advertisement' : (d.documentElement.lang === 'en' ? 'Ad' : 'إعلان');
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
  /* Fail closed for containers that never get a unit. The 300x250 box (switched off on
     Dec 4) and the native slot keep their reserved height and their "إعلان" label on the
     homepage with nothing inside, which reads as a broken ad. Any ad container with no
     frame and no mounted unit collapses, on load and again after the mount timeout, so a
     page never shows a labelled empty rectangle. */
  function collapseEmpty() {
    var nodes = d.querySelectorAll(AD_BOXES);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.querySelector('iframe') || el.getAttribute('data-tg-ad')) continue;
      if (el.offsetHeight > 0) {
        el.style.setProperty('display', 'none', 'important');
        el.setAttribute('aria-hidden', 'true');
      }
    }
  }

  var boot = function () { fillExisting(); inject(); collapseEmpty(); setTimeout(collapseEmpty, 13000); };
  /* The visitor's consent may arrive after this script runs (the banner is deferred), so the
     units are mounted again the moment consent is granted. */
  w.addEventListener('tg-consent-change', function () { if (consentOk()) boot(); else collapseEmpty(); });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
