/* Copia dell'Atlante per quando la rete manca o è lenta (25/12/2026: pezzo comune rete_o_copia.js, COMPITO-RETE-LENTA del Metodo).
   - Pagina, codice e dati di casa: decide il pezzo comune. La pagina dalla rete con un limite di 3 s, poi la copia; i file con «?v=»
     dalla copia della stessa versione; i dati dalla rete con il limite, poi la copia. Una versione nuova entra alla prossima apertura
     (niente skipWaiting né clients.claim) e solo se si è salvata intera.
   - NOME cambia a ogni versione ed è uguale al ?v= di index.html (lo controlla prova_pezzi_comuni.py): una copia per versione,
     le vecchie si cancellano.
   - SALVATE (atlante-2, la copia unica fino alla v105) tiene le schede salvate da «Salva per l'uso senza rete» (e quelle lette
     fino alla v105): non si cancella mai e non cambia nome. Ne escono solo i file del programma di prima (pagina, codice, dati generali).
   - Lo sfondo della mappa: i pezzi già guardati restano da parte (fino a MAX_MAPPA), così senza rete si rivedono le zone già viste.
   - Le foto: quelle salvate dal bottone «Salva per l'uso senza rete» (le mette da parte la pagina) si rivedono senza rete.
   Sullo stesso indirizzo (stefanokohtao.github.io) vivono anche gli altri atlanti («atlante-immersioni-…», «fauna-…», «vino-…»):
   si cancellano solo le copie «archeologico-» di versioni vecchie. */
importScripts('rete_o_copia.js');
var NOME = 'archeologico-122', SALVATE = 'atlante-2', MAPPA = 'atlante-mappa-1', FOTO = 'atlante-foto-1', MAX_MAPPA = 1500;
var BASE = ['./', 'index.html', 'stile.css', 'app.js', 'logica.js', 'lingue.js', 'musica.js', 'icona.svg',
  'ricerca.js', 'portami.js', 'vicino.js', 'suoni.js', 'giochi.js', 'novita.js', 'dati/novita_mese.json',   /* pezzi comuni del Metodo Atlanti (23/12/2026) */
  'collegamenti.js', 'affidabilita.js', 'viaggio.js', 'ponte.js', 'posto.js', 'dati/ponte.json', 'dati/nomi_antichi.json',   /* pezzi comuni nuovi (24/12/2026) */
  'elisione.js',   /* pezzo comune per «d» con apostrofo davanti ai nomi, prima di lingue.js (25/12/2026) */
  'nomi_mappa.js',   /* pezzo comune dei nomi sulla mappa nella lingua scelta, prima di app.js (25/12/2026) */
  'ricordi.js', 'avvertenze.js',   /* pezzi comuni: copia dei ricordi, avvertenze e luoghi protetti (26/12/2026) */
  'globo.js',   /* pezzo comune: il mappamondo resta dritto da lontano (26/12/2026) */
  'versione.js',   /* pezzo comune: una scheda rimasta aperta per giorni si aggiorna quando ci si torna (26/12/2026) */
  'voce.js',    /* «Ascolta la scheda», pezzo comune (28/12/2026) */
  'manifest.webmanifest', 'app.ca.webmanifest', 'icona-180.png', 'icona-192.png', 'icona-512.png', 'icona-maskable-512.png',
  'lib/maplibre-gl.js', 'lib/scritture.js', 'lib/maplibre-gl.css', 'lib/caratteri/Cinzel.ttf', 'lib/caratteri/Marcellus.ttf', 'testo.js', 'adesso.js', 'percorsi.js', 'dati/adesso.json', 'dati/percorsi.json', 'dati/scoperte.json',
  'lib/decori/trama-cocci.svg', 'lib/decori/scavo.svg', 'lib/decori/finale.svg', 'lib/decori/rosa-venti.svg', 'lib/decori/mappa-tesoro.svg',
  'dati/indice.json', 'dati/nomi/en.json', 'dati/nomi/es.json', 'dati/nomi/fr.json', 'dati/nomi/ca.json', 'dati/nomi/inglese.json', 'dati/nomi/regola-it.json', 'dati/nomi/regola-ca.json',
  'dati/bandiere.json', 'dati/extra/base.json', 'dati/extra/quali.json',
  'dati/siti_1.json', 'dati/siti_2.json', 'dati/siti_3.json'];
