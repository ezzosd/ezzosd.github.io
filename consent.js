/* Consent for advertising and analytics (loaded with defer on every public page).
   - Google Consent Mode v2 defaults are pushed in the page head (see scripts/optimize-head.mjs),
     so nothing non-essential is stored before a choice is made.
   - In the EEA, the UK and Switzerland the consent message is Google's certified CMP
     (Funding Choices), enabled in the AdSense account. It shows its own dialog and sets the
     Consent Mode signals, so this file no longer shows a banner there and no longer holds back
     ad requests: two prompts in a row is worse for the visitor and leaves ads unfilled.
   - Outside those regions there is nothing to ask, so ads and analytics run as before. */
(function (w, d) {
  var TZ = '';
  try { TZ = (w.Intl && Intl.DateTimeFormat().resolvedOptions().timeZone) || ''; } catch (e) {}
  var CONSENT_REGION = /^(Europe\/|Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe)|Asia\/(Nicosia|Famagusta)|Africa\/(Ceuta|Melilla)|America\/(Danmarkshavn|Nuuk)|Arctic\/Longyearbyen)/.test(TZ);

  function apply(v) {
    w.TG_CONSENT_OK = (v === 'granted');
    try {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push(['consent', 'update', {
        ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v
      }]);
    } catch (e) {}
    try { w.dispatchEvent(new CustomEvent('tg-consent-change', { detail: { consent: v } })); } catch (e) {}
  }

  if (CONSENT_REGION) {
    /* Funding Choices owns the message here: it asks, stores the answer and updates Consent Mode.
       Our side only has to stop blocking the ad requests so the CMP's answer decides. */
    w.TG_CONSENT_OK = true;
    return;
  }
  apply('granted');
})(window, document);
