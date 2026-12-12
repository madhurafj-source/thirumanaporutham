/* Service worker: makes the site installable and usable offline.
   Pages: network first (always fresh), falls back to the saved copy when offline.
   Versioned CSS/JS/images and Google Fonts: served from cache, refreshed in the background. */
var CACHE = 'madhura-v1';
var CORE = ['/', '/panchangam/', '/manifest.webmanifest', '/assets/img/favicon.svg', '/assets/img/app/icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).catch(function () {}));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function networkFirst(req) {
  return fetch(req).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (m) { return m || caches.match('/'); });
  });
}
function staleWhileRevalidate(req) {
  return caches.open(CACHE).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(function () { return hit; });
      return hit || net;
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.indexOf('/admin') === 0) return;               // admin always live
    if (url.pathname.indexOf('/config/') === 0) { e.respondWith(networkFirst(req)); return; }
    if (req.mode === 'navigate') { e.respondWith(networkFirst(req)); return; }
    if (url.pathname.indexOf('/assets/') === 0) { e.respondWith(staleWhileRevalidate(req)); return; }
    return;
  }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { e.respondWith(staleWhileRevalidate(req)); }
});
