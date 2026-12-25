/* Copia di riserva dell'Atlante per quando non c'è rete.
   - I file dell'Atlante: con la rete si prende sempre la versione fresca (e se ne mette da parte una copia); senza rete si usa la copia.
   - Lo sfondo della mappa: i pezzi di mappa già guardati restano da parte (fino a MAX_MAPPA), così senza rete si rivedono le zone già viste.
   - Le foto: quelle salvate dal bottone «Salva per l'uso senza rete» (le mette da parte la pagina) si rivedono senza rete. */
var NOME = 'atlante-2', MAPPA = 'atlante-mappa-1', FOTO = 'atlante-foto-1', MAX_MAPPA = 1500;
var BASE = ['./', 'index.html', 'stile.css', 'app.js', 'logica.js', 'lingue.js', 'musica.js', 'icona.svg',
  'ricerca.js', 'portami.js', 'vicino.js', 'suoni.js', 'giochi.js', 'novita.js', 'dati/novita_mese.json',   /* pezzi comuni del Metodo Atlanti (23/12/2026) */
  'collegamenti.js', 'affidabilita.js', 'viaggio.js', 'ponte.js', 'posto.js', 'dati/ponte.json', 'dati/nomi_antichi.json',   /* pezzi comuni nuovi (24/12/2026) */
  'elisione.js',   /* pezzo comune per «d» con apostrofo davanti ai nomi, prima di lingue.js (25/12/2026) */
  'manifest.webmanifest', 'app.ca.webmanifest', 'icona-180.png', 'icona-192.png', 'icona-512.png', 'icona-maskable-512.png',
  'lib/maplibre-gl.js', 'lib/scritture.js', 'lib/maplibre-gl.css', 'lib/caratteri/Cinzel.ttf',
  'lib/decori/trama-cocci.svg', 'lib/decori/scavo.svg', 'lib/decori/finale.svg', 'lib/decori/rosa-venti.svg', 'lib/decori/mappa-tesoro.svg',
  'dati/indice.json', 'dati/nomi/en.json', 'dati/nomi/es.json', 'dati/nomi/fr.json', 'dati/nomi/ca.json', 'dati/nomi/inglese.json',
  'dati/bandiere.json', 'dati/extra/base.json', 'dati/extra/quali.json',
  'dati/siti_1.json', 'dati/siti_2.json', 'dati/siti_3.json'];
var CASE_MAPPA = { 'tiles.maps.eox.at': 1, 'tile.openstreetmap.org': 1, 'tiles.openfreemap.org': 1, 'server.arcgisonline.com': 1, 's3.amazonaws.com': 1 };
var CASE_FOTO = { 'upload.wikimedia.org': 1, 'thumb.wikimedia.org': 1 };
var messi = 0;

function senzaDomanda(indirizzo) { var u = new URL(indirizzo); u.search = ''; u.hash = ''; return u.href; }
/* un pezzo di mappa vero e proprio (…/z/x/y.pbf, immagini): non cambia mai. Il resto (descrizione della mappa,
   stili, caratteri) cambia: per esempio la descrizione di OpenFreeMap punta ogni settimana a una raccolta nuova. */
function pezzoDiMappa(u) { return /\/\d+\/\d+\/\d+(@2x)?(\.(pbf|png|jpe?g|webp|mvt))?$/.test(u.pathname) || /\.(pbf|png|jpe?g|webp)$/.test(u.pathname); }
/* mette da parte la risposta solo se è cambiata (stessa etichetta del server = stesso file): niente riscritture inutili */
function conserva(c, chiave, risposta) {
  return c.match(chiave).then(function (vecchia) {
    var etichetta = risposta.headers.get('etag');
    if (vecchia && etichetta && vecchia.headers.get('etag') === etichetta) return;
    return c.put(chiave, risposta);
  });
}

