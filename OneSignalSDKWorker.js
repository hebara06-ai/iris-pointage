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

/* Envois gardés sans réseau (Android) : transmis au retour de la connexion, même IRIS fermé. */
var IRIS_APP = "https://script.google.com/macros/s/AKfycbzAc5Ge9XGmOE5bBbOxkN528oSBNvgw3MZEGRZVH15HxMZnVB_MwputipQMebgHXAxO/exec";
function irisCoffre(mode, fn) {
  return new Promise(function (ok, ko) {
    var q = indexedDB.open("iris-envois", 1);
    q.onupgradeneeded = function () { q.result.createObjectStore("envois", { keyPath: "id" }); };
    q.onerror = function () { ko(q.error); };
    q.onsuccess = function () { var t = q.result.transaction("envois", mode), r = fn(t.objectStore("envois")); t.oncomplete = function () { q.result.close(); ok(r.result); }; t.onerror = t.onabort = function () { q.result.close(); ko(t.error); }; };
  });
}
function irisPoster(corps) { return fetch(IRIS_APP, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(corps) }).then(function (r) { return r.json(); }); }
function irisAvis(titre, texte) { try { if (self.Notification && Notification.permission === "granted") return self.registration.showNotification(titre, { body: texte, icon: "icon-192.png", tag: "iris-envois" }).catch(function () { }); } catch (e) { } return Promise.resolve(); }
function irisEnvoyer() {
  return irisCoffre("readonly", function (s) { return s.getAll(); }).then(function (l) {
    var transmis = 0;
    l = l.filter(function (x) { return !x.refus; }).sort(function (a, b) { return a.t - b.t; });
    return l.reduce(function (suite, it) {
      return suite.then(function () {
        return irisPoster({ f: it.n, a: it.a, id: it.id }).then(function (x) {
          if (x && x.e !== undefined) { if (/occupé/.test(String(x.e))) throw new Error("occupé"); return; }
          var r = x && x.r;
          if (r && r.ok === false) {
            if (/occupé/.test(r.msg || "")) throw new Error("occupé");
            it.refus = r.msg || "refusé.";
            return irisCoffre("readwrite", function (s) { return s.put(it); }).then(function () { return irisAvis("IRIS : un envoi n’a pas été accepté", "Ouvrez IRIS pour voir pourquoi."); });
          }
          transmis++;
          if (it.n === "qsPoser" && r && r.id) irisPoster({ f: "qsIrisRepondre", a: [it.a[0], r.id] }).catch(function () { });
          return irisCoffre("readwrite", function (s) { return s["delete"](it.id); });
        });
      });
    }, Promise.resolve()).then(function () { if (transmis) return irisAvis("IRIS", "Vos envois en attente ont été transmis."); });
  });
}
self.addEventListener("sync", function (e) {
  if (e.tag !== "iris-envois") return;
  e.waitUntil(self.navigator.locks ? self.navigator.locks.request("iris-envois", irisEnvoyer) : irisEnvoyer());
});
