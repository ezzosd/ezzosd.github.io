/* Consent for advertising and analytics (loaded with defer on every public page).
   - Google Consent Mode v2 defaults are pushed in the page head (see scripts/optimize-head.mjs),
     so nothing non-essential is stored before a choice is made.
   - Visitors in the EEA, the UK and Switzerland get a banner and no ad request until they accept;
     everywhere else ads run as before, because those are the regions the consent rules cover.
   - The choice is stored locally, never sent anywhere, and can be changed from the privacy page.
   The certified CMP for AdSense (Funding Choices) is switched on in the AdSense account; this
   file only makes the site-side behaviour honest and keeps the ad requests behind the answer. */
(function (w, d) {
  var KEY = 'tg_consent_v1';
  var TZ = '';
  try { TZ = (w.Intl && Intl.DateTimeFormat().resolvedOptions().timeZone) || ''; } catch (e) {}
  var CONSENT_REGION = /^(Europe\/|Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe)|Asia\/(Nicosia|Famagusta)|Africa\/(Ceuta|Melilla)|America\/(Danmarkshavn|Nuuk)|Arctic\/Longyearbyen)/.test(TZ);

  function stored() { try { return w.localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function store(v) { try { w.localStorage.setItem(KEY, v); } catch (e) {} }
  function gtagConsent(v) {
    try {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push(['consent', 'update', {
        ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v
      }]);
    } catch (e) {}
  }
  function apply(v) {
    w.TG_CONSENT_OK = (v === 'granted');
    gtagConsent(v === 'granted' ? 'granted' : 'denied');
    try { w.dispatchEvent(new CustomEvent('tg-consent-change', { detail: { consent: v } })); } catch (e) {}
  }

  var saved = stored();
  if (saved === 'granted' || saved === 'denied') { apply(saved); return; }
  if (!CONSENT_REGION) { apply('granted'); return; }  /* outside the consent regions: unchanged behaviour */

  w.TG_CONSENT_OK = false;

  function banner() {
    if (d.getElementById('tg-consent')) return;
    var wrap = d.createElement('div');
    wrap.id = 'tg-consent';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'موافقة الكوكيز');
    wrap.style.cssText = 'position:fixed;z-index:2147483000;inset-inline:12px;bottom:12px;max-width:640px;margin:0 auto;' +
      'background:#fff;color:#102B46;border:1px solid #dbe5ef;border-radius:14px;box-shadow:0 12px 40px rgba(16,43,70,.18);' +
      'padding:14px 16px;font:14px/1.7 Cairo,system-ui,-apple-system,"Segoe UI",sans-serif;direction:rtl;text-align:right';
    var p = d.createElement('p');
    p.style.cssText = 'margin:0 0 10px';
    p.textContent = 'نستخدم الكوكيز لعرض الإعلانات وقياس الزيارات. تقدر تقبل أو ترفض غير الضروري، والموقع هيشتغل في الحالتين.';
    var row = d.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center';
    var yes = d.createElement('button');
    yes.type = 'button'; yes.textContent = 'موافق';
    yes.style.cssText = 'background:#102B46;color:#fff;border:0;border-radius:9px;padding:9px 18px;font:inherit;cursor:pointer';
    var no = d.createElement('button');
    no.type = 'button'; no.textContent = 'رفض غير الضروري';
    no.style.cssText = 'background:#fff;color:#102B46;border:1px solid #c9d6e4;border-radius:9px;padding:9px 18px;font:inherit;cursor:pointer';
    var more = d.createElement('a');
    more.href = '/privacy-policy/'; more.textContent = 'سياسة الخصوصية';
    more.style.cssText = 'color:#2563eb;text-decoration:underline;font-size:13px;margin-inline-start:auto';
    yes.addEventListener('click', function () { store('granted'); apply('granted'); wrap.remove(); });
    no.addEventListener('click', function () { store('denied'); apply('denied'); wrap.remove(); });
    row.appendChild(yes); row.appendChild(no); row.appendChild(more);
    wrap.appendChild(p); wrap.appendChild(row);
    (d.body || d.documentElement).appendChild(wrap);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', banner); else banner();
})(window, document);
