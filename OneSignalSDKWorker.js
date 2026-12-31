importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

/* IRIS : la page des agents reste ouvrable sans réseau (réseau d'abord, copie gardée en secours). */
var IRIS_CACHE = "iris-agent-v1";
self.addEventListener("install", function (e) { e.waitUntil(caches.open(IRIS_CACHE).then(function (c) { return Promise.all(["p/", "p/jsQR.min.js", "mc.js?v=16"].map(function (u) { return c.add(u).catch(function () {}); })); })); self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(function (r) { if (r && r.status === 200) { var copie = r.clone(); caches.open(IRIS_CACHE).then(function (c) { return c.put(e.request, copie); }).catch(function () {}); } return r; })
    .catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || Response.error(); }); }));
});
