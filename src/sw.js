/* ==========================================================
   STAGEMETRY v6.2.13 — Service Worker (PWA Optimizado)
   - Habilita la instalación nativa ("Instalar app") en Android/Chrome y escritorio.
   - Cache-First para fuentes, íconos, imágenes, audio MP3 y vendor/three.min.js.
   - Network-First para JS y CSS (siempre la última versión al actualizar, con respaldo offline).
   - Network-First para HTML/navegación (con respaldo offline desde caché).
   ========================================================== */
var CACHE_NAME = "stagemetry-pwa-v6213";
var CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./manifest.js",
  "./vendor/three.min.js",
  "./assets/icons/icon-192-v2.png",
  "./assets/icons/icon-512-v2.png",
  "./assets/logo-wordmark-v3.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS).catch(function () {});
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE_NAME && (k.indexOf("chrono-rally-pwa-") === 0 || k.indexOf("stagemetry-pwa-") === 0)) {
          return caches.delete(k);
        }
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  if (req.headers && req.headers.get("range")) return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) return;

  function isHtmlRes(res) {
    if (!res || !res.headers) return false;
    var ct = res.headers.get("content-type") || "";
    return ct.toLowerCase().indexOf("text/html") >= 0;
  }

  var isStatic = /\.(woff2?|png|jpe?g|svg|webp|ico|mp3|ogg|wav)$/i.test(url.pathname) || url.pathname.indexOf("/vendor/") >= 0;
  if (isStatic) {
    event.respondWith(
      caches.match(req).then(function (cached) {
        if (cached && !isHtmlRes(cached)) return cached;
        return fetch(req).then(function (res) {
          if (res && res.status === 200 && !isHtmlRes(res)) {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); }).catch(function () {});
          }
          return res;
        });
      })
    );
    return;
  }

  var isAssetCode = /\.(js|css)$/i.test(url.pathname);
  if (isAssetCode) {
    event.respondWith(
      fetch(req, { cache: "no-cache" }).then(function (res) {
        if (res && res.status === 200 && !isHtmlRes(res)) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (cached) {
          return (cached && !isHtmlRes(cached)) ? cached : Response.error();
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (cached) {
        if (cached) return cached;
        if (req.mode === "navigate") return caches.match("./index.html");
      });
    })
  );
});
