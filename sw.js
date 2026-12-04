// Mode hors ligne : garde une copie de l'app sur le téléphone.
// Changer VERSION à chaque mise à jour pour que le téléphone la récupère.
var VERSION = "prepa-air-20261204-104736";
var FICHIERS = [
  "./", "index.html", "css/style.css", "manifest.webmanifest",
  "js/config.js", "js/data_vocab.js", "js/data_anglais.js", "js/data_verbal.js", "js/data_verbal2.js", "js/data_anglais2.js", "js/psycho.js", "js/bip.js", "js/app.js",
  "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n !== VERSION; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
// Réseau d'abord (pour avoir la dernière version), copie locale si pas de réseau.
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  // « no-cache » : on vérifie toujours auprès du serveur s'il y a une nouvelle version
  var requete = e.request.mode === "navigate" ? fetch(e.request.url, { cache: "no-cache" }) : fetch(e.request, { cache: "no-cache" });
  e.respondWith(requete.then(function (r) {
    var copie = r.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copie); });
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