/* NOME non si alza mai: nella stessa copia stanno le schede salvate per l'uso senza rete, e un NOME nuovo le cancellerebbe.
   Per far arrivare ai telefoni file nuovi (es. le icone nuove del 23/12/2026) basta che questo file cambi: il telefono
   reinstalla, e «no-cache» chiede al server ogni file di BASE (se non è cambiato risponde «uguale», senza riscaricarlo). */
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(NOME).then(function (c) {
    return Promise.all(BASE.map(function (f) { return c.add(new Request(f, { cache: 'no-cache' })).catch(function () {}); })).then(function () {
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
  /* via solo le vecchie copie dell'Atlante: allo stesso indirizzo (stefanokohtao.github.io) vivono anche altre app
     (Atlante Fauna «fauna-…», Atlante del Vino «vino-…») e le loro copie per l'uso senza rete non vanno toccate */
  e.waitUntil(caches.keys().then(function (nomi) {
    return Promise.all(nomi.filter(function (n) { return /^atlante-/.test(n) && n !== NOME && n !== MAPPA && n !== FOTO; })
      .map(function (n) { return caches.delete(n); }));
  }).then(togliVecchi).then(sfoltisci).then(function () { return self.clients.claim(); }));
});

/* I file completi dei dati che l'app non usa più (dall'avvio leggero del 23/12/2026): la copia resta la stessa,
   per non perdere le schede salvate, ma questi file vecchi e pesanti si tolgono dal telefono. */
var VECCHI = /\/dati\/(mondo_indice|nomi_tr|esperti|esperti_testi|link|link_unesco|antichi)\.json$/;
function togliVecchi() {
  return caches.open(NOME).then(function (c) {
    return c.keys().then(function (chiavi) {
      return Promise.all(chiavi.filter(function (k) { return VECCHI.test(new URL(k.url).pathname); }).map(function (k) { return c.delete(k); }));
    });
  }).catch(function () {});
}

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
  /* le pagine semplici dei siti (luoghi/, per i motori di ricerca) non sono l'app: niente copie e niente ripiego su index.html */
  if (u.origin === self.location.origin && /\/luoghi\//.test(u.pathname)) return;
  if (u.origin === self.location.origin) {
    var dallaCopia = function () {
      return caches.match(senzaDomanda(r.url)).then(function (salvata) {
        return salvata || (r.mode === 'navigate' ? caches.match(senzaDomanda(new URL('index.html', self.location.href).href)) : undefined);
      });
    };
    e.respondWith(fetch(r).then(function (risposta) {
      if (risposta && risposta.ok) {
        var copia = risposta.clone();
        caches.open(NOME).then(function (c) { return conserva(c, senzaDomanda(r.url), copia); }).catch(function () {});
        return risposta;
      }
      /* server in difficoltà (5xx): meglio la copia messa da parte, se c'è */
      if (risposta && risposta.status >= 500) return dallaCopia().then(function (salvata) { return salvata || risposta; });
      return risposta;
    }).catch(function () {
      return dallaCopia().then(function (salvata) { return salvata || Response.error(); });
    }));
    return;
  }
  if (u.protocol !== 'https:') return;
  if (CASE_MAPPA[u.hostname] && r.mode === 'cors' && !pezzoDiMappa(u)) {
    /* descrizioni della mappa, stili, caratteri: dalla rete (cambiano); senza rete, l'ultima copia */
    e.respondWith(fetch(r).then(function (risposta) {
      if (risposta && risposta.ok) {
        var copia = risposta.clone();
        caches.open(MAPPA).then(function (c) { return c.put(r.url, copia); }).catch(function () {});
      }
      return risposta;
    }).catch(function () {
      return caches.open(MAPPA).then(function (c) { return c.match(r.url); }).then(function (salvata) { return salvata || Response.error(); });
    }));
    return;
  }
  if (CASE_MAPPA[u.hostname] && r.mode === 'cors') {
    /* pezzi di mappa: prima la copia (non cambiano), poi la rete */
    e.respondWith(caches.open(MAPPA).then(function (c) {
      return c.match(r.url).then(function (salvata) {
        return salvata || fetch(r).then(function (risposta) {
          if (risposta && risposta.ok) {
            c.put(r.url, risposta.clone()).catch(function () {});
            if (++messi % 150 === 1) sfoltisci();     /* anche al primo pezzo dopo ogni risveglio */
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
