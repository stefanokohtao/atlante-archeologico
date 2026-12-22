/* Copia di riserva dell'Atlante per quando non c'è rete.
   - I file dell'Atlante: con la rete si prende sempre la versione fresca (e se ne mette da parte una copia); senza rete si usa la copia.
   - Lo sfondo della mappa: i pezzi di mappa già guardati restano da parte (fino a MAX_MAPPA), così senza rete si rivedono le zone già viste.
   - Le foto: quelle salvate dal bottone «Salva per l'uso senza rete» (le mette da parte la pagina) si rivedono senza rete. */
var NOME = 'atlante-1', MAPPA = 'atlante-mappa-1', FOTO = 'atlante-foto-1', MAX_MAPPA = 1500;
var BASE = ['./', 'index.html', 'stile.css', 'app.js', 'logica.js', 'lingue.js', 'musica.js', 'icona.svg',
  'manifest.webmanifest', 'icona-180.png', 'icona-192.png', 'icona-512.png', 'icona-maskable-512.png',
  'lib/maplibre-gl.js', 'lib/maplibre-gl.css', 'lib/caratteri/Cinzel.ttf',
  'lib/decori/trama-cocci.svg', 'lib/decori/scavo.svg', 'lib/decori/finale.svg', 'lib/decori/rosa-venti.svg', 'lib/decori/mappa-tesoro.svg',
  'dati/mondo_indice.json', 'dati/nomi_tr.json', 'dati/link.json', 'dati/link_unesco.json', 'dati/bandiere.json', 'dati/esperti.json', 'dati/esperti_testi.json', 'dati/antichi.json',
  'dati/siti_1.json', 'dati/siti_2.json', 'dati/siti_3.json'];
var CASE_MAPPA = { 'tiles.maps.eox.at': 1, 'tile.openstreetmap.org': 1, 'tiles.openfreemap.org': 1, 'server.arcgisonline.com': 1, 's3.amazonaws.com': 1 };
var CASE_FOTO = { 'upload.wikimedia.org': 1, 'thumb.wikimedia.org': 1 };
var messi = 0;

function senzaDomanda(indirizzo) { var u = new URL(indirizzo); u.search = ''; u.hash = ''; return u.href; }

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(NOME).then(function (c) {
    return Promise.all(BASE.map(function (f) { return c.add(f).catch(function () {}); })).then(function () {
      /* le bandierine dei paesi: piccole, le tengo tutte */
      return fetch('dati/bandiere.json').then(function (r) { return r.json(); }).then(function (b) {
        var sigle = {};
        Object.keys(b || {}).forEach(function (k) { if (/^[a-z-]{2,8}$/.test(b[k])) sigle[b[k]] = 1; });
        return Promise.all(Object.keys(sigle).map(function (x) { return c.add('lib/bandiere/' + x + '.svg').catch(function () {}); }));
      }).catch(function () {});
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nomi) {
    return Promise.all(nomi.filter(function (n) { return n !== NOME && n !== MAPPA && n !== FOTO; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Tiene la copia della mappa sotto il tetto: toglie i pezzi messi da parte per primi. */
function sfoltisci() {
  return caches.open(MAPPA).then(function (c) {
    return c.keys().then(function (chiavi) {
      return Promise.all(chiavi.slice(0, Math.max(0, chiavi.length - MAX_MAPPA)).map(function (k) { return c.delete(k); }));
    });
  }).catch(function () {});
}

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin === self.location.origin) {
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
    return;
  }
  if (u.protocol !== 'https:') return;
  if (CASE_MAPPA[u.hostname] && r.mode === 'cors') {
    /* pezzi di mappa: prima la copia (non cambiano), poi la rete */
    e.respondWith(caches.open(MAPPA).then(function (c) {
      return c.match(r.url).then(function (salvata) {
        return salvata || fetch(r).then(function (risposta) {
          if (risposta && risposta.ok) {
            c.put(r.url, risposta.clone()).catch(function () {});
            if (++messi % 150 === 0) sfoltisci();
          }
          return risposta;
        });
      });
    }));
    return;
  }
  if (CASE_FOTO[u.hostname]) {
    /* foto: dalla rete; se la rete manca, la copia messa da parte dal salvataggio */
    e.respondWith(fetch(r).catch(function () {
      return caches.open(FOTO).then(function (c) { return c.match(senzaDomanda(r.url)); }).then(function (salvata) { return salvata || Response.error(); });
    }));
  }
  /* tutto il resto (Wikipedia, ricerca dei luoghi, traduttore) non passa di qui */
});
