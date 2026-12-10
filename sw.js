/* Copia di riserva dell'Atlante per quando non c'è rete.
   Con la rete si prende sempre la versione fresca (e se ne mette da parte una copia); senza rete si usa la copia. */
var NOME = 'atlante-1';
var BASE = ['./', 'index.html', 'stile.css', 'app.js', 'logica.js', 'lingue.js', 'musica.js', 'icona.svg',
  'lib/maplibre-gl.js', 'lib/maplibre-gl.css', 'lib/caratteri/Cinzel.ttf',
  'dati/mondo_indice.json', 'dati/nomi_tr.json', 'dati/link.json', 'dati/link_unesco.json', 'dati/bandiere.json', 'dati/esperti.json',
  'dati/siti_1.json', 'dati/siti_2.json', 'dati/siti_3.json'];

function senzaDomanda(indirizzo) { var u = new URL(indirizzo); u.search = ''; u.hash = ''; return u.href; }

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(NOME).then(function (c) {
    return Promise.all(BASE.map(function (f) { return c.add(f).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nomi) {
    return Promise.all(nomi.filter(function (n) { return n !== NOME; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;   // mappe, foto e Wikipedia non passano di qui
  e.respondWith(fetch(r).then(function (risposta) {
    if (risposta && risposta.ok) {
      var copia = risposta.clone();
      caches.open(NOME).then(function (c) { return c.put(senzaDomanda(r.url), copia); }).catch(function () {});
    }
    return risposta;
  }).catch(function () {
    return caches.match(senzaDomanda(r.url)).then(function (salvata) {
      return salvata || (r.mode === 'navigate' ? caches.match(senzaDomanda(new URL('index.html', self.location.href).href)) : undefined) || Response.error();
    });
  }));
});