var CASE_MAPPA = { 'tiles.maps.eox.at': 1, 'tile.openstreetmap.org': 1, 'tiles.openfreemap.org': 1, 'server.arcgisonline.com': 1, 's3.amazonaws.com': 1 };
var CASE_FOTO = { 'upload.wikimedia.org': 1, 'thumb.wikimedia.org': 1 };
var messi = 0, pulita = false;
var AMBIENTE = { caches: caches, fetch: function (r) { return fetch(r); }, Request: Request, nome: NOME,
  attesa: function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }, errore: function () { return Response.error(); } };

/* le foto salvate dalla pagina hanno l'indirizzo senza la parte dopo «?» */
function senzaDomanda(indirizzo) { var u = new URL(indirizzo); u.search = ''; u.hash = ''; return u.href; }
/* un pezzo di mappa vero e proprio (…/z/x/y.pbf, immagini): non cambia mai. Il resto (descrizione della mappa,
   stili, caratteri) cambia: per esempio la descrizione di OpenFreeMap punta ogni settimana a una raccolta nuova. */
function pezzoDiMappa(u) { return /\/\d+\/\d+\/\d+(@2x)?(\.(pbf|png|jpe?g|webp|mvt))?$/.test(u.pathname) || /\.(pbf|png|jpe?g|webp)$/.test(u.pathname); }
self.addEventListener('install', function (e) {
  e.waitUntil(ReteOCopia.installa(AMBIENTE, NOME, BASE).then(function () {
    /* le bandierine dei paesi: piccole, le tengo tutte (se qualcuna manca la versione entra lo stesso) */
    return caches.open(NOME).then(function (c) {
      return fetch('dati/bandiere.json').then(function (r) { return r.json(); }).then(function (b) {
        var sigle = {};
        Object.keys(b || {}).forEach(function (k) { if (/^[a-z-]{2,8}$/.test(b[k])) sigle[b[k]] = 1; });
        return Promise.all(Object.keys(sigle).map(function (x) { return c.add('lib/bandiere/' + x + '.svg').catch(function () {}); }));
      });
    }).catch(function () {});
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nomi) {
    return Promise.all(nomi.filter(function (n) { return /^archeologico-\d+$/.test(n) && n !== NOME; }).map(function (n) { return caches.delete(n); }));
  }).then(pulisciSalvate).then(sfoltisci));
});

/* Da SALVATE (la copia unica fino alla v105) escono i file del programma: pagina, codice, dati generali, bandierine.
   Restano le schede (dati/schede/) e i loro dati (dati/extra/), salvati dalle persone o già letti. Si pulisce all'attivazione e
   ancora alla prima apertura di ogni risveglio: il sw.js della v105 può finire di scrivere qualche file dopo l'attivazione. */
var DELLE_PERSONE = /\/dati\/(schede|extra)\/[^\/]+\.json$/;
function pulisciSalvate() {
  return caches.open(SALVATE).then(function (c) {
    return c.keys().then(function (chiavi) {
      return Promise.all(chiavi.filter(function (k) { return !DELLE_PERSONE.test(new URL(k.url).pathname); }).map(function (k) { return c.delete(k); }));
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
    if (r.mode === 'navigate' && !pulita) { pulita = true; e.waitUntil(pulisciSalvate()); }
    e.respondWith(ReteOCopia.rispondi(r, Object.assign({}, AMBIENTE, { waitUntil: function (p) { e.waitUntil(p); } })));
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
