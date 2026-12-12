/* TeachGrant service worker.
 *
 * Caching policy, in one rule: a visitor must never be shown yesterday's jobs.
 *
 *  - Pages (navigations) are always network-first. The cache is only used when
 *    the network actually fails, so an online visitor sees the live page.
 *  - Listing data (/data/*.json) is network-first for the same reason.
 *  - Static assets (fonts, images, icons) are cache-first: they never change
 *    without a new URL or a new cache version.
 *  - CSS and JS use stale-while-revalidate: instant from cache, refreshed in
 *    the background, so a deploy still reaches a returning visitor.
 *  - Everything else goes to the network.
 *  - With no network and no cached page, /offline.html is served.
 *
 * Bump VERSION when the policy itself changes; the old caches are deleted on
 * activate, so nothing from an earlier worker survives.
 */
const VERSION = 'v2';
const STATIC_CACHE = 'tg-static-' + VERSION;
const PAGE_CACHE = 'tg-pages-' + VERSION;
const OFFLINE_URL = '/offline.html';
const PRECACHE = [
  OFFLINE_URL,
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/fonts/cairo-arabic.woff2'
];

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(STATIC_CACHE);
    // One failed asset must not fail the whole install.
    await Promise.all(PRECACHE.map(function (url) {
      return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keep = [STATIC_CACHE, PAGE_CACHE];
    const keys = await caches.keys();
    await Promise.all(keys.map(function (key) {
      return keep.indexOf(key) === -1 ? caches.delete(key) : Promise.resolve();
    }));
    await self.clients.claim();
  })());
});

function isStaticAsset(pathname) {
  return /\.(?:woff2?|ttf|otf|eot|png|jpe?g|webp|avif|gif|svg|ico|bmp)$/i.test(pathname);
}

function isCode(pathname) {
  return /\.(?:css|js)$/i.test(pathname);
}

function isListingData(pathname) {
  return pathname.indexOf('/data/') === 0;
}

function cacheable(response) {
  return response && response.ok && (response.type === 'basic' || response.type === 'default');
}

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (cacheable(response)) cache.put(request, response.clone()).catch(function () {});
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (cacheable(response)) cache.put(request, response.clone()).catch(function () {});
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request).then(function (response) {
    if (cacheable(response)) cache.put(request, response.clone()).catch(function () {});
    return response;
  }).catch(function () { return null; });
  if (cached) return cached;
  const response = await network;
  if (response) return response;
  throw new Error('offline');
}

async function handleNavigation(request) {
  try {
    return await networkFirst(request, PAGE_CACHE);
  } catch (error) {
    const cache = await caches.open(PAGE_CACHE);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    const offline = await caches.open(STATIC_CACHE);
    const page = await offline.match(OFFLINE_URL);
    if (page) return page;
    return new Response('لا يوجد اتصال بالإنترنت.', {
      status: 503,
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;       // ads, Supabase, Telegram: untouched
  if (url.pathname === '/sw.js') return;                 // never serve the worker itself

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (isListingData(url.pathname) || url.pathname === '/manifest.json') {
    event.respondWith(networkFirst(request, PAGE_CACHE));
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (isCode(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  event.respondWith(networkFirst(request, PAGE_CACHE));
});
