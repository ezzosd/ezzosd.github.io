// Idempotent head/asset clean-up applied to every public page after the generators run:
//  - Cairo is served from /fonts/ (preloaded, font-display: swap) instead of the render-blocking
//    Google Fonts stylesheet, which cost two extra cross-origin connections before first text.
//  - The header logo uses a 160px WebP instead of the 1600px, 84 KB PNG (shown at ~60px).
//  - The favicon uses a small PNG instead of the full banner.
//  - Pages that read listings through /tg-sb.js preload the matching snapshot.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// offline.html is the service-worker fallback: it must stay self-contained, with no ads script
// and no network requests of its own.
const SKIP = new Set(['.git', 'node_modules', 'admin', 'scripts', 'data', 'fonts', 'offline.html', 'standard-scaffolding']);

const FONT_CSS = '<style id="tg-font">' +
  '@font-face{font-family:Cairo;font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/cairo-arabic.woff2) format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC}' +
  '@font-face{font-family:Cairo;font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/cairo-latin-ext.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}' +
  '@font-face{font-family:Cairo;font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/cairo-latin.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}' +
  '</style>';
const FONT_PRELOAD = '<link rel="preload" href="/fonts/cairo-arabic.woff2" as="font" type="font/woff2" crossorigin>';
// AdSense site-verification tag. Only proves domain ownership; it renders nothing.
const ADSENSE_CLIENT = 'ca-pub-9728671533248107';
// AdSense and Analytics are loaded by /tg-ads-boot.js, which waits for the first real
// interaction (or 15 seconds of a passive visit) so neither script blocks the first paint.
const ADSENSE_TAG = '<script src="/tg-ads-boot.js" defer></script>';
// Google Consent Mode v2 defaults. Pushed before gtag('config') and before any ad script runs,
// so nothing non-essential is stored until /consent.js records a choice.
const CONSENT_DEFAULT = '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}' +
  'gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});</script>';
const CONSENT_JS = '<script src="/consent.js" defer></script>';
// Google Analytics 4. The measurement ID is the teachgrant.tech web stream's own ID;
// the tag is the standard gtag.js snippet and sends only the default page_view.
const GA4_ID = 'G-SQS71M39V5';
// The gtag.js file itself is added by /tg-ads-boot.js on first interaction; this keeps the
// inline queue and the page_view config that the loader's script picks up when it arrives.
const GA4_TAG = '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}' +
  'gtag("js",new Date());gtag("config","' + GA4_ID + '");</script>';
// PWA tags: the manifest makes the site installable; the worker serves the offline page.
const PWA_TAG = '<link rel="manifest" href="/manifest.json">' +
  '<meta name="theme-color" content="#102B46">' +
  '<script>(function(){if(!("serviceWorker" in navigator))return;' +
  'if(location.protocol!=="https:"&&location.hostname!=="localhost"&&location.hostname!=="127.0.0.1")return;' +
  'window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(function(){});});})();</script>';

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}

