
const CACHE_NAME = "madrasaty-smart-v2";
const APP_ROOT = new URL("./", self.registration.scope);

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll([
        APP_ROOT.href,
        new URL("index.html", APP_ROOT).href,
        new URL("manifest.json", APP_ROOT).href,
        new URL("icon.png", APP_ROOT).href,
        new URL("icons/icon-192.png", APP_ROOT).href,
        new URL("icons/icon-512.png", APP_ROOT).href
      ])
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith("madrasaty-smart-") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    !url.pathname.startsWith(APP_ROOT.pathname)
  ) return;

  event.respondWith(
    fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache =>
          cache.put(request, copy)
        );
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;

      if (request.mode === "navigate") {
        return await caches.match(APP_ROOT.href);
      }

      return new Response("لا يوجد اتصال بالإنترنت", {
        status: 503
      });
    })
  );
});