function transform(html, rel = '') {
  let s = html;
  // 1. fonts
  if (/fonts\.googleapis\.com\/css2?\?family=Cairo/.test(s) || !s.includes('id="tg-font"')) {
    s = s.replace(/<link[^>]*href="https:\/\/fonts\.googleapis\.com\/css2?\?family=Cairo[^>]*>\s*/g, '');
    s = s.replace(/<link[^>]*rel="preconnect"[^>]*href="https:\/\/fonts\.(googleapis|gstatic)\.com"[^>]*>\s*/g, '');
    s = s.replace(/<link[^>]*href="https:\/\/fonts\.(googleapis|gstatic)\.com"[^>]*rel="preconnect"[^>]*>\s*/g, '');
    if (!s.includes('id="tg-font"')) {
      const m = /<meta charset[^>]*>/i.exec(s) || /<head[^>]*>/i.exec(s);
      if (m) s = s.slice(0, m.index + m[0].length) + FONT_PRELOAD + FONT_CSS + s.slice(m.index + m[0].length);
    }
  }
  // 2. logo + favicon
  s = s.replace(/(<img\b[^>]*?\bsrc=")\/teachgrant-banner\.png(?:\?v=\d+)?(")/g, '$1/teachgrant-banner-160.webp$2');
  s = s.replace(/(<link rel="preload" as="image" href=")\/teachgrant-banner\.png(?:\?v=\d+)?(")/g, '$1/teachgrant-banner-160.webp$2');
  s = s.replace(/(<link rel="(?:shortcut )?icon" href=")\/teachgrant-banner\.png(?:\?v=\d+)?(")/g, '$1/teachgrant-icon-192.png$2');
  // 3. snapshot preloads for pages that read listings through tg-sb.js
  if (s.includes('/tg-sb.js') && !s.includes('data-tg-preload')) {
    const pre = [];
    // A pre-rendered listing panel (scripts/prerender-lazy-blocks.mjs) needs no snapshot: the page
    // script returns before its database read, so the preload would only download 5 MB of JSON.
    const panelReady = s.includes('data-tg-ssr="1"') || /<div id="tg-jobs" data-tg-ids="[^"]+"/.test(s);
    if (!panelReady && /from\((["'])jobs\1\)/.test(s)) pre.push('<link rel="preload" href="/data/jobs.json" as="fetch" crossorigin data-tg-preload>');
    if (/from\((["'])scholarships\1\)/.test(s)) pre.push('<link rel="preload" href="/data/scholarships.json" as="fetch" crossorigin data-tg-preload>');
    if (pre.length) s = s.replace('</head>', pre.join('') + '</head>');
  }
  // 4. ad loading policy + banner slots (see /tg-ads.js); legal, contact, about and admin pages carry no ads.
  // The script is deferred: it only needs the document, and a blocking request in <head> cost every
  // page a round trip before the first paint.
  s = s.replace(/<script src="\/tg-ads\.js"><\/script>/g, '<script src="/tg-ads.js" defer></script>');
  if (!s.includes('/tg-ads.js') && !/<meta http-equiv="refresh"/i.test(s)) {
    const m = /<meta charset[^>]*>/i.exec(s) || /<head[^>]*>/i.exec(s);
    if (m) s = s.slice(0, m.index + m[0].length) + '<script src="/tg-ads.js" defer></script>' + s.slice(m.index + m[0].length);
  }
  // 5. AdSense site verification (the account is not approved yet, so no ad units and no reserved space)
  if (!s.includes(ADSENSE_CLIENT) && !/<meta http-equiv="refresh"/i.test(s) && s.includes('</head>')) {
    s = s.replace('</head>', ADSENSE_TAG + '</head>');
  }
  // 6. Installable web app: manifest link, theme colour, and service worker registration
  //    (/manifest.json and /sw.js). Registration is skipped on plain http and on the
  //    meta-refresh redirect stubs; localhost stays allowed so the worker can be tested.
  if (!s.includes('rel="manifest"') && !/<meta http-equiv="refresh"/i.test(s) && s.includes('</head>')) {
    const m = /<meta charset[^>]*>/i.exec(s) || /<head[^>]*>/i.exec(s);
    if (m) s = s.slice(0, m.index + m[0].length) + PWA_TAG + s.slice(m.index + m[0].length);
  }
  // 6b. Consent Mode v2 defaults, pushed before gtag('config') and before any ad script runs.
  if (!s.includes('gtag("consent","default"')) {
    const gi = s.indexOf('<script async src="https://www.googletagmanager.com/gtag/js');
    if (gi > 0) s = s.slice(0, gi) + CONSENT_DEFAULT + s.slice(gi);
    else {
      const m = /<meta charset[^>]*>/i.exec(s) || /<head[^>]*>/i.exec(s);
      if (m) s = s.slice(0, m.index + m[0].length) + CONSENT_DEFAULT + s.slice(m.index + m[0].length);
    }
  }
  // 6c. The consent banner itself.
  if (!s.includes('/consent.js') && s.includes('</head>')) {
    s = s.replace('</head>', CONSENT_JS + '</head>');
  }
  // 7. Google Analytics 4 (the only analytics tag; skipped on meta-refresh redirect stubs)
  if (!s.includes(GA4_ID) && !/<meta http-equiv="refresh"/i.test(s) && s.includes('</head>')) {
    const m = /<meta charset[^>]*>/i.exec(s) || /<head[^>]*>/i.exec(s);
    if (m) {
      const head = (s.includes('gtag("consent","default"') ? '' : CONSENT_DEFAULT) +
                   (s.includes('/consent.js') ? '' : CONSENT_JS);
      s = s.slice(0, m.index + m[0].length) + head + GA4_TAG + s.slice(m.index + m[0].length);
    }
  }
  return s;
}

let changed = 0, total = 0;
for await (const file of walk(ROOT)) {
  total++;
  const before = await readFile(file, 'utf8');
  const after = transform(before, path.relative(ROOT, file).split(path.sep).join('/'));
  if (after !== before) { await writeFile(file, after); changed++; }
}
console.log('optimize-head: ' + changed + ' of ' + total + ' pages updated.');
