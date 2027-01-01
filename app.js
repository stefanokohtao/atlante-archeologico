/* Atlante Archeologico: mappa (globo 3D o piana), filtri, schede, confronti.
   Usa MapLibre GL (in lib/) e la logica in logica.js. */
(function () {
  'use strict';
  var A = window.Atlante, L = window.Lingue, tr = L.t;
  /* in francese si scrive uno spazio fisso prima dei due punti («Bases des chercheurs : …»), come duePunti() dei pezzi comuni */
  function duePunti() { return L.attuale() === 'fr' ? '\u00a0: ' : ': '; }
  /* la stessa misura delle regole «Telefono» in stile.css: telefoni (anche girati in orizzontale) e tablet in verticale */
  var TELEFONO = window.matchMedia('(max-width: 900px), (max-height: 500px)');
  /* un link può scegliere la lingua (…/?lingua=ca#Q123): utile per mandare l'Atlante a chi legge un'altra lingua */
  var linguaLink = '';
  try { linguaLink = new URLSearchParams(location.search).get('lingua') || ''; } catch (e) {}
  if (L.CODICI.indexOf(linguaLink) < 0) linguaLink = '';
  try { if (linguaLink) localStorage.setItem('atlante-lingua', linguaLink); } catch (e) {}
  /* poi esce dall'indirizzo: ricaricando resta la lingua scelta dopo, non quella del link */
  try {
    if (new URLSearchParams(location.search).has('lingua')) {
      var senza = new URL(location.href);
      senza.searchParams.delete('lingua');
      history.replaceState(history.state, '', senza.pathname + senza.search + senza.hash);
    }
  } catch (e) {}
  /* alla prima apertura (nessuna lingua scelta prima e nessuna nel link) parte nella lingua del telefono o del computer,
     la prima che l'Atlante conosce; altrimenti in italiano. Poi resta quella scelta (punto 1 del controllo dei 43 punti, come nel modello) */
  function linguaDelTelefono() {
    var elenco = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < elenco.length; i++) {
      var codice = String(elenco[i] || '').slice(0, 2).toLowerCase();
      if (L.CODICI.indexOf(codice) >= 0) return codice;
    }
    return 'it';
  }
  var linguaSalvata = '';
  try { linguaSalvata = localStorage.getItem('atlante-lingua') || ''; } catch (e) {}
  if (L.CODICI.indexOf(linguaSalvata) < 0) linguaSalvata = '';
  /* l'icona installata dalla versione catalana parte con ./?avvio=ca (app.ca.webmanifest): sull'iPhone l'app installata ha una memoria
     separata da Safari, quindi senza questo si aprirebbe nella lingua del telefono. Vale solo se non c'è una lingua scelta prima. */
  var linguaAvvio = '';
  try { linguaAvvio = new URLSearchParams(location.search).get('avvio') || ''; } catch (e) {}
  L.imposta(A.primaLingua([linguaLink, linguaSalvata, linguaAvvio, linguaDelTelefono()], L.CODICI));
  /* giochi, novità e suoni salvavano con la sigla «atlante»: dal 26/12/2026 tutto l'atlante usa «archeologico» (A.spostaChiavi, una volta sola) */
  try { A.spostaChiavi(localStorage); } catch (e) {}
  /* Nome di un sito, data e nomi di lingua nella lingua scelta per l'app. */
  /* Il nome di un sito resta sempre quello originale: per i siti descritti in un'altra lingua è il titolo
     della pagina in quella lingua, per gli altri il nome italiano. Non viene mai tradotto.
     Le 117 schede scritte per l'Atlante hanno invece un nome nostro, in italiano: in catalano mostrano il nome catalano scelto a mano
     (strumenti/nomi_curati_a_mano.json, per esempio «Acròpolis d'Atenes»; COMPITO-CATALA, 25/12/2026: nomi dei luoghi in forma catalana).
     Nelle altre lingue resta il nome italiano con la riga «Traduzione:», perché i titoli di Wikipedia a volte parlano d'altro («Lucy» per Hadar). */
  function nomeDi(s) {
    if (s.curato) return L.attuale() === 'ca' ? String(L.nomeSito(s.id, s.nome) || s.nome) : s.nome;
    return s.lingua !== 'it' && s.titolo ? s.titolo : s.nome;
  }
  /* Traduzione (o trascrizione in lettere latine) da mostrare accanto al nome, solo quando esiste ed è diversa. */
  function altroNome(s) {
    var altro = L.nomeSito(s.id, s.nome);
    altro = altro.charAt(0).toUpperCase() + altro.slice(1);   // negli archivi francesi i nomi iniziano spesso in minuscolo
    return A.semplifica(altro) !== A.semplifica(nomeDi(s)) ? altro : '';
  }
  /* Nome di regola dell'Atlante («Castello di Leicester» per «Leicester Castle», strumenti/nomi_regola.py), solo in italiano e in catalano
     e solo dove gli archivi non hanno il nome in quella lingua: mai nel titolo né sulla mappa, sempre con la sua etichetta,
     e non va al traduttore automatico (al suo posto: è una traduzione più sicura, misurata dai lettori con le trappole) */
  function nomeRegola(s) {
    if (s.curato) return '';
    var r = L.nomeRegola(s.id);
    return r && A.semplifica(r) !== A.semplifica(nomeDi(s)) ? r : '';
  }
  function rigaAltroNome(s) {
    var regola = nomeRegola(s), altro = altroNome(s);
    var rigaRegola = regola ? '<p class="originale regola">' + A.sicuro(tr('Traduzione dell\'Atlante:')) + ' <span>' + A.sicuro(regola) +
      '</span></p>' : '';
    if (!altro || A.semplifica(altro) === A.semplifica(regola)) return rigaRegola;
    var latino = /[A-Za-z]/.test(nomeDi(s));
    if (latino && rigaRegola) return rigaRegola;   // il nome di regola prende il posto del traduttore automatico
    /* Se gli archivi non hanno il nome nella lingua dell'app, la scheda lo fa tradurre al traduttore automatico. */
    var da = s.curato ? L.attuale() : L.linguaNomeSito(s.id);
    return '<p class="originale">' + A.sicuro(tr(latino ? 'Traduzione:' : 'In lettere latine:')) + ' <span' +
      (latino && da !== L.attuale() ? ' data-nome-da="' + da + '"' : '') + '>' + A.sicuro(altro) + '</span></p>' + rigaRegola;   // «In lettere latine:» resta
  }
  function quandoDi(s) {
    if (s.datazione) return L.data(s.datazione);
    if (typeof s.anno !== 'number') return '';
    return s.annoStimato ? tr(A.epocaDi(s.anno).nome).toLowerCase() + ' (' + tr('stima') + ')' : L.data(A.formattaAnno(s.anno));
  }
  var LINK_UNESCO = {};        // numero del sito nella Lista del Patrimonio mondiale, per la pagina ufficiale UNESCO
  function paginaUnesco(s) {
    var n = LINK_UNESCO[s.id];
    return /^\d+$/.test(n || '') ? 'https://whc.unesco.org/' + ({ es: 'es', fr: 'fr' }[L.attuale()] || 'en') + '/list/' + n : '';
  }
  var LINK = {};               // sito ufficiale di ogni sito, quando gli archivi lo registrano
  function sitoUfficiale(s) { var u = LINK[s.id] || ''; return /^https?:\/\/[^\s"<>]+$/.test(u) ? u : ''; }
  var BIGLIETTI = {};          // biglietteria e app ufficiali dei siti più visitati (strumenti/biglietti_a_mano.json → dati/extra, chiave «b»)
  /* «Biglietti ufficiali» e «App ufficiale»: solo pagine dell'ente o del rivenditore che l'ente indica, decise a mano */
  function bigliettiUfficiali(s) {
    var b = BIGLIETTI[s.id], pezzi = [];
    if (!b) return '';
    function link(dove, testo) {
      if (!/^https:\/\/[^\s"<>]+$/.test(dove || '')) return;
      pezzi.push('<a class="bottone-piccolo ufficiale" target="_blank" rel="noopener noreferrer" href="' + A.sicuro(dove) + '" title="' +
        A.sicuro(tr('Si apre in una nuova scheda: {indirizzo}', { indirizzo: dove.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] })) + '">' +
        A.sicuro(testo) + ' <span aria-hidden="true">↗</span></a>');
    }
    link(b.biglietti, '🎟 ' + tr('Biglietti ufficiali'));
    link(b.ios, tr('App ufficiale per iPhone'));
    link(b.android, tr('App ufficiale per Android'));
    if (!pezzi.length) return '';
    return '<p class="biglietti">' + pezzi.join(' ') + (b.quando ? ' <small class="nota">' + A.sicuro(tr('Indirizzi ufficiali controllati il {data}.', { data: b.quando })) + '</small>' : '') + '</p>';
  }
  var FILE_CURATI = ['dati/siti_1.json', 'dati/siti_2.json', 'dati/siti_3.json'];
  var ZOOM_ZONA = 8;           // da questo ingrandimento si cercano anche i siti minori della zona
  var MAX_ELENCO = 150;
  var ZOOM_TUTTI = 3.2;        // da questo ingrandimento si vedono tutti i punti, anche i meno noti
  var GRUPPI_FINO_A = 3;       // fin qui i siti meno noti, ancora nascosti, stanno in gruppi col numero (punto 8 della dotazione)
  var MAX_DA_LONTANO = 7000;   // quanti punti "dal mondo" si disegnano al massimo guardando da lontano
  var giochi = null;         // giochi e carte (giochi.js): durante la caccia sul globo il tocco sulla mappa è del gioco
  var novita = null;         // «Novità del mese» (novita.js)
  var testo = null;          // «Aa», grandezza del testo (testo.js, pezzo comune; punto 47)
  var adesso = null, adessoVoci = [];   // «Qui e adesso» (adesso.js, punto 48) e le sue voci (dati/adesso.json)
  var globoDritto = null;    // il mappamondo resta dritto da lontano e «Raddrizza la mappa» (globo.js, pezzo comune, COMPITO-GLOBO)
  var percorsi = null;       // «Percorsi guidati» (percorsi.js, punto 50; dati/percorsi.json)
  var viaggio = null;        // «Il mio viaggio» (viaggio.js)
  var ricordi = null;        // «I miei ricordi» (ricordi.js): copia e ripristino di preferiti, note, album e viaggio
  var centroVicino = null;   // città scelta nella ricerca o la tua posizione («Siti vicino a me»): l'elenco va dal più vicino
  var sogliaFama = 0, sogliaNoti = 0;   // sogliaNoti: da quante lingue di Wikipedia in su un sito è «fra i più noti»
  var ORO = '#ffc93c', QUANTI_NOTI = 200;
  var siti = [];               // tutti i siti con scheda (scritti a mano + dal mondo)
  var perId = Object.create(null);   // mai {}: un link «#constructor» troverebbe Object.prototype (Metodo, 29/12/2026)
  var visibili = [];
  var ANTICHI = {};            // passi di autori antichi, verificati alla lettera (dati/antichi.json)
  var RICERCHE = {};           // notizie raccolte dai ricercatori con le loro fonti (strumenti/ricerche.py)
  var ESPERTI = { siti: {}, archivi: {} };   // archivi degli studiosi e registri ufficiali, sito per sito (dati/esperti.json)
  var BANDIERE = {};   // nome del paese -> sigla della bandiera (dati/bandiere.json)
  var filtri = { testo: '', epoche: {}, categorie: { a: true, t: false, f: false, u: false }, finoA: 9999, paese: '', famiglia: '', miei: '' };
  var nomiConScheda = {};
  var confronto = [];          // fino a 3 siti messi a confronto
  var fonteMondo = '';
  var pronta = false;

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Nomi, confini, fiumi e monti su satellite e carta ----------
     Disegnati dai dati di OpenStreetMap (OpenFreeMap): il nome nella lingua dell'app e, se diverso, quello originale
     più piccolo sotto (come in Ocean Atlas). La regola è il pezzo comune nomi_mappa.js (COMPITO-LINGUE, 25/12/2026):
     dove manca il nome nella lingua traduce il ripiego inglese («Kagawa Prefecture» → «prefectura de Kagawa»).
     coda: una riga in più sotto i nomi (l'altezza dei monti); il nome originale sotto è chiaro sul satellite e scuro sulla carta. */
  function nomeDoppio(coda) {
    return NomiMappa.doppio(L.attuale(), { colore: sfondoSatellite ? '#cfe6f5' : '#4f6170', coda: coda });
  }
  function testoMonti() {
    return ['case', ['has', 'ele'], nomeDoppio(['concat', ['to-string', ['get', 'ele']], ' m']), nomeDoppio()];
  }
  /* La «Carta»: terre, acque, boschi, strade ed edifici disegnati con le tessere vettoriali OpenFreeMap (OpenStreetMap),
     non più l'immagine di tile.openstreetmap.org con i nomi stampati: così i nomi sopra sono tradotti anche qui. */
  function stratiCarta() {
    function z(a) { return ['interpolate', ['linear'], ['zoom']].concat(a); }
    function classe(v) { return ['in', ['get', 'class'], ['literal', v]]; }
    var nascosto = { visibility: 'none' };
    function strada(id, min, classi, colore, larghezza) {
      return { id: id, type: 'line', source: 'nomi', 'source-layer': 'transportation', minzoom: min, filter: classe(classi),
        layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colore, 'line-width': larghezza } };
    }
    return [
      { id: 'carta-fondo', type: 'background', layout: nascosto, paint: { 'background-color': '#f2efe6' } },
      { id: 'carta-ghiaccio', type: 'fill', source: 'nomi', 'source-layer': 'landcover', filter: classe(['ice']), layout: nascosto, paint: { 'fill-color': '#ffffff' } },
      { id: 'carta-boschi', type: 'fill', source: 'nomi', 'source-layer': 'landcover', filter: classe(['wood', 'forest']), layout: nascosto, paint: { 'fill-color': '#cfe3c0', 'fill-opacity': 0.8 } },
      { id: 'carta-prati', type: 'fill', source: 'nomi', 'source-layer': 'landcover', filter: classe(['grass', 'farmland', 'wetland']), layout: nascosto, paint: { 'fill-color': '#e3ecd2', 'fill-opacity': 0.7 } },
      { id: 'carta-sabbia', type: 'fill', source: 'nomi', 'source-layer': 'landcover', filter: classe(['sand']), layout: nascosto, paint: { 'fill-color': '#f5e8c3' } },
      { id: 'carta-parchi', type: 'fill', source: 'nomi', 'source-layer': 'park', layout: nascosto, paint: { 'fill-color': '#c8e2b3', 'fill-opacity': 0.5 } },
      { id: 'carta-citta', type: 'fill', source: 'nomi', 'source-layer': 'landuse', filter: classe(['residential', 'suburb', 'neighbourhood', 'commercial', 'industrial']), layout: nascosto, paint: { 'fill-color': '#e7e1d6', 'fill-opacity': z([5, 0.4, 12, 0.8]) } },
      { id: 'carta-acqua', type: 'fill', source: 'nomi', 'source-layer': 'water', layout: nascosto, paint: { 'fill-color': '#9fcbe8' } },
      { id: 'carta-fiumi', type: 'line', source: 'nomi', 'source-layer': 'waterway', minzoom: 6, layout: nascosto, paint: { 'line-color': '#9fcbe8', 'line-width': z([6, 0.5, 12, 2, 16, 5]) } },
      { id: 'carta-edifici', type: 'fill', source: 'nomi', 'source-layer': 'building', minzoom: 14, layout: nascosto, paint: { 'fill-color': '#ddd4c6', 'fill-outline-color': '#cbbfae' } },
      strada('carta-strade-minori', 11, ['minor', 'service', 'track', 'path'], '#ffffff', z([11, 0.5, 16, 4])),
      strada('carta-strade', 5, ['motorway', 'trunk', 'primary', 'secondary', 'tertiary'],
        ['match', ['get', 'class'], ['motorway', 'trunk'], '#f6c27a', '#ffffff'], z([5, 0.4, 10, 1.4, 16, 8])),
      { id: 'carta-traghetti', type: 'line', source: 'nomi', 'source-layer': 'transportation', minzoom: 6, filter: classe(['ferry']),
        layout: nascosto, paint: { 'line-color': '#5c8fb3', 'line-opacity': 0.45, 'line-width': 0.8, 'line-dasharray': [3, 3] } }
    ];
  }
  var STRATI_CARTA = stratiCarta().map(function (l) { return l.id; });
  function stratiNomi() {
    var ALONE = 'rgba(8, 14, 24, .85)';
    function z(a) { return ['interpolate', ['linear'], ['zoom']].concat(a); }
    function classe(elenco) { return ['in', ['get', 'class'], ['literal', elenco]]; }
    function confine(livelli) {
      return ['all', ['in', ['get', 'admin_level'], ['literal', livelli]], ['!=', ['get', 'maritime'], 1]];
    }
    function scritta(id, strato, minzoom, filtro, layout, paint, maxzoom) {
      var l = { id: id, type: 'symbol', source: 'nomi', 'source-layer': strato, minzoom: minzoom, filter: filtro,
        layout: Object.assign({ 'text-field': nomeDoppio(), 'text-font': ['Noto Sans Regular'], 'text-size': 12,
          'text-max-width': 8, 'text-padding': 3, 'text-line-height': 1.15 }, layout),
        paint: Object.assign({ 'text-color': '#ffffff', 'text-halo-color': ALONE, 'text-halo-width': 1.4 }, paint) };
      if (maxzoom) l.maxzoom = maxzoom;
      return l;
    }
    function linea(id, strato, minzoom, filtro, paint) {
      return { id: id, type: 'line', source: 'nomi', 'source-layer': strato, minzoom: minzoom, filter: filtro,
        layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: paint };
    }
    var PUNTO = ['==', ['geometry-type'], 'Point'];
    return [
      linea('ov-fiumi', 'waterway', 6, classe(['river', 'canal']),
        { 'line-color': '#8fd0ff', 'line-opacity': 0.5, 'line-width': z([6, 0.5, 10, 1.4, 14, 3]) }),
      linea('ov-torrenti', 'waterway', 11, classe(['stream']),
        { 'line-color': '#8fd0ff', 'line-opacity': 0.4, 'line-width': z([11, 0.4, 15, 1.4]) }),
      linea('ov-strade-minori', 'transportation', 12, classe(['secondary', 'tertiary', 'minor']),
        { 'line-color': '#ffffff', 'line-opacity': 0.22, 'line-width': z([12, 0.4, 16, 2]) }),
      linea('ov-strade', 'transportation', 8, classe(['motorway', 'trunk', 'primary']),
        { 'line-color': '#fff3d6', 'line-opacity': 0.4, 'line-width': z([8, 0.4, 12, 1.3, 16, 3]) }),
      linea('ov-confini-comuni', 'boundary', 10, confine([6, 7, 8]),
        { 'line-color': '#ffffff', 'line-opacity': 0.5, 'line-width': 0.8, 'line-dasharray': [2, 2] }),
      linea('ov-confini-regioni', 'boundary', 3, confine([3, 4]),
        { 'line-color': '#ffe9a8', 'line-opacity': 0.75, 'line-width': z([3, 0.5, 8, 1.5, 12, 2]), 'line-dasharray': [4, 2] }),
      linea('ov-confini-stati', 'boundary', 0, confine([2]),
        { 'line-color': '#ffffff', 'line-opacity': 0.9, 'line-width': z([1, 0.6, 6, 1.7, 10, 2.6]) }),
      scritta('ov-nomi-fiumi', 'waterway', 8, classe(['river', 'canal', 'stream']),
        { 'symbol-placement': 'line', 'text-font': ['Noto Sans Italic'], 'text-size': z([8, 10.5, 14, 13]), 'symbol-spacing': 350 },
        { 'text-color': '#c6e6ff' }),
      scritta('ov-nomi-acque', 'water_name', 3, PUNTO,
        { 'text-font': ['Noto Sans Italic'], 'text-size': z([3, 10.5, 10, 13]) }, { 'text-color': '#c6e6ff' }),
      scritta('ov-monti', 'mountain_peak', 7, ['has', 'name'],
        { 'text-field': testoMonti(),
          'text-size': 10.5, 'symbol-sort-key': ['get', 'rank'] },
        { 'text-color': '#f6e4c0' }),
      scritta('ov-frazioni', 'place', 11.5, classe(['hamlet', 'suburb', 'quarter', 'neighbourhood', 'isolated_dwelling']),
        { 'text-size': 11, 'symbol-sort-key': ['get', 'rank'] }, { 'text-color': '#e9eef5' }),
      scritta('ov-regioni', 'place', 4.5, classe(['state', 'province']),
        { 'text-size': z([4.5, 10, 8, 13]), 'text-transform': 'uppercase', 'text-letter-spacing': 0.12,
          'symbol-sort-key': ['get', 'rank'] }, { 'text-color': '#ffe9a8' }, 9),
      scritta('ov-paesi', 'place', 9, classe(['village']),
        { 'text-size': z([9, 10.5, 14, 13.5]), 'symbol-sort-key': ['get', 'rank'] }, {}),
      scritta('ov-cittadine', 'place', 6.5, classe(['town']),
        { 'text-size': z([6.5, 10.5, 12, 15]), 'symbol-sort-key': ['get', 'rank'] }, {}),
      scritta('ov-citta', 'place', 3.5, classe(['city']),
        { 'text-font': ['Noto Sans Bold'], 'text-size': z([3.5, 10.5, 8, 15, 13, 20]), 'symbol-sort-key': ['get', 'rank'] }, {}),
      scritta('ov-stati', 'place', 1.4, ['all', classe(['country']), ['!', ['in', ['coalesce', ['get', 'iso_a2'], ''], ['literal', ['VA', 'SM', 'MC', 'LI', 'AD']]]]],
        { 'text-font': ['Noto Sans Bold'], 'text-size': z([1.4, 10, 5, 17]), 'symbol-sort-key': ['get', 'rank'] }, {}, 7.5)
    ];
  }
  var nomiAccesi = true, sfondoSatellite = true;
  var STRATI_NOMI = stratiNomi().map(function (l) { return l.id; });
  /* i colori di partenza (pensati per il satellite), per rimetterli quando si torna dalla carta */
  var COLORI_SAT = {};
  stratiNomi().forEach(function (l) { COLORI_SAT[l.id] = l.paint; });
  /* sulla carta chiara: testi scuri con alone chiaro, confini viola come nelle carte stampate */
  var COLORI_CARTA = {
    'ov-nomi-fiumi': '#2f6f99', 'ov-nomi-acque': '#2f6f99', 'ov-monti': '#6b4a1c', 'ov-regioni': '#7a5a1c', 'ov-frazioni': '#3a4752',
    'ov-confini-stati': '#7d6a8c', 'ov-confini-regioni': '#a99bb4', 'ov-confini-comuni': '#b9afc2', 'ov-fiumi': '#6fa9d4', 'ov-torrenti': '#6fa9d4'
  };
  function coloriNomi(chiaro) {
    STRATI_NOMI.forEach(function (id) {
      var l = mappa.getLayer(id);
      if (!l) return;
      var p = COLORI_SAT[id];
      if (l.type === 'symbol') {
        mappa.setPaintProperty(id, 'text-color', chiaro ? (COLORI_CARTA[id] || '#1b2a36') : p['text-color']);
        mappa.setPaintProperty(id, 'text-halo-color', chiaro ? 'rgba(255, 255, 255, .9)' : p['text-halo-color']);
      } else mappa.setPaintProperty(id, 'line-color', chiaro && COLORI_CARTA[id] ? COLORI_CARTA[id] : p['line-color']);
    });
  }

  /* ---------- Mappa ---------- */
  var mappa;
  var OSM_LINK = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
  /* I crediti delle fonti della mappa, nella lingua dell'app (riscritti da applicaLingua quando la lingua cambia). */
  function crediti() {
    return {
      /* parole chieste dalla fonte, da non accorciare né tradurre (livello s2cloudless_3857 = annata 2016, CC BY 4.0): https://cloudless.eox.at/license-non-commercial */
      sat: tr('Satellite: {fonte}', { fonte: '<a href="https://cloudless.eox.at" target="_blank" rel="noopener">EOxCloudless</a> by <a href="https://eox.at" target="_blank" rel="noopener">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2016), CC BY 4.0' }),
      vicino: tr('Immagini ravvicinate: Esri, Maxar, Earthstar Geographics'),
      nomi: tr('Nomi, confini, fiumi e ricerca dei luoghi: © {fonte} (OpenFreeMap, Nominatim)', { fonte: OSM_LINK }),
      rilievo: tr('Rilievi: Mapzen / AWS Terrain Tiles · siti: Wikidata e OpenStreetMap · testi e foto: Wikipedia (CC BY-SA)'),
      strade: tr('Strade romane: {fonte} (de Soto, Pažout, Brughmans et al. 2025, CC BY 4.0)',
        { fonte: '<a href="https://itiner-e.org" target="_blank" rel="noopener">Itiner-e</a>' }),
      confini: tr('Imperi e regni: {fonte} (Seshat; Bennett et al. 2025, CC BY 4.0), disegno semplificato',
        { fonte: '<a href="https://github.com/Seshat-Global-History-Databank/cliopatria" target="_blank" rel="noopener">Cliopatria</a>' })
    };
  }
  var CREDITI = crediti();
  /* I crediti della mappa sono dovuti per licenza e devono leggersi (stile.css li tiene nello spazio libero). Si misura subito dopo la
     nascita della mappa, non al suo «load»: col Mac o il telefono lenti il «load» arriva dopo molti secondi, e intanto la striscia delle
     foto copriva i crediti e sul telefono la scheda li nascondeva (collaudo d'apertura del Metodo, 28/12/2026).
     --crediti = altezza della riga dei crediti in basso (aperta o chiusa): la striscia delle foto sta sempre sopra di lei;
     --galleria = altezza della striscia delle foto: il suggerimento sul telefono sta sopra di lei anche col testo grande;
     --sotto = altezza della scheda quando sul telefono sale dal basso: i crediti stanno sopra di lei, come nel modello. */
  function spazioCrediti() {
    var angolo = document.querySelector('.maplibregl-ctrl-bottom-right');
    function altezzaCrediti() {
      var h = angolo ? Math.ceil(angolo.getBoundingClientRect().height) : 0, g = $('galleria');
      document.documentElement.style.setProperty('--crediti', Math.max(h, 20) + 'px');
      document.documentElement.style.setProperty('--galleria', (g && !g.hidden ? Math.ceil(g.getBoundingClientRect().height) : 0) + 'px');
    }
    function altezzaScheda() {
      var s = $('scheda');
      document.documentElement.style.setProperty('--sotto', TELEFONO.matches && s && !s.hidden ? Math.ceil(s.getBoundingClientRect().height) + 'px' : '0px');
    }
    altezzaCrediti(); altezzaScheda();
    if (typeof ResizeObserver !== 'undefined') {
      var guarda = new ResizeObserver(altezzaCrediti);
      if (angolo) guarda.observe(angolo);
      if ($('galleria')) guarda.observe($('galleria'));
      new ResizeObserver(altezzaScheda).observe($('scheda'));
    }
    if (TELEFONO.addEventListener) TELEFONO.addEventListener('change', altezzaScheda);
  }
  /* Le scritte dei bottoni della mappa nella lingua dell'app (altrimenti MapLibre le scrive sempre in inglese). */
  function scritteMappa() {
    return {
      'NavigationControl.ZoomIn': tr('Avvicina'), 'NavigationControl.ZoomOut': tr('Allontana'),
      'NavigationControl.ResetBearing': tr('Trascina per ruotare la mappa, tocca per rimettere il nord in alto'),
      'AttributionControl.ToggleAttribution': tr('Mostra o nascondi i crediti della mappa'), 'Popup.Close': tr('Chiudi'),
      'Map.Title': tr('Mappa')
    };
  }
  /* Quando la lingua cambia, MapLibre non riscrive da sé crediti e bottoni: lo fa questa funzione. Si richiama anche quando
     una fonte finisce di caricarsi, perché in quel momento MapLibre rimette il credito scritto alla partenza. */
  function mappaNellaLingua() {
    if (!mappa || !mappa.getSource) return;
    /* prima i nomi comuni dei comandi (testo.js, pezzo comune), poi quelli più precisi dell'Atlante qui sotto */
    if (typeof Testo !== 'undefined') Testo.comandiMappa($('mappa'), tr);
    var c = crediti(), cambiato = false;
    Object.keys(c).forEach(function (id) {
      var fonte = mappa.getSource(id);
      if (fonte && fonte.attribution !== c[id]) { fonte.attribution = c[id]; cambiato = true; }
    });
    if (cambiato) { try { mappa.fire('styledata', { dataType: 'style' }); } catch (e) {} }
    var s = scritteMappa();
    try { if (mappa._locale) Object.keys(s).forEach(function (k) { mappa._locale[k] = s[k]; }); } catch (e) {}   // per i fumetti nuovi
    [['.maplibregl-ctrl-zoom-in', 'NavigationControl.ZoomIn'], ['.maplibregl-ctrl-zoom-out', 'NavigationControl.ZoomOut'],
      ['.maplibregl-ctrl-compass', 'NavigationControl.ResetBearing'], ['.maplibregl-ctrl-attrib-button', 'AttributionControl.ToggleAttribution']]
      .forEach(function (x) {
        var b = document.querySelector(x[0]);
        if (b) { b.title = s[x[1]]; b.setAttribute('aria-label', s[x[1]]); }
      });
    var tela = mappa.getCanvas && mappa.getCanvas();
    if (tela) tela.setAttribute('aria-label', s['Map.Title']);
    /* i nomi degli imperi nella lingua nuova: solo se la lingua è cambiata davvero. Questa funzione parte anche a ogni
       «metadata» di una fonte, e un setData dei confini ne manda uno: senza questo controllo si ridisegnerebbero all'infinito */
    if (confiniAccesi && linguaConfini && linguaConfini !== L.attuale()) { disegnaConfini(); scriviAnnoConfini(); }
  }
  /* i gruppi di lettere già composti (blocchi indiani e area privata dell'Unicode) vengono da lib/glifi/, in un solo stile Noto */
  var BLOCCHI_COMPOSTI = [63488, 63232, 62976, 62720, 62464, 62208, 61952, 61696, 61440, 61184, 60928, 60672, 60416, 60160, 59904,
    59648, 59392, 59136, 58880, 58624, 58368, 58112, 57856, 57600, 3072, 2816, 2560, 2304, 10240, 10752];
  function glifiComposti(url, tipo) {
    if (tipo !== 'Glyphs') return undefined;
    var m = /(\d+)-(\d+)\.pbf$/.exec(url);
    if (m && BLOCCHI_COMPOSTI.indexOf(+m[1]) >= 0) return { url: new URL('lib/glifi/' + m[1] + '-' + m[2] + '.pbf', location.href).href };
    return undefined;
  }
  /* unisce le lettere dei nomi originali: arabo ed ebraico da destra, scritture indiane, birmano e khmer con i gruppi già composti
     (lib/scritture.js, composto da strumenti/scritture.py). Non è «pigro» (false): le lettere indiane da sole non lo farebbero partire.
     Pesa mezzo megabyte: parte quando la mappa ha finito di disegnarsi la prima volta (o dopo 6 secondi), così non rallenta
     l'apertura; quando arriva, MapLibre ridisegna da solo i nomi già sulla mappa. */
  var scrittureChieste = false;
  function caricaScritture() {
    if (scrittureChieste || !window.maplibregl) return;
    scrittureChieste = true;
    /* «requested»: la mappa ha già incontrato nomi arabi o ebraici e aspetta il componente (va dato lo stesso) */
    var stato = maplibregl.getRTLTextPluginStatus();
    if (stato !== 'unavailable' && stato !== 'requested') return;
    try {
      var attesa = maplibregl.setRTLTextPlugin(new URL('lib/scritture.js', location.href).href, false);
      if (attesa && attesa.catch) attesa.catch(function () {});
    } catch (e) {}
  }
  setTimeout(caricaScritture, 6000);
  try {
    mappa = new maplibregl.Map({
      container: 'mappa',
      transformRequest: glifiComposti,
      style: {
        version: 8,
        projection: { type: 'globe' },
        sources: {
          sat: {
            type: 'raster', tileSize: 256, maxzoom: 14,
            tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],
            attribution: CREDITI.sat
          },
          vicino: {
            type: 'raster', tileSize: 256, maxzoom: 18,
            tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
            attribution: CREDITI.vicino
          },
          nomi: {
            type: 'vector', url: 'https://tiles.openfreemap.org/planet',
            attribution: CREDITI.nomi
          },
          rilievo: {
            type: 'raster-dem', tileSize: 256, maxzoom: 12, encoding: 'terrarium',
            tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
            attribution: CREDITI.rilievo
          }
        },
        glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
        layers: [
          { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-saturation': 0.12, 'raster-contrast': 0.08 } },
          { id: 'sat-vicino', type: 'raster', source: 'vicino', minzoom: 12.5 },
        ].concat(stratiCarta()).concat(stratiNomi()),
        sky: {
          'sky-color': '#0b1a33', 'horizon-color': '#9cc4ff', 'fog-color': '#cfe3ff', 'sky-horizon-blend': 0.6,
          'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.4,
          'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0]
        }
      },
      center: [15, 28], zoom: TELEFONO.matches ? 0.9 : 1.7, minZoom: 0.5, maxZoom: 17, maxPitch: 75,
      attributionControl: { compact: true },
      locale: scritteMappa()
    });
    /* da lontano nord in alto e niente inclinazione, anche con due dita sul pad, Ctrl o il tasto destro (COMPITO-GLOBO del Metodo, 26/12/2026);
       da vicino (zoom 9 e oltre) si inclina e si gira liberamente: la vista 3D del sito (zoom 11,6, inclinata 58) resta come prima */
    if (window.Globo) globoDritto = Globo.collega({ mappa: mappa, tr: tr });
    mappa.on('sourcedata', function (e) { if (e.sourceDataType === 'metadata') mappaNellaLingua(); });
    spazioCrediti();
  } catch (e) {
    $('mappa-errore').hidden = false;
    $('mappa-errore').textContent = tr('Questo dispositivo non riesce a disegnare la mappa 3D. L\'elenco e le schede funzionano lo stesso.');
  }

  function vuoto() { return { type: 'FeatureCollection', features: [] }; }
  function punto(s) {
    return {
      type: 'Feature', geometry: { type: 'Point', coordinates: [s.lon, s.lat] },
      properties: { id: s.id, nome: s.nome, colore: A.epocaDi(s.anno).colore, unesco: s.unesco ? 1 : 0, noto: !s.curato && sogliaNoti && s.fama >= sogliaNoti ? 1 : 0 }
    };
  }

  /* il numero dei gruppi, scritto come si usa nella lingua scelta (1.234, 1,234, 1 234) */
  function numeroGruppi() { return ['number-format', ['get', 'point_count'], { locale: L.locale() }]; }

  function preparaStrati() {
    mappa.addSource('mondo', { type: 'geojson', data: vuoto() });
    /* i siti meno noti: da lontano stanno in gruppi col numero, avvicinando tornano uno per uno */
    mappa.addSource('mondo2', { type: 'geojson', data: vuoto(), cluster: true, clusterMaxZoom: GRUPPI_FINO_A, clusterRadius: 44, clusterMinPoints: 3 });
    mappa.addSource('curati', { type: 'geojson', data: vuoto() });
    mappa.addSource('zona', { type: 'geojson', data: vuoto() });
    mappa.addSource('scelto', { type: 'geojson', data: vuoto() });
    mappa.addSource('omonimi', { type: 'geojson', data: vuoto() });
    mappa.addSource('densita', { type: 'geojson', data: vuoto() });
    mappa.addSource('miei', { type: 'geojson', data: vuoto() });
    mappa.addLayer({
      id: 'zona', type: 'circle', source: 'zona', minzoom: ZOOM_ZONA - 0.5,
      paint: {
        'circle-radius': ['case', ['get', 'info'], 5.5, 4], 'circle-color': ['case', ['get', 'info'], '#3b4048', '#9299a3'],
        'circle-stroke-color': '#fff', 'circle-stroke-width': 1.2
      }
    });
    /* mappa di densità: da lontano mostra dove i siti sono più fitti; avvicinando sfuma e tornano i punti */
    mappa.addLayer({
      id: 'densita', type: 'heatmap', source: 'densita', maxzoom: 7, layout: { visibility: 'none' },
      paint: {
        'heatmap-weight': 1,
        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.035, 2, 0.075, 4, 0.28, 6, 0.8],
        'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 4, 2, 8, 4, 15, 6, 26],
        'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,0,0,0)', 0.12, 'rgba(255,224,130,.5)',
          0.35, 'rgba(255,167,38,.72)', 0.65, 'rgba(230,74,25,.85)', 1, 'rgba(183,28,28,.92)'],
        'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 5, 0.92, 7, 0]
      }
    });
    mappa.addLayer({
      id: 'alone', type: 'circle', source: 'curati',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 9, 4, 13, 8, 18, 12, 22],
        'circle-color': ['get', 'colore'], 'circle-opacity': 0.28, 'circle-blur': 0.9
      }
    });
    /* I siti meno noti compaiono solo avvicinando: da lontano sarebbero migliaia di punti uno sull'altro
       e rallenterebbero la mappa, soprattutto sui telefoni. */
    var GRANDE = ['case', ['==', ['get', 'noto'], 1], 1.55, ['==', ['get', 'unesco'], 1], 1.3, 1];
    var BORDO = ['case', ['==', ['get', 'unesco'], 1], 2, 1];
    var pittura = {
      /* i siti più noti sono un po' più grandi; quelli Patrimonio UNESCO hanno il bordo dorato */
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, ['*', GRANDE, 2.2], 4, ['*', GRANDE, 3.6], 8, ['*', GRANDE, 6], 12, ['*', GRANDE, 8]],
      'circle-color': ['get', 'colore'], 'circle-stroke-color': ['case', ['==', ['get', 'unesco'], 1], ORO, '#fff'],
      'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 1, ['*', BORDO, 0.4], 6, ['*', BORDO, 1.2]]
    };
    /* gruppi col numero: sotto i siti più noti, che da lontano restano punti colorati per epoca */
    mappa.addLayer({
      id: 'gruppi', type: 'circle', source: 'mondo2', filter: ['has', 'point_count'], maxzoom: GRUPPI_FINO_A + 1,
      paint: {
        'circle-color': 'rgba(122, 83, 32, .8)', 'circle-stroke-color': '#ffe3a3', 'circle-stroke-width': 1.4,
        'circle-radius': ['step', ['get', 'point_count'], 11, 50, 14, 500, 18, 5000, 23]
      }
    });
    mappa.addLayer({ id: 'mondo2', type: 'circle', source: 'mondo2', minzoom: ZOOM_TUTTI, filter: ['!', ['has', 'point_count']], paint: pittura });
    mappa.addLayer({ id: 'mondo', type: 'circle', source: 'mondo', paint: pittura });
    mappa.addLayer({
      id: 'gruppi-numero', type: 'symbol', source: 'mondo2', filter: ['has', 'point_count'], maxzoom: GRUPPI_FINO_A + 1,
      layout: { 'text-field': numeroGruppi(), 'text-font': ['Noto Sans Regular'], 'text-size': 11, 'text-allow-overlap': true, 'text-ignore-placement': true },
      paint: { 'text-color': '#fffaf0', 'text-halo-color': 'rgba(42, 36, 32, .6)', 'text-halo-width': 1 }
    });
    mappa.addLayer({
      id: 'curati', type: 'circle', source: 'curati',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 4.5, 4, 6.5, 8, 9, 12, 11],
        'circle-color': ['get', 'colore'], 'circle-stroke-color': ['case', ['==', ['get', 'unesco'], 1], ORO, '#fff'],
        'circle-stroke-width': ['case', ['==', ['get', 'unesco'], 1], 2.6, 2]
      }
    });
    /* i miei luoghi: anello rosa per i preferiti, azzurro per quelli dove sono stato */
    mappa.addLayer({
      id: 'miei', type: 'circle', source: 'miei',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 6, 6, 10, 12, 13], 'circle-color': 'rgba(0,0,0,0)',
        'circle-stroke-color': ['case', ['==', ['get', 'visto'], 1], '#7ad1ff', '#ff7ab6'], 'circle-stroke-width': 2.4
      }
    });
    /* gli altri luoghi trovati dall'ultima ricerca per nome: anello dorato, per distinguerli dai siti vicini */
    mappa.addLayer({
      id: 'omonimi-alone', type: 'circle', source: 'omonimi',
      paint: { 'circle-radius': 15, 'circle-color': 'rgba(255, 209, 102, .35)', 'circle-stroke-color': '#ffd166', 'circle-stroke-width': 2.5 }
    });
    mappa.addLayer({
      id: 'omonimi', type: 'circle', source: 'omonimi',
      paint: { 'circle-radius': 8.5, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 2.5 }
    });
    mappa.addLayer({
      id: 'scelto', type: 'circle', source: 'scelto',
      paint: {
        'circle-radius': 15, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#ffd166', 'circle-stroke-width': 3.5
      }
    });

    var fumetto = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 14, className: 'fumetto', maxWidth: '240px' });
    var sottoIlMouse = null;
    ['curati', 'mondo', 'mondo2', 'zona'].forEach(function (strato) {
      mappa.on('mousemove', strato, function (e) {
        if (giochi && giochi.inCaccia()) { fumetto.remove(); sottoIlMouse = null; return; }   // il nome svelerebbe la risposta
        mappa.getCanvas().style.cursor = 'pointer';
        var f = e.features[0];
        if (sottoIlMouse === f.properties.id) return;
        sottoIlMouse = f.properties.id;
        var s = strato === 'zona' ? null : perId[f.properties.id];
        fumetto.setLngLat(f.geometry.coordinates.slice())
          .setDOMContent(cartolina(s, f.properties.nome)).addTo(mappa);
      });
      mappa.on('mouseleave', strato, function () {
        mappa.getCanvas().style.cursor = '';
        sottoIlMouse = null;
        fumetto.remove();
      });
    });
    /* passando su un gruppo: quanti siti ci sono; un punto sopra il gruppo vince (ha già la sua cartolina) */
    mappa.on('mousemove', 'gruppi', function (e) {
      if (giochi && giochi.inCaccia()) return;
      if (mappa.queryRenderedFeatures(e.point, { layers: ['curati', 'mondo', 'mondo2'] }).length) return;
      mappa.getCanvas().style.cursor = 'pointer';
      var f = e.features[0], chiave = 'gruppo-' + f.properties.cluster_id;
      if (sottoIlMouse === chiave) return;
      sottoIlMouse = chiave;
      var box = document.createElement('div');
      box.className = 'cartolina cartolina-gruppo';
      box.textContent = tr('Qui ci sono altri {n} siti: tocca per avvicinarti', { n: L.numero(f.properties.point_count) });
      fumetto.setLngLat(f.geometry.coordinates.slice()).setDOMContent(box).addTo(mappa);
    });
    mappa.on('mouseleave', 'gruppi', function () {
      mappa.getCanvas().style.cursor = '';
      sottoIlMouse = null;
      fumetto.remove();
    });
    /* toccando un gruppo la mappa si avvicina fin dove il gruppo si apre */
    function apriGruppo(f) {
      fumetto.remove();
      var centro = f.geometry.coordinates.slice();
      Promise.resolve(mappa.getSource('mondo2').getClusterExpansionZoom(f.properties.cluster_id)).then(function (z) {
        mappa.easeTo({ center: centro, zoom: Math.max(z, ZOOM_TUTTI + 0.4), duration: 700 });
      }).catch(function () { mappa.easeTo({ center: centro, zoom: mappa.getZoom() + 2, duration: 700 }); });
    }
    ['mousedown', 'wheel', 'touchstart', 'dragstart'].forEach(function (ev) { mappa.on(ev, fermaGiro); });
    /* Se i rilievi 3D danno problemi su questo dispositivo, li spengo e l'atlante continua a funzionare.
       Un solo pezzo che non arriva (rete lenta per un attimo) non basta: servono più errori in poco tempo. */
    var erroriRilievo = [];
    mappa.on('error', function (e) {
      if (!rilieviAccesi || !e || e.sourceId !== 'rilievo') return;
      var ora = Date.now();
      erroriRilievo = erroriRilievo.filter(function (t) { return ora - t < 30000; });
      erroriRilievo.push(ora);
      if (erroriRilievo.length >= 5) { erroriRilievo = []; impostaRilievi(false); }
    });
    avviaGiro();
    setInterval(function () {
      if (!sceltoAttivo || pocoMovimento || document.hidden) return;
      battito = (battito + 1) % 20;
      if (mappa.getLayer('scelto')) mappa.setPaintProperty('scelto', 'circle-radius', 14 + Math.abs(10 - battito) * 0.6);
    }, 90);
    mappa.on('click', function (e) {
      if (giochi && giochi.inCaccia()) return;   // nella caccia sul globo il tocco è del gioco: niente schede, gruppi o fumetti
      var trovati = mappa.queryRenderedFeatures(
        [[e.point.x - 5, e.point.y - 5], [e.point.x + 5, e.point.y + 5]], { layers: ['curati', 'mondo', 'mondo2', 'zona'] });
      if (pila) pila.remove();
      if (!trovati.length) {
        var gruppo = mappa.queryRenderedFeatures([[e.point.x - 3, e.point.y - 3], [e.point.x + 3, e.point.y + 3]], { layers: ['gruppi'] });
        if (gruppo.length) { apriGruppo(gruppo[0]); return; }
        if (!mostraStrada(e)) mostraConfine(e);
        return;
      }
      if (fumettoStrada) fumettoStrada.remove();
      if (fumettoConfine) fumettoConfine.remove();
      var f = trovati[0];
      /* più luoghi nello stesso identico punto (le 235 tombe di Tebe, i siti macedoni segnati al centro del villaggio):
         toccando si apriva solo il primo e gli altri restavano irraggiungibili dalla mappa. Ora si sceglie da un elenco. */
      var stessi = luoghiNelPunto(trovati, f);
      if (stessi.length > 1) { mostraPila(stessi, f.geometry.coordinates); return; }
      if (f.layer.id === 'zona') {
        var m = zonaPerId[f.properties.id];
        if (m) { evidenzia(m); apriSchedaZona(m); portaInVista(m); }
      } else if (perId[f.properties.id]) {
        apriSito(perId[f.properties.id], false);
        portaInVista(perId[f.properties.id]);
      }
    });
    /* il globo che gira da solo manda un «moveend» a ogni fotogramma: quelli non contano (segno «giro») */
    mappa.on('moveend', function (e) { if (!(e && e.giro)) caricaZona(); });
    mappa.on('moveend', function (e) { if (!(e && e.giro) && $('solo-vista').checked) disegnaElenco(); });
    /* i nomi dei luoghi sopra i punti, così non restano coperti; sotto i nomi e i segni propri dell'atlante */
    mappa.getStyle().layers.map(function (x) { return x.id; }).filter(function (id) { return STRATI_NOMI.indexOf(id) >= 0; }).forEach(function (id) { var l = mappa.getLayer(id); if (l && l.type === 'symbol' && mappa.getLayer('omonimi-alone')) mappa.moveLayer(id, 'omonimi-alone'); });
    pronta = true;
    linguaNomi();   // i nomi nella lingua di adesso: può essere stata scelta dopo che la mappa è nata (COMPITO-LINGUE)
    /* ora gli strati ci sono: eseguo ciò che era in attesa (dopo il resto della preparazione) */
    setTimeout(function () { inAttesaMappa.splice(0).forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }, 0);
    aggiorna();
    caricaZona();
    /* Se l'indirizzo ricorda un sito (per esempio dopo aver ricaricato la pagina), riapro la sua scheda. */
    /* I dati possono arrivare dopo la mappa: riprovo per qualche secondo finché il sito è in elenco. */
    var ricordato = '';
    try { ricordato = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
    if (ricordato === 'insegnanti') { if ($('scheda').getAttribute('data-sito') !== 'insegnanti') apriInsegnanti(); }
    else if (ricordato === 'famiglie') { if ($('scheda').getAttribute('data-sito') !== 'famiglie') apriFoglio(); }
    else if (ricordato === 'scoperte') { if ($('scheda').getAttribute('data-sito') !== 'scoperte') apriScoperte(); }
    else if (ricordato) {
      var giri = 0, attesa = setInterval(function () {
        if (perId[ricordato]) { clearInterval(attesa); if ($('scheda').hidden) apriSito(perId[ricordato], true); }
        else if (++giri > 60) clearInterval(attesa);
      }, 250);
    }
  }

  /* Piccola anteprima che compare passando sopra un sito: foto, nome, luogo e data. */
  function cartolina(s, nome) {
    var box = document.createElement('div');
    box.className = 'cartolina';
    var testo = document.createElement('div');
    testo.className = 'cartolina-testo';
    var titolo = document.createElement('strong');
    titolo.textContent = s ? nomeDi(s) : nome;
    testo.appendChild(titolo);
    if (s) {
      var sotto = document.createElement('span');
      sotto.textContent = [altroNome(s), L.nome(s.paese), quandoDi(s) || L.nome(s.tipo)]
        .filter(Boolean).join(' · ');
      testo.appendChild(sotto);
      var invito = document.createElement('em');
      invito.textContent = tr('Clicca per aprire la scheda');
      testo.appendChild(invito);
      fotoDi(s).then(function (indirizzo) {
        if (!indirizzo || !box.isConnected) return;
        var img = new Image();
        img.alt = '';
        img.onload = function () { box.insertBefore(img, testo); };
        img.src = indirizzo;
      });
    }
    box.appendChild(testo);
    return box;
  }

  /* Solo fotografie vere di Wikimedia: niente bandiere, stemmi, loghi o cartine. */
  function fotoSicura(u) {
    u = u || '';
    if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(u)) return '';
    /* «logo» solo come parola a sé: «Archeologo_Portugues» e «Glogow» sono fotografie vere */
    return /flag_of|bandera|bandiera|drapeau|coat_of_arms|stemma|escudo|blason|wappen|gonfalone|(^|[^a-z])logo([^a-z]|$)|locator|location_map|_map[_.]|\.svg/i.test(u) ? '' : u;
  }
  function fotoDi(s) {
    if (s.curato) return Promise.resolve(fotoSicura(s.foto));
    return dettaglio(s).then(function (d) { return fotoSicura(d && d.foto); });
  }

  /* Il globo gira lentamente finché non lo tocchi. */
  var giro = null, battito = 0;
  var pocoMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function avviaGiro() {
    if (pocoMovimento || giro) return;
    var prima = 0;
    function passo(ora) {
      if (!giro) return;
      giro = requestAnimationFrame(passo);
      var dt = prima ? Math.min(ora - prima, 100) : 16;
      prima = ora;
      if (mappa.getZoom() > 3.2 || mappa.isMoving()) return;
      var c = mappa.getCenter();
      mappa.jumpTo({ center: [c.lng + dt * 0.0024, c.lat] }, { giro: true });
    }
    giro = requestAnimationFrame(passo);
  }
  function fermaGiro() {
    if (giro) { cancelAnimationFrame(giro); giro = null; }
    var s = $('suggerimento');
    if (s && !s.classList.contains('via')) { s.classList.add('via'); setTimeout(function () { s.hidden = true; }, 600); }
  }

  var rilieviAccesi = false;
  function impostaRilievi(accesi) {
    rilieviAccesi = accesi;
    $('rilievi').setAttribute('aria-pressed', String(accesi));
    quandoPronta(function () {
      try { mappa.setTerrain(rilieviAccesi ? { source: 'rilievo', exaggeration: 1.3 } : null); }
      catch (e) { rilieviAccesi = false; $('rilievi').setAttribute('aria-pressed', 'false'); }
    });
  }

  var inAttesaMappa = [];
  /* I comandi premuti mentre la mappa si sta ancora caricando vengono eseguiti appena è pronta. */
  function quandoPronta(azione) {
    if (!mappa) return;
    if (pronta) azione(); else inAttesaMappa.push(azione);
  }

  function impostaSfondo(satellite) {
    $('sfondo-sat').setAttribute('aria-pressed', String(satellite));
    $('sfondo-carta').setAttribute('aria-pressed', String(!satellite));
    quandoPronta(function () {
      if (!mappa.getLayer('sat')) return;
      mappa.setLayoutProperty('sat', 'visibility', satellite ? 'visible' : 'none');
      mappa.setLayoutProperty('sat-vicino', 'visibility', satellite ? 'visible' : 'none');
      STRATI_CARTA.forEach(function (id) { if (mappa.getLayer(id)) mappa.setLayoutProperty(id, 'visibility', satellite ? 'none' : 'visible'); });
      coloriNomi(!satellite);
    });
    sfondoSatellite = satellite;
    impostaNomi(nomiAccesi);
    linguaNomi();   // il nome originale sotto cambia colore con lo sfondo
  }

  /* Nomi di città e paesi, confini, fiumi e monti sopra satellite e carta: si accendono e si spengono con un bottone.
     Le strade disegnate sopra il satellite sulla carta non servono: la carta ha le sue. */
  function impostaNomi(accesi) {
    nomiAccesi = accesi;
    $('etichette').setAttribute('aria-pressed', String(accesi));
    quandoPronta(function () {
      STRATI_NOMI.forEach(function (id) {
        var strada = id === 'ov-strade' || id === 'ov-strade-minori';
        if (mappa.getLayer(id)) mappa.setLayoutProperty(id, 'visibility', accesi && (sfondoSatellite || !strada) ? 'visible' : 'none');
      });
    });
  }
  /* I nomi seguono la lingua dell'app (dove la carta del mondo li ha in quella lingua). */
  function linguaNomi() {
    quandoPronta(function () {
      STRATI_NOMI.forEach(function (id) {
        var l = mappa.getLayer(id);
        if (!l || l.type !== 'symbol') return;
        mappa.setLayoutProperty(id, 'text-field', id === 'ov-monti' ? testoMonti() : nomeDoppio());
      });
    });
  }

  /* Lascia libero lo spazio coperto dalla scheda, così il sito resta visibile accanto. */
  /* Sposta dolcemente la mappa perché il sito scelto resti nella parte non coperta dalla scheda. */
  function portaInVista(s) {
    if (!mappa) return;
    mappa.easeTo({ center: [s.lon, s.lat], padding: margini(), duration: pocoMovimento ? 0 : 700 });
  }

  function margini() {
    var largo = !TELEFONO.matches;
    return { top: 0, left: 0, right: largo ? 420 : 0, bottom: largo ? 0 : Math.round(window.innerHeight * 0.5) };
  }

  /* Volo ravvicinato e inclinato sul sito, per vederlo dall'alto con i rilievi. */
  function voloRavvicinato(s) {
    fermaGiro();
    if (!rilieviAccesi) impostaRilievi(true);
    /* Non più vicino di così: sulle montagne molto alte la visuale finirebbe sotto il terreno. */
    mappa.flyTo({
      center: [s.lon, s.lat], zoom: 11.6, pitch: 58, bearing: (Math.round(s.lon * 7) % 90) - 45,
      padding: margini(), duration: pocoMovimento ? 0 : 5000, essential: true
    });
  }

  var sceltoAttivo = false;
  function evidenzia(s) {
    if (!pronta) return;
    sceltoAttivo = !!s;
    mappa.getSource('scelto').setData(s ? { type: 'FeatureCollection', features: [punto(s)] } : vuoto());
  }

  function impostaVista(globo) {
    $('vista-globo').setAttribute('aria-pressed', String(globo));
    $('vista-piana').setAttribute('aria-pressed', String(!globo));
    quandoPronta(function () { mappa.setProjection({ type: globo ? 'globe' : 'mercator' }); });
  }

  /* ---------- Filtri ed elenco ---------- */
  /* Categorie dei luoghi: archeologia, templi, castelli e fortezze, altri luoghi UNESCO. Ognuna si accende e si spegne. */
  /* ----- i miei luoghi: preferiti e visitati, salvati solo su questo apparecchio (nessun account) ----- */
  var miei = {};
  try { miei = JSON.parse(localStorage.getItem('atlante-miei') || '{}') || {}; } catch (e) { miei = {}; }
  if (typeof miei !== 'object' || Array.isArray(miei)) miei = {};
  /* le mie note sui siti (25/12/2026): solo su questo apparecchio, in «atlante-note», a parte da preferiti e visitati */
  var note = {};
  try { note = A.leggiNote(localStorage.getItem('atlante-note')); } catch (e) { note = {}; }
  function eMio(s, cosa) { return cosa === 'n' ? !!note[s.id] : !!((miei[s.id] || 0) & (cosa === 'v' ? 2 : 1)); }
  function oggi() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dataNota(d) {
    try { return new Date(d + 'T12:00:00').toLocaleDateString(L.attuale(), { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d; }
  }
  /* rende falso se il telefono non lascia salvare (memoria piena o navigazione privata) */
  function salvaNota(s, testo) {
    var cera = !!note[s.id];
    var c = A.scriviNota(note, s.id, testo, oggi());
    try { localStorage.setItem('atlante-note', JSON.stringify(note)); } catch (e) { return false; }
    if (c !== cera) { disegnaMiei(); if (filtri.miei === 'n') aggiorna(); }
    return true;
  }
  function segnaMio(s, cosa) {
    var v = (miei[s.id] || 0) ^ (cosa === 'v' ? 2 : 1);
    if (v) miei[s.id] = v; else delete miei[s.id];
    try { localStorage.setItem('atlante-miei', JSON.stringify(miei)); } catch (e) {}
    disegnaMiei(); disegnaPuntiMiei();
    if (filtri.miei) aggiorna();
  }
  function disegnaMiei() {
    var box = $('miei');
    box.innerHTML = '';
    [['p', '★', tr('Preferiti')], ['v', '✓', tr('Ci sono stato')], ['n', '✎', tr('Con una nota')]].forEach(function (x) {
      var n = siti.filter(function (s) { return eMio(s, x[0]); }).length;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip mio-' + x[0] + (filtri.miei === x[0] ? ' attivo' : '');
      b.setAttribute('aria-pressed', String(filtri.miei === x[0]));
      b.innerHTML = '<span class="segno" aria-hidden="true">' + x[1] + '</span>' + A.sicuro(x[2]) + ' <small>' + L.numero(n) + '</small>';
      b.addEventListener('click', function () {
        filtri.miei = filtri.miei === x[0] ? '' : x[0];
        disegnaMiei(); aggiorna();
      });
      box.appendChild(b);
    });
    $('miei-nota').hidden = Object.keys(miei).length > 0 || Object.keys(note).length > 0;
    scoperteSuiMiei();
  }
  /* una scoperta su un luogo salvato (preferito, visitato o con la nota) compare in «I miei luoghi», con il pallino finché non la si
     vede (idee del controllo totale, 30/12/2026: nessun servizio permette di «seguire» un sito). Tutto sul dispositivo. */
  function scoperteSuiMiei() {
    var box = $('miei-scoperte');
    var su = (scoperte || []).filter(function (v) { return perId[v.id] && (miei[v.id] || note[v.id]); });
    var visto = su.length ? scopertaVista() : '';
    box.hidden = !su.length;
    box.innerHTML = su.map(function (v) {
      var nuova = (v.aggiunta || '') > visto;
      return '<button type="button" class="bottone-largo chiaro scoperte-striscia' + (nuova ? ' con-novita' : '') + '" data-scoperta-mia="' + A.sicuro(v.id) + '">' +
        '<strong>🆕 ' + A.sicuro(tr('Scoperta recente su un tuo luogo')) + (nuova ? '<span class="nascosto"> (' + A.sicuro(tr('da vedere')) + ')</span>' : '') + '</strong>' +
        '<small>' + A.sicuro(nomeLetto(perId[v.id])) + ' · ' + A.sicuro(inLinguaDi(v.titolo)) + '</small></button>';
    }).join('');
    [].forEach.call(box.querySelectorAll('[data-scoperta-mia]'), function (b) {
      b.addEventListener('click', function () { var s = perId[b.getAttribute('data-scoperta-mia')]; if (s) apriSito(s, true); });
    });
    prossimiDaScoprire();
  }
  /* «Prossimi da scoprire» (idee del controllo totale, 30/12/2026, come la lista di Merlin): i 3 luoghi noti più vicini a quelli
     salvati, entro 300 km, che non sono già fra i miei. Solo luoghi con la scheda a mano, UNESCO o fra i più noti; mai i luoghi fragili. */
  function prossimiDaScoprire() {
    var box = $('miei-prossimi');
    var base = Object.keys(miei).concat(Object.keys(note)).map(function (id) { return perId[id]; })
      .filter(function (s) { return s && !s.zonaKm && isFinite(s.lat) && isFinite(s.lon); }).slice(-40);
    var scelti = base.length ? A.prossimiDa(base, siti.filter(function (s) {
      return !miei[s.id] && !note[s.id] && !(s.zonaKm > 0) && isFinite(s.lat) && (s.curato || s.unesco || (sogliaNoti && s.fama >= sogliaNoti));
    }), 3, 300) : [];
    box.hidden = !scelti.length;
    box.innerHTML = scelti.length ? '<h3>' + A.sicuro(tr('Prossimi da scoprire')) + '</h3><ul class="miei-prossimi-elenco">' + scelti.map(function (x) {
      return '<li><button type="button" class="bottone-testo" data-prossimo="' + A.sicuro(x.s.id) + '">' + (A.bandieraDi(x.s.paese, BANDIERE) ? bandierina(A.bandieraDi(x.s.paese, BANDIERE)) + ' ' : '') + A.sicuro(nomeDi(x.s)) + '</button> <small>' +
        A.sicuro(tr('a {km} km da {luogo}', { km: L.numero(Math.max(1, x.km)), luogo: nomeDi(x.da) })) + '</small></li>';
    }).join('') + '</ul>' : '';
    [].forEach.call(box.querySelectorAll('[data-prossimo]'), function (b) {
      b.addEventListener('click', function () { var s = perId[b.getAttribute('data-prossimo')]; if (s) apriSito(s, true); });
    });
  }
  /* la nota del sito nella scheda: si salva a ogni lettera, solo su questo apparecchio; vuota si cancella */
  /* la scheda aperta da un link si ridisegna una volta quando arrivano i nomi nelle altre lingue (circa un secondo dopo):
     chi sta già scrivendo la nota non deve perdere il riquadro aperto, il cursore e il messaggio (provato in prova_app_vera.py) */
  var notaInScrittura = null;
  function collegaNota(s) {
    var b = $('nota-mia'), box = $('nota-box'), campo = $('nota-testo'), stato = $('nota-stato');
    if (!b || !box || !campo) return;
    campo.value = note[s.id] ? note[s.id].t : '';
    if (note[s.id] && note[s.id].d) stato.textContent = tr('Scritta il {data}', { data: dataNota(note[s.id].d) });
    var w = notaInScrittura;
    if (w && w.id === s.id && Date.now() - w.t < 10000 && (!document.activeElement || document.activeElement === document.body)) {
      box.hidden = false;
      b.setAttribute('aria-expanded', 'true');
      if (w.stato) stato.textContent = w.stato;
      campo.focus();
      try { campo.setSelectionRange(Math.min(w.da, campo.value.length), Math.min(w.a, campo.value.length)); } catch (e) {}
    }
    function ricorda() { notaInScrittura = { id: s.id, da: campo.selectionStart, a: campo.selectionEnd, stato: stato.textContent, t: Date.now() }; }
    campo.addEventListener('focus', ricorda);
    campo.addEventListener('keyup', ricorda);
    /* uscire davvero dalla nota la chiude; il ridisegno della scheda no (Chrome manda «blur» anche al campo che sta per sparire) */
    campo.addEventListener('blur', function () {
      setTimeout(function () { if (campo.isConnected && document.activeElement !== campo) notaInScrittura = null; }, 0);
    });
    b.addEventListener('click', function () {
      box.hidden = !box.hidden;
      b.setAttribute('aria-expanded', String(!box.hidden));
      if (!box.hidden) campo.focus();
    });
    campo.addEventListener('input', function () {
      if (!salvaNota(s, campo.value)) stato.textContent = tr('Non riesco a salvare la nota su questo dispositivo');
      else {
        b.setAttribute('aria-pressed', String(eMio(s, 'n')));
        stato.textContent = note[s.id] ? tr('Salvata il {data}', { data: dataNota(note[s.id].d) }) : tr('Nota cancellata');
      }
      ricorda();
    });
  }
  function disegnaPuntiMiei() {
    quandoPronta(function () {
      mappa.getSource('miei').setData({
        type: 'FeatureCollection',
        features: siti.filter(function (s) { return miei[s.id]; }).map(function (s) {
          return { type: 'Feature', geometry: { type: 'Point', coordinates: [s.lon, s.lat] }, properties: { visto: eMio(s, 'v') ? 1 : 0 } };
        })
      });
    });
  }

  /* ----- mappa di densità ----- */
  var densitaAccesa = false;
  function aggiornaDensita() {
    if (!pronta) return;
    mappa.getSource('densita').setData(densitaAccesa ? {
      type: 'FeatureCollection',
      features: visibili.map(function (s) { return { type: 'Feature', geometry: { type: 'Point', coordinates: [s.lon, s.lat] }, properties: {} }; })
    } : vuoto());
  }
  function impostaDensita(si) {
    densitaAccesa = !!si;
    $('densita').setAttribute('aria-pressed', String(densitaAccesa));
    quandoPronta(function () {
      mappa.setLayoutProperty('densita', 'visibility', densitaAccesa ? 'visible' : 'none');
      /* con la densità accesa i punti compaiono solo avvicinando, altrimenti coprirebbero i colori */
      ['alone', 'mondo', 'curati'].forEach(function (id) { mappa.setLayerZoomRange(id, densitaAccesa ? 5 : 0, 24); });
      mappa.setLayerZoomRange('mondo2', densitaAccesa ? Math.max(5, ZOOM_TUTTI) : ZOOM_TUTTI, 24);
      /* con la densità accesa i gruppi col numero si spengono: i colori dicono già dove i siti sono fitti */
      ['gruppi', 'gruppi-numero'].forEach(function (id) { mappa.setLayoutProperty(id, 'visibility', densitaAccesa ? 'none' : 'visible'); });
      aggiornaDensita();
    });
  }

  /* ----- reperti trovati nel sito e museo dove sono oggi: Wikidata (CC0), preparati da strumenti/reperti.py.
     I reperti sono divisi in 64 file: la scheda scarica solo quello del suo sito (stesso conto di numero_file in reperti.py). ----- */
  var FILE_REPERTI = 64, REPERTI_SUBITO = 6, fileReperti = {};
  function leggiReperti(id) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973;
    var n = h % FILE_REPERTI, nome = 'dati/reperti/' + (n < 10 ? '0' : '') + n + '.json';
    if (!fileReperti[nome]) fileReperti[nome] = leggi(nome).catch(function () { delete fileReperti[nome]; return null; });
    return fileReperti[nome];
  }
  /* il testo nella lingua dell'app; se manca, in inglese, in italiano o in quella che c'è */
  function nellaLingua(o) {
    if (!o) return '';
    var l = L.attuale();
    return o[l] || o.en || o.it || o.mul || o.es || o.fr || '';
  }
  function romano(n) {
    var r = '', v = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    v.forEach(function (x) { while (n >= x[0]) { r += x[1]; n -= x[0]; } });
    return r;
  }
  /* [anno, precisione di Wikidata]: 9 = anno, 8 = decennio, 7 = secolo, 6 = millennio */
  function dataReperto(a) {
    if (!a) return '';
    var anno = a[0], pr = a[1], era = anno < 0 ? ' a.C.' : ' d.C.';
    if (pr >= 9) return annoBello(anno);
    if (pr === 8) return L.data('circa ' + A.formattaAnno(anno));
    if (pr === 7) return L.data(romano(Math.max(1, Math.ceil(Math.abs(anno) / 100))) + ' secolo' + era);
    return L.data(romano(Math.max(1, Math.ceil(Math.abs(anno) / 1000))) + ' millennio' + era);
  }
  function fotoReperto(percorso, larghezza) {
    var nome = percorso.split('/').slice(2).join('/');
    return 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + percorso.split('/').slice(0, 2).join('/') + '/' +
      encodeURIComponent(nome) + '/' + larghezza + 'px-' + encodeURIComponent(nome);
  }
  function repertiMusei(s) {
    var box = $('scheda-corpo').querySelector('.reperti-musei');
    if (!box) return;
    leggiReperti(s.id).then(function (d) {
      var x = d && d.siti && d.siti[s.id];
      if (!x || !x.reperti || !x.reperti.length || !box.isConnected || $('scheda').getAttribute('data-sito') !== s.id) return;
      var musei = d.musei || {}, l = L.attuale();
      function el(tag, classe, testo) {
        var e = document.createElement(tag);
        if (classe) e.className = classe;
        if (testo) e.textContent = testo;
        return e;
      }
      box.appendChild(el('h3', '', tr(x.reperti.length > 1 ? 'Reperti trovati qui' : 'Reperto trovato qui')));
      box.appendChild(el('p', 'nota', tr('Oggetti trovati in questo sito e museo o collezione che li conserva oggi.')));
      var ul = el('ul', 'reperti');
      x.reperti.forEach(function (r, i) {
        var li = el('li'), nome = nellaLingua(r.n), w = r.w && (r.w[l] ? [l, r.w[l]] : r.w.en ? ['en', r.w.en] : null);
        var link = w ? 'https://' + w[0] + '.wikipedia.org/wiki/' + encodeURIComponent(w[1].replace(/ /g, '_')) : 'https://www.wikidata.org/wiki/' + r.q;
        if (i >= REPERTI_SUBITO) li.hidden = true;
        if (r.f) {
          var a = el('a', 'foto-reperto');
          a.href = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(r.f.split('/').slice(2).join('/'));
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.title = tr('Foto su Wikimedia Commons, con autore e licenza');
          var img = el('img');
          img.loading = 'lazy';
          img.alt = '';
          img.src = fotoReperto(r.f, 250);
          img.addEventListener('error', function () { a.remove(); li.classList.remove('con-foto'); });
          a.appendChild(img);
          li.appendChild(a);
          li.classList.add('con-foto');
        }
        var testo = el('div', 'testo-reperto'), titolo = el('a', 'nome-reperto', nome + (r.x > 1 ? ' (' + tr('{n} esemplari', { n: L.numero(r.x) }) + ')' : ''));
        titolo.href = link;
        titolo.target = '_blank';
        titolo.rel = 'noopener noreferrer';
        titolo.title = tr(w ? 'Leggi su Wikipedia' : 'Scheda su Wikidata');
        testo.appendChild(titolo);
        var descr = nellaLingua(r.d);
        if (descr && semplice(descr) !== semplice(nome)) testo.appendChild(el('span', 'descr-reperto', descr));
        var m = musei[r.m] || {}, citta = nellaLingua(m.c), quando = dataReperto(r.a);
        var dove = el('span', 'museo-reperto', '🏛 ' + nellaLingua(m.n) + (citta && nellaLingua(m.n).indexOf(citta) === -1 ? ', ' + citta : ''));
        testo.appendChild(dove);
        if (quando) testo.appendChild(el('small', 'data-reperto', quando));
        if (r.f) {
          /* autore e licenza della foto scritti sotto (punto 16 del controllo dei 43 punti): arrivano da Commons, tutti in una domanda */
          var credito = el('small', 'credito-reperto');
          testo.appendChild(credito);
          creditoFoto(fotoReperto(r.f, 250)).then(function (c) {
            var pezzi = c ? [c.autore ? tr('Autore: {autore}', { autore: c.autore }) : '', c.licenza].filter(Boolean) : [];
            if (pezzi.length && credito.isConnected) credito.textContent = pezzi.join(' · ');
            else credito.remove();
          });
        }
        li.appendChild(testo);
        ul.appendChild(li);
      });
      box.appendChild(ul);
      if (x.reperti.length > REPERTI_SUBITO) {
        var tutti = el('button', 'bottone-piccolo', tr('Mostra tutti ({n})', { n: L.numero(x.reperti.length) }));
        tutti.type = 'button';
        tutti.addEventListener('click', function () {
          [].forEach.call(ul.children, function (li) { li.hidden = false; });
          tutti.remove();
        });
        box.appendChild(tutti);
      }
      box.appendChild(el('p', 'fonte', (x.tutti > x.reperti.length ? tr('Wikidata conosce {n} reperti di questo sito: qui ci sono i {m} più documentati.', { n: L.numero(x.tutti), m: L.numero(x.reperti.length) }) + ' ' : '') +
        tr('Fonte: Wikidata (CC0); foto da Wikimedia Commons.')));
      box.hidden = false;
    });
  }

  /* ----- modelli 3D del sito e degli oggetti trovati lì (strumenti/modelli3d.py: collegamenti di Wikidata, dati di Sketchfab e Commons).
     Il visore di Sketchfab si carica solo quando si tocca un'anteprima, uno alla volta e senza tracciamento (dnt=1). ----- */
  var MODELLI_SUBITO = 6, fileModelli = null;
  function leggiModelli() {
    if (!fileModelli) fileModelli = leggi('dati/modelli3d.json').catch(function () { fileModelli = null; return null; });
    return fileModelli;
  }
  function modelli3d(s) {
    var box = $('scheda-corpo').querySelector('.modelli-3d');
    if (!box) return;
    leggiModelli().then(function (d) {
      var x = d && d.siti && d.siti[s.id];
      if (!x || !x.modelli || !x.modelli.length || !box.isConnected || $('scheda').getAttribute('data-sito') !== s.id) return;
      function el(tag, classe, testo) {
        var e = document.createElement(tag);
        if (classe) e.className = classe;
        if (testo) e.textContent = testo;
        return e;
      }
      function fuori(a, href, titolo) {
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        if (titolo) a.title = titolo;
        return a;
      }
      box.appendChild(el('h3', '', tr(x.modelli.length > 1 ? 'Modelli 3D' : 'Modello 3D')));
      box.appendChild(el('p', 'nota', tr('Tocca un\'anteprima per girare il modello con il dito o con il mouse: si carica da Sketchfab solo in quel momento.')));
      var ul = el('ul', 'modelli');
      function chiudiAperti() {
        [].forEach.call(ul.querySelectorAll('li.aperto'), function (li) {
          var f = li.querySelector('iframe');
          if (f) f.remove();
          li.classList.remove('aperto');
        });
      }
      x.modelli.forEach(function (m, i) {
        var li = el('li'), nome = m.p ? (nellaLingua(m.n) || m.t) : (m.t || nellaLingua(m.n));
        var pagina = m.k === 's' ? 'https://sketchfab.com/models/' + m.u : 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(m.u.replace(/ /g, '_'));
        if (i >= MODELLI_SUBITO) li.hidden = true;
        var anteprima = el(m.k === 's' ? 'button' : 'a', 'anteprima-3d');
        if (m.k === 's') anteprima.type = 'button';
        else fuori(anteprima, pagina);
        anteprima.setAttribute('aria-label', tr(m.k === 's' ? 'Guarda in 3D' : 'Apri su Wikimedia Commons') + duePunti() + nome);
        if (m.i) {
          var img = el('img');
          img.loading = 'lazy';
          img.alt = '';
          img.src = m.i;
          img.addEventListener('error', function () { img.remove(); anteprima.classList.add('senza-anteprima'); });
          anteprima.appendChild(img);
        } else {
          anteprima.classList.add('senza-anteprima');   // anteprima non ancora letta da Sketchfab: il visore funziona lo stesso
        }
        anteprima.appendChild(el('span', 'segno-3d', '3D'));
        li.appendChild(anteprima);
        if (m.k === 's') {
          anteprima.addEventListener('click', function () {
            if (li.classList.contains('aperto')) return;
            chiudiAperti();
            var f = el('iframe');
            f.src = 'https://sketchfab.com/models/' + encodeURIComponent(m.u) + '/embed?autostart=1&dnt=1&ui_theme=dark';
            f.title = tr('Modello 3D') + duePunti() + nome;
            f.allow = 'autoplay; fullscreen; xr-spatial-tracking';
            f.setAttribute('allowfullscreen', '');
            li.classList.add('aperto');
            li.insertBefore(f, anteprima);
            li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          });
        }
        var testo = el('div', 'testo-modello');
        var titolo = fuori(el('a', 'nome-modello', nome), pagina, tr(m.k === 's' ? 'Apri su Sketchfab' : 'Apri su Wikimedia Commons'));
        testo.appendChild(titolo);
        var chi = [m.a ? tr('di {autore}', { autore: m.a }) : '', m.l].filter(Boolean).join(' · ');
        if (chi) testo.appendChild(el('small', 'autore-modello', chi));
        if (m.k === 's') {
          var chiudi = el('button', 'chiudi-modello bottone-piccolo', tr('Chiudi il modello'));
          chiudi.type = 'button';
          chiudi.addEventListener('click', chiudiAperti);
          testo.appendChild(chiudi);
        }
        li.appendChild(testo);
        ul.appendChild(li);
      });
      box.appendChild(ul);
      if (x.modelli.length > MODELLI_SUBITO) {
        var tutti = el('button', 'bottone-piccolo', tr('Mostra tutti ({n})', { n: L.numero(x.modelli.length) }));
        tutti.type = 'button';
        tutti.addEventListener('click', function () {
          [].forEach.call(ul.children, function (li) { li.hidden = false; });
          tutti.remove();
        });
        box.appendChild(tutti);
      }
      box.appendChild(el('p', 'fonte', (x.tutti > x.modelli.length ? tr('Ci sono {n} modelli 3D di questo sito: qui ne vedi {m}.', { n: L.numero(x.tutti), m: L.numero(x.modelli.length) }) + ' ' : '') +
        tr('Fonte: Wikidata (CC0); modelli da Sketchfab e Wikimedia Commons, con autore e licenza.')));
      box.hidden = false;
    });
  }

  /* ----- strade romane: Itiner-e (de Soto, Pažout, Brughmans et al. 2025, CC BY 4.0), preparate da strumenti/strade_romane.py.
     Il file (circa 1 MB compresso) si scarica solo la prima volta che si accende il livello. ----- */
  var stradeAccese = false, stradeCaricate = null;
  var STRATI_STRADE = ['strade-bordo', 'strade', 'strade-ipotetiche'];
  var CERTEZZE = ['Tracciato certo', 'Tracciato ricostruito dagli studiosi', 'Tracciato ipotetico'];
  /* Nel file ogni linea è scritta come numeri interi: il primo punto, poi solo gli spostamenti (vedi strade_romane.py). */
  function stradeInGeojson(d) {
    var sc = d.scala || 10000;
    return { type: 'FeatureCollection', features: (d.strade || []).map(function (s) {
      var linee = s.slice(4).map(function (cod) {
        var x = 0, y = 0, punti = [];
        for (var i = 0; i + 1 < cod.length; i += 2) { x += cod[i]; y += cod[i + 1]; punti.push([x / sc, y / sc]); }
        return punti;
      });
      return { type: 'Feature', geometry: { type: 'MultiLineString', coordinates: linee },
        properties: { t: s[0], c: s[1], n: s[2] >= 0 ? d.nomi[s[2]] : '', f: s[3] >= 0 ? d.itinerari[s[3]] : '' } };
    }) };
  }
  function preparaStrade(geo) {
    if (mappa.getSource('strade')) return;
    mappa.addSource('strade', { type: 'geojson', data: geo, attribution: crediti().strade });
    /* sopra il satellite e i confini, sotto le scritte dei nomi e i punti dei siti: le scritte stanno già sopra i punti
       (preparaStrati), quindi basta mettersi sotto «zona», lo strato più basso dei siti */
    var prima = mappa.getLayer('zona') ? 'zona' : undefined;
    function largo(piu) {
      return ['interpolate', ['linear'], ['zoom'],
        2, ['+', piu, ['case', ['==', ['get', 't'], 2], 1.1, 0.6]], 6, ['+', piu, ['case', ['==', ['get', 't'], 2], 2.2, 1.3]],
        10, ['+', piu, ['case', ['==', ['get', 't'], 2], 4, 2.6]], 14, ['+', piu, ['case', ['==', ['get', 't'], 2], 6, 4]]];
    }
    var giunti = { 'line-join': 'round', 'line-cap': 'round', visibility: 'none' };
    mappa.addLayer({ id: 'strade-bordo', type: 'line', source: 'strade', layout: giunti,
      /* bordo scuro: fa risaltare le strade anche sul giallo dei deserti (più leggero sotto i tratteggi delle ipotetiche) */
      paint: { 'line-color': 'rgb(40, 16, 2)', 'line-opacity': ['case', ['==', ['get', 'c'], 2], 0.45, 0.85], 'line-width': largo(2) } }, prima);
    mappa.addLayer({ id: 'strade', type: 'line', source: 'strade', filter: ['!=', ['get', 'c'], 2], layout: giunti,
      paint: { 'line-color': ['case', ['==', ['get', 't'], 2], '#ffc166', '#f0a85a'], 'line-width': largo(0) } }, prima);
    /* i tracciati ipotetici sono tratteggiati */
    mappa.addLayer({ id: 'strade-ipotetiche', type: 'line', source: 'strade', filter: ['==', ['get', 'c'], 2],
      layout: { 'line-join': 'round', visibility: 'none' },
      paint: { 'line-color': '#ffb35c', 'line-width': largo(0.6), 'line-dasharray': [1.6, 1.2] } }, prima);
    STRATI_STRADE.forEach(function (id) {
      mappa.on('mouseenter', id, function () { mappa.getCanvas().style.cursor = 'pointer'; });
      mappa.on('mouseleave', id, function () { mappa.getCanvas().style.cursor = ''; });
    });
  }
  function impostaStrade(si) {
    stradeAccese = !!si;
    var b = $('strade');
    b.setAttribute('aria-pressed', String(stradeAccese));
    if (!mappa) return;
    if (stradeAccese && !stradeCaricate) {
      b.setAttribute('aria-busy', 'true');
      stradeCaricate = leggi('dati/strade_romane.json').then(stradeInGeojson);
      stradeCaricate.catch(function () {
        stradeCaricate = null; stradeAccese = false;
        b.removeAttribute('aria-busy');
        b.setAttribute('aria-pressed', 'false');
        b.title = tr('Non riesco a scaricare le strade romane: controlla la rete e riprova.');
      });
    }
    if (!stradeCaricate) return;
    stradeCaricate.then(function (geo) {
      quandoPronta(function () {
        b.removeAttribute('aria-busy');
        preparaStrade(geo);
        STRATI_STRADE.forEach(function (id) { mappa.setLayoutProperty(id, 'visibility', stradeAccese ? 'visible' : 'none'); });
        if (!stradeAccese && fumettoStrada) fumettoStrada.remove();
      });
    }).catch(function () {});
  }
  /* ----- imperi e regni: Cliopatria (Seshat Global History Databank; Bennett et al. 2025, CC BY 4.0), preparati da
     strumenti/confini_imperi.py. I confini cambiano con l'anno scelto; si scarica solo il pezzo di tempo che si guarda
     (dati/confini/c<da>_<a>.json: un secolo, o meno nei secoli fitti), i nomi una volta sola (dati/confini/nomi.json). ----- */
  var confiniAccesi = false, confiniNomi = null, confiniSecoli = {}, annoConfini = 117, giroConfini = 0, attesaConfini = 0, linguaConfini = '';
  var PRIMO_ANNO_CONFINI = -3400, ULTIMO_ANNO_CONFINI = 1900, ANNO_CONFINI = 117;   // 117 d.C.: l'Impero romano più esteso
  var STRATI_CONFINI = ['confini-area', 'confini-linea', 'confini-nomi'];
  var COLORI_CONFINI = ['#d0643f', '#3f88b5', '#9b72c4', '#56a85f', '#d9982e', '#2f9d96', '#c4508a', '#8c9c32', '#6476cf', '#b5703f', '#cdb23f', '#5ba9c4'];
  var LINGUE_CONFINI = ['it', 'en', 'es', 'fr', 'ca'];
  var fumettoConfine = null;
  function nomiDeiConfini() {
    if (!confiniNomi) confiniNomi = leggi('dati/confini/nomi.json').catch(function (e) { confiniNomi = null; throw e; });
    return confiniNomi;
  }
  /* il pezzo di tempo che contiene l'anno (l'elenco dei pezzi sta in nomi.json); senza pezzo, nessun confine */
  function pezzoDeiConfini(nomi, anno) {
    var p = (nomi.pezzi || []).filter(function (x) { return x[0] <= anno && anno <= x[1]; })[0];
    if (!p) return Promise.resolve({ righe: [] });
    if (!confiniSecoli[p[2]]) confiniSecoli[p[2]] = leggi('dati/confini/' + p[2] + '.json').catch(function (e) { delete confiniSecoli[p[2]]; throw e; });
    return confiniSecoli[p[2]];
  }
  /* il nome di un'entità nella lingua dell'app (dalle etichette di Wikidata, o quello originale di Cliopatria) */
  function nomeConfine(voce) {
    var i = LINGUE_CONFINI.indexOf(L.attuale());
    return voce[1 + (i < 0 ? 0 : i)] || voce[0];
  }
  function annoBelloConfini(anno) { return L.data(A.formattaAnno(anno)); }
  function scriviAnnoConfini() {
    var testo = annoBelloConfini(annoConfini);
    $('confini-valore').textContent = testo;
    $('confini-cursore').setAttribute('aria-valuetext', testo);
  }
  /* righe del file: [da, a, nome, [x, y del nome], poligoni, grandezza]; ogni anello è «primo punto, poi spostamenti» */
  function anelloConfine(cod, sc) {
    var x = 0, y = 0, punti = [];
    for (var i = 0; i + 1 < cod.length; i += 2) { x += cod[i]; y += cod[i + 1]; punti.push([x / sc, y / sc]); }
    punti.push(punti[0]);
    return punti;
  }
  function geojsonConfini(righe, nomi, anno) {
    var sc = nomi.scala || 100, aree = [], scritte = [];
    righe.forEach(function (r) {
      if (r[0] > anno || r[1] < anno) return;
      var voce = nomi.nomi[r[2]] || [''];
      var dati = { i: r[2], c: r[2] % COLORI_CONFINI.length, g: r[5] || 0, da: r[0], a: r[1] };
      aree.push({ type: 'Feature', properties: dati, geometry: { type: 'MultiPolygon',
        coordinates: r[4].map(function (pol) { return pol.map(function (an) { return anelloConfine(an, sc); }); }) } });
      scritte.push({ type: 'Feature', properties: { i: r[2], g: r[5] || 0, t: nomeConfine(voce) },
        geometry: { type: 'Point', coordinates: [r[3][0] / sc, r[3][1] / sc] } });
    });
    return { aree: { type: 'FeatureCollection', features: aree }, scritte: { type: 'FeatureCollection', features: scritte } };
  }
  function preparaConfini() {
    if (mappa.getSource('confini')) return;
    var vuoto = { type: 'FeatureCollection', features: [] };
    mappa.addSource('confini', { type: 'geojson', data: vuoto, attribution: crediti().confini });
    mappa.addSource('confini-nomi', { type: 'geojson', data: vuoto });
    /* sotto le strade romane, le scritte della mappa e i punti dei siti (vedi preparaStrade) */
    var prima = mappa.getLayer('strade-bordo') ? 'strade-bordo' : mappa.getLayer('zona') ? 'zona' : undefined;
    var colore = ['to-color', ['at', ['get', 'c'], ['literal', COLORI_CONFINI]]];
    var nascosto = { visibility: 'none' };
    mappa.addLayer({ id: 'confini-area', type: 'fill', source: 'confini', layout: nascosto,
      paint: { 'fill-color': colore, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 2, 0.24, 8, 0.14] } }, prima);
    mappa.addLayer({ id: 'confini-linea', type: 'line', source: 'confini', layout: { visibility: 'none', 'line-join': 'round' },
      paint: { 'line-color': colore, 'line-opacity': 0.95, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.8, 5, 1.8, 9, 2.6] } }, prima);
    mappa.addLayer({ id: 'confini-nomi', type: 'symbol', source: 'confini-nomi',
      /* i nomi dei piccoli regni compaiono solo avvicinando la mappa */
      filter: ['>=', ['get', 'g'], ['step', ['zoom'], 2, 2.5, 1, 4, 0]],
      layout: { visibility: 'none', 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-transform': 'uppercase',
        'text-letter-spacing': 0.06, 'text-max-width': 9, 'text-padding': 6, 'symbol-sort-key': ['-', 3, ['get', 'g']],
        'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['+', 8, ['*', 1.4, ['get', 'g']]], 6, ['+', 11, ['*', 2.2, ['get', 'g']]]] },
      paint: { 'text-color': '#fff3da', 'text-halo-color': 'rgba(45, 22, 6, .88)', 'text-halo-width': 1.5 } }, prima);
    ['confini-area'].forEach(function (id) {
      mappa.on('mouseenter', id, function () { if (!mappa.getCanvas().style.cursor) mappa.getCanvas().style.cursor = 'help'; });
      mappa.on('mouseleave', id, function () { if (mappa.getCanvas().style.cursor === 'help') mappa.getCanvas().style.cursor = ''; });
    });
  }
  /* ridisegna i confini dell'anno scelto; le richieste vecchie (cursore mosso in fretta) vengono ignorate */
  function disegnaConfini() {
    if (!mappa || !confiniAccesi) return;
    var io = ++giroConfini, anno = annoConfini, b = $('confini');
    b.setAttribute('aria-busy', 'true');
    nomiDeiConfini().then(function (nomi) {
      return pezzoDeiConfini(nomi, anno).then(function (pezzo) { return [nomi, pezzo]; });
    }).then(function (r) {
      if (io !== giroConfini || !confiniAccesi) return;
      var g = geojsonConfini(r[1].righe || [], r[0], anno);
      quandoPronta(function () {
        if (io !== giroConfini) return;
        preparaConfini();
        linguaConfini = L.attuale();
        mappa.getSource('confini').setData(g.aree);
        mappa.getSource('confini-nomi').setData(g.scritte);
        STRATI_CONFINI.forEach(function (id) { mappa.setLayoutProperty(id, 'visibility', 'visible'); });
        b.removeAttribute('aria-busy');
        $('confini-stato').textContent = g.aree.features.length ? tr('{n} stati e popoli in quest\'anno', { n: L.numero(g.aree.features.length) }) :
          tr('Per quest\'anno l\'archivio non ha confini.');
      });
    }).catch(function () {
      if (io !== giroConfini) return;
      b.removeAttribute('aria-busy');
      /* niente confini dell'anno di prima sotto la scritta dell'anno nuovo */
      if (fumettoConfine) fumettoConfine.remove();
      if (mappa.getLayer && mappa.getLayer('confini-area')) STRATI_CONFINI.forEach(function (id) { mappa.setLayoutProperty(id, 'visibility', 'none'); });
      $('confini-stato').textContent = tr('Non riesco a scaricare i confini: controlla la rete e riprova.');
    });
  }
  function cambiaAnnoConfini(anno, subito) {
    anno = Math.max(PRIMO_ANNO_CONFINI, Math.min(ULTIMO_ANNO_CONFINI, Math.round(anno)));
    if (anno === 0) anno = annoConfini > 0 ? -1 : 1;           // l'anno zero non esiste
    if (anno !== annoConfini && fumettoConfine) fumettoConfine.remove();   // parlerebbe di un regno che quest'anno non c'è
    annoConfini = anno;
    $('confini-cursore').value = anno;
    scriviAnnoConfini();
    clearTimeout(attesaConfini);
    if (subito) disegnaConfini(); else attesaConfini = setTimeout(disegnaConfini, 90);
  }
  function impostaConfini(si) {
    confiniAccesi = !!si;
    $('confini').setAttribute('aria-pressed', String(confiniAccesi));
    $('confini-anno').hidden = !confiniAccesi;
    if (confiniAccesi) {
      /* parte dall'anno del «Viaggio nel tempo», se è dentro gli anni dell'archivio */
      var f = filtri.finoA;
      cambiaAnnoConfini(f >= PRIMO_ANNO_CONFINI && f <= ULTIMO_ANNO_CONFINI ? f : (annoConfini || ANNO_CONFINI), true);
    } else {
      giroConfini++;
      $('confini').removeAttribute('aria-busy');
      if (fumettoConfine) fumettoConfine.remove();
      if (mappa && mappa.getLayer('confini-area')) STRATI_CONFINI.forEach(function (id) { mappa.setLayoutProperty(id, 'visibility', 'none'); });
    }
  }
  /* Toccando un territorio (dove non c'è un sito né una strada): nome, anni, Wikipedia, fonte. */
  function mostraConfine(e) {
    if (!confiniAccesi || !mappa.getLayer('confini-area')) return false;
    var q = mappa.queryRenderedFeatures(e.point, { layers: ['confini-area'] });
    if (!q.length || !confiniNomi) { if (fumettoConfine) fumettoConfine.remove(); return false; }
    var p = q[0].properties;
    confiniNomi.then(function (nomi) {
      var voce = nomi.nomi[+p.i];
      if (!voce) return;
      var box = document.createElement('div');
      box.className = 'cartolina confine-impero';
      var testo = document.createElement('div');
      testo.className = 'cartolina-testo';
      function riga(tag, contenuto) { var el = document.createElement(tag); el.textContent = contenuto; testo.appendChild(el); return el; }
      var nome = nomeConfine(voce);
      riga('strong', nome);
      if (A.semplifica(nome) !== A.semplifica(voce[0])) riga('span', tr('Nome nell\'archivio: {nome}', { nome: voce[0] }));
      riga('span', trDate('Nell\'archivio dal {da} al {a}', { da: annoBelloConfini(voce[7]), a: annoBelloConfini(voce[8]) }));
      riga('span', trDate('Questi confini: dal {da} al {a}', { da: annoBelloConfini(+p.da), a: annoBelloConfini(+p.a) }));
      var lingua = (voce[9] || '').indexOf(L.attuale()) >= 0 && L.attuale().length === 2 ? L.attuale() : ((voce[9] || '').indexOf('en') >= 0 ? 'en' : '');
      if (lingua && /^Q\d+$/.test(voce[6])) {
        var a = document.createElement('a');
        a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.href = 'https://www.wikidata.org/wiki/Special:GoToLinkedPage/' + lingua + 'wiki/' + voce[6];
        a.textContent = tr('Leggi su Wikipedia') + ' ↗';
        testo.appendChild(a);
      }
      riga('em', tr('Confini approssimati, una delle ricostruzioni possibili. Fonte: Cliopatria (Seshat, CC BY 4.0)'));
      box.appendChild(testo);
      if (!fumettoConfine) fumettoConfine = new maplibregl.Popup({ closeButton: true, closeOnClick: false, offset: 8, className: 'fumetto fumetto-strada', maxWidth: '260px' });
      fumettoConfine.setLngLat(e.lngLat).setDOMContent(box).addTo(mappa);
    }).catch(function () {});
    return true;
  }

  /* Toccando una strada (dove non c'è un sito): nome del percorso, tipo, quanto è sicuro il tracciato, nomi e fonti antiche. */
  var fumettoStrada = null;

  /* ----- luoghi sovrapposti: stesso punto, un elenco da cui scegliere ----- */
  var pila = null;
  function luoghiNelPunto(trovati, primo) {
    var c0 = primo.geometry.coordinates, visti = {}, lista = [];
    trovati.forEach(function (f) {
      var c = f.geometry.coordinates, id = f.properties.id;
      if (Math.abs(c[0] - c0[0]) > 1e-4 || Math.abs(c[1] - c0[1]) > 1e-4 || visti[id]) return;
      var s = f.layer.id === 'zona' ? zonaPerId[id] : perId[id];
      if (!s) return;
      visti[id] = true;
      lista.push({ zona: f.layer.id === 'zona', s: s, nome: f.layer.id === 'zona' ? s.nome : nomeDi(s) });
    });
    return lista.sort(function (a, b) { return a.nome.localeCompare(b.nome, L.locale(), { numeric: true }); });
  }
  function mostraPila(lista, dove) {
    var box = document.createElement('div');
    box.className = 'cartolina pila';
    var testo = document.createElement('div');
    testo.className = 'cartolina-testo';
    var titolo = document.createElement('strong');
    titolo.textContent = tr('{n} luoghi in questo punto', { n: L.numero(lista.length) });
    testo.appendChild(titolo);
    var nota = document.createElement('span');
    nota.textContent = tr('Gli archivi li segnano tutti nello stesso punto: scegline uno.');
    testo.appendChild(nota);
    var elenco = document.createElement('ul');
    lista.forEach(function (x) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button';
      b.textContent = x.nome;
      /* come nell'elenco dei siti: il nome resta quello originale, la traduzione sta accanto in piccolo */
      var altro = x.zona ? '' : altroNome(x.s);
      if (altro) { var sotto = document.createElement('small'); sotto.textContent = altro; b.appendChild(sotto); }
      b.addEventListener('click', function () {
        if (pila) pila.remove();
        if (x.zona) { evidenzia(x.s); apriSchedaZona(x.s); portaInVista(x.s); }
        else { apriSito(x.s, false); portaInVista(x.s); }
      });
      li.appendChild(b);
      elenco.appendChild(li);
    });
    testo.appendChild(elenco);
    box.appendChild(testo);
    if (!pila) pila = new maplibregl.Popup({ closeButton: true, closeOnClick: false, offset: 8, className: 'fumetto fumetto-strada fumetto-pila', maxWidth: '280px' });
    pila.setLngLat(dove).setDOMContent(box).addTo(mappa);
  }
  function mostraStrada(e) {
    if (!stradeAccese || !mappa.getLayer('strade')) return false;
    var q = mappa.queryRenderedFeatures([[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]], { layers: ['strade', 'strade-ipotetiche'] });
    if (!q.length) { if (fumettoStrada) fumettoStrada.remove(); return false; }
    var p = q[0].properties, box = document.createElement('div');
    box.className = 'cartolina strada-romana';
    var testo = document.createElement('div');
    testo.className = 'cartolina-testo';
    function riga(tag, contenuto) { var el = document.createElement(tag); el.textContent = contenuto; testo.appendChild(el); }
    riga('strong', p.n || tr('Strada romana'));
    riga('span', tr(+p.t === 2 ? 'Strada principale' : 'Strada secondaria') + ' · ' + tr(CERTEZZE[+p.c] || CERTEZZE[1]));
    if (p.f) riga('span', tr('Nomi e fonti: {elenco}', { elenco: p.f }));
    riga('em', tr('Fonte: Itiner-e (CC BY 4.0)'));
    box.appendChild(testo);
    /* si chiude con la ×, toccando la mappa fuori dalle strade o aprendo un sito (vedi il clic sulla mappa) */
    if (!fumettoStrada) fumettoStrada = new maplibregl.Popup({ closeButton: true, closeOnClick: false, offset: 8, className: 'fumetto fumetto-strada', maxWidth: '260px' });
    fumettoStrada.setLngLat(e.lngLat).setDOMContent(box).addTo(mappa);
    if (fumettoConfine) fumettoConfine.remove();
    return true;
  }

  /* ----- cosa dicono gli studiosi: archivi scientifici e registri ufficiali, messi a confronto con i nostri dati ----- */
  /* Un passo di un autore antico sul sito: il testo inglese è preso alla lettera dalla biblioteca Perseus (vedi strumenti/antichi.py). */
  function sezioneAntichi(s) {
    var p = ANTICHI[s.id];
    if (!p || !/^https:\/\/scaife\.perseus\.org\//.test(p.leggi || '')) return '';
    return '<section class="antichi-box"><h3>' + A.sicuro(tr('Dagli autori antichi')) + '</h3>' +
      '<blockquote>' + A.sicuro(p[L.attuale()] || p.en) + '</blockquote>' +
      '<p class="firma">' + A.sicuro(tr('Pausania, «Descrizione della Grecia», {passo} (II secolo d.C.)', { passo: p.passo })) + '</p>' +
      '<p class="nota">' + A.sicuro(tr('Traduzione dell\'Atlante dalla versione inglese di W.H.S. Jones (1918), controllata sul testo della biblioteca Perseus.')) +
      ' <a target="_blank" rel="noopener noreferrer" href="' + A.sicuro(p.leggi) + '">' + A.sicuro(tr('Leggi il passo intero su Perseus')) + ' <span aria-hidden="true">↗</span></a></p></section>';
  }

  /* Notizie raccolte dai ricercatori dell'Atlante (programmi di intelligenza artificiale) leggendo articoli scientifici, enti
     ufficiali e giornali, e ricontrollate da un secondo programma: ogni notizia ha le sue fonti (strumenti/ricerche.py). */
  function nelleLingue(v) { return v && typeof v === 'object' ? (v[L.attuale()] || v.it || '') : (v || ''); }
  function sezioneRicerche(s) {
    var r = RICERCHE[s.id];
    if (!r || !(r.f || []).length) return '';
    var righe = '';
    if (nelleLingue(r.p)) righe += riga(tr('Periodo'), nelleLingue(r.p));
    if (nelleLingue(r.c)) righe += riga(tr('Cultura'), nelleLingue(r.c));
    /* gli anni scritti nelle fonti, anche se diversi da quelli della scheda: le fonti a volte non concordano */
    if (r.a && typeof r.a[0] === 'number') righe += riga(tr('Anni secondo queste fonti'), annoBello(r.a[0]) + (typeof r.a[1] === 'number' ? ' – ' + annoBello(r.a[1]) : ''));
    if ((r.o || []).length) {
      righe += riga(tr(r.o.length > 1 ? 'Nomi nelle lingue del posto' : 'Nome nella lingua del posto'), r.o.map(function (n) {
        return n[0] + (nelleLingue(n[1]) ? ' (' + nelleLingue(n[1]) + ')' : '');
      }).join(' · '));
    }
    return '<section class="ricerche-box"><h3>' + A.sicuro(tr('Dalle ricerche')) + '</h3>' + (righe ? '<dl>' + righe + '</dl>' : '') +
      (nelleLingue(r.s) ? '<p>' + A.sicuro(nelleLingue(r.s)) + '</p>' : '') +
      '<p class="nota">' + A.sicuro(tr('Notizie raccolte per l\'Atlante da un programma di intelligenza artificiale che ha letto queste fonti; un secondo programma le ha ricontrollate. Possono contenere errori: le fonti valgono più del riassunto.')) + '</p>' +
      '<ul class="fonti-ricerche">' + r.f.filter(function (f) { return /^https?:\/\/[^\s"<>]+$/.test(f[1] || ''); }).map(function (f) {
        return '<li><a target="_blank" rel="noopener noreferrer" href="' + A.sicuro(f[1]) + '">' + A.sicuro(f[0] || f[1]) + '</a> <small>' +
          A.sicuro(f[1].replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) + '</small></li>';
      }).join('') + '</ul></section>';
  }

  /* Le epoche come le chiama Pleiades (numeri scritti da strumenti/esperti.py, EPOCHE_PLEIADES). */
  var EPOCHE_PL = ['Neolitico', 'IV millennio a.C.', 'III millennio a.C.', 'II millennio a.C.', 'I millennio a.C.', 'età arcaica', 'età classica',
    'età ellenistica', 'età romana', 'tarda antichità', 'età bizantina', 'Antico Regno egizio', 'Medio Regno egizio', 'Nuovo Regno egizio',
    'impero persiano achemenide', 'impero neoassiro e neobabilonese', 'età del ferro britannica', 'età del bronzo britannica', 'impero ottomano', 'califfato islamico'];
  function epochePl(x) {
    /* alcuni nomi stanno fra le parole dell'app (tr), altri fra i nomi delle epoche (L.nome): si prova in tutti e due */
    return (x && x.pe || []).filter(function (n) { return EPOCHE_PL[n]; }).map(function (n) {
      var w = EPOCHE_PL[n], v = tr(w);
      return v !== w ? v : L.nome(w);
    }).join(', ');
  }
  /* Datazione letta nel testo della scheda (rinforzo 4 del controllo totale, 30/12/2026; strumenti/datazioni_testo.py): una frase del testo
     che dice quando il luogo è nato, accolta da due lettori indipendenti con le trappole; si dice da dove viene */
  var DATAZIONI_TESTO = Object.create(null);
  function datazioneTesto(s) {
    var d = DATAZIONI_TESTO[s.id];
    return d ? tr('{data} (dal testo della scheda)', { data: L.data(d) }) : '';
  }
  /* Riga «Periodo» dove manca la civiltà (rinforzo 5 del controllo totale, 30/12/2026): le epoche in cui Pleiades documenta il luogo,
     dette come periodo e mai come civiltà; non si ripete se la datazione le dice già */
  function periodoPleiades(s, datazione) {
    var e = epochePl((ESPERTI.siti || {})[s.id]);
    return e && (datazione || '').indexOf(e) === -1 ? tr('{epoche}, secondo Pleiades', { epoche: e }) : '';
  }
  /* Se la scheda non ha una datazione, la prendo dagli archivi degli studiosi, dicendolo. */
  function datazioneArchivi(s) {
    var x = (ESPERTI.siti || {})[s.id];
    if (!x) return '';
    /* prima gli anni (dicono la stessa cosa in ogni parte del mondo), poi i nomi delle epoche */
    var t = x.pl && x.pl[0] != null && x.pl[1] != null && x.pl[1] < 1900 ? annoBello(x.pl[0]) + ' – ' + annoBello(x.pl[1]) :
      x.da && x.da[0] != null && x.da[1] != null && x.da[1] < 1900 ? annoBello(x.da[0]) + ' – ' + annoBello(x.da[1]) :
      (x.gn && x.gn[1]) || (x.fr && x.fr[0]) || epochePl(x) || '';
    return t ? tr('{epoche} (secondo gli archivi degli studiosi)', { epoche: t }) : '';
  }

  /* I dati di ogni scheda che non servono all'apertura dell'Atlante (archivi degli studiosi, descrizioni e nomi antichi
     di Pleiades, sito ufficiale, pagina UNESCO, passi degli autori antichi) stanno in 64 pezzi (dati/extra/NN.json,
     preparati da strumenti/prepara_app.py con lo stesso conto): aprendo una scheda si scarica solo il suo pezzo. */
  var FILE_EXTRA = 64, fileExtra = {}, extraMancanti = {}, baseExtra = null, TESTI_STUDIOSI = { testi: {}, nomi: {} }, QUALI = null, qualiInArrivo = null;
  var PREPARATI = {};   // testi catalani preparati per l'Atlante: { id: { testo italiano: testo catalano } } (dati/extra, chiave «c»)
  var VIQUIPEDIA = {};  // inizio della voce della Viquipèdia per i siti dei Països Catalans: { id: { t: titolo, x: testo } } (chiave «v»)
  var LINGUE_WIKI = Object.create(null);   // in quali lingue c'è la voce di Wikipedia («it en»; per le schede a mano i titoli): strumenti/lingue_voci.py
  function fileExtraDi(id) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973;
    var n = h % FILE_EXTRA;
    return 'dati/extra/' + (n < 10 ? '0' : '') + n + '.json';
  }
  function leggiExtra(id) {
    var nome = fileExtraDi(id);
    if (!baseExtra) {
      baseExtra = leggi('dati/extra/base.json').then(function (b) {
        if (b && b.archivi) ESPERTI.archivi = b.archivi;
      }).catch(function () { baseExtra = null; });
    }
    if (!fileExtra[nome]) {
      fileExtra[nome] = leggi(nome).then(function (pezzo) {
        Object.keys(pezzo || {}).forEach(function (q) {
          var x = pezzo[q];
          if (x.e) ESPERTI.siti[q] = x.e;
          if (x.t) TESTI_STUDIOSI.testi[q] = x.t;
          if (x.n) TESTI_STUDIOSI.nomi[q] = x.n;
          if (x.k) LINK[q] = x.k;
          if (x.b) BIGLIETTI[q] = x.b;
          if (x.u) LINK_UNESCO[q] = x.u;
          if (x.a) ANTICHI[q] = x.a;
          if (x.r) RICERCHE[q] = x.r;
          if (x.c) PREPARATI[q] = x.c;
          if (x.v) VIQUIPEDIA[q] = x.v;
          if (x.w) LINGUE_WIKI[q] = x.w;
          if (x.d) DATAZIONI_TESTO[q] = x.d;
        });
      }).then(function () { delete extraMancanti[nome]; })
        .catch(function () { delete fileExtra[nome]; extraMancanti[nome] = 1; });   /* rete caduta un momento: alla prossima scheda si riprova */
    }
    return Promise.all([baseExtra, fileExtra[nome]]);
  }
  /* quali luoghi compaiono negli archivi degli studiosi: serve solo al filtro «Solo siti negli archivi degli studiosi» */
  function caricaQuali() {
    if (!qualiInArrivo) {
      qualiInArrivo = leggi('dati/extra/quali.json').then(function (lista) {
        QUALI = {};
        (lista || []).forEach(function (q) { QUALI[q] = 1; });
        aggiorna();
      }).catch(function () {
        qualiInArrivo = null;
        /* senza l'elenco il filtro non si può applicare: lo tolgo e lo dico, invece di mostrare tutti i siti come se fossero filtrati */
        $('solo-studiosi').checked = false;
        aggiorna();
        statoRete(tr('Non riesco a scaricare l\'elenco dei siti degli studiosi: controlla la rete e riprova.'));
      });
    }
    return qualiInArrivo;
  }
  function leggiFileEsperti() { return Promise.resolve(TESTI_STUDIOSI); }

  /* I nomi con cui il luogo era chiamato nell'antichità, secondo Pleiades (solo quelli diversi dal nome che la scheda mostra già). */
  var LINGUE_ANTICHE = { la: 'latino', grc: 'greco antico', 'grc-Latn': 'greco antico', 'grc-Linb': 'greco miceneo', akk: 'accadico',
    sux: 'sumerico', egy: 'egizio antico', 'egy-leidentr': 'egizio antico', 'egy-mdcegyp': 'egizio antico', hbo: 'ebraico antico',
    hit: 'ittita', cop: 'copto', arc: 'aramaico', syr: 'siriaco', pal: 'medio persiano', xmn: 'medio persiano', peo: 'persiano antico',
    ett: 'etrusco', 'etruscan-in-latin-characters': 'etrusco', elx: 'elamita', phn: 'fenicio', uga: 'ugaritico', xur: 'urarteo',
    osar: 'sudarabico antico', xlc: 'licio' };
  function semplice(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  function nomiAntichi(s) {
    var x = (ESPERTI.siti || {})[s.id], dl = $('scheda-corpo').querySelector('dl');
    if (!x || !x.pl || !dl) return;
    leggiFileEsperti().then(function (d) {
      var lista = ((d && d.nomi) || {})[s.id];
      if (!lista || !dl.isConnected || $('scheda').getAttribute('data-sito') !== s.id || dl.querySelector('.nomi-antichi')) return;
      var gia = [nomeDi(s), altroNome(s), s.nome].map(semplice);
      var nomi = lista.filter(function (n) { return n[0] && gia.indexOf(semplice(n[0])) === -1; });
      if (!nomi.length) return;
      var dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.className = 'nomi-antichi';
      dt.textContent = tr(nomi.length > 1 ? 'Nomi antichi' : 'Nome antico');
      dd.textContent = nomi.map(function (n) {
        var detto = [LINGUE_ANTICHE[n[2]] ? tr(LINGUE_ANTICHE[n[2]]) : '', n[1] || ''].filter(Boolean).join(duePunti());
        return n[0] + (detto ? ' (' + detto + ')' : '');
      }).join(' · ') + ' ';
      var fonte = document.createElement('small');
      fonte.className = 'fonte-nomi';
      fonte.textContent = '— ' + tr('secondo Pleiades');
      dd.appendChild(fonte);
      /* prima delle coordinate, che restano l'ultima riga */
      var prima = [].filter.call(dl.querySelectorAll('dt'), function (t) { return t.textContent === tr('Coordinate'); })[0] || null;
      dl.insertBefore(dt, prima);
      dl.insertBefore(dd, prima);
    });
  }

  function descrizioneStudiosi(s) {
    var corpo = $('scheda-corpo'), box = corpo.querySelector('.studiosi-testo'), x = (ESPERTI.siti || {})[s.id] || {};
    if (!box || !x.pl) return;
    function qui() { return box.isConnected && $('scheda').getAttribute('data-sito') === s.id; }
    leggiFileEsperti().then(function (d) {
      var t = ((d && d.testi) || {})[s.id];
      if (!t || !t[0] || !qui()) return;
      var lingua = L.attuale();
      box.innerHTML = '<blockquote lang="en">' + A.sicuro(t[0]) + '</blockquote>' +
        '<p class="firma">' + A.sicuro(tr('Descrizione di Pleiades, scritta da: {autori}', { autori: t[1] || 'Pleiades' })) + '</p>' +
        (lingua !== 'en' ? '<p class="nota tr-nota">' + A.sicuro(tr('Testo originale in inglese: lo traduco…')) + '</p>' : '');
      if (lingua === 'en') return;
      var nota = box.querySelector('.tr-nota');
      traduciTesto(t[0], 'en', lingua, nomiDaProteggere(s, 'en', lingua)).then(function (tradotto) {
        if (!qui()) return;
        var q = box.querySelector('blockquote');
        q.textContent = tradotto; q.setAttribute('lang', lingua);
        nota.textContent = tr('Traduzione automatica dall\'inglese: in caso di dubbio vale il testo originale.') + ' ';
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'link-bottone'; b.textContent = tr('Leggi l\'originale');
        b.addEventListener('click', function () {
          var originale = q.getAttribute('lang') !== 'en';
          q.textContent = originale ? t[0] : tradotto; q.setAttribute('lang', originale ? 'en' : lingua);
          b.textContent = tr(originale ? 'Leggi la traduzione' : 'Leggi l\'originale');
        });
        nota.appendChild(b);
      }).catch(function () { nota.textContent = tr('Testo originale in inglese.'); });
    });
  }

  function annoBello(a) { return L.data(A.formattaAnno(a)); }
  /* frase con anni dentro: sistema le preposizioni davanti agli anni («da 12.000 anni fa», «dall'1 a.C.», «des de l'1 aC») */
  function trDate(frase, valori) { return L.preposizioni(tr(frase, valori)); }
  function sezioneStudiosi(s, daRicerca) {
    var x = (ESPERTI.siti || {})[s.id], arch = ESPERTI.archivi || {};
    if (!x && (s.curato || s.zonaKm)) return '';   // luogo fragile: gli archivi degli studiosi danno il punto, e non si pubblicano
    var h = '<section class="studiosi"><h3>' + A.sicuro(tr('Cosa dicono gli studiosi')) + '</h3><div class="studiosi-testo"></div>';
    if (!x && extraMancanti[fileExtraDi(s.id)]) {
      return h + '<p class="nota">' + A.sicuro(tr('Non riesco a scaricare i dati degli studiosi per questo sito: controlla la rete e riapri la scheda.')) + '</p></section>';
    }
    if (!x) {
      /* i siti trovati dai ricercatori non hanno una pagina di Wikipedia: le notizie vengono dalle fonti di «Dalle ricerche» */
      return h + '<p class="nota">' + A.sicuro(daRicerca ? tr('Questo sito non compare negli archivi degli studiosi che l\'Atlante consulta: le notizie di questa scheda vengono dalle fonti elencate in «Dalle ricerche».')
        : tr('Questo sito non compare negli archivi degli studiosi che l\'Atlante consulta: le notizie di questa scheda vengono solo da Wikipedia e Wikidata.')) + '</p></section>';
    }
    var righe = [];
    if (x.pl) {
      var dal = x.pl[0], al = x.pl[1], km = x.pl[2];
      if (dal != null && al != null) {
        righe.push(['', al >= 1900 ?
          trDate('Secondo Pleiades, l\'archivio universitario dei luoghi antichi, il luogo è documentato dal {da} fino a oggi (è il periodo delle testimonianze, non la data di fondazione).', { da: annoBello(dal) }) :
          trDate('Secondo Pleiades, l\'archivio universitario dei luoghi antichi, il luogo è documentato dal {da} al {a} (è il periodo delle testimonianze, non la data di fondazione).', { da: annoBello(dal), a: annoBello(al) })]);
      }
      if (epochePl(x)) righe.push(['', tr('Epoche in cui il luogo è documentato secondo Pleiades: {epoche}.', { epoche: epochePl(x) })]);
      if (x.wd != null) {
        righe.push(x.dd ?
          ['attento', trDate('Le fonti non concordano sulla datazione: Wikidata indica il {anno}, dopo la fine delle testimonianze registrate da Pleiades.', { anno: annoBello(x.wd) })] :
          x.pp ? ['', trDate('Wikidata fa risalire il sito al {anno}: più indietro delle testimonianze registrate da Pleiades.', { anno: annoBello(x.wd) })] :
          ['bene', trDate('La datazione di Wikidata ({anno}) rientra nel periodo indicato da Pleiades.', { anno: annoBello(x.wd) })]);
      }
    }
    if (x.da && !x.pl && x.da[0] != null && x.da[1] != null) {
      righe.push(['', x.da[1] >= 1900 ?
        trDate('Secondo il Digital Atlas of the Roman Empire il luogo è documentato dal {da} fino a oggi (è il periodo delle testimonianze, non la data di fondazione).', { da: annoBello(x.da[0]) }) :
        trDate('Secondo il Digital Atlas of the Roman Empire il luogo è documentato dal {da} al {a} (è il periodo delle testimonianze, non la data di fondazione).', { da: annoBello(x.da[0]), a: annoBello(x.da[1]) })]);
    }
    /* la posizione: quanti archivi la confermano, e quali invece mettono il luogo altrove */
    var concordi = [];
    [['pl', 'Pleiades'], ['da', 'Digital Atlas of the Roman Empire'], ['fr', 'Mérimée']].forEach(function (f) {
      var dist = x[f[0]] ? x[f[0]][2] : null;
      if (dist == null) return;
      if (dist > 5) righe.push(['attento', tr('Attenzione: {archivio} colloca questo luogo a {km} km dal punto segnato qui (per isole, regioni e grandi città può essere normale).', { archivio: f[1], km: L.numero(Math.round(dist)) })]);
      else concordi.push(f[1]);
    });
    if (concordi.length) righe.push(['bene', tr('La posizione sulla mappa concorda con: {archivi}.', { archivi: concordi.join(', ') })]);
    if (x.un && x.un[0]) {
      righe.push(['', tr('Patrimonio mondiale UNESCO dal {anno}. Criteri: {criteri}.', { anno: String(x.un[0]), criteri: x.un[1] || '—' })]);
      if (x.un[2]) righe.push(['attento', tr('L\'UNESCO lo ha iscritto nella lista del patrimonio in pericolo.')]);
    }
    if (x.fr) {
      if (x.fr[1]) righe.push(['', tr('In Francia è monumento storico protetto dal {anno} (registro Mérimée).', { anno: String(x.fr[1]) })]);
      if (x.fr[0]) righe.push(['', tr('Datazione secondo il registro francese: «{testo}».', { testo: x.fr[0] })]);
    }
    if (x.gn) {
      righe.push(['', x.gn[1] ?
        tr('Il Geoportale italiano per l\'Archeologia ha qui la scheda «{nome}». Epoche riconosciute: {epoche}.', { nome: x.gn[0], epoche: x.gn[1] }) :
        tr('Il Geoportale italiano per l\'Archeologia ha qui la scheda «{nome}».', { nome: x.gn[0] })]);
    }
    if (righe.length) {
      h += '<ul class="confronto-fonti">' + righe.map(function (r) {
        return '<li class="' + r[0] + '"><span aria-hidden="true">' + (r[0] === 'attento' ? '⚠' : r[0] === 'bene' ? '✓' : '•') + '</span> ' + A.sicuro(r[1]) + '</li>';
      }).join('') + '</ul>';
    }
    var gruppi = { s: [], r: [], e: [] }, antichi = '';
    Object.keys(x.l || {}).forEach(function (k) {
      var a = arch[k];
      if (!a || !/^https:\/\//.test(a[2]) || !/^[A-Za-z0-9][A-Za-z0-9._\/-]{0,60}$/.test(x.l[k])) return;
      var u = a[2].replace('$1', encodeURIComponent(x.l[k]).replace(/%2F/g, '/'));
      var link = '<a target="_blank" rel="noopener noreferrer" href="' + A.sicuro(u) + '">';
      if (k === 'to') { antichi = '<p class="antichi">' + link + A.sicuro(tr('Leggi cosa ne scrissero gli autori antichi (ToposText)')) + ' <span aria-hidden="true">↗</span></a></p>'; return; }
      if (gruppi[a[1]]) gruppi[a[1]].push(link + A.sicuro(a[0]) + ' <span aria-hidden="true">↗</span></a>');
    });
    [['s', tr('Archivi degli studiosi')], ['r', tr('Registri ufficiali')], ['e', tr('Enciclopedie')]].forEach(function (g) {
      if (gruppi[g[0]].length) h += '<p class="archivi"><strong>' + A.sicuro(g[1]) + duePunti().replace(/ $/, '') + '</strong> ' + gruppi[g[0]].join(' · ') + '</p>';
    });
    if (x.gn) {
      /* la citazione chiesta dalla licenza CC BY 4.0: codice della scheda, autore, anno */
      h += '<p class="nota">' + A.sicuro(tr('Scheda MOSI cod. {codice}', { codice: x.gn[2] + (x.gn[3] ? ', ' + x.gn[3] : '') + (x.gn[4] ? ', ' + x.gn[4] : '') })) +
        ' · <a target="_blank" rel="noopener noreferrer" href="https://gna.cultura.gov.it/mappa.html">Geoportale Nazionale Archeologia</a> (CC BY 4.0)</p>';
    }
    return h + antichi + '<p class="nota">' + A.sicuro(tr('Si aprono in una nuova scheda, nella lingua dell\'archivio. Dove le fonti non concordano, l\'Atlante lo segnala invece di scegliere.')) + '</p></section>';
  }

  function disegnaCategorie() {
    var box = $('categorie'), quanti = {};
    siti.forEach(function (s) { quanti[s.categoria] = (quanti[s.categoria] || 0) + 1; });
    box.innerHTML = '';
    A.CATEGORIE.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (filtri.categorie[c.id] ? ' attivo' : '');
      b.setAttribute('aria-pressed', String(filtri.categorie[c.id]));
      b.innerHTML = '<span class="segno" aria-hidden="true">' + c.segno + '</span>' + A.sicuro(tr(c.nome)) +
        (quanti[c.id] ? ' <small>' + L.numero(quanti[c.id]) + '</small>' : '');
      b.addEventListener('click', function () {
        filtri.categorie[c.id] = !filtri.categorie[c.id];
        riempiTipi();
        b.classList.toggle('attivo', filtri.categorie[c.id]);
        b.setAttribute('aria-pressed', String(filtri.categorie[c.id]));
        aggiorna();
      });
      box.appendChild(b);
    });
  }

  function disegnaEpoche() {
    var box = $('epoche');
    box.innerHTML = '';
    A.EPOCHE.forEach(function (e) {
      if (filtri.epoche[e.id] === undefined) filtri.epoche[e.id] = true;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (filtri.epoche[e.id] ? ' attivo' : '');
      b.setAttribute('aria-pressed', String(filtri.epoche[e.id]));
      b.innerHTML = '<i style="background:' + e.colore + '"></i>' + A.sicuro(tr(e.nome));
      b.addEventListener('click', function () {
        filtri.epoche[e.id] = !filtri.epoche[e.id];
        b.classList.toggle('attivo', filtri.epoche[e.id]);
        b.setAttribute('aria-pressed', String(filtri.epoche[e.id]));
        aggiorna();
      });
      b.title = tr(e.descr);
      b.setAttribute('aria-label', tr(e.nome) + ' (' + tr(e.descr) + ')');
      box.appendChild(b);
    });
  }

  function aggiorna() {
    var base = $('solo-curati').checked ? siti.filter(function (s) { return s.curato; }) : siti;
    if ($('solo-unesco').checked) base = base.filter(function (s) { return s.unesco; });
    if ($('solo-italiano').checked) base = base.filter(function (s) { return s.curato || s.lingua === 'it'; });
    if ($('solo-studiosi').checked) {
      if (QUALI) base = base.filter(function (s) { return QUALI[s.id]; });
      else caricaQuali();     /* il filtro si applica appena arriva l'elenco (pochi decimi di secondo) */
    }
    if (filtri.miei) base = base.filter(function (s) { return eMio(s, filtri.miei); });
    visibili = A.filtra(base, filtri);
    if (densitaAccesa) aggiornaDensita();
    if (pronta) {
      mappa.getSource('curati').setData({
        type: 'FeatureCollection',
        features: visibili.filter(function (s) { return s.curato; }).map(punto)
      });
      var dalMondo = visibili.filter(function (s) { return !s.curato; });
      var pochi = dalMondo.length <= MAX_DA_LONTANO;
      mappa.getSource('mondo').setData({
        type: 'FeatureCollection',
        features: dalMondo.filter(function (s) { return pochi || s.fama >= sogliaFama; }).map(punto)
      });
      mappa.getSource('mondo2').setData({
        type: 'FeatureCollection',
        features: pochi ? [] : dalMondo.filter(function (s) { return s.fama < sogliaFama; }).map(punto)
      });
    }
    $('azzera').hidden = !(filtri.testo || filtri.paese || filtri.famiglia || filtri.finoA < 9999 || filtri.miei || $('solo-studiosi').checked || $('solo-curati').checked || $('solo-unesco').checked ||
      $('solo-italiano').checked || $('solo-vista').checked ||
      A.EPOCHE.some(function (e) { return filtri.epoche[e.id] === false; }) ||
      A.CATEGORIE.some(function (c) { return filtri.categorie[c.id] !== (c.id === 'a'); }));
    disegnaElenco();
    if (!$('numeri').hidden) disegnaNumeri();
  }

  /* Elenco a sinistra: i più noti prima; se stai cercando un nome, prima quelli che cominciano così. */
  function disegnaElenco() {
    var lista = visibili, inVista = $('solo-vista').checked && pronta;
    if (inVista) {
      var lim = mappa.getBounds();
      lista = visibili.filter(function (s) { return lim.contains([s.lon, s.lat]); });
    }
    $('conta').textContent = L.numero(lista.length);
    $('conta-testo').textContent = tr(inVista ? 'siti in questa parte di mappa' : 'siti con scheda');
    var t = A.semplifica(filtri.testo).trim();
    function comincia(s) { return t && (A.semplifica(nomeDi(s)).indexOf(t) === 0 || A.semplifica(s.nome).indexOf(t) === 0) ? 1 : 0; }
    var vicinoA = inVista ? centroVicino : null;
    if (vicinoA) lista.forEach(function (s) { s.kmDa = A.distanzaKm(vicinoA, s); });
    var ordinati = lista.slice().sort(function (a, b) {
      if (vicinoA && !t) return a.kmDa - b.kmDa;
      return (comincia(b) - comincia(a)) || (b.curato - a.curato) || (b.fama - a.fama) || (a.nome < b.nome ? -1 : 1);
    });
    /* attorno alla tua posizione il messaggio lo scrive vicino.js (anche «Niente qui intorno…»): non lo copro */
    if (vicinoA && !vicinoA.mia) {
      scriviStato(tr('{n} siti con scheda attorno a {luogo}, dal più vicino.', { n: L.numero(lista.length), luogo: vicinoA.nome }));
    }
    var ul = $('elenco');
    ul.innerHTML = '';
    if (!ordinati.length) {
      ul.innerHTML = '<li class="vuoto">' + A.sicuro(tr(inVista ? 'Nessun sito con scheda in questa parte di mappa: sposta o allontana la mappa.'
        : 'Nessun sito con questi filtri. Prova con meno parole, o premi «Togli tutti i filtri».')) + '</li>';
    }
    ordinati.slice(0, MAX_ELENCO).forEach(function (s) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.id = s.id;     /* per il collaudo d'apertura del Metodo (App.apri del primo luogo dell'elenco) */
      b.innerHTML = '<i' + (s.unesco ? ' class="oro" title="' + A.sicuro(tr('Patrimonio UNESCO')) + '"' : '') + ' style="background:' + A.epocaDi(s.anno).colore + '"></i>' +
        '<span><strong>' + A.sicuro(nomeDi(s)) + '</strong><small>' +
        (altroNome(s) ? '<em>' + A.sicuro(altroNome(s)) + '</em> · ' : '') +
        (vicinoA ? '<span class="distanza">' + A.sicuro(Vicino.scriviKm(s.kmDa, L.attuale())) + '</span> · ' : '') +
        A.sicuro([L.nome(s.paese), quandoDi(s) || L.nome(s.tipo)]
          .filter(Boolean).join(' · ')) + '</small></span>' +
        (!s.curato && s.lingua !== 'it' ? '<abbr title="' + A.sicuro(tr('Testo della scheda in {lingua}', { lingua: nomeLingua(s.lingua) })) + '">' +
          A.sicuro(s.lingua.slice(0, 3).toUpperCase()) + '</abbr>' : '');
      b.addEventListener('click', function () { apriSito(s, true); });
      li.appendChild(b);
      ul.appendChild(li);
    });
    if (ordinati.length > MAX_ELENCO) {
      var nota = document.createElement('li');
      nota.className = 'vuoto';
      nota.textContent = tr('Mostrati i {n} più noti: per trovare gli altri usa la ricerca, il paese o la mappa.', { n: MAX_ELENCO });
      ul.appendChild(nota);
    }
    disegnaGalleria(ordinati);
  }

  /* Striscia di fotografie dei siti più noti fra quelli visibili. */
  var giroGalleria = 0;
  function disegnaGalleria(ordinati) {
    /* Le schede dell'Atlante vengono mescolate (sempre allo stesso modo) per mostrare epoche e continenti diversi. */
    function peso(s) {
      var h = 0;
      for (var i = 0; i < s.id.length; i++) h = (h * 31 + s.id.charCodeAt(i)) % 9973;
      return h;
    }
    var mano = ordinati.filter(function (s) { return s.curato; }).sort(function (a, b) { return peso(a) - peso(b); });
    var altri = ordinati.filter(function (s) { return !s.curato; });
    var io = ++giroGalleria, candidati = mano.slice(0, 14).concat(altri.slice(0, 14));
    Promise.all(candidati.map(function (s) { return fotoDi(s).catch(function () { return ''; }); })).then(function (foto) {
      if (io !== giroGalleria) return;
      var nastro = $('galleria-nastro');
      nastro.innerHTML = '';
      var messi = 0;
      candidati.forEach(function (s, i) {
        if (!foto[i] || messi >= 18) return;
        messi++;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'figurina';
        b.style.setProperty('--colore', A.epocaDi(s.anno).colore);
        var img = new Image();
        img.loading = 'lazy';
        img.alt = '';
        img.onerror = function () { b.remove(); };     // foto sparita da Wikipedia (Messina-Gonfalone.png, 23/12/2026): niente riquadro vuoto
        img.src = foto[i];
        var nome = document.createElement('span');
        nome.textContent = nomeDi(s);
        b.appendChild(img);
        b.appendChild(nome);
        b.addEventListener('click', function () { apriSito(s, true); });
        nastro.appendChild(b);
      });
      $('galleria').hidden = messi === 0;
    });
  }

  /* ---------- Schede ---------- */
  function apriSito(s, vola, vicino) {
    fermaGiro();
    if (vola && mappa) {
      mappa.flyTo({
        center: [s.lon, s.lat], zoom: Math.max(mappa.getZoom(), vicino || 5.5), padding: margini(),
        duration: pocoMovimento ? 0 : 2200
      });
    }
    evidenzia(s);
    ricorda(s.id);
    document.body.classList.remove('pannello-aperto');
    $('numeri').hidden = true;
    /* la stessa scheda già aperta che si ridisegna (arrivo dei nomi, lingua cambiata): resta dov'era chi legge, senza «Carico la scheda…» */
    var giaAperta = schedaAperta === s && !$('scheda').hidden && $('scheda').getAttribute('data-sito') === s.id;
    ridisegno = giaAperta ? { id: s.id, alto: $('scheda').scrollTop } : null;
    schedaAperta = s;
    if (!giaAperta) {
      $('scheda-corpo').innerHTML = '<h2 class="solo">' + A.sicuro(nomeDi(s)) + '</h2><p class="nota">' + A.sicuro(tr('Carico la scheda…')) + '</p>';
      mostraScheda();
    }
    $('scheda').setAttribute('data-sito', s.id);
    Promise.all([dettaglio(s), leggiExtra(s.id).catch(function () {})]).then(function (r) {
      var d = r[0];
      if ($('scheda').getAttribute('data-sito') !== s.id) return;
      if (!d) {
        $('scheda-corpo').innerHTML = '<h2 class="solo">' + A.sicuro(nomeDi(s)) + '</h2><p class="nota">' + A.sicuro(tr('Non riesco a leggere la scheda di questo sito.')) + '</p>';
        return;
      }
      disegnaScheda(s, d);
    });
  }

  /* «…/#Q12345»: apre la scheda di quel sito (all'avvio senza mappa, e quando si incolla un link nuovo nella stessa pagina) */
  function apriDaIndirizzo() {
    var id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
    if (id === 'insegnanti') { if ($('scheda').getAttribute('data-sito') !== 'insegnanti') apriInsegnanti(); return; }
    if (id === 'famiglie') { if ($('scheda').getAttribute('data-sito') !== 'famiglie') apriFoglio(); return; }
    if (id === 'scoperte') { if ($('scheda').getAttribute('data-sito') !== 'scoperte') apriScoperte(); return; }
    if (id && perId[id] && ($('scheda').hidden || schedaAperta !== perId[id])) apriSito(perId[id], true);
  }
  window.addEventListener('hashchange', apriDaIndirizzo);

  function ricorda(id) {
    try { history.replaceState(null, '', id ? '#' + encodeURIComponent(id) : location.pathname + location.search); } catch (e) {}
  }

  var schedaAperta = null, zonaAperta = null;
  function chiudiScheda() {
    if (voceScheda) voceScheda.ferma();
    schedaAperta = null;
    $('scheda').hidden = true;
    $('scheda').removeAttribute('data-sito');     /* una risposta in ritardo non deve riaprire la scheda chiusa */
    evidenzia(null);
    ricorda('');
    if (mappa) mappa.easeTo({ padding: { top: 0, left: 0, right: 0, bottom: 0 }, duration: 400 });
  }

  var memoriaFile = {};
  function dettaglio(s) {
    if (s.curato) return Promise.resolve(s);
    var nome = 'dati/schede/' + (s.file < 10 ? '0' : '') + s.file + '.json';
    if (!memoriaFile[nome]) {
      memoriaFile[nome] = fetch(nome, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (lista) {
        var m = {};
        lista.forEach(function (x) { m[x.id] = x; });
        return m;
      }).catch(function () {
        delete memoriaFile[nome];     /* rete caduta un momento: alla prossima richiesta si riprova */
        return {};
      });
    }
    return memoriaFile[nome].then(function (m) { return m[s.id] || null; });
  }

  function riga(etichetta, valore) {
    return valore ? '<dt>' + etichetta + '</dt><dd>' + A.sicuro(valore) + '</dd>' : '';
  }
  var LINGUE = { it: 'italiano', en: 'inglese', fr: 'francese', es: 'spagnolo', de: 'tedesco', pt: 'portoghese',
    ca: 'catalano', nl: 'olandese', ru: 'russo', pl: 'polacco', sv: 'svedese', el: 'greco', tr: 'turco', ar: 'arabo',
    he: 'ebraico', ja: 'giapponese', zh: 'cinese', uk: 'ucraino', cs: 'ceco', da: 'danese', no: 'norvegese',
    fi: 'finlandese', hu: 'ungherese', ro: 'rumeno', bg: 'bulgaro', sr: 'serbo', hr: 'croato', fa: 'persiano',
    ko: 'coreano', hy: 'armeno', ka: 'georgiano', eu: 'basco', gl: 'galiziano', mk: 'macedone', cy: 'gallese',
    uz: 'uzbeco', lt: 'lituano', lv: 'lettone', et: 'estone', be: 'bielorusso', sl: 'sloveno', sk: 'slovacco',
    id: 'indonesiano', vi: 'vietnamita', th: 'thailandese', az: 'azero' };

  function nomeLingua(lingua) { return LINGUE[lingua] ? tr(LINGUE[lingua]) : tr('un\'altra lingua ({codice})', { codice: lingua }); }

  /* «traducibile»: il testo (e, per le sezioni libere, anche il titolo) può essere tradotto sul momento. */
  /* l'inizio della voce della Viquipèdia per i siti dei Països Catalans la cui scheda viene da un'altra Wikipedia (strumenti/viquipedia.py,
     dati/extra «v»): solo per chi legge in catalano; testo scritto da persone in catalano, con il link e la licenza (COMPITO-CATALA) */
  function sezioneViquipedia(s, linguaPagina) {
    var v = VIQUIPEDIA[s.id];
    if (L.attuale() !== 'ca' || linguaPagina === 'ca' || !v || !v.t || !v.x) return '';
    var link = 'https://ca.wikipedia.org/wiki/' + encodeURIComponent(String(v.t).replace(/ /g, '_'));
    return '<section class="viquipedia" lang="ca"><h3>' + A.sicuro(tr('Dalla Viquipèdia')) + '</h3><p translate="no">' + A.sicuro(v.x) + '</p>' +
      '<p class="fonte">' + A.sicuro(tr('Inizio della voce della Viquipèdia (licenza CC BY-SA 4.0).')) + ' <a target="_blank" rel="noopener" href="' +
      A.sicuro(link) + '">' + A.sicuro(tr('Leggi tutto sulla Viquipèdia')) + '</a></p></section>';
  }
  function blocco(titolo, testo, traducibile, ancheTitolo) {
    return testo ? '<h3 class="titolo-testo"' + (ancheTitolo ? ' data-tr' : '') + '>' + titolo + '</h3><p class="testo-scheda"' + (traducibile ? ' data-tr' : '') + '>' +
      A.sicuro(testo) + '</p>' : '';
  }

  /* ---------- Traduzione delle schede in altre lingue ----------
     Il testo viene tradotto sul momento dal traduttore aperto di Wikimedia (MinT) e ricordato su questo computer. */
  var TRADUTTORE = 'https://translate.wmcloud.org/api/translate';
  var LINGUE_TRAD = [{ id: 'it', nome: 'Italiano' }, { id: 'en', nome: 'English' },
    { id: 'es', nome: 'Castellano' }, { id: 'fr', nome: 'Français' }, { id: 'ca', nome: 'Català' }];
  var CODICI_TRAD = { no: 'nb', simple: 'en', 'be-tarask': 'be', 'zh-yue': 'yue', 'zh-min-nan': 'nan', 'zh-classical': 'lzh', sh: 'hr' };
  var giroTraduzione = 0, memoriaTrad = {};

  function traduciPezzo(testo, da, a) {
    var chiave = a + '\n' + testo;
    if (memoriaTrad[chiave]) return Promise.resolve(memoriaTrad[chiave]);
    var c = new AbortController();
    var timer = setTimeout(function () { c.abort(); }, 45000);
    return fetch(TRADUTTORE, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: c.signal,
      body: JSON.stringify({ source_language: CODICI_TRAD[da] || da, target_language: a, format: 'text', content: testo })
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      if (!d || typeof d.translation !== 'string' || !d.translation.trim()) throw new Error('risposta vuota');
      memoriaTrad[chiave] = a === 'ca' ? A.sigleCatalane(d.translation.trim()) : d.translation.trim();
      return memoriaTrad[chiave];
    }).finally(function () { clearTimeout(timer); });
  }

  /* nomi: i nomi propri da non far tradurre (nomiDaProteggere): si coprono prima di dividere il testo in pezzi,
     così un nome con un punto dentro («St. Albans») non finisce spezzato fra due pezzi. */
  function traduciTesto(testo, da, a, nomi) {
    var protetto = A.proteggiNomi(testo, nomi);
    var pezzi = A.spezza(protetto.testo, 1400), fatti = [];
    return pezzi.reduce(function (prima, pezzo) {
      return prima.then(function () { return traduciPezzo(pezzo, da, a); }).then(function (t) { fatti.push(t); });
    }, Promise.resolve()).then(function () { return A.rimettiNomi(fatti.join(' '), protetto.segni); });
  }

  /* Nomi propri protetti dal traduttore (Metodo Atlanti, punto 3): il traduttore di Wikimedia traduce anche i nomi dei luoghi
     come parole qualsiasi («Jam» del Minareto di Jam diventerebbe «marmellata»). Si proteggono il nome del sito nelle sue forme
     (nome dell'Atlante, titolo della pagina, nome nella lingua di partenza), che tornano con il nome nella lingua di arrivo
     quando gli archivi lo conoscono; la parte finale che lo distingue («Jam», «Pantalica») e gli altri nomi (per esempio
     i nomi antichi di Pleiades) restano come sono. */
  function nomiPropri(forme, arrivo) {
    var v = [];
    forme.forEach(function (f) {
      f = String(f || '').replace(/\s*\([^)]*\)\s*$/, '').trim();     // «Jam (Afghanistan)»: il titolo senza la parentesi
      if (f.length < 3) return;
      v.push([f, arrivo || f]);
      var parole = f.split(/\s+/), coda = parole[parole.length - 1];
      if (parole.length > 1 && coda.length >= 3 && /^[A-ZÀ-Ý]/.test(coda)) v.push([coda, coda]);
    });
    return v;
  }
  function nomiDaProteggere(s, da, a) {
    var arrivo = L.nomeSitoIn(a, s.id, s.nome);
    if (arrivo) arrivo = arrivo.charAt(0).toUpperCase() + arrivo.slice(1);
    var v = nomiPropri([nomeDi(s), s.nome, s.titolo, L.nomeSitoIn(da, s.id, s.nome)], arrivo);
    return v.concat(nomiPropri(((TESTI_STUDIOSI.nomi || {})[s.id] || []).map(function (n) { return n && n[0]; })));
  }

  function ricordaTraduzione(chiave, testi) {
    /* la traduzione della versione di prima della stessa scheda non serve più */
    var base = chiave.slice(0, chiave.lastIndexOf(':'));
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k !== chiave && (k === base || k.slice(0, k.lastIndexOf(':')) === base)) localStorage.removeItem(k);
      });
    } catch (e) {}
    try { localStorage.setItem(chiave, JSON.stringify(testi)); }
    catch (e) {
      /* Memoria piena: butto le traduzioni vecchie e riprovo una volta. */
      try {
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf('atl-tr:') === 0) localStorage.removeItem(k); });
        localStorage.setItem(chiave, JSON.stringify(testi));
      } catch (e2) {}
    }
  }

  /* Mostra i testi della scheda aperta nella lingua scelta («orig» = lingua originale). */
  function leggiIn(s, lingua, scelta) {
    var io = ++giroTraduzione;
    var pezzi = [].slice.call($('scheda-corpo').querySelectorAll('[data-tr]'));
    var statoTr = $('tr-stato');
    [].forEach.call($('scheda-corpo').querySelectorAll('[data-lingua]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lingua') === scelta));
    });
    pezzi.forEach(function (el) {
      if (el.originale === undefined) el.originale = el.textContent;
      el.textContent = el.originale;
      el.inLingua = el.getAttribute('data-da') || lingua;   // in che lingua è adesso (la voce non legge con la voce di un'altra lingua)
      el.classList.remove('in-attesa');
    });
    function qui() { return io === giroTraduzione && $('scheda').getAttribute('data-sito') === s.id && statoTr.isConnected; }
    var nomeScelta = '';
    LINGUE_TRAD.forEach(function (l) { if (l.id === scelta) nomeScelta = l.nome; });
    if (scelta === 'orig' || scelta === lingua || !nomeScelta) {
      statoTr.textContent = lingua === L.attuale() ? '' : tr('Stai leggendo il testo originale, in {lingua}.', { lingua: nomeLingua(lingua) });
      /* La riga di descrizione breve può essere in un'altra lingua: la porto in quella che si sta leggendo. */
      if (lingua === L.attuale()) pezzi.forEach(function (el) {
        var da = el.getAttribute('data-da');
        if (da && da !== lingua) traduciTesto(el.originale, da, lingua, nomiDaProteggere(s, da, lingua)).then(function (t) { if (qui()) { el.textContent = t; el.inLingua = lingua; } }).catch(function () {});
      });
      return;
    }
    /* nella chiave c'è anche un'impronta del testo: se la scheda viene riscritta, la vecchia traduzione non torna fuori */
    var impronta = 0;
    pezzi.map(function (el) { return el.originale || ''; }).join('\u0001').split('').forEach(function (c) {
      impronta = (impronta * 31 + c.charCodeAt(0)) | 0;
    });
    var chiave = 'atl-tr:' + s.id + ':' + scelta + ':' + (impronta >>> 0).toString(36), salvati = null;
    try { salvati = JSON.parse(localStorage.getItem(chiave) || 'null'); } catch (e) {}
    var fine = tr('Traduzione automatica in {a} (dal testo in {da}, con il traduttore aperto di Wikimedia): può contenere errori, soprattutto nei nomi.',
      { a: nomeScelta, da: nomeLingua(lingua) });
    /* Qualche riga (la descrizione breve) può essere in una lingua diversa dal resto della scheda. */
    function linguaDi(el) { return el.getAttribute('data-da') || lingua; }
    /* testi catalani preparati per l'Atlante (le schede scritte da noi: strumenti/traduzioni_ca_a_mano.json → dati/extra, chiave «c»):
       valgono solo per il testo italiano da cui sono stati tradotti; gli altri pezzi passano dal traduttore automatico (COMPITO-CATALA) */
    var pronti = scelta === 'ca' ? PREPARATI[s.id] || null : null;
    function preparato(el) { return (pronti && linguaDi(el) === 'it' && pronti[el.originale]) || ''; }
    if (pronti && pezzi.length && pezzi.every(preparato)) {
      pezzi.forEach(function (el) { el.textContent = preparato(el); el.inLingua = scelta; });
      statoTr.textContent = tr('Traduzione catalana preparata per l\'Atlante con l\'intelligenza artificiale, non ancora riletta da un madrelingua.');
      return;
    }
    if (Array.isArray(salvati) && salvati.length === pezzi.length) {
      pezzi.forEach(function (el, i) { el.textContent = salvati[i]; el.inLingua = scelta; });
      pezzi.forEach(function (el) { el.classList.remove('in-attesa'); });
      statoTr.textContent = fine;
      return;
    }
    pezzi.forEach(function (el) { el.classList.add('in-attesa'); });
    var tradotti = [];
    pezzi.reduce(function (prima, el, i) {
      return prima.then(function () {
        if (!qui()) throw new Error('cambiata');
        statoTr.textContent = tr('Traduco in {a}… (parte {i} di {n})', { a: nomeScelta, i: i + 1, n: pezzi.length });
        return linguaDi(el) === scelta ? el.originale : preparato(el) || traduciTesto(el.originale, linguaDi(el), scelta, nomiDaProteggere(s, linguaDi(el), scelta));
      }).then(function (t) {
        if (!qui()) throw new Error('cambiata');
        tradotti.push(t);
        el.textContent = t;
        el.inLingua = scelta;
        el.classList.remove('in-attesa');
      });
    }, Promise.resolve()).then(function () {
      statoTr.textContent = fine;
      ricordaTraduzione(chiave, tradotti);
    }).catch(function () {
      if (!qui()) return;
      pezzi.forEach(function (el) { el.classList.remove('in-attesa'); });
      statoTr.textContent = tr(tradotti.length ? 'Il traduttore si è fermato a metà: il resto è nella lingua originale ({lingua}). Riprova fra poco premendo di nuovo la lingua.' :
        'Il traduttore non risponde in questo momento: qui sotto c\'è il testo originale ({lingua}). Riprova fra poco premendo di nuovo la lingua.',
        { lingua: nomeLingua(lingua) });
    });
  }

  /* in inglese il punto decimale e «W» per ovest; in italiano, spagnolo, francese e catalano la virgola e «O» vanno già bene */
  function coordinateQui(s) {
    var c = A.coordinate(s.lat, s.lon);
    return L.attuale() === 'en' ? c.replace(/(\d),(\d)/g, '$1.$2').replace(/° O$/, '° W') : c;
  }

  /* «Segnala un errore» (Metodo Atlanti, punto 19): apre la app di posta con una mail già compilata (atlante, scheda, link,
     lingua) per l'indirizzo comune a tutti gli atlanti, deciso da Stefano il 23/12/2026. L'indirizzo è scritto a pezzi, così
     i programmi che raccolgono indirizzi nelle pagine non lo trovano intero; lo legge anche strumenti/manda_resoconto.py
     (la mail del giro mensile va allo stesso indirizzo). L'Atlante non manda niente da solo: la mail la spedisce chi scrive, se vuole. */
  function indirizzoSegnalazioni() { return ['earthandbeyond.problems', 'gmail.com'].join('@'); }
  function mailSegnalazione(s) {
    var link = location.origin + location.pathname + '#' + encodeURIComponent(s.id);
    var oggetto = '[' + tr('Atlante Archeologico') + '] ' + tr('Errore nella scheda: {nome}', { nome: nomeDi(s) });
    var corpo = [tr('Che cosa è sbagliato? (nome, posizione, data, tipo, testo, foto…)'), '', '',
      tr('Qual è il dato giusto, e dove lo hai letto? (se lo sai)'), '', '', '---', tr('Atlante Archeologico'),
      tr('Luogo: {nome}', { nome: nomeDi(s) }) + ' · ' + L.nome(s.paese) + ' · ' + s.id, link,
      tr('Lingua dell\'app') + duePunti() + L.NOMI_LINGUE[L.attuale()]].join('\n');
    return 'mailto:' + indirizzoSegnalazioni() + '?subject=' + encodeURIComponent(oggetto) + '&body=' + encodeURIComponent(corpo);
  }
  /* Resta anche la segnalazione pubblica sul progetto dell'Atlante (GitHub, serve un account gratuito).
     Dentro ci sono solo il luogo e il link: nessun dato di chi scrive. Queste le legge strumenti/segnalazioni.py. */
  var SEGNALAZIONI = 'https://github.com/stefanokohtao/atlante-archeologico/issues/new';
  function indirizzoSegnalazione(s) {
    var link = location.origin + location.pathname + '#' + encodeURIComponent(s.id);
    var titolo = tr('Errore nella scheda: {nome}', { nome: nomeDi(s) }) + ' (' + s.id + ')';
    var corpo = [tr('Luogo: {nome}', { nome: nomeDi(s) }) + ' · ' + L.nome(s.paese) + ' · ' + s.id, link, '',
      '### ' + tr('Che cosa è sbagliato? (nome, posizione, data, tipo, testo, foto…)'), '', '',
      '### ' + tr('Qual è il dato giusto, e dove lo hai letto? (se lo sai)'), '', '', '— ' + L.NOMI_LINGUE[L.attuale()]].join('\n');
    return SEGNALAZIONI + '?title=' + encodeURIComponent(titolo) + '&body=' + encodeURIComponent(corpo);
  }

  /* Punti che gli archivi danno solo a grandi linee: più luoghi nello stesso identico punto (s.vaga = quanti sono),
     oppure coordinate arrotondate (s.vaga = 1; s.vagaKm: al centesimo di grado circa 1 km, al decimo 10, al grado 100).
     Le schede scritte a mano non si toccano. */
  function segnaPosizioniVaghe() {
    var conta = {};
    function chiave(s) { return s.lat.toFixed(5) + ',' + s.lon.toFixed(5); }
    function decimali(x) { return (String(x).split('.')[1] || '').length; }
    siti.forEach(function (s) { if (!s.curato && !s.zonaKm) conta[chiave(s)] = (conta[chiave(s)] || 0) + 1; });
    siti.forEach(function (s) {
      if (s.curato || s.zonaKm) return;   // i luoghi fragili hanno già la loro frase (avvertenze.js)
      var n = conta[chiave(s)];
      var d = Math.max(decimali(s.lat), decimali(s.lon));
      s.vaga = n > 1 ? n : (d <= 2 ? 1 : 0);
      s.vagaKm = d === 0 ? 100 : d === 1 ? 10 : 1;
    });
  }
  function avvisoPosizione(s) {
    if (!s.vaga) return '';
    return '<p class="nota posizione-vaga">⚠ ' + A.sicuro(s.vaga > 1 ?
      tr('Posizione approssimata: gli archivi segnano {n} luoghi in questo stesso punto, che indica solo la zona.', { n: L.numero(s.vaga) }) :
      tr('Posizione approssimata: gli archivi danno le coordinate solo a grandi linee (circa {km} km).', { km: L.numero(s.vagaKm || 1) })) + '</p>';
  }

  /* ---------- pezzi comuni del Metodo Atlanti nella scheda (24/12/2026) ---------- */
  /* «Affidabilità visibile» (affidabilita.js): quanto è completa la scheda e da quante fonti viene. Per un sito archeologico
     contano un testo (vale doppio), la datazione, la civiltà, la scoperta (chi o quando), una foto e la posizione precisa.
     Le fonti sono gli archivi che hanno davvero questo sito (Wikidata, Wikipedia, gli archivi degli studiosi, le fonti delle ricerche).
     Niente «controllata il» né «riletta a mano»: le letture uno per uno le fanno programmi, non persone, e la data non è nei dati. */
  function fontiDelSito(s, d) {
    var x = (ESPERTI.siti || {})[s.id] || {}, r = RICERCHE[s.id], f = {};
    if (/^Q[1-9]\d*$/.test(s.id)) f.wikidata = 1;
    if (d.wiki) f.wikipedia = 1;
    if (d.fonte === 'pleiades' || /^pl\d/.test(s.id)) f.pl = 1;
    Object.keys(x.l || {}).forEach(function (k) { f[k] = 1; });
    ['pl', 'da', 'fr', 'un', 'gn'].forEach(function (k) { if (x[k]) f[k] = 1; });
    ((r && r.f) || []).forEach(function (_, i) { f['ricerca' + i] = 1; });
    return Object.keys(f).length;
  }
  /* una scheda è «riletta a mano» solo se una persona l'ha riletta davvero: in dati/siti_*.json «riletta»: { chi, quando: 'AAAA-MM-GG' }.
     Le letture uno per uno dei revisori dell'Atlante le fanno programmi: non contano (punto 15, regola di COMPITO-GIALLI) */
  function rilettaDaPersona(d) {
    var r = d && d.riletta;
    return !!(r && typeof r.chi === 'string' && r.chi.trim() && /^\d{4}-\d{2}-\d{2}$/.test(r.quando || ''));
  }
  function affidabilitaScheda(s, d, datazione, testo) {
    if (typeof Affidabilita === 'undefined') return '';
    var voce = { testo: testo, datazione: datazione, civilta: d.civilta, scoperta: d.scopritori || s.annoScoperta || d.scoperta,
      foto: d.foto || s.foto, posizione: s.vaga || s.zonaKm ? '' : 'sì' };
    var riletta = !!s.curato && rilettaDaPersona(d);
    return Affidabilita.blocco(voce, { campi: [['testo', 2], 'datazione', 'civilta', 'scoperta', 'foto', 'posizione'], fonti: fontiDelSito(s, d),
      manoDiPersona: riletta, controllata: riletta ? d.riletta.quando : '' },
      function (t) { return tr(t); }, L.attuale());
  }
  /* «Il mio viaggio» (viaggio.js), «Tutto su questo posto» (posto.js) e «Nei dintorni, dagli altri atlanti» (ponte.js):
     come per «Portami lì», niente se gli archivi danno il punto solo a gradi interi (circa 100 km) */
  var PARTI_POSTO = ['guida', 'meteo', 'sito', 'strada', 'musei', 'webcam'];   // Open-Meteo: gratis solo per uso non commerciale (LICENZE.md)
  /* niente punto preciso: archivi che danno solo gradi interi (~100 km), o luogo fragile (strumenti/luoghi_fragili.json, LINEE-GUIDA §2:
     se ne pubblica solo la zona; niente «Portami lì», viaggio, coordinate scritte, link al punto) */
  function soloZona(s) { return (!!s.vaga && s.vagaKm >= 100) || s.zonaKm > 0; }
  function qidDi(s) { return /^Q[1-9]\d*$/.test(s.id) ? s.id : ''; }
  function datiPosto(s) { return { lat: s.lat, lon: s.lon, nome: nomeDi(s), qid: qidDi(s), sito: sitoUfficiale(s) }; }
  function opzioniPosto() { return { tr: function (t) { return tr(t); }, lingua: L.attuale(), parti: PARTI_POSTO }; }
  function viaggioEPosto(s) {
    if (soloZona(s)) return '';
    return (typeof Viaggio !== 'undefined' ? Viaggio.bottone({ id: s.id, nome: nomeDi(s), lat: s.lat, lon: s.lon }, { tr: function (t) { return tr(t); }, prefisso: 'archeologico' }) : '') +
      (typeof Posto !== 'undefined' ? Posto.blocco(datiPosto(s), opzioniPosto()) : '');
  }
  function collegaPostoEPonte(s) {
    if (soloZona(s)) return;
    if (typeof Posto !== 'undefined') Posto.collega($('scheda-corpo'), datiPosto(s), opzioniPosto());
    if (typeof Ponte !== 'undefined' && $('ponte')) Ponte.collega({ contenitore: $('ponte'), tr: function (t) { return tr(t); }, lingua: L.attuale(),
      atlante: 'archeologico', raggio: 30, lat: s.lat, lon: s.lon });
  }
  /* «Scopri di più su» e «Correggi alla fonte» (collegamenti.js): Wikipedia nella lingua dell'app e Wikidata; la correzione si fa
     su Wikidata, e al giro mensile torna da sola nell'Atlante. Se la pagina che gli archivi collegavano parlava di un altro luogo
     (senzaPagina) niente «Scopri di più»: porterebbe a quella pagina sbagliata; resta «Correggi alla fonte», dove la si sistema. */
  function collegamentiDi(s, d, linguaPagina, senzaPagina) {
    if (typeof Collegamenti === 'undefined') return '';
    var w = {}; if (d.wiki) w[linguaPagina] = d.wiki;
    /* lingueWiki (Metodo, 29/12/2026): se la voce manca nella lingua scelta il link va a quella che c'è e lo scrive, «Wikipedia (English)»;
       per le schede scritte a mano ci sono i titoli nelle altre lingue. Se non si sa (dato non ancora scaricato) si va alla pagina
       da cui viene il testo, che c'è di sicuro */
    var lw = senzaPagina ? null : LINGUE_WIKI[s.id];
    if (lw && typeof lw === 'object') { Object.keys(lw).forEach(function (l) { if (typeof lw[l] === 'string' && lw[l]) w[l] = lw[l]; }); lw = Object.keys(w).join(' '); }
    var p = { qid: senzaPagina ? '' : qidDi(s), wikipedia: w, lat: s.zonaKm ? null : s.lat, lon: s.zonaKm ? null : s.lon, temi: [] };
    if (typeof lw === 'string' && lw) p.lingueWiki = lw;
    return Collegamenti.app(p, function (t) { return tr(t); }, L.attuale()) +
      Collegamenti.correggi({ qid: qidDi(s) }, function (t) { return tr(t); });
  }

  function disegnaScheda(s, d) {
    if (voceScheda) voceScheda.ferma();   // la voce della scheda di prima non continua su questa
    var e = A.epocaDi(s.anno);
    var lingua = /^[a-z][a-z-]{1,11}$/.test(d.wikiLingua || '') ? d.wikiLingua : 'it';
    var inLingua = nomeLingua(lingua);
    var pagina = 'https://' + lingua + '.wikipedia.org/wiki/' + encodeURIComponent(String(d.wiki || s.nome).replace(/ /g, '_'));
    var senzaPagina = !s.curato && !d.wiki;   // la pagina collegata negli archivi parlava di un altro luogo: testo breve nostro
    var daPleiades = d.fonte === 'pleiades';  // luogo preso direttamente da Pleiades (strumenti/pleiades_luoghi.py): niente Wikipedia
    var daRicerca = d.fonte === 'ricerca';    // sito trovato dai ricercatori dell'Atlante, senza pagina di Wikipedia (strumenti/ricerche.py)
    /* il testo delle schede scritte a mano (e di quelle col testo breve nostro) è sempre in italiano: la lingua della pagina
       di Wikipedia serve solo al collegamento (Djenné-Djenno, Sannai-Maruyama e Madjedbebe rimandano a Wikipedia in inglese) */
    var linguaPagina = lingua;
    if (s.curato || senzaPagina) { lingua = 'it'; inLingua = nomeLingua('it'); }
    if (s.zonaKm) { lingua = d.descrEn ? 'en' : 'it'; inLingua = nomeLingua(lingua); }   // luogo fragile: c'è solo la descrizione di Wikidata
    var datazione = d.datazione ? L.data(d.datazione) : daPleiades ? (datazioneArchivi(s) || quandoDi(s)) : (quandoDi(s) || datazioneArchivi(s) || datazioneTesto(s));
    var nelConfronto = confronto.indexOf(s) !== -1;
    var html = '<div id="foto" class="foto"></div>' +
      '<p class="etichetta" style="color:' + e.colore + '">' + A.sicuro(tr(e.nome)) + ' · ' + A.sicuro(L.nome(s.tipo)) + '</p>' +
      '<h2>' + A.sicuro(nomeDi(s)) + '</h2>' +
      rigaAltroNome(s) +
      '<p class="dove">' + (A.bandieraDi(s.paese, BANDIERE) ? bandierina(A.bandieraDi(s.paese, BANDIERE)) + ' ' : '') + A.sicuro(L.nome(s.paese)) + '</p>' +
      /* «Scoperta recente» (29/12/2026): l'ultima scoperta controllata in questo luogo, se c'è (riempiScoperta quando arriva il file) */
      '<section id="scoperta-recente" class="scoperta-recente"' + (riquadroScoperta(s) ? '>' + riquadroScoperta(s) : ' hidden>') + '</section>' +
      /* per i luoghi presi da Pleiades il testo è la descrizione degli studiosi di Pleiades (684 luoghi; prima risultavano «senza testo»,
         controllo totale del 29/12/2026) */
      affidabilitaScheda(s, d, datazione, s.curato ? d.storia : daRicerca ? (d.testi && d.testi[L.attuale()]) || d.intro :
        daPleiades ? ((TESTI_STUDIOSI.testi[s.id] || [])[0] || '') : d.esteso || d.intro || d.storia) +
      (s.unesco || (!s.curato && sogliaNoti && s.fama >= sogliaNoti) ? '<p class="medaglie">' +
        (s.unesco ? '<span class="medaglia oro">' + A.sicuro(tr('Patrimonio UNESCO')) + '</span>' : '') +
        (!s.curato && sogliaNoti && s.fama >= sogliaNoti ? '<span class="medaglia" title="' + A.sicuro(tr('Presente in {n} pagine di Wikipedia e degli altri progetti Wikimedia', { n: s.fama })) + '">★ ' +
          A.sicuro(tr('Fra i più conosciuti al mondo')) + '</span>' : '') + '</p>' : '') +
      '<dl>' + riga(tr('Tipo di luogo'), tr((A.FAMIGLIE.filter(function (f) { return f.id === s.famiglia; })[0] || {}).nome || '')) +
      riga(tr('Datazione'), datazione) + riga(tr('Civiltà'), L.nome(d.civilta)) +
      riga(tr('Periodo'), d.civilta ? '' : periodoPleiades(s, datazione)) +
      riga(tr('Scoperto da'), d.scopritori) +
      riga(tr('Anno della scoperta'), s.annoScoperta ? String(s.annoScoperta) : '') +
      riga(tr('Coordinate'), s.zonaKm ? '' : coordinateQui(s)) + '</dl>' + avvisoPosizione(s) +
      /* luogo fragile: si dice che la posizione è imprecisa apposta, senza il motivo (avvertenze.js, pezzo comune) */
      (typeof Avvertenze !== 'undefined' ? Avvertenze.zona(s, function (t) { return tr(t); }) : '') +
      /* «Portami lì»: pezzo comune del Metodo Atlanti (portami.js). Apple sul Mac e sull'iPhone, Google altrove, più «Apri questo
         posto in»; se gli archivi danno il punto solo a grandi linee lo dice, e con le coordinate a gradi interi (~100 km) niente bottone */
      Portami.blocco({ lat: s.lat, lon: s.lon, nome: nomeDi(s), approssimato: !!s.vaga || s.zonaKm > 0, soloZona: soloZona(s) }, function (t) { return tr(t); }) +
      /* «Prima di andare» (avvertenze.js, pezzo comune, 26/12/2026): orari e divieti del posto, niente scavi né reperti portati via */
      (typeof Avvertenze !== 'undefined' ? Avvertenze.blocco(['luogo', 'scavo'], function (t) { return tr(t); }) : '') +
      bigliettiUfficiali(s) +
      /* «Ascolta la scheda»: pezzo comune voce.js (28/12/2026), solo voci del dispositivo; «Stampa»: la scheda sola su carta (stile.css, @media print) */
      (voceScheda ? voceScheda.bottone() : '') +
      '<p class="azioni"><button type="button" id="dall-alto" class="bottone-piccolo pieno">' + A.sicuro(tr('Vola sul sito in 3D')) + '</button> ' +
      '<button type="button" id="stampa" class="bottone-piccolo">🖨 ' + A.sicuro(tr('Stampa')) + '</button> ' +
      '<button type="button" id="al-confronto" class="bottone-piccolo">' +
      A.sicuro(tr(nelConfronto ? 'Togli dal confronto' : 'Aggiungi al confronto')) + '</button>' +
      (sitoUfficiale(s) ? ' <a class="bottone-piccolo ufficiale" target="_blank" rel="noopener noreferrer" href="' + A.sicuro(sitoUfficiale(s)) + '" title="' +
        A.sicuro(tr('Si apre in una nuova scheda: {indirizzo}', { indirizzo: sitoUfficiale(s).replace(/^https?:\/\/(www\.)?/, '').split('/')[0] })) + '">' +
        A.sicuro(tr('Sito ufficiale')) + ' <span aria-hidden="true">↗</span></a>' : '') +
      (paginaUnesco(s) ? ' <a class="bottone-piccolo ufficiale" target="_blank" rel="noopener noreferrer" href="' + paginaUnesco(s) + '" title="' +
        A.sicuro(tr('Si apre in una nuova scheda: {indirizzo}', { indirizzo: 'whc.unesco.org' })) + '">' +
        A.sicuro(tr('Pagina UNESCO')) + ' <span aria-hidden="true">↗</span></a>' : '') +
      ' <button type="button" id="preferito" class="bottone-piccolo mio" aria-pressed="' + eMio(s, 'p') + '">★ ' + A.sicuro(tr('Preferito')) + '</button>' +
      ' <button type="button" id="visitato" class="bottone-piccolo mio" aria-pressed="' + eMio(s, 'v') + '">✓ ' + A.sicuro(tr('Ci sono stato')) + '</button>' +
      ' <button type="button" id="nota-mia" class="bottone-piccolo mio" aria-pressed="' + eMio(s, 'n') + '" aria-controls="nota-box" aria-expanded="' + eMio(s, 'n') + '">✎ ' +
        A.sicuro(tr('La mia nota')) + '</button>' +
      ' <button type="button" id="condividi" class="bottone-piccolo">' + A.sicuro(tr('Condividi')) + '</button>' +
      ' <button type="button" id="cita" class="bottone-piccolo" aria-controls="cita-testo">❝ ' + A.sicuro(tr('Cita questa scheda')) + '</button>' +
      ' <a id="segnala" class="bottone-piccolo segnala" href="' + A.sicuro(mailSegnalazione(s)) + '" title="' +
        A.sicuro(tr('Si apre la tua app di posta con una mail già pronta per chi cura l\'Atlante. Grazie!')) + '">⚑ ' + A.sicuro(tr('Segnala un errore')) + '</a>' +
      ' <a class="bottone-piccolo segnala" target="_blank" rel="noopener noreferrer" href="' + A.sicuro(indirizzoSegnalazione(s)) + '" title="' +
        A.sicuro(tr('Si apre GitHub: serve un account gratuito e la segnalazione sarà pubblica. Grazie!')) + '">' + A.sicuro(tr('Segnala su GitHub')) + '</a></p>' +
      '<p id="cita-testo" class="nota cita-testo" hidden></p>' +
      '<p class="nota stato-confronto" role="status"></p>' +
      '<div id="nota-box" class="nota-mia"' + (note[s.id] ? '' : ' hidden') + '><label for="nota-testo">' + A.sicuro(tr('La mia nota')) + ' <small>' +
        A.sicuro(tr('(resta solo su questo dispositivo)')) + '</small></label><textarea id="nota-testo" rows="3" maxlength="' + A.MAX_NOTA + '" translate="no"></textarea>' +
        '<p id="nota-stato" class="nota" role="status"></p></div>' + viaggioEPosto(s);
    var straniera = lingua !== 'it';
    var barra = '<div class="avviso-lingua' + (straniera ? '' : ' quieta') + '"><div class="lingue" role="group" aria-label="' + A.sicuro(tr('Lingua in cui leggere la scheda')) + '">' +
      '<span>' + A.sicuro(tr('Leggi in:')) + '</span>' + LINGUE_TRAD.map(function (l) {
        return l.id === lingua ? '' : '<button type="button" data-lingua="' + l.id + '" aria-pressed="false">' + l.nome + '</button>';
      }).join('') + '<button type="button" data-lingua="orig" aria-pressed="false">' +
      (straniera ? A.sicuro(tr('Originale ({lingua})', { lingua: inLingua })) : 'Italiano') + '</button></div>' +
      '<p id="tr-stato" role="status"></p>' +
      (straniera && !s.zonaKm ? '<p class="nota">' + A.sicuro(tr('Oppure')) + ' <a target="_blank" rel="noopener" href="https://translate.google.com/translate?sl=auto&amp;tl=' +
        L.attuale() + '&amp;u=' + encodeURIComponent(pagina) + '">' + A.sicuro(tr('apri la pagina intera tradotta da Google')) + '</a>.</p>' : '') + '</div>';
    if (daRicerca) {
      var tradotto = d.testi && d.testi[L.attuale()];
      html += '<p class="nota da-ricerca">' + A.sicuro(tr('Sito che non ha ancora una pagina su Wikipedia: la scheda è stata scritta per l\'Atlante partendo dalle fonti elencate qui sotto, in «Dalle ricerche».')) + '</p>' +
        (tradotto ? blocco(tr('In breve'), tradotto, false) + blocco(tr('La scoperta e gli scavi'), (d.scopertaTesti || {})[L.attuale()] || '', false) :
          barra + blocco(tr('In breve'), d.intro, true) + blocco(tr('La scoperta e gli scavi'), d.scoperta, true));
    } else if (daPleiades) {
      html += '<p class="nota da-pleiades">' + A.sicuro(tr('Luogo del mondo antico registrato da Pleiades, l\'archivio dei luoghi antichi curato da università e studiosi. Che cosa ne sappiamo è qui sotto, in «Cosa dicono gli studiosi».')) + '</p>';
    } else if (s.curato) {
      html += barra + blocco(tr('Storia del sito'), d.storia, true) + blocco(tr('La scoperta'), d.scoperta, true) +
        blocco(tr('Reperti e cose da vedere'), d.reperti, true) +
        /* punto 4 della dotazione: le 117 schede dell'Atlante le ha scritte l'intelligenza artificiale (frase del modello del Metodo).
           Quando una persona competente ne rilegge una, in dati/siti_*.json la scheda ha «riletta»: { chi, quando } e la frase cambia */
        '<p class="nota testo-ia">' + A.sicuro(rilettaDaPersona(d) ? tr('Testo scritto con l\'intelligenza artificiale e riletto da una persona.') :
          tr('Testo scritto con l\'intelligenza artificiale, non ancora riletto da un esperto.')) + '</p>';
    } else {
      straniera = true;   // da qui in poi: tutti i testi si possono tradurre
      html += sezioneViquipedia(s, linguaPagina) + (s.zonaKm && !d.descr ? '' : barra) +
        (d.descr ? '<p class="dove" data-tr data-da="' + (d.descrEn ? 'en' : 'it') + '">' + A.sicuro(d.descr) + '</p>' : '') +
        blocco(tr('In breve'), d.esteso || d.intro, straniera) + blocco(tr('Storia del sito'), d.storia, straniera) +
        blocco(tr('La scoperta e gli scavi'), d.scoperta, straniera) + blocco(tr('Reperti e monumenti'), d.reperti, straniera) +
        (d.altro || []).map(function (a) { return blocco(A.sicuro(a[0]), a[1], straniera, straniera); }).join('');
    }
    html += '<section class="reperti-musei" hidden></section>';   // riempita da repertiMusei(s) quando arriva il file
    html += '<section class="modelli-3d" hidden></section>';       // riempita da modelli3d(s)
    html += sezioneRicerche(s) + sezioneAntichi(s) + sezioneStudiosi(s, daRicerca);
    html += '<section class="vicini"><h3>' + A.sicuro(tr('Siti vicini')) + '</h3><ul>' + A.vicini(siti, s, 6).map(function (v) {
        return '<li><button type="button" data-vicino="' + A.sicuro(v.sito.id) + '"><i style="background:' +
          A.epocaDi(v.sito.anno).colore + '"></i><span>' + A.sicuro(nomeDi(v.sito)) + (altroNome(v.sito) ? ' <em>(' + A.sicuro(altroNome(v.sito)) + ')</em>' : '') + '</span><small>' +
          (v.km < 1 ? A.sicuro(tr('meno di 1')) : L.numero(v.km)) + ' km</small></button></li>';
      }).join('') + '</ul></section>' +
      /* «Nei dintorni, dagli altri atlanti» (ponte.js): si riempie dopo, con i dati/ponte.json degli altri atlanti */
      (soloZona(s) ? '' : '<div id="ponte" class="ponte"></div>') +
      (daRicerca ? '<p class="fonte">' + A.sicuro(tr('Testo scritto per l\'Atlante da un programma di intelligenza artificiale, a partire dalle fonti citate.')) + '</p>' :
      daPleiades ? '<p class="fonte">' + A.sicuro(tr('Scheda breve con i dati di Pleiades (licenza CC BY 3.0).')) +
        ' <a target="_blank" rel="noopener" href="https://pleiades.stoa.org/places/' + encodeURIComponent(s.id.slice(2)) + '">' + A.sicuro(tr('Apri su Pleiades')) + '</a></p>' :
      s.zonaKm ? '<p class="fonte">' + A.sicuro(tr('Dati da Wikidata (CC0). Per proteggere questo luogo, l\'Atlante non mostra testi, foto e collegamenti che ne indicano il punto preciso.')) + '</p>' :
      '<p class="fonte">' + A.sicuro(s.curato || senzaPagina ? tr('Scheda scritta per l\'Atlante.') : tr('Testo tratto da Wikipedia in {lingua} (licenza CC BY-SA), dati da Wikidata.', { lingua: inLingua })) +
      (senzaPagina ? '' : ' <a target="_blank" rel="noopener" href="' + pagina + '">' + A.sicuro(tr('Leggi tutto su Wikipedia')) + '</a>') + '</p>') +
      collegamentiDi(s, d, linguaPagina, senzaPagina);
    $('scheda-corpo').innerHTML = html;
    collegaPostoEPonte(s);
    descrizioneStudiosi(s);
    nomiAntichi(s);
    repertiMusei(s);
    modelli3d(s);
    $('scheda').setAttribute('data-sito', s.id);
    mostraScheda();
    $('dall-alto').addEventListener('click', function () { if (mappa) voloRavvicinato(s); });
    $('stampa').addEventListener('click', stampaScheda);
    [['preferito', 'p'], ['visitato', 'v']].forEach(function (x) {
      $(x[0]).addEventListener('click', function () {
        segnaMio(s, x[1]);
        this.setAttribute('aria-pressed', String(eMio(s, x[1])));
      });
    });
    collegaNota(s);
    if ($('tr-stato')) {
      [].forEach.call($('scheda-corpo').querySelectorAll('[data-lingua]'), function (b) {
        b.addEventListener('click', function () {
          var scelta = b.getAttribute('data-lingua');
          /* Su una scheda in italiano il bottone «Italiano» vuol dire: voglio l'app in italiano. */
          if (scelta === 'orig' && lingua === 'it') scelta = 'it';
          if (scelta === 'orig') leggiIn(s, lingua, 'orig');
          else if (scelta === L.attuale()) leggiIn(s, lingua, scelta === lingua ? 'orig' : scelta);
          else cambiaLingua(scelta);      // tutta l'app passa a quella lingua e la scheda si ridisegna
        });
      });
      /* Se la lingua preferita è proprio quella della pagina, il testo originale va già bene. */
      leggiIn(s, lingua, L.attuale() === lingua ? 'orig' : L.attuale());
    }
    [].forEach.call($('scheda-corpo').querySelectorAll('[data-vicino]'), function (b) {
      b.addEventListener('click', function () {
        var v = perId[b.getAttribute('data-vicino')];
        if (v) apriSito(v, true);
      });
    });
    $('al-confronto').addEventListener('click', function () {
      var i = confronto.indexOf(s);
      if (i !== -1) confronto.splice(i, 1);
      else { if (confronto.length >= 3) confronto.shift(); confronto.push(s); }
      this.textContent = tr(confronto.indexOf(s) !== -1 ? 'Togli dal confronto' : 'Aggiungi al confronto');
      statoConfronto();
    });
    /* Il confronto si prepara restando nella scheda: si apre solo quando lo si chiede. */
    function statoConfronto() {
      var riga = $('scheda-corpo').querySelector('.stato-confronto');
      if (!riga) return;
      riga.textContent = '';
      if (!confronto.length) return;
      riga.appendChild(document.createTextNode(tr('Nel confronto: {n} di 3 siti.', { n: confronto.length }) + ' '));
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'bottone-testo in-riga';
      b.textContent = tr('Vedi il confronto');
      b.addEventListener('click', function () { $('scheda').hidden = true; apriNumeri(true); });
      riga.appendChild(b);
    }
    statoConfronto();
    /* Condividi: sul telefono apre il pannello di condivisione, altrove copia l'indirizzo di questa scheda. */
    $('condividi').addEventListener('click', function () {
      var b = this, indirizzo = location.origin + location.pathname + '#' + encodeURIComponent(s.id);
      function detto(testo) { b.textContent = tr(testo); setTimeout(function () { if (b.isConnected) b.textContent = tr('Condividi'); }, 2200); }
      if (navigator.share) { navigator.share({ title: nomeDi(s) + ' · ' + tr('Atlante Archeologico'), url: indirizzo }).catch(function () {}); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(indirizzo).then(function () { detto('Link copiato'); }, function () { detto('Non riesco a copiare il link'); });
      } else detto('Non riesco a copiare il link');
    });
    /* «Cita questa scheda» (idee del controllo totale, 30/12/2026, come il World Historical Gazetteer e l'ADS): la citazione col
       link fisso della scheda e il giorno di consultazione; si vede anche scritta, per chi non può copiare */
    $('cita').addEventListener('click', function () {
      var b = this, testo = citazioneDi(s), riga = $('cita-testo');
      riga.textContent = testo;
      riga.hidden = false;
      function detto(x) { b.textContent = '❝ ' + tr(x); setTimeout(function () { if (b.isConnected) b.textContent = '❝ ' + tr('Cita questa scheda'); }, 2200); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(testo).then(function () { detto('Citazione copiata'); }, function () { detto('Copiala da qui sotto'); });
      } else detto('Copiala da qui sotto');
    });
    if (senzaPagina) return;
    /* solo fotografie vere (non cartine, stemmi, bandiere, loghi), come nel fumetto e nella striscia di foto;
       la cornice si prende ora: se la foto arriva quando è già aperta un'altra scheda, non ci finisce dentro */
    var cornice = $('foto'), fotoScheda = fotoSicura(d.foto);
    if (fotoScheda) mettiFoto({ thumbnail: { source: fotoScheda } }, nomeDi(s), cornice);
    else riassunto(linguaPagina, d.wiki || s.nome).then(function (r) {
      if (r && r.thumbnail && fotoSicura(r.thumbnail.source)) mettiFoto(r, nomeDi(s), cornice);
    });
    altreFoto(linguaPagina, d.wiki || s.nome, s.id, nomeDi(s));
  }

  var INDIRIZZO_PUBBLICO = 'https://stefanokohtao.github.io/atlante-archeologico/';
  function citazioneDi(s) {
    var giorno = oggi();
    return tr('«{nome}», scheda dell\'Atlante Archeologico, {indirizzo} (consultata il {data}).',
      { nome: nomeDi(s), indirizzo: INDIRIZZO_PUBBLICO + '#' + encodeURIComponent(s.id), data: dataNota(giorno) });
  }
  /* «Stampa»: su carta solo la scheda aperta (stile.css, @media print con la classe stampa-scheda) */
  function stampaScheda() {
    if (voceScheda) voceScheda.ferma();
    document.body.classList.add('stampa-scheda');
    window.addEventListener('afterprint', function via() { document.body.classList.remove('stampa-scheda'); window.removeEventListener('afterprint', via); });
    window.print();
  }

  /* «Ascolta la scheda» (voce.js, pezzo comune): la voce è collegata una volta sola alla scheda (ascolta i tocchi su #scheda-corpo);
     legge ciò che la scheda mostra in questo momento */
  var voceScheda = typeof Voce !== 'undefined' ? Voce.collega({ radice: $('scheda-corpo'), testi: function () { return testoDaLeggere(); },
    tr: function (t) { return tr(t); }, locale: function () { return L.locale(); } }) : null;
  /* si legge ciò che la scheda mostra in questo momento (anche già tradotto): nome, epoca e tipo, paese, datazione e i testi */
  function testoDaLeggere() {
    var c = $('scheda-corpo'), parti = [];
    function di(sel) { var x = c.querySelector(sel); return x ? x.textContent.trim() : ''; }
    function frase(t) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t && !/[.!?…:;]$/.test(t) ? t + '.' : t; }
    parti.push(frase(di('h2')), frase(di('.etichetta')), frase(di('.dove')));
    [].forEach.call(c.querySelectorAll('dl dt'), function (dt) {
      var dd = dt.nextElementSibling;
      if (dd && dt.textContent.trim() !== tr('Coordinate')) parti.push(frase(dt.textContent.trim().replace(/:$/, '') + ': ' + dd.textContent.trim()));
    });
    /* un testo ancora in traduzione, o rimasto in un'altra lingua (traduttore fermo, «leggi l'originale»), non si legge:
       la voce della lingua dell'app lo storpierebbe (stessa idea di «salta» in voce.js) */
    function altraLingua(x) {
      return [x].concat([].slice.call(x.querySelectorAll('[data-tr]'))).some(function (el) {
        return el.classList.contains('in-attesa') || (el.inLingua && el.inLingua !== L.attuale());
      });
    }
    [].forEach.call(c.querySelectorAll('.da-ricerca, .da-pleiades, .dove[data-tr], .titolo-testo, .testo-scheda'), function (x) {
      if (x.closest('[hidden]') || altraLingua(x)) return;
      parti.push(frase(x.textContent));
    });
    return parti.filter(Boolean);   // voce.js vuole un elenco di testi: li taglia lui in frasi
  }

  var ridisegno = null;   // { id, alto }: la scheda aperta si ridisegna; restano la posizione e il punto in cui si scriveva (nota)
  function mostraScheda() {
    var nome = $('scheda-corpo').querySelector('[data-nome-da]');
    if (nome) {
      var da = nome.getAttribute('data-nome-da'), verso = L.attuale(), testo = nome.textContent;
      nome.removeAttribute('data-nome-da');
      traduciTesto(testo, da, verso).then(function (t) {     // qui si traduce proprio il nome: niente nomi protetti
        /* il traduttore a volte aggiunge un punto finale o sbaglia la maiuscola: li sistemo */
        t = t.replace(/\s*[.。]\s*$/, '');
        if (!nome.isConnected || !t || L.attuale() !== verso) return;
        /* un nome tradotto non può diventare una frase: se il traduttore inventa, tengo il nome com'era */
        if (t.length > testo.length * 1.7 + 8 || (t.match(/[,;:!?]/g) || []).length > (testo.match(/[,;:!?]/g) || []).length) return;
        nome.textContent = t.charAt(0).toUpperCase() + t.slice(1);
        nome.title = tr('Traduzione automatica del nome «{nome}»', { nome: testo });
      }).catch(function () {});
    }
    $('scheda').hidden = false;
    var r = ridisegno;
    ridisegno = null;
    if (r && r.id === $('scheda').getAttribute('data-sito')) {
      $('scheda').scrollTop = r.alto;
      /* dopo collegaNota (che rimette il cursore nella nota): se il punto attivo è sparito col vecchio disegno, va su «chiudi» */
      setTimeout(function () { if (!document.activeElement || document.activeElement === document.body) $('chiudi').focus({ preventScroll: true }); }, 0);
      return;
    }
    $('scheda').scrollTop = 0;
    $('chiudi').focus();
  }

  function mettiFoto(d, nome, cornice) {
    var box = cornice || $('foto');
    if (!box || !d || !d.thumbnail || !/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(d.thumbnail.source || '')) return;
    var img = new Image();
    img.alt = tr('Fotografia di {nome}', { nome: nome });
    img.onload = function () { if (box.isConnected && $('foto') === box && !box.firstChild) { box.appendChild(img); box.classList.add('piena'); } };
    img.src = d.thumbnail.source;
  }

  /* ---------- Autore e licenza scritti sotto ogni foto (punto 16 del controllo dei 43 punti) ----------
     Si leggono dalla pagina del file: su Wikimedia Commons, o sulla Wikipedia che lo ospita se la foto è caricata solo lì
     (extmetadata: Artist, Attribution o Credit per l'autore, LicenseShortName per la licenza). Le richieste fatte insieme
     partono in una sola domanda (fino a 50 file). Il testo che arriva è ripulito da ogni etichetta e messo con textContent. */
  var creditiFoto = {}, codaCrediti = {}, attesaCrediti = null;
  var decodifica = document.createElement('textarea');
  function senzaEtichette(t) {
    decodifica.innerHTML = String(t || '').replace(/<[^>]*>/g, ' ');   /* textarea: legge i codici (&amp;…) senza eseguire niente */
    return decodifica.value.replace(/\s+/g, ' ').trim();
  }
  /* «https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Nome.jpg/640px-Nome.jpg» (o thumb.wikimedia.org) → commons.wikimedia.org, «Nome.jpg» */
  function fileDellaFoto(u) {
    var m = String(u || '').split('?')[0].match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/([a-z]{2,3}(?:-[a-z]+)?|commons)\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^\/]+)/);
    if (!m) return null;
    var nome = m[2];
    try { nome = decodeURIComponent(nome); } catch (e) {}
    nome = nome.replace(/_/g, ' ');
    var sito = m[1] === 'commons' ? 'commons.wikimedia.org' : m[1] + '.wikipedia.org';
    return { sito: sito, nome: nome, pagina: 'https://' + sito + '/wiki/' + encodeURIComponent('File:' + nome.replace(/ /g, '_')) };
  }
  function creditoFoto(u) {
    var f = fileDellaFoto(u);
    if (!f) return Promise.resolve(null);
    var chiave = f.sito + '|' + f.nome;
    if (!creditiFoto[chiave]) creditiFoto[chiave] = new Promise(function (fatto) {
      (codaCrediti[f.sito] = codaCrediti[f.sito] || []).push({ nome: f.nome, chiave: chiave, fatto: fatto });
      if (!attesaCrediti) attesaCrediti = setTimeout(mandaCrediti, 40);
    });
    return creditiFoto[chiave];
  }
  function mandaCrediti() {
    attesaCrediti = null;
    Object.keys(codaCrediti).forEach(function (sito) {
      var coda = codaCrediti[sito];
      delete codaCrediti[sito];
      for (var i = 0; i < coda.length; i += 50) chiediCrediti(sito, coda.slice(i, i + 50));
    });
  }
  function chiediCrediti(sito, gruppo) {
    var titoli = gruppo.map(function (x) { return 'File:' + x.nome; });
    conScadenza('https://' + sito + '/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=imageinfo&iiprop=extmetadata' +
      '&iiextmetadatafilter=Artist|Attribution|Credit|LicenseShortName&titles=' + encodeURIComponent(titoli.join('|')), {}, 12000)
      .then(function (d) {
        var q = d && d.query || {}, giusto = {}, pagine = {};
        (q.normalized || []).forEach(function (n) { giusto[n.from] = n.to; });
        (q.pages || []).forEach(function (p) { pagine[p.title] = p; });
        gruppo.forEach(function (x, i) {
          var p = pagine[giusto[titoli[i]] || titoli[i]], info = p && p.imageinfo && p.imageinfo[0], m = info && info.extmetadata || {};
          var v = function (k) { return senzaEtichette(m[k] && m[k].value); };
          var autore = [v('Artist'), v('Attribution'), v('Credit')].filter(function (a) {
            /* «Own work» (Credit) dice solo che la foto è di chi l'ha caricata: non è un nome */
            return a && a.length <= 100 && !/unknown|sconosciut|desconocid|inconnu|anonym|anonim|anónim|own work|opera propria|travail personnel|trabajo propio|treball propi|eigenes werk/i.test(a);
          })[0] || '';
          x.fatto({ autore: autore, licenza: v('LicenseShortName').slice(0, 60) });
        });
      }).catch(function () {
        /* niente risposta: resta il collegamento alla pagina del file, e la prossima volta si riprova */
        gruppo.forEach(function (x) { delete creditiFoto[x.chiave]; x.fatto(null); });
      });
  }
  /* scrive in «riga» la didascalia (se c'è), poi «Autore: … · licenza · Wikimedia Commons» col collegamento alla pagina del file.
     «Autore» e non «Foto»: per le foto di quadri e affreschi Commons mette in Artist il pittore, non il fotografo */
  function scriviCredito(riga, u, didascalia) {
    riga.textContent = '';
    if (didascalia) riga.appendChild(document.createTextNode(didascalia + (/[.!?…:;]$/.test(didascalia) ? ' ' : '. ')));
    var f = fileDellaFoto(u);
    if (!f) return;
    var credito = document.createElement('span'), a = document.createElement('a');
    credito.className = 'credito-foto';
    a.href = f.pagina; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.textContent = tr('Autore e licenza');
    riga.appendChild(credito);
    riga.appendChild(a);
    creditoFoto(u).then(function (c) {
      if (!c || !credito.isConnected) return;
      var pezzi = [c.autore ? tr('Autore: {autore}', { autore: c.autore }) : '', c.licenza].filter(Boolean);
      if (!pezzi.length) return;
      credito.textContent = pezzi.join(' · ') + ' · ';
      a.textContent = f.sito === 'commons.wikimedia.org' ? 'Wikimedia Commons' : 'Wikipedia';
    });
  }

  /* ---------- Altre fotografie della scheda ----------
     Prese al momento dalla pagina di Wikipedia del sito e, se non bastano, dalla sua raccolta su Wikimedia Commons.
     Sotto la foto mostrata ci sono autore e licenza (scriviCredito) e il collegamento alla pagina del file. */
  var MAX_FOTO = 8, memoriaFoto = {};
  function chiaveFoto(u) {
    var nome = String(u).split('?')[0].split('/').pop();
    try { nome = decodeURIComponent(nome); } catch (e) {}     /* «File:Foo 100%.jpg»: un % da solo non è un codice */
    return nome.replace(/^\d+px-/, '').replace(/_/g, ' ').toLowerCase();
  }
  function fotoAdatta(titolo) {
    return /\.(jpe?g|png|webp)$/i.test(titolo) &&
      !/(\bmap\b|mappa|karte|location|locator|\bflag\b|bandiera|\bicon|logo|stemma|coat of arms|blason|wappen|commons-|wiki|symbol|pictogram|\bplan\b|diagram)/i.test(titolo);
  }
  function elencoFoto(lingua, titolo, id) {
    var chiave = lingua + '|' + titolo + '|' + id;
    if (memoriaFoto[chiave]) return memoriaFoto[chiave];
    var dalla = conScadenza('https://' + lingua + '.wikipedia.org/api/rest_v1/page/media-list/' + encodeURIComponent(String(titolo).replace(/ /g, '_')), {}, 12000)
      .then(function (d) {
        return (d.items || []).filter(function (x) {
          return x.type === 'image' && x.showInGallery && x.srcset && x.srcset.length && fotoAdatta(x.title || '');
        }).map(function (x) {
          var grande = x.srcset[x.srcset.length - 1].src, piccola = x.srcset[0].src;
          return { titolo: x.title, piccola: 'https:' + piccola, grande: 'https:' + grande, nota: (x.caption && x.caption.text || '').trim() };
        });
      }).catch(function () { return []; });
    memoriaFoto[chiave] = dalla.then(function (foto) {
      if (foto.length >= 5) return foto;
      /* poche foto nella pagina: cerco la raccolta del sito su Wikimedia Commons (passando dal suo numero di Wikidata) */
      var numero = /^Q\d+$/.test(id) ? Promise.resolve(id) :
        conScadenza('https://' + lingua + '.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=' + encodeURIComponent(titolo), {}, 10000)
          .then(function (d) {
            var p = d.query && d.query.pages || {}, k = Object.keys(p)[0];
            return k && p[k].pageprops && p[k].pageprops.wikibase_item || '';
          });
      return numero.then(function (q) {
        if (!/^Q\d+$/.test(q)) throw new Error('senza numero');
        return conScadenza('https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&origin=*&property=P373&entity=' + q, {}, 10000);
      })
        .then(function (d) {
          var c = d.claims && d.claims.P373 && d.claims.P373[0] && d.claims.P373[0].mainsnak.datavalue;
          if (!c) return foto;
          return conScadenza('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=categorymembers&gcmtype=file&gcmlimit=30' +
            '&prop=imageinfo&iiprop=url&iiurlwidth=640&gcmtitle=' + encodeURIComponent('Category:' + c.value), {}, 12000)
            .then(function (e) {
              var pagine = e.query && e.query.pages || {};
              Object.keys(pagine).forEach(function (k) {
                var p = pagine[k], i = p.imageinfo && p.imageinfo[0];
                if (i && i.thumburl && fotoAdatta(p.title)) foto.push({ titolo: p.title, piccola: i.thumburl, grande: i.thumburl, nota: '' });
              });
              return foto;
            });
        }).catch(function () { return foto; });
    });
    return memoriaFoto[chiave];
  }
  function altreFoto(lingua, titolo, id, nome) {
    var box = $('foto');
    if (!box) return;
    /* aspetto (poco) che la foto principale sia arrivata, per non mostrarla due volte */
    var pronta = new Promise(function (fatto) {
      var giri = 0, t = setInterval(function () { if (box.querySelector('img') || ++giri > 12) { clearInterval(t); fatto(); } }, 250);
    });
    Promise.all([elencoFoto(lingua, titolo, id), pronta]).then(function (esito) {
      var foto = esito[0];
      if ($('foto') !== box) return;
      var viste = {}, principale = box.querySelector('img');
      if (principale) viste[chiaveFoto(principale.src)] = 1;
      foto = foto.filter(function (f) {
        var k = chiaveFoto(f.titolo.replace(/^[^:]+:/, ''));
        if (viste[k] || !fotoSicura(f.piccola) || !fotoSicura(f.grande)) return false;
        viste[k] = 1; return true;
      }).slice(0, principale ? MAX_FOTO - 1 : MAX_FOTO);
      /* anche una foto sola ha autore e licenza scritti sotto */
      function rigaSotto(u) {
        var r = document.createElement('p');
        r.className = 'foto-nota';
        box.parentNode.insertBefore(r, box.nextSibling);
        scriviCredito(r, u, '');
      }
      if (!foto.length) { if (principale) rigaSotto(principale.src); return; }
      if (principale) foto.unshift({ grande: principale.src, piccola: principale.src, nota: '', titolo: '' });
      else {
        var prima = new Image();
        prima.alt = tr('Fotografia di {nome}', { nome: nome });
        prima.src = foto[0].grande;
        box.textContent = ''; box.appendChild(prima); box.classList.add('piena');
      }
      if (foto.length < 2) { rigaSotto(foto[0].grande); return; }
      var striscia = document.createElement('div'), nota = document.createElement('p');
      striscia.className = 'altre-foto';
      striscia.setAttribute('role', 'group');
      striscia.setAttribute('aria-label', tr('Altre fotografie di {nome}', { nome: nome }));
      nota.className = 'foto-nota';
      var corrente = 0;
      function scegli(i) {
        i = (i + foto.length) % foto.length; corrente = i;
        var f = foto[i], img = box.querySelector('img');
        if (img && img.src !== f.grande) {
          img.style.opacity = 0.25;
          img.onload = img.onerror = function () { img.style.opacity = 1; };
          img.src = f.grande;
        }
        [].forEach.call(striscia.children, function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
        var scelto = striscia.children[i];
        if (scelto && striscia.scrollTo) striscia.scrollTo({ left: scelto.offsetLeft - striscia.clientWidth / 2 + scelto.clientWidth / 2, behavior: 'smooth' });
        scriviCredito(nota, f.grande, f.nota);
      }
      foto.forEach(function (f, i) {
        var b = document.createElement('button'), m = new Image();
        b.type = 'button';
        b.setAttribute('aria-label', tr('Fotografia {i} di {n}', { i: i + 1, n: foto.length }));
        m.alt = ''; m.loading = 'lazy'; m.src = f.piccola;
        m.onerror = function () { b.hidden = true; };
        b.appendChild(m);
        b.addEventListener('click', function () { scegli(i); });
        striscia.appendChild(b);
      });
      box.parentNode.insertBefore(striscia, box.nextSibling);
      box.parentNode.insertBefore(nota, striscia.nextSibling);
      box.classList.add('con-altre');
      [['prima', -1, 'Foto precedente', '‹'], ['dopo', 1, 'Foto successiva', '›']].forEach(function (x) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'freccia-foto ' + x[0]; b.textContent = x[3];
        b.setAttribute('aria-label', tr(x[2]));
        b.addEventListener('click', function () { scegli(corrente + x[1]); });
        box.appendChild(b);
      });
      striscia.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault(); scegli(corrente + (e.key === 'ArrowLeft' ? -1 : 1));
        if (striscia.children[corrente]) striscia.children[corrente].focus();
      });
      var x0 = null;
      box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      box.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 40) scegli(corrente + (dx < 0 ? 1 : -1));
      }, { passive: true });
      scegli(0);
    });
  }

  var memoria = {};
  function riassunto(lingua, titolo) {
    var chiave = lingua + ':' + titolo;
    if (!memoria[chiave]) {
      memoria[chiave] = fetch('https://' + lingua + '.wikipedia.org/api/rest_v1/page/summary/' +
        encodeURIComponent(titolo.replace(/ /g, '_')))
        .then(function (r) { return r.ok ? r.json() : (r.status === 404 ? null : Promise.reject(r.status)); })
        .catch(function () { delete memoria[chiave]; return null; });     /* errore di rete: si riprova la prossima volta */
    }
    return memoria[chiave];
  }

  /* Scheda di un sito minore della zona (solo nome e, se esiste, riassunto di Wikipedia). */
  function apriSchedaZona(m) {
    $('scheda-corpo').innerHTML =
      '<div id="foto" class="foto"></div>' +
      '<p class="etichetta grigio-testo">' + A.sicuro(tr('Sito minore della zona')) + (m.tipo ? ' · ' + A.sicuro(L.nome(m.tipo)) : '') + '</p>' +
      '<h2>' + A.sicuro(m.nome) + '</h2>' +
      (m.descrizione ? '<p>' + A.sicuro(m.descrizione) + '</p>' : '') +
      '<div id="testo-mondo"><p class="nota">' + A.sicuro(tr('Carico le informazioni…')) + '</p></div>';
    schedaAperta = null;
    zonaAperta = m;
    ricorda('');      /* un sito minore non ha un suo indirizzo: l'indirizzo della scheda di prima non deve restare */
    mostraScheda();
    var corrente = m.id;
    $('scheda').setAttribute('data-sito', corrente);
    function ancoraQui() { return $('scheda').getAttribute('data-sito') === corrente && $('testo-mondo'); }

    function mostra(lingua, titolo) {
      if (!lingua) {
        if (ancoraQui()) $('testo-mondo').innerHTML = '<p class="nota">' + A.sicuro(tr('Per questo sito gli archivi mondiali hanno solo nome e posizione: non esiste ancora una pagina di Wikipedia in italiano o in inglese.')) + '</p>';
        return;
      }
      riassunto(lingua, titolo).then(function (d) {
        if (!ancoraQui()) return;
        var box = $('testo-mondo');
        if (!d || !d.extract) {
          box.innerHTML = '<p class="nota">' + A.sicuro(tr('Non sono riuscito a leggere la descrizione di questo sito.')) + '</p>';
          return;
        }
        mettiFoto(d, m.nome);
        box.innerHTML = (d.description ? '<p class="dove">' + A.sicuro(d.description) + '</p>' : '') +
          '<p id="tr-stato" class="nota" role="status"></p>' +
          '<p id="testo-zona">' + A.sicuro(d.extract) + '</p>' +
          '<p class="fonte"><a target="_blank" rel="noopener" href="https://' + lingua + '.wikipedia.org/wiki/' +
          encodeURIComponent(titolo.replace(/ /g, '_')) + '">' + A.sicuro(tr('Leggi tutto su Wikipedia')) + '</a></p>';
        /* Se la descrizione è in un'altra lingua, la traduco in quella dell'app. */
        var verso = L.attuale();
        if (lingua !== verso) {
          $('tr-stato').textContent = tr('Stai leggendo il testo originale, in {lingua}.', { lingua: nomeLingua(lingua) });
          traduciTesto(d.extract, lingua, verso, nomiPropri([titolo, m.nome])).then(function (testo) {
            if (!ancoraQui() || !$('testo-zona') || L.attuale() !== verso) return;
            $('testo-zona').textContent = testo;
            $('tr-stato').textContent = tr('Traduzione automatica in {a} (dal testo in {da}, con il traduttore aperto di Wikimedia): può contenere errori, soprattutto nei nomi.',
              { a: L.NOMI_LINGUE[verso], da: nomeLingua(lingua) });
          }).catch(function () {});
        }
      });
    }

    function daWikidata(codice) {
      fetch('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=sitelinks' +
        '&sitefilter=itwiki%7Cenwiki&ids=' + encodeURIComponent(codice))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          var l = (d && d.entities && d.entities[codice] && d.entities[codice].sitelinks) || {};
          if (l.itwiki) mostra('it', l.itwiki.title);
          else if (l.enwiki || m.en) mostra('en', l.enwiki ? l.enwiki.title : m.en);
          else mostra('', '');
        })
        .catch(function () { mostra(m.en ? 'en' : '', m.en); });
    }

    if (m.it) return mostra('it', m.it);
    if (m.wikidata) return daWikidata(m.wikidata);
    if (m.en || !m.altra) return mostra(m.en ? 'en' : '', m.en);
    /* C'è solo una pagina in un'altra lingua: cerco la stessa pagina in italiano o in inglese. */
    fetch('https://' + m.altra.lingua + '.wikipedia.org/w/api.php?action=query&format=json&origin=*' +
      '&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=' + encodeURIComponent(m.altra.titolo))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var pagine = (d && d.query && d.query.pages) || {}, q = '';
        Object.keys(pagine).forEach(function (k) {
          var p = pagine[k].pageprops;
          if (p && /^Q\d+$/.test(p.wikibase_item || '')) q = p.wikibase_item;
        });
        if (q) daWikidata(q); else mostra('', '');
      })
      .catch(function () { mostra('', ''); });
  }

  /* ---------- Confronti e numeri ---------- */
  function barre(titolo, righe, nota) {
    var massimo = Math.max.apply(null, righe.map(function (r) { return r.n; }).concat([1]));
    if (!righe.some(function (r) { return r.n > 0; })) return '';
    return '<section class="grafico"><h3>' + titolo + '</h3>' + (nota ? '<p class="nota">' + nota + '</p>' : '') +
      righe.map(function (r) {
        return '<div class="barra"><span class="nome">' + A.sicuro(r.nome) + '</span><span class="pista"><i style="width:' +
          Math.max(1, Math.round(r.n / massimo * 100)) + '%;' + (r.colore ? 'background:' + r.colore : '') +
          '"></i></span><span class="num">' + L.numero(r.n) + '</span></div>';
      }).join('') + '</section>';
  }

  function elencoSiti(titolo, lista, come) {
    if (!lista.length) return '';
    return '<section class="grafico"><h3>' + titolo + '</h3><ol class="primi">' + lista.map(function (s) {
      return '<li><button type="button" data-apri="' + A.sicuro(s.id) + '">' + A.sicuro(nomeDi(s)) + '</button> <small>' +
        A.sicuro(L.nome(s.paese)) + ' · ' + A.sicuro(come(s)) + '</small></li>';
    }).join('') + '</ol></section>';
  }

  function tabellaConfronto(dettagli) {
    if (!confronto.length) {
      return '<section class="grafico largo"><h3>' + A.sicuro(tr('Confronto fra siti')) + '</h3><p class="nota">' + A.sicuro(tr('Apri la scheda di un sito e premi “Aggiungi al confronto” (fino a tre siti) per vederli qui fianco a fianco.')) + '</p></section>';
    }
    function cella(f) {
      return confronto.map(function (s, i) { return '<td>' + (A.sicuro(f(s, dettagli[i] || {})) || '—') + '</td>'; }).join('');
    }
    var html = '<section class="grafico largo"><h3>' + A.sicuro(tr('Confronto fra siti')) + '</h3><div class="scorri"><table class="confronto"><thead><tr><th></th>' +
      confronto.map(function (s) {
        return '<th><button type="button" data-apri="' + A.sicuro(s.id) + '">' + A.sicuro(nomeDi(s)) +
          '</button> <button type="button" class="togli" data-togli="' + A.sicuro(s.id) + '" aria-label="' +
          A.sicuro(tr('Togli {nome} dal confronto', { nome: nomeDi(s) })) + '">×</button></th>';
      }).join('') + '</tr></thead><tbody>' +
      '<tr><th>' + A.sicuro(tr('Paese')) + '</th>' + cella(function (s) { return L.nome(s.paese); }) + '</tr>' +
      '<tr><th>' + A.sicuro(tr('Epoca')) + '</th>' + cella(function (s) { return tr(A.epocaDi(s.anno).nome); }) + '</tr>' +
      '<tr><th>' + A.sicuro(tr('Datazione')) + '</th>' + cella(function (s, d) { return d.datazione ? L.data(d.datazione) : quandoDi(s); }) + '</tr>' +
      '<tr><th>' + A.sicuro(tr('Tipo')) + '</th>' + cella(function (s) { return L.nome(s.tipo); }) + '</tr>' +
      '<tr><th>' + A.sicuro(tr('Civiltà')) + '</th>' + cella(function (s, d) { return L.nome(d.civilta); }) + '</tr>' +
      '<tr><th>' + A.sicuro(tr('Scoperto da')) + '</th>' + cella(function (s, d) { return d.scopritori || s.scopritore; }) + '</tr>' +
      '<tr><th>' + A.sicuro(tr('Anno della scoperta')) + '</th>' + cella(function (s) { return s.annoScoperta ? String(s.annoScoperta) : ''; }) + '</tr>' +
      '<tr><th>' + A.sicuro(tr('Patrimonio UNESCO')) + '</th>' + cella(function (s) { return tr(s.unesco ? 'sì' : 'non risulta'); }) + '</tr>' +
      '</tbody></table></div>';
    var frasi = [];
    for (var i = 0; i < confronto.length; i++) {
      for (var j = i + 1; j < confronto.length; j++) {
        var a = confronto[i], b = confronto[j];
        var f = A.sicuro(tr('{a} e {b} distano {km} km in linea d\'aria',
          { a: nomeDi(a), b: nomeDi(b), km: L.numero(A.distanzaKm(a, b)) }));
        if (typeof a.anno === 'number' && typeof b.anno === 'number' && a.anno !== b.anno && !a.annoStimato && !b.annoStimato) {
          var vecchio = a.anno < b.anno ? a : b;
          f += '; ' + A.sicuro(tr('{nome} è più antico di circa {anni} anni',
            { nome: nomeDi(vecchio), anni: L.numero(Math.abs(a.anno - b.anno)) }));
        }
        frasi.push(f + '.');
      }
    }
    return html + (frasi.length ? '<ul class="frasi"><li>' + frasi.join('</li><li>') + '</li></ul>' : '') + '</section>';
  }

  function disegnaNumeri() {
    var st = A.statistiche(visibili);
    var filtrato = visibili.length !== siti.length;
    Promise.all(confronto.map(dettaglio)).then(function (dettagli) {
      function nomi(righe, come) { return righe.map(function (r) { return { nome: come(r.nome), n: r.n, colore: r.colore }; }); }
      var html = '<h2>' + A.sicuro(tr('Confronti e numeri')) + '</h2>' +
        '<p class="nota">' + A.sicuro(tr(filtrato ? 'Calcolati sui siti che stai vedendo con i filtri attuali.' : 'Calcolati su tutti i siti con scheda.')) +
        ' ' + A.sicuro(tr('Cambia ricerca, epoche o viaggio nel tempo e i numeri si aggiornano.')) + '</p>' +
        '<div class="cifre">' +
        '<div><strong>' + L.numero(st.totale) + '</strong><span>' + A.sicuro(tr('siti con scheda')) + '</span></div>' +
        '<div><strong>' + st.paesi + '</strong><span>' + A.sicuro(tr('paesi')) + '</span></div>' +
        '<div><strong>' + L.numero(st.unesco) + '</strong><span>' + A.sicuro(tr('Patrimonio UNESCO (secondo Wikidata)')) + '</span></div>' +
        '<div><strong>' + L.numero(st.conScoperta) + '</strong><span>' + A.sicuro(tr('con anno di scoperta registrato')) + '</span></div>' +
        '</div>' + tabellaConfronto(dettagli) + '<div class="griglia">' +
        barre(A.sicuro(tr('Siti per epoca')), nomi(st.perEpoca, tr), A.sicuro(tr('Per i siti senza data registrata l\'epoca è stimata dalle parole della descrizione, quando possibile.'))) +
        barre(A.sicuro(tr('Quando sono stati scoperti')), nomi(st.periodiScoperta, tr),
          A.sicuro(tr('Solo i {n} siti per cui gli archivi registrano l\'anno della scoperta.', { n: L.numero(st.conScoperta) }))) +
        barre(A.sicuro(tr('I paesi con più siti')), nomi(st.perPaese, L.nome)) +
        barre(A.sicuro(tr('I tipi di sito più frequenti')), nomi(st.perTipo, L.nome)) +
        barre(A.sicuro(tr('Chi ha scoperto più siti')), st.perScopritore, A.sicuro(tr('Secondo i dati registrati su Wikidata, che sono incompleti.'))) +
        elencoSiti(A.sicuro(tr('I dieci più antichi')), st.piuAntichi, function (s) { return L.data(A.formattaAnno(s.anno)); }) +
        elencoSiti(A.sicuro(tr('Le scoperte più recenti')), st.ultimeScoperte, function (s) { return tr('scoperto nel {anno}', { anno: s.annoScoperta }); }) +
        elencoSiti(A.sicuro(tr('I più vicini a noi nel tempo')), st.piuRecenti, function (s) { return L.data(A.formattaAnno(s.anno)); }) +
        '</div><p class="fonte">' + A.sicuro(tr(fonteMondo)) + ' ' + A.sicuro(tr('I numeri riflettono ciò che è registrato in questi archivi, non tutto ciò che esiste.')) + '</p>';
      $('numeri-corpo').innerHTML = html;
    });
  }

  function apriNumeri(inCima) {
    $('numeri').hidden = false;
    document.body.classList.remove('pannello-aperto');
    disegnaNumeri();
    if (inCima) $('numeri').scrollTop = 0;
    $('chiudi-numeri').focus();
  }

  $('numeri-corpo').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var togli = b.getAttribute('data-togli'), apri = b.getAttribute('data-apri');
    if (togli) {
      confronto = confronto.filter(function (s) { return s.id !== togli; });
      disegnaNumeri();
    } else if (apri && perId[apri]) {
      apriSito(perId[apri], true);
    }
  });

  /* ---------- Siti minori della zona ----------
     Sorgenti pubbliche e gratuite, provate una dopo l'altra finché una risponde:
     prima l'archivio di OpenStreetMap (più copie), poi Wikidata come riserva. */
  var SORGENTI = [
    { tipo: 'osm', indirizzo: 'https://overpass-api.de/api/interpreter' },
    { tipo: 'osm', indirizzo: 'https://overpass.private.coffee/api/interpreter' },
    { tipo: 'osm', indirizzo: 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', attesa: 25000 },
    { tipo: 'osm', indirizzo: 'https://overpass.kumi.systems/api/interpreter' },
    { tipo: 'wikidata', indirizzo: 'https://query.wikidata.org/sparql' }
  ];
  var LIMITE = 400, ATTESA_MASSIMA = 9000;
  var richiesta = 0, attesa = null, buona = 0, memoriaZone = {}, zonaPerId = Object.create(null);
  function stato(testo) { $('mondo-stato').textContent = testo; }

  function conScadenza(indirizzo, opzioni, quanto) {
    var c = new AbortController();
    var timer = setTimeout(function () { c.abort(); }, quanto || ATTESA_MASSIMA);
    opzioni.signal = c.signal;
    return fetch(indirizzo, opzioni).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).finally(function () { clearTimeout(timer); });
  }

  function chiedi(sorgente, b) {
    if (sorgente.tipo === 'osm') {
      return conScadenza(sorgente.indirizzo, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(A.domandaOsm(b.s, b.o, b.n, b.e, LIMITE))
      }, sorgente.attesa).then(function (d) {
        if (!d || !Array.isArray(d.elements)) throw new Error('risposta non valida');
        return A.leggiOsm(d);
      });
    }
    return conScadenza(sorgente.indirizzo + '?format=json&query=' +
      encodeURIComponent(A.domandaMondo(b.s, b.o, b.n, b.e, LIMITE)),
      { headers: { Accept: 'application/sparql-results+json' } })
      .then(function (d) {
        if (!d || !d.results) throw new Error('risposta non valida');
        return A.leggiMondo(d);
      });
  }

  function cercaZona(b, tentativo) {
    tentativo = tentativo || 0;
    if (tentativo >= SORGENTI.length) return Promise.reject(new Error('nessuna sorgente'));
    var i = (buona + tentativo) % SORGENTI.length;
    return chiedi(SORGENTI[i], b).then(function (lista) { buona = i; return lista; },
      function () { return cercaZona(b, tentativo + 1); });
  }

  function svuotaZona() {
    zonaPerId = Object.create(null);
    if (pronta) mappa.getSource('zona').setData(vuoto());
  }

  function disegnaZona(lista) {
    lista = lista.filter(function (m) { return !nomiConScheda[A.semplifica(m.nome)]; });
    zonaPerId = Object.create(null);
    lista.forEach(function (m) { zonaPerId[m.id] = m; });
    mappa.getSource('zona').setData({
      type: 'FeatureCollection',
      features: lista.map(function (m) {
        return {
          type: 'Feature', geometry: { type: 'Point', coordinates: [m.lon, m.lat] },
          properties: { id: m.id, nome: m.nome, info: !!m.info }
        };
      })
    });
    stato(tr(lista.length >= LIMITE - 20
      ? 'Qui ci sono moltissimi siti minori: ne mostro {n}. Avvicina ancora per vederli tutti.'
      : '{n} siti minori in questa zona (puntini grigi: scuri se hanno una descrizione).', { n: lista.length }));
  }

  function caricaZona() {
    clearTimeout(attesa);
    if (!pronta) return;
    if (!$('mondo').checked) { richiesta++; svuotaZona(); stato(''); return; }
    if (mappa.getZoom() < ZOOM_ZONA) {
      richiesta++;
      svuotaZona();
      stato(tr('Avvicina molto la mappa su una zona per vedere anche i siti minori.'));
      return;
    }
    attesa = setTimeout(function () {
      var lim = mappa.getBounds(), io = ++richiesta;
      var b = { s: lim.getSouth(), o: lim.getWest(), n: lim.getNorth(), e: lim.getEast() };
      var chiave = [b.s, b.o, b.n, b.e].map(function (x) { return x.toFixed(2); }).join(',');
      if (memoriaZone[chiave]) { disegnaZona(memoriaZone[chiave]); return; }
      stato(tr('Cerco i siti minori di questa zona…'));
      cercaZona(b).then(function (lista) {
        memoriaZone[chiave] = lista;
        if (io === richiesta) disegnaZona(lista);
      }).catch(function () {
        if (io === richiesta) stato(tr('Gli archivi mondiali non rispondono in questo momento. Riprova fra poco spostando la mappa.'));
      });
    }, 700);
  }

  /* ---------- Avvio ---------- */
  disegnaEpoche();

  /* Aspetto un attimo mentre scrivi, così la mappa non si ridisegna a ogni lettera. Il filtro dell'elenco resta;
     la tendina dei suggerimenti la disegna ricerca.js (qui sotto). */
  var attesaRicerca = null;
  $('cerca').addEventListener('input', function () {
    filtri.testo = this.value;
    if (!this.value.trim()) segnaCercato(null);
    clearTimeout(attesaRicerca);
    attesaRicerca = setTimeout(aggiorna, 180);
  });

  /* ---------- Cerca per nome: ricerca con bandierina, pezzo comune del Metodo Atlanti (ricerca.js) ----------
     La tendina mentre scrivi (bandierina e paese nella lingua scelta, lettere evidenziate, più parole in qualunque ordine,
     città e paesi del mondo da OpenStreetMap, frecce, Invio ed Esc) è di ricerca.js, uguale in tutti gli atlanti:
     qui si dice solo com'è fatto un sito e che cosa fare quando lo scegli. */
  /* la bandiera disegnata (lib/bandiere) per la riga del paese nella scheda */
  function bandierina(sigla) {
    return sigla ? '<img class="bandiera" src="lib/bandiere/' + sigla + '.svg" alt="" width="20" height="15" loading="lazy">' : '<span class="bandiera vuota"></span>';
  }
  /* tutti i nomi di un sito: quello mostrato, l'italiano, il titolo originale della pagina e i nomi nelle altre lingue */
  function nomiPerRicerca(s) { return [nomeDi(s), s.nome, s.titolo].concat(s.altriNomi || []).filter(Boolean); }
  /* le altre parole che si possono scrivere insieme al nome («cnosso grecia»): paese e tipo, in italiano e nella lingua scelta */
  function altroPerRicerca(s) { return [L.nome(s.paese), L.nome(s.tipo), s.paese, s.tipo, s.civilta].filter(Boolean); }
  /* Con quasi 60.000 siti la tendina sarebbe lenta: a ricerca.js passo solo i «candidati», cioè i siti che hanno ogni parola
     scritta nel loro testo di ricerca (gli stessi nomi e le stesse parole che guarda ricerca.js, semplificati come fa lui,
     una volta per lingua, a pezzi nei momenti liberi). Così nessun risultato si perde (idea della Fauna, 23/12/2026). */
  var indiceRicerca = { chiave: '', testi: [] }, giroNomi = 0, preparando = null;
  function testoRicerca(s) { return Ricerca.semplifica(nomiPerRicerca(s).concat(altroPerRicerca(s)).join(' ')); }
  function preparaIndice(subito) {
    var chiave = L.attuale() + '|' + giroNomi + '|' + siti.length;
    if (indiceRicerca.chiave !== chiave) { clearTimeout(preparando); preparando = null; indiceRicerca = { chiave: chiave, testi: [] }; }
    var t = indiceRicerca.testi;
    if (subito) { clearTimeout(preparando); preparando = null; while (t.length < siti.length) t.push(testoRicerca(siti[t.length])); return; }
    if (preparando || t.length >= siti.length) return;
    (function pezzo() {
      if (indiceRicerca.chiave !== chiave) return;
      for (var fine = Math.min(siti.length, t.length + 3000); t.length < fine;) t.push(testoRicerca(siti[t.length]));
      preparando = t.length < siti.length ? setTimeout(pezzo, 30) : null;
    })();
  }
  function candidati(testo) {
    var parole = Ricerca.semplifica(testo == null ? $('cerca').value : testo).split(' ').filter(Boolean);
    if (!parole.length) return [];
    preparaIndice(true);
    var t = indiceRicerca.testi, fuori = [];
    for (var i = 0; i < siti.length; i++) {
      for (var k = 0; k < parole.length && t[i].indexOf(parole[k]) !== -1; k++);
      if (k === parole.length) fuori.push(siti[i]);
    }
    return fuori;
  }
  /* Il sito cercato risalta sugli altri: una puntina dorata che pulsa, con il nome scritto accanto.
     Gli altri luoghi con lo stesso nome (per esempio le altre «tombe dei giganti») prendono un anello dorato.
     La stessa puntina segna anche la città del mondo scelta nella tendina. */
  var segnoCercato = null;
  function puntinaCercata(nome, lon, lat) {
    if (!segnoCercato) {
      var el = document.createElement('div');
      el.className = 'cercato';
      el.innerHTML = '<span class="onda"></span><span class="onda due"></span><span class="punta"></span><span class="nome"></span>';
      segnoCercato = new maplibregl.Marker({ element: el, anchor: 'center' });
    }
    segnoCercato.getElement().querySelector('.nome').textContent = nome;
    segnoCercato.setLngLat([lon, lat]).addTo(mappa);
  }
  function segnaCercato(s, domanda) {
    if (!mappa) return;
    quandoPronta(function () {
      if (!s) {
        if (segnoCercato) segnoCercato.remove();
        mappa.getSource('omonimi').setData(vuoto());
        return;
      }
      puntinaCercata(nomeDi(s), s.lon, s.lat);
      var inVista = {};
      visibili.forEach(function (v) { inVista[v.id] = 1; });
      /* omonimi: solo i nomi (non paese e tipo), come la tendina */
      var altri = String(domanda || '').trim().length >= 3 ? Ricerca.suggerisci(candidati(domanda), domanda, { nomi: nomiPerRicerca, fama: function (v) { return v.fama; } }, 300).voci
        .filter(function (v) { return v.id !== s.id && inVista[v.id]; }) : [];
      mappa.getSource('omonimi').setData({ type: 'FeatureCollection', features: altri.map(punto) });
    });
  }
  function scegliSito(s, domanda) {
    clearTimeout(attesaRicerca);
    $('cerca').value = nomeDi(s);
    filtri.testo = '';
    if (filtri.categorie[s.categoria] === false) { filtri.categorie[s.categoria] = true; disegnaCategorie(); riempiTipi(); }
    if (filtri.famiglia && filtri.famiglia !== s.famiglia) { filtri.famiglia = ''; $('tipo-luogo').value = ''; }
    aggiorna();
    apriSito(s, true, 9);
    segnaCercato(s, domanda);
  }
  /* Città o paese del mondo trovato da ricerca.js (OpenStreetMap): la mappa ci va, la puntina dorata lo segna
     e l'elenco va dal sito più vicino; se lì attorno ci sono meno di 3 siti la mappa si allarga (mostraZona). */
  function volaSu(m) {
    clearTimeout(attesaRicerca);
    filtri.testo = '';                       // il nome di una città non filtra l'elenco
    if (mappa) quandoPronta(function () { puntinaCercata(m.nome, m.lon, m.lat); mappa.getSource('omonimi').setData(vuoto()); });
    mostraZona({ lat: m.lat, lon: m.lon, nome: m.nome }, m.limiti, 5);
    aggiorna();
    statoLuogo(tr('Siti intorno a {luogo}, dal più vicino.', { luogo: m.nome }));
  }
  var ricerca = Ricerca.collega({
    casella: $('cerca'), tr: function (s) { return tr(s); }, lingua: function () { return L.attuale(); }, voci: function () { return candidati(); },
    nomi: nomiPerRicerca, altro: altroPerRicerca, fama: function (s) { return s.fama || 0; },
    nome: nomeDi, altroNome: altroNome, sigla: function (s) { return A.bandieraDi(s.paese, BANDIERE); },
    sotto: function (s) { return [L.nome(s.paese), L.nome(s.tipo)].filter(Boolean).join(' · '); },
    scegli: scegliSito, vola: volaSu, nelMondo: true
  });
  /* ricerca.js scrive i suoi messaggi solo per i lettori di schermo: quelli della ricerca nel mondo (cerco, non trovo,
     servizio fermo) si vedevano anche prima sotto la casella, e li ripeto lì */
  (function () {
    var tendina = $('cerca').nextElementSibling, p = tendina && tendina.nextElementSibling;   // ricerca.js li mette subito dopo la casella
    if (!p || p.getAttribute('role') !== 'status' || !window.MutationObserver) return;
    var MONDO = ['Cerco il luogo…', 'Non trovo questo luogo. Prova a scriverlo in un altro modo.', 'Il servizio che cerca i luoghi non risponde. Riprova fra poco.'];
    new MutationObserver(function () {
      var t = p.textContent;
      if (MONDO.some(function (x) { return tr(x) === t; })) statoLuogo(t);
      else if ($('luogo-stato').textContent === tr('Cerco il luogo…')) statoLuogo('');
    }).observe(p, { childList: true, characterData: true, subtree: true });
  })();
  $('tipo-luogo').addEventListener('change', function () { filtri.famiglia = this.value; aggiorna(); });

  $('paese').addEventListener('change', function () {
    filtri.paese = this.value;
    aggiorna();
    if (!filtri.paese || !mappa) return;
    var scelto = filtri.paese;
    /* Se la mappa si sta ancora caricando, il volo sul paese parte appena è pronta. */
    (function vola() {
      if (filtri.paese !== scelto) return;
      if (!pronta) { setTimeout(vola, 300); return; }
      var r = A.riquadro(visibili);
      if (!r) return;
      fermaGiro();
      mappa.fitBounds([[r.ovest, r.sud], [r.est, r.nord]], { padding: 70, maxZoom: 7.5, duration: pocoMovimento ? 0 : 1800 });
    })();
  });
  $('solo-vista').addEventListener('change', function () {
    if (!this.checked) { if (centroVicino && centroVicino.mia) vicino.togli(); centroVicino = null; statoLuogo(''); }
    aggiorna();
  });
  $('etichette').addEventListener('click', function () { impostaNomi(!nomiAccesi); });

  /* Musica di sottofondo: spenta finché non la accendi. La scelta resta per la prossima visita,
     ma il browser lascia partire il suono solo dopo un tuo tocco. */
  function impostaMusica(si) {
    if (typeof Musica === 'undefined' || !Musica.disponibile()) { $('musica').hidden = true; return; }
    if (si) si = Musica.accendi(); else Musica.spegni();
    $('musica').setAttribute('aria-pressed', String(!!si));
    /* la prima volta il brano va preparato: un paio di secondi, poi parte da solo */
    $('musica').classList.toggle('prepara', !!si && !Musica.pronta());
    try { localStorage.setItem('atlante-musica', si ? '1' : '0'); } catch (e) {}
  }
  $('musica').addEventListener('click', function () { impostaMusica(!Musica.accesa()); });
  if (typeof Musica !== 'undefined' && Musica.quandoCambia) Musica.quandoCambia(function () {
    $('musica').classList.remove('prepara');
    $('musica').setAttribute('aria-pressed', String(Musica.accesa()));
  });
  if (typeof Musica === 'undefined' || !Musica.disponibile()) $('musica').hidden = true;
  else {
    var volevaMusica = false;
    try { volevaMusica = localStorage.getItem('atlante-musica') === '1'; } catch (e) {}
    if (volevaMusica) {
      /* il suono può partire solo dopo un gesto vero: sui telefoni conta il dito che si alza (pointerup), non quello che
         appoggia (pointerdown); sulla tastiera un tasto */
      var alPrimoTocco = function (e) {
        if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Tab')) return;
        document.removeEventListener('pointerup', alPrimoTocco, true);
        document.removeEventListener('keydown', alPrimoTocco, true);
        if (e.target !== $('musica') && !Musica.accesa()) impostaMusica(true);
      };
      document.addEventListener('pointerup', alPrimoTocco, true);
      document.addEventListener('keydown', alPrimoTocco, true);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && Musica.accesa()) { Musica.spegni(); $('musica').setAttribute('data-ripresa', '1'); }
      else if (!document.hidden && $('musica').getAttribute('data-ripresa') === '1') {
        $('musica').removeAttribute('data-ripresa');
        if ($('musica').getAttribute('aria-pressed') === 'true') Musica.accendi();
      }
    });
  }

  /* ---------- Luogo del mondo scelto nella ricerca, oppure «vicino a me» ----------
     Il nome scritto viene cercato nell'archivio pubblico di OpenStreetMap (Nominatim), solo quando premi «Vai». */
  /* Il messaggio della ricerca dei luoghi e di «vicino a me». Sul telefono sta sopra la mappa: si vede solo quando è nuovo e dopo
     un po' sparisce (la classe «nuovo» conta solo lì; i messaggi «Cerco…» restano finché non arriva la risposta).
     statoLuogo: un messaggio nuovo, da far vedere. scriviStato: il conto che l'elenco aggiorna a ogni spostamento, che non deve
     ricomparire sul telefono ogni volta. I messaggi che scrive da solo vicino.js li riconosce l'osservatore qui sotto. */
  var tempoStato = null, ultimoStato = '';
  function scriviStato(testo) { ultimoStato = testo; $('luogo-stato').textContent = testo; }
  function statoLuogo(testo) {
    var p = $('luogo-stato');
    scriviStato(testo);
    p.classList.toggle('nuovo', !!testo);
    clearTimeout(tempoStato);
    if (testo && !/…$/.test(testo)) tempoStato = setTimeout(function () { p.classList.remove('nuovo'); }, 7000);
  }
  if (window.MutationObserver) new MutationObserver(function () {
    var t = $('luogo-stato').textContent;
    if (t !== ultimoStato) statoLuogo(t);     // scritto da vicino.js: è un messaggio nuovo
  }).observe($('luogo-stato'), { childList: true, characterData: true, subtree: true });
  function quantiInVista() {
    var lim = mappa.getBounds();
    return visibili.filter(function (s) { return lim.contains([s.lon, s.lat]); }).length;
  }
  /* Quando la mappa ha finito di muoversi: se attorno al luogo ci sono meno di 3 siti la allarga un po' (fino a 4 volte), poi l'elenco. */
  function allargaSePochi(centro) {
    var allargato = 0;
    function controlla() {
      if (centroVicino !== centro) return;
      if (quantiInVista() < 3 && allargato < 4 && mappa.getZoom() > 4) {
        allargato++;
        mappa.once('moveend', controlla);
        mappa.easeTo({ zoom: mappa.getZoom() - 1.3, duration: pocoMovimento ? 0 : 600 });
        return;
      }
      aggiorna();
    }
    if (mappa.isMoving()) mappa.once('moveend', controlla); else controlla();
  }
  /* Porta la mappa sul luogo scelto nella ricerca ed elenca i siti dal più vicino; se lì attorno non c'è niente, allarga un po'. */
  function mostraZona(centro, limiti, zoom) {
    centroVicino = centro;
    $('solo-vista').checked = true;
    if (!mappa) { aggiorna(); return; }
    quandoPronta(function () {
      fermaGiro();
      var durata = pocoMovimento ? 0 : 1800;
      if (limiti) mappa.fitBounds(limiti, { padding: 40, maxZoom: 11.5, duration: durata });
      else mappa.flyTo({ center: [centro.lon, centro.lat], zoom: zoom || 9.5, duration: durata });
      allargaSePochi(centro);
    });
  }
  /* «Siti vicino a me»: pezzo comune del Metodo Atlanti (vicino.js). Chiede la posizione solo al tocco (non lascia il telefono),
     mette il pallino «Sei qui», porta la mappa su di te e sui siti più vicini e scrive i messaggi; qui l'Atlante riordina
     l'elenco dal più vicino (con la distanza) e, se attorno ci sono meno di 3 siti, allarga la mappa. */
  var vicino = Vicino.collega({
    bottone: $('vicino-a-me'), stato: $('luogo-stato'), tr: function (t) { return tr(t); }, lingua: function () { return L.attuale(); },
    mappa: function () { return mappa; }, voci: function () { return siti; },
    mostra: function (lista, centro) {
      var qui = { lat: centro.lat, lon: centro.lon, nome: tr('la tua posizione'), mia: true };
      centroVicino = qui;
      $('solo-vista').checked = true;
      if (!mappa) { aggiorna(); return; }
      quandoPronta(function () { fermaGiro(); allargaSePochi(qui); });
    }
  });
  /* ---------- Giochi e carte: pezzo comune del Metodo Atlanti (giochi.js) ----------
     Le carte sono i siti: le 117 schede scritte a mano e i siti archeologici che hanno una voce di Wikipedia (circa 40.000;
     fuori i luoghi senza voce, spesso senza nome). Rarità dai dati veri: A.raritaSito in logica.js (fama = lingue di Wikipedia,
     antichità = anno, UNESCO sopra tutti). Ai piccoli i siti più noti (schede a mano o voce in almeno 30 lingue), ai ragazzi
     quelli con almeno 10 lingue. Gioco proprio: «Quale civiltà?» (A.domandaCivilta). Testi scritti con l'aiuto dell'IA. */
  var vociGioco = null;
  /* chi entra nei giochi (e quindi nelle «Carte nuove da vincere» delle Novità): schede scritte a mano e siti archeologici noti */
  function daGioco(s) { return s.curato || (s.categoria === 'a' && s.fama >= 1); }
  function perGiocare() {
    if (!vociGioco && siti.length) vociGioco = siti.filter(daGioco);
    return vociGioco || [];
  }
  /* tre indizi dai dati veri, dal più difficile al più facile (il paese per ultimo); mai il nome del sito dentro un indizio.
     Solo per i siti noti (schede a mano o voce in almeno 20 lingue): degli altri gli indizi non bastano a riconoscerli. */
  function indiziSito(s) {
    if (!s.curato && !(s.fama >= 20)) return null;
    var nome = A.semplifica(nomeGioco(s)), quando = s.annoStimato ? '' : quandoDi(s);
    var tutti = [
      s.tipo ? tr('Tipo di luogo') + duePunti() + L.nome(s.tipo) : '',
      quando ? tr('Datazione') + duePunti() + quando : '',
      s.civilta ? tr('Civiltà') + duePunti() + L.nome(s.civilta) : '',
      s.paese ? tr('Paese') + duePunti() + L.nome(s.paese) : ''
    ].filter(function (x) { return x && A.semplifica(x).indexOf(nome) < 0; });
    return tutti.length >= 3 ? tutti.slice(-3) : null;
  }
  /* nei giochi il nome si deve poter leggere: se quello originale non ha lettere latine (giapponese, cirillico…) uso la traduzione */
  function nomeGioco(s) { var n = nomeDi(s); return /[A-Za-z]/.test(n) ? n : altroNome(s) || n; }
  function spiegaCivilta(s) {
    return [tr('Civiltà') + duePunti() + L.nome(s.civilta), quandoDi(s) ? tr('Datazione') + duePunti() + quandoDi(s) : ''].filter(Boolean).join(' · ');
  }
  giochi = Giochi.collega({
    bottone: $('apri-giochi'), tr: function (t) { return tr(t); }, lingua: function () { return L.attuale(); }, prefisso: 'archeologico',
    suoni: 'lira',   // suoni dei giochi: pezzo comune suoni.js, timbro «corda pizzicata antica» dell'Archeologico
    /* mentre arrivano i nomi antichi (pochi istanti all'avvio) i giochi aspettano, come per i dati: così anche un link di sfida
       a «Come si chiamava?» aperto subito trova le domande */
    voci: function () { return NOMI_ANTICHI || !nomiAntichiInArrivo ? perGiocare() : []; }, mappa: function () { return mappa; },
    apri: function (id) { if (perId[id]) apriSito(perId[id], true); },
    come: {
      nome: nomeGioco, sigla: function (s) { return A.bandieraDi(s.paese, BANDIERE); },
      anno: function (s) { return s.annoStimato ? null : s.anno; },   // «Il più antico»: solo le date vere, non quelle stimate dall'epoca
      indizi: indiziSito, gruppo: function (s) { return s.famiglia; }
    },
    rarita: function (s) { return A.raritaSito(s); },
    perPiccoli: function (s) { return s.curato || s.fama >= 30; },
    perRagazzi: function (s) { return s.curato || s.fama >= 10; },
    testi: { 'Mistero del giorno: chi sono?': 'Mistero del giorno: quale sito sono?' },
    titoli: { civilta: 'Quale civiltà?', fila: 'In fila nel tempo', antico: 'Come si chiamava?' },
    extra: {
      civilta: function (voci, fascia, rng, come) {
        return A.domandaCivilta(voci, fascia, rng, { civilta: function (s) { return s.curato ? s.civilta || '' : ''; }, mostra: function (c) { return L.nome(c); },
          nome: nomeGioco, id: function (s) { return s.id; }, spiega: spiegaCivilta });
      },
      /* «In fila nel tempo» (idea pronta per i piccoli, buona per tutti): solo le date vere, non quelle stimate dall'epoca */
      fila: function (voci, fascia, rng) {
        return A.domandaFila(voci, fascia, rng, { anno: function (s) { return s.annoStimato ? null : s.anno; }, nome: nomeGioco,
          id: function (s) { return s.id; }, quando: quandoDi, bandiera: function (s) { return Giochi.emoji(A.bandieraDi(s.paese, BANDIERE)); } });
      },
      /* «Come si chiamava?» (idea pronta per i grandi): i nomi antichi di Pleiades, file preparato da strumenti/prepara_app.py */
      antico: function (voci, fascia, rng) {
        if (!NOMI_ANTICHI) return null;
        return A.domandaNomeAntico(voci, fascia, rng, { antico: function (s) { return NOMI_ANTICHI[s.id] || ''; }, nome: nomeGioco,
          id: function (s) { return s.id; }, paese: function (s) { return s.paese; },
          bandiera: function (s) { return Giochi.emoji(A.bandieraDi(s.paese, BANDIERE)); },
          spiega: function (s) { return tr('Nome antico secondo Pleiades') + duePunti() + NOMI_ANTICHI[s.id] + ' → ' + nomeGioco(s); } });
      }
    }
  });
  /* i nomi antichi del gioco «Come si chiamava?» si scaricano una volta, all'avvio (circa 20 KB; senza rete li dà sw.js) */
  var NOMI_ANTICHI = null, nomiAntichiInArrivo = false;
  function caricaNomiAntichi() {
    if (NOMI_ANTICHI || nomiAntichiInArrivo) return;
    nomiAntichiInArrivo = true;
    fetch('dati/nomi_antichi.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      NOMI_ANTICHI = (j && j.nomi) || {};
    }).catch(function () { nomiAntichiInArrivo = false; });
  }
  $('apri-giochi').addEventListener('click', caricaNomiAntichi);   // se all'avvio non era arrivato, si riprova
  caricaNomiAntichi();
  /* «Novità del mese»: pezzo comune del Metodo Atlanti (novita.js); dati/novita_mese.json lo scrive strumenti/novita_mese.py.
     carte: solo i luoghi che entrano nei giochi (daGioco). Quando la lista dei nuovi è tagliata (il file ne tiene 200 per mese,
     a dicembre 2026 erano 9.515) il pezzo comune non mostra la riga «Carte nuove da vincere»: il conto sarebbe sbagliato */
  /* se novita.js non è arrivato (pagina vecchia in memoria con app.js nuovo) il resto dell'app deve funzionare lo stesso */
  if (typeof Novita !== 'undefined') novita = Novita.collega({
    bottone: $('apri-novita'), tr: function (t) { return tr(t); }, lingua: function () { return L.attuale(); }, prefisso: 'archeologico',
    voci: function () { return siti; }, come: { nome: nomeGioco },
    apri: function (id) { if (perId[id]) apriSito(perId[id], true); },
    carte: daGioco, giochi: function () { $('apri-giochi').click(); },
    testi: { 'Nuovi': 'Luoghi nuovi', 'Corretti': 'Luoghi corretti', 'Nuovi: {n}': 'Luoghi nuovi: {n}',
      'Corretti: {n}': 'Luoghi corretti: {n}', 'Tolti: {n}': 'Luoghi tolti: {n}' }
  });
  /* «Il mio viaggio»: pezzo comune del Metodo Atlanti (viaggio.js). Le tappe restano solo su questo telefono
     (localStorage «archeologico-viaggio»: allo stesso indirizzo vivono anche gli altri atlanti, ognuno con la sua sigla) */
  if (typeof Viaggio !== 'undefined') viaggio = Viaggio.collega({
    bottone: $('apri-viaggio'), tr: function (t) { return tr(t); }, lingua: function () { return L.attuale(); }, prefisso: 'archeologico',
    voci: function () { return siti; }, come: { nome: nomeDi },
    apri: function (id) { if (perId[id]) apriSito(perId[id], true); }
  });
  /* nome per «Qui e adesso» e i percorsi: dei luoghi dal mondo quello di Wikidata nella lingua di chi legge, quando c'è
     («Aqüeducte de les Ferreres» invece di «Acquedotto di Tarragona»); delle schede scritte a mano lo stesso titolo della scheda */
  function nomeLetto(s) {
    if (!s) return '';
    if (s.curato) return nomeDi(s);
    var n = String(L.nomeSito(s.id, s.nome) || '');
    n = n.charAt(0).toUpperCase() + n.slice(1);   // negli archivi francesi i nomi iniziano spesso in minuscolo
    return n && /[A-Za-zÀ-ÿ]/.test(n) ? n : nomeDi(s);
  }
  /* «Qui e adesso»: pezzo comune (adesso.js, punto 48 del Metodo). Solo luoghi con un periodo detto da una fonte: la luce dei
     solstizi e degli equinozi (dati/adesso.json, una frase della voce di Wikipedia copiata in ogni voce; li controlla
     prove/prova_adesso_dati.py). Orari e aperture dei siti non ci sono: nessuna fonte aperta li dà per tutti i luoghi.
     Con meno di 20 voci il bottone resta nascosto (regola del Metodo). Le voci arrivano dopo i siti (caricaAdesso). */
  if (typeof Adesso !== 'undefined') adesso = Adesso.collega({
    bottone: $('apri-adesso'), tr: function (t) { return tr(t); }, lingua: function () { return L.attuale(); },
    frase: 'Luce di solstizi ed equinozi: dove il sole si allinea con i monumenti, secondo le fonti.',
    voci: function () { return adessoVoci; }, ci: function () { return adessoVoci.length >= 20; },
    come: { nome: function (v) { return nomeLetto(perId[v.id]); }, lat: function (v) { return perId[v.id].lat; }, lon: function (v) { return perId[v.id].lon; } },
    quando: function (v, m) {
      if (!Adesso.nelMese(v.mesi, m)) return null;
      return { motivo: v.perche[L.attuale()] || v.perche.it, fonte: v.fonte };   // la fonte diventa un collegamento sotto la voce (adesso.js)
    },
    apri: function (id) { if (perId[id]) apriSito(perId[id], true); }
  });
  function caricaAdesso() {
    fetch('dati/adesso.json').then(function (r) { return r.json(); }).then(function (d) {
      adessoVoci = (d.voci || []).filter(function (v) { return perId[v.id] && v.perche && v.fonte; });
      if (adesso) adesso.aggiorna();
    }).catch(function () {});
  }
  /* «Percorsi guidati»: pezzo comune (percorsi.js, punto 50). Ogni tappa sposta la mappa sul luogo (la scheda si apre solo col
     bottone «Apri la scheda»); i percorsi si leggono dopo i siti: una tappa che l'atlante non conosce toglie il suo percorso */
  function volaTappa(id) {
    var s = perId[id]; if (!s) return;
    if (!$('scheda').hidden) chiudiScheda();
    evidenzia(s);
    if (mappa) { fermaGiro(); mappa.flyTo({ center: [s.lon, s.lat], zoom: Math.max(mappa.getZoom(), 7), padding: margini(), duration: pocoMovimento ? 0 : 2200 }); }
  }
  function caricaPercorsi() {
    if (typeof Percorsi === 'undefined' || percorsi) return;
    percorsi = Percorsi.collega({
      bottone: $('apri-percorsi'), tr: function (t) { return tr(t); }, lingua: function () { return L.attuale(); },
      nome: function (id) { return nomeLetto(perId[id]); }, esiste: function (id) { return !!perId[id]; },
      locale: function () { return L.locale(); },   // «Ascolta» nelle tappe (voce.js): la voce della lingua dell'app
      vola: volaTappa, apri: function (id) { if (perId[id]) apriSito(perId[id], true); },
      percorsi: fetch('dati/percorsi.json').then(function (r) { return r.json(); }).then(function (d) { return d.percorsi; })
    });
    percorsi.controllaLink();
  }
  /* «Aa»: pezzo comune (testo.js, punto 47): normale → grande → molto grande, ricordato per tutti gli atlanti; le scritte di stile.css
     sono in rem (strumenti/testo_scalabile.py). Dopo un tocco la mappa rifà le sue misure (la galleria in basso cambia altezza). */
  function testoGrande() {   // classe per le poche regole di stile che col testo grande cambiano posto (stile.css, «testo-grande»)
    var passo = $('aa') && $('aa').getAttribute('data-passo');
    document.documentElement.classList.toggle('testo-grande', passo === '1' || passo === '2');
  }
  if (typeof Testo !== 'undefined') testo = Testo.collega({ bottone: $('aa'), spazi: $('spazi'), tr: tr, cambiato: function () { testoGrande(); if (mappa && mappa.resize) mappa.resize(); } });
  testoGrande();
  /* «I miei ricordi»: pezzo comune (ricordi.js, 26/12/2026), sotto «I miei luoghi». In chiavi TUTTO ciò che la persona ha fatto qui:
     preferiti e visitati, note, carte dei giochi, mistero del giorno, viaggio (l'elenco deciso sta in strumenti/ricordi.json).
     «atlante-miei» sono somme di segni (1 preferito, 2 ci sono stato): si uniscono voce per voce con «|» (A.unisciMiei). */
  if (typeof Ricordi !== 'undefined') ricordi = Ricordi.collega({ contenitore: $('ricordi'), prefisso: 'archeologico', nome: 'Atlante Archeologico',
    tr: function (t) { return tr(t); }, lingua: function () { return L.attuale(); },
    chiavi: ['atlante-miei', 'atlante-note', 'archeologico-album', 'archeologico-mistero', 'archeologico-viaggio'],
    unisci: { 'atlante-miei': A.unisciMiei }, valida: { 'atlante-miei': A.mieiValidi, 'atlante-note': A.noteValide } });
  /* sul telefono il pannello dei filtri coprirebbe quello del viaggio */
  if ($('apri-viaggio')) $('apri-viaggio').addEventListener('click', function () { document.body.classList.remove('pannello-aperto'); });
  /* anche «Qui e adesso» e i percorsi: sul telefono il pannello dei filtri li coprirebbe */
  ['apri-adesso', 'apri-percorsi'].forEach(function (b) { if ($(b)) $(b).addEventListener('click', function () { document.body.classList.remove('pannello-aperto'); }); });
  /* sul telefono il pannello dei filtri e la scheda coprirebbero la mappa della caccia */
  $('apri-giochi').addEventListener('click', function () {
    document.body.classList.remove('pannello-aperto');
    if (!$('scheda').hidden) chiudiScheda();
  });
  $('a-caso').addEventListener('click', function () {
    if (visibili.length) apriSito(visibili[Math.floor(Math.random() * visibili.length)], true);
  });
  $('azzera').addEventListener('click', function () {
    filtri.testo = ''; filtri.paese = ''; filtri.famiglia = ''; filtri.finoA = 9999; filtri.miei = ''; fermaTempo(); disegnaMiei();
    $('cerca').value = ''; ricerca.chiudi(); segnaCercato(null); $('paese').value = ''; $('tipo-luogo').value = '';
    centroVicino = null; vicino.togli(); statoLuogo('');
    $('tempo').value = A.TAPPE.length - 1; scriviTempo();
    $('solo-curati').checked = $('solo-unesco').checked = $('solo-studiosi').checked = $('solo-italiano').checked = $('solo-vista').checked = false;
    A.EPOCHE.forEach(function (e) { filtri.epoche[e.id] = true; });
    A.CATEGORIE.forEach(function (c) { filtri.categorie[c.id] = c.id === 'a'; });   // l'archeologia è la base: le altre categorie si accendono a richiesta
    disegnaCategorie(); riempiTipi();
    disegnaEpoche();
    aggiorna();
  });
  /* la data scelta col cursore del tempo, scritta accanto e letta anche dai lettori di schermo (aria-valuetext) */
  function scriviTempo() {
    var testo = L.data(A.formattaAnno(filtri.finoA));
    $('tempo-valore').textContent = testo;
    $('tempo').setAttribute('aria-valuetext', testo);
  }
  $('tempo').max = A.TAPPE.length - 1;
  $('tempo').value = A.TAPPE.length - 1;
  scriviTempo();
  $('tempo').addEventListener('input', function () {
    filtri.finoA = A.TAPPE[+this.value];
    scriviTempo();
    aggiorna();
    /* con gli imperi accesi, i confini seguono il «Viaggio nel tempo» */
    if (confiniAccesi && filtri.finoA >= PRIMO_ANNO_CONFINI && filtri.finoA <= ULTIMO_ANNO_CONFINI) cambiaAnnoConfini(filtri.finoA);
  });
  var giroTempo = null;
  function fermaTempo() {
    if (giroTempo) { clearInterval(giroTempo); giroTempo = null; }
    $('tempo-via').textContent = tr('▶ Fai scorrere i secoli');
    $('tempo-via').setAttribute('aria-pressed', 'false');
  }
  $('tempo-via').addEventListener('click', function () {
    if (giroTempo) { fermaTempo(); return; }
    var c = $('tempo');
    if (+c.value >= +c.max) c.value = 0; else c.value = +c.value + 1;
    c.dispatchEvent(new Event('input'));
    this.textContent = tr('■ Ferma');
    this.setAttribute('aria-pressed', 'true');
    giroTempo = setInterval(function () {
      if (+c.value >= +c.max) { fermaTempo(); return; }
      c.value = +c.value + 1;
      c.dispatchEvent(new Event('input'));
    }, 1300);
  });
  $('solo-curati').addEventListener('change', aggiorna);
  $('solo-unesco').addEventListener('change', aggiorna);
  $('solo-studiosi').addEventListener('change', aggiorna);
  $('densita').addEventListener('click', function () { impostaDensita(!densitaAccesa); });
  $('strade').addEventListener('click', function () { impostaStrade(!stradeAccese); });
  $('confini').addEventListener('click', function () { impostaConfini(!confiniAccesi); });
  $('confini-cursore').addEventListener('input', function () { cambiaAnnoConfini(+this.value); });
  $('confini-meno').addEventListener('click', function () { cambiaAnnoConfini(annoConfini - 10, true); });
  $('confini-piu').addEventListener('click', function () { cambiaAnnoConfini(annoConfini + 10, true); });
  $('solo-italiano').addEventListener('change', aggiorna);
  $('mondo').addEventListener('change', caricaZona);
  $('vista-globo').addEventListener('click', function () { impostaVista(true); });
  $('vista-piana').addEventListener('click', function () { impostaVista(false); });
  $('sfondo-sat').addEventListener('click', function () { impostaSfondo(true); });
  $('sfondo-carta').addEventListener('click', function () { impostaSfondo(false); });
  $('rilievi').addEventListener('click', function () { if (mappa) impostaRilievi(!rilieviAccesi); });
  $('galleria-chiudi').addEventListener('click', function () {
    var chiusa = $('galleria').classList.toggle('chiusa');
    this.setAttribute('aria-expanded', String(!chiusa));
    this.textContent = tr(chiusa ? 'Mostra le foto' : 'Nascondi');
  });
  $('chiudi').addEventListener('click', chiudiScheda);

  /* ---------- Fonti e licenze dentro l'app (punto 29 del controllo dei 43 punti, come apri-fonti del modello) ----------
     Le stesse fonti di LICENZE.md (lì ci sono anche gli obblighi e l'uso commerciale): nome, indirizzo, a che cosa serve, licenza. */
  function fontiELicenze() {
    return [
      ['Dati dei siti', [
        ['Wikidata', 'https://www.wikidata.org', 'elenco dei siti, date, reperti e nomi tradotti', 'CC0', 'libero'],
        ['Wikipedia', 'https://www.wikipedia.org', 'testi delle schede', 'CC BY-SA 4.0', 'libero'],
        ['Wikipedia', 'https://www.wikipedia.org', '«Qui e adesso» e «Percorsi guidati»: fatti presi dalle voci, con il link in ogni voce', 'CC BY-SA 4.0', 'libero'],
        ['Wikimedia Commons', 'https://commons.wikimedia.org', 'fotografie e alcuni modelli 3D', tr('la licenza di ogni foto, scritta sotto la foto'), 'file'],
        ['Pleiades', 'https://pleiades.stoa.org', 'luoghi antichi, nomi antichi e descrizioni', 'CC BY 3.0', 'libero'],
        ['Digital Atlas of the Roman Empire', 'https://imperium.ahlfeldt.se', 'posizioni e periodi dei luoghi romani', 'CC BY-SA', 'libero'],
        ['Geoportale Nazionale per l\'Archeologia (Ministero della Cultura)', 'https://gna.cultura.gov.it', 'siti archeologici in Italia', 'CC BY 4.0', 'libero'],
        ['Mérimée (Ministère de la Culture)', 'https://www.pop.culture.gouv.fr', 'monumenti storici in Francia', 'Licence Ouverte 2.0', 'libero'],
        ['UNESCO (data.unesco.org)', 'https://data.unesco.org', 'siti Patrimonio dell\'umanità', tr('condizioni d\'uso dell\'UNESCO'), 'condizioni'],
        ['Perseus', 'https://scaife.perseus.org', 'passi di Pausania (traduzione di W.H.S. Jones, 1918)', tr('testo di pubblico dominio; edizione digitale CC BY-SA'), 'libero'],
        ['Sketchfab', 'https://sketchfab.com', 'modelli 3D', tr('la licenza di ogni modello, scritta accanto al modello'), 'file'],
        ['Crossref, Retraction Watch', 'https://www.crossref.org', 'studi ritirati o corretti nelle «Scoperte recenti»', tr('metadati aperti; i dati di Retraction Watch si citano'), 'libero'],
        [tr('Articoli scientifici e registri nazionali'), '', 'siti «Dalle ricerche» e «Scoperte recenti»', tr('citati in ogni scheda'), 'condizioni']
      ]],
      ['Mappa e livelli', [
        ['OpenStreetMap (OpenFreeMap, Nominatim, Overpass)', 'https://www.openstreetmap.org/copyright', 'nomi, confini, fiumi, ricerca dei luoghi e siti minori della zona', 'ODbL', 'libero'],
        ['EOxCloudless 2016 (EOX IT Services GmbH)', 'https://cloudless.eox.at', 'immagini dal satellite', 'CC BY 4.0 (Contains modified Copernicus Sentinel data 2016)', 'libero'],
        ['Esri, Maxar, Earthstar Geographics', 'https://www.esri.com', 'immagini ravvicinate', tr('condizioni d\'uso di Esri'), 'condizioni'],
        ['Mapzen / AWS Terrain Tiles', 'https://registry.opendata.aws/terrain-tiles/', 'rilievi', tr('fonti aperte varie'), 'condizioni'],
        ['Itiner-e (de Soto, Pažout, Brughmans et al. 2025)', 'https://itiner-e.org', 'strade romane', 'CC BY 4.0', 'libero'],
        ['Cliopatria (Seshat; Bennett et al. 2025)', 'https://github.com/Seshat-Global-History-Databank/cliopatria', 'imperi e regni', 'CC BY 4.0', 'libero']
      ]],
      ['Servizi e programmi', [
        ['MinT (Wikimedia)', 'https://www.mediawiki.org/wiki/MinT', 'traduzione automatica delle schede', tr('i testi tradotti restano CC BY-SA'), 'libero'],
        ['MapLibre GL JS', 'https://maplibre.org', 'mappa e globo', 'BSD-3-Clause', 'libero'],
        ['mapbox-gl-rtl-text, maplibre-gl-complex-text', 'https://github.com/mapbox/mapbox-gl-rtl-text', 'nomi in arabo, ebraico e scritture dell\'India', 'BSD-2-Clause, MIT', 'libero'],
        ['Cinzel, Marcellus, Noto Sans', 'https://openfontlicense.org', 'caratteri', 'SIL OFL 1.1', 'libero'],
        ['flag-icons', 'https://github.com/lipis/flag-icons', 'bandierine dei paesi', 'MIT', 'libero'],
        ['Wikivoyage', 'https://www.wikivoyage.org', 'guide di viaggio in «Tutto su questo posto»', 'CC BY-SA 4.0', 'libero'],
        ['Open-Meteo', 'https://open-meteo.com', 'previsioni del tempo in «Tutto su questo posto»', tr('CC BY 4.0; gratuito solo per uso non commerciale'), 'condizioni'],
        ['Mapillary, Panoramax, Europeana, Windy', '', 'solo collegamenti in «Tutto su questo posto»', tr('nessun contenuto ripreso'), 'collegamento'],
        [tr('Gli altri atlanti della serie'), '', 'luoghi «Nei dintorni, dagli altri atlanti»', tr('dati propri della serie'), 'condizioni']
      ]]
    ];
  }
  /* «Si può riusare» (idee del controllo totale, 30/12/2026, come il World Historical Gazetteer): per ogni fonte, se chi vuole può riprenderla */
  var RIUSO = { libero: '✓ si può riusare, rispettando la licenza', file: '✓ si può riusare secondo la licenza di ogni file',
    condizioni: 'riuso secondo le condizioni di chi la offre', collegamento: 'solo collegamenti: qui non c\'è niente da riusare' };
  function apriFonti() {
    var html = '<h2>' + A.sicuro(tr('Fonti e licenze')) + '</h2>' +
      '<p class="nota">' + A.sicuro(tr('Da dove vengono i dati, le immagini e i programmi dell\'Atlante, con la licenza di ciascuno.')) + '</p>';
    fontiELicenze().forEach(function (gruppo) {
      html += '<h3>' + A.sicuro(tr(gruppo[0])) + '</h3><ul class="crediti">' + gruppo[1].map(function (f) {
        var nome = f[1] ? '<a href="' + A.sicuro(f[1]) + '" target="_blank" rel="noopener noreferrer">' + A.sicuro(f[0]) + '</a>' : A.sicuro(f[0]);
        return '<li>' + nome + ' — ' + A.sicuro(tr(f[2])) + ' · <span class="licenza">' + A.sicuro(f[3]) + '</span>' +
          ' <span class="riuso riuso-' + A.sicuro(f[4]) + '">' + A.sicuro(tr(RIUSO[f[4]])) + '</span></li>';
      }).join('') + '</ul>';
    });
    $('scheda-corpo').innerHTML = html;
    schedaAperta = null;
    zonaAperta = null;
    evidenzia(null);
    ricorda('');
    $('scheda').setAttribute('data-sito', 'fonti');
    mostraScheda();
  }
  $('apri-fonti').addEventListener('click', function (e) { e.preventDefault(); apriFonti(); });

  /* ---------- «Per insegnanti e famiglie» (28/12/2026, dal confronto con le altre app: gli insegnanti cercano strumenti gratuiti, senza
     account e senza pubblicità, ma nessuno glielo diceva). Si apre dal pannello, dal benvenuto e con il link …/#insegnanti.
     Testi scritti con l'IA, da far rileggere a un insegnante: lo dice la pagina stessa. ---------- */
  var INSEGNANTI = {
    lezione: ['Apri un percorso guidato, per esempio «Le sette meraviglie del mondo antico», e seguite insieme le tappe sulla mappa: ogni tappa ha un breve testo e la sua fonte.',
      'Ogni tappa si può ascoltare con «🔊 Ascolta»; nella scheda del luogo, «🔊 Ascolta la scheda» la legge ad alta voce e «🖨 Stampa» la mette su carta, senza la mappa.',
      'Chiudete con un gioco a squadre (fino a 4): «In fila nel tempo» o «Come si chiamava?». Nella fascia «Piccoli (6-8)» la voce legge le domande.',
      'Per casa: alla fine di un gioco, «Sfida un amico» crea un link con le stesse domande; mandalo alla classe e tutti giocano la stessa partita.'],
    idee: ['«Viaggio nel tempo» e «Imperi e regni»: fate scorrere i secoli e guardate nascere i siti e cambiare i confini (sono ricostruzioni approssimate).',
      '«Cosa dicono gli studiosi»: quando gli archivi degli studiosi non sono d\'accordo su una data, la scheda lo dice; è un buon esercizio chiedersi perché.',
      '«Strade romane»: accendetele sulla mappa e cercate la strada che passa più vicino alla vostra città.'],
    dati: ['Preferiti, note, carte vinte e viaggi restano solo su questo dispositivo: non ci sono account né un server dell\'Atlante che li raccoglie.',
      'La posizione si chiede solo quando la chiedi tu (con «Siti vicino a me» o «Qui e adesso»): l\'Atlante non la salva e non la manda a nessuno.',
      'Quando cerchi una città o un paese del mondo, le parole scritte vanno a OpenStreetMap, e solo se premi Invio o scegli la riga che cerca nel mondo: non scriverci dati personali.',
      'Nell\'Atlante non c\'è pubblicità né alcun programma che conta o segue le visite.',
      'Mappa, foto e testi il dispositivo li chiede direttamente a chi li offre (immagini dal satellite, OpenStreetMap, Wikipedia e gli altri servizi elencati in «Fonti e licenze»), come fa qualsiasi sito.']
  };
  function apriInsegnanti() {
    if (voceScheda) voceScheda.ferma();
    function voci(lista, tag) { return '<' + tag + ' class="insegnanti-lista">' + lista.map(function (t) { return '<li>' + A.sicuro(tr(t)) + '</li>'; }).join('') + '</' + tag + '>'; }
    var curate = siti.filter(function (s) { return s.curato; }).length;
    $('scheda-corpo').innerHTML = '<h2>' + A.sicuro(tr('Per insegnanti e famiglie')) + '</h2>' +
      '<p>' + A.sicuro(tr('L\'Atlante è gratuito, senza pubblicità e senza iscrizione: in classe non serve creare account, e ciò che gli studenti salvano resta sul loro dispositivo.')) + '</p>' +
      '<h3>' + A.sicuro(tr('Una lezione di 50 minuti')) + '</h3>' + voci(INSEGNANTI.lezione, 'ol') +
      '<h3>' + A.sicuro(tr('Altre idee')) + '</h3>' + voci(INSEGNANTI.idee, 'ul') +
      '<h3>' + A.sicuro(tr('Che cosa resta salvato e dove')) + '</h3>' + voci(INSEGNANTI.dati, 'ul') +
      '<h3>' + A.sicuro(tr('Da sapere')) + '</h3><p class="nota">' + A.sicuro(tr('Molte schede vengono da Wikipedia e da Wikidata; le {n} schede scritte per l\'Atlante, i percorsi guidati e questa pagina sono stati scritti con l\'intelligenza artificiale e non ancora riletti da un insegnante. Se trovi un errore, nella scheda c\'è «⚑ Segnala un errore».', { n: L.numero(curate) })) + '</p>' +
      '<p class="azioni"><button type="button" id="insegnanti-percorsi" class="bottone-piccolo pieno">' + A.sicuro(tr('Percorsi guidati')) + '</button> ' +
      '<button type="button" id="insegnanti-giochi" class="bottone-piccolo">' + A.sicuro(tr('Giochi')) + '</button> ' +
      '<button type="button" id="stampa" class="bottone-piccolo">🖨 ' + A.sicuro(tr('Stampa')) + '</button></p>' +
      '<p class="azioni"><button type="button" id="insegnanti-foglio" class="bottone-piccolo">' + A.sicuro(tr('Foglio per la scuola e le famiglie')) + '</button> ' +
      /* «Condividi su Classroom» col solo link di Google (idee del controllo totale, 30/12/2026): niente programma di Google nella pagina */
      '<a class="bottone-piccolo" target="_blank" rel="noopener noreferrer" href="https://classroom.google.com/share?url=' + encodeURIComponent(INDIRIZZO_PUBBLICO) + '" title="' +
        A.sicuro(tr('Si apre Google Classroom: serve l\'account della scuola. L\'Atlante non manda niente a Google finché non tocchi il link.')) + '">' +
        A.sicuro(tr('Condividi su Google Classroom')) + ' <span aria-hidden="true">↗</span></a></p>';
    schedaAperta = null;
    zonaAperta = null;
    evidenzia(null);
    ricorda('insegnanti');
    $('scheda').setAttribute('data-sito', 'insegnanti');
    mostraScheda();
    $('stampa').addEventListener('click', stampaScheda);
    $('insegnanti-percorsi').addEventListener('click', function () { chiudiScheda(); apriQuandoPronto('apri-percorsi'); });
    $('insegnanti-giochi').addEventListener('click', function () { chiudiScheda(); $('apri-giochi').click(); });
    $('insegnanti-foglio').addEventListener('click', apriFoglio);
  }
  /* «Foglio per la scuola e le famiglie» (idee del controllo totale, 30/12/2026; il Garante ha aggiornato nel 2025 «La scuola a prova di
     privacy»): una facciata da stampare o allegare a una circolare, che dice com'è davvero. Link …/#famiglie. */
  var FOGLIO = ['Gratuito, senza pubblicità e senza iscrizione: nessun account, né per chi studia né per chi insegna.',
    INSEGNANTI.dati[0], INSEGNANTI.dati[1], INSEGNANTI.dati[2], INSEGNANTI.dati[3], INSEGNANTI.dati[4],
    'Quando una scheda si traduce al volo, il suo testo va al traduttore MinT di Wikimedia: è il testo della scheda, non dati di chi legge.',
    'Il sito è ospitato da GitHub Pages: come scrive GitHub, l\'indirizzo internet di chi visita viene registrato per motivi di sicurezza.',
    'Per cancellare tutto ciò che è salvato: nelle impostazioni del browser, cancella i dati del sito stefanokohtao.github.io (si cancellano anche quelli degli altri atlanti della serie, che stanno allo stesso indirizzo).',
    'Molti testi vengono da Wikipedia; le schede scritte per l\'Atlante e i percorsi guidati sono scritti con l\'intelligenza artificiale e non ancora riletti da un insegnante. In ogni scheda c\'è «⚑ Segnala un errore».'];
  function apriFoglio() {
    if (voceScheda) voceScheda.ferma();
    $('scheda-corpo').innerHTML = '<h2>' + A.sicuro(tr('Foglio per la scuola e le famiglie')) + '</h2>' +
      '<p class="nota">' + A.sicuro(tr('L\'Atlante Archeologico in breve, da stampare o da allegare a una circolare.')) + ' ' + A.sicuro(INDIRIZZO_PUBBLICO) + '</p>' +
      '<ul class="insegnanti-lista foglio-lista">' + FOGLIO.map(function (x) { return '<li>' + A.sicuro(tr(x)) + '</li>'; }).join('') + '</ul>' +
      '<p class="azioni"><button type="button" id="stampa" class="bottone-piccolo pieno">🖨 ' + A.sicuro(tr('Stampa')) + '</button> ' +
      '<button type="button" id="foglio-insegnanti" class="bottone-piccolo">' + A.sicuro(tr('Per insegnanti e famiglie')) + '</button></p>';
    schedaAperta = null;
    zonaAperta = null;
    evidenzia(null);
    ricorda('famiglie');
    $('scheda').setAttribute('data-sito', 'famiglie');
    mostraScheda();
    $('stampa').addEventListener('click', stampaScheda);
    $('foglio-insegnanti').addEventListener('click', apriInsegnanti);
  }
  /* i percorsi arrivano dopo i siti: il loro bottone compare solo allora */
  function apriQuandoPronto(id, giri) {
    var b = $(id);
    if (b && !b.hidden) { b.click(); return; }
    if ((giri || 0) < 25) setTimeout(function () { apriQuandoPronto(id, (giri || 0) + 1); }, 200);
  }
  $('apri-insegnanti').addEventListener('click', function (e) { e.preventDefault(); apriInsegnanti(); });

  /* ---------- «Scoperte recenti» (29/12/2026, Stefano: «compariranno le ultime novità sull'atlante quando si apre, avere una sezione
     dedicata sarebbe bello»). Le scoperte del giorno controllate dal revisore delle scoperte (due fonti, una primaria; un secondo
     revisore con errori nascosti apposta: strumenti/scoperte_recenti.py → dati/scoperte.json). All'apertura la striscia in cima al
     pannello mostra l'ultima; un pallino, anche su «☰ Menu» del telefono, resta finché questo dispositivo non ha visto quelle entrate
     negli ultimi 30 giorni (chiave archeologico-scoperte, strumenti/ricordi.json). Pagina …/#scoperte; nella scheda del luogo il
     riquadro «Scoperta recente». Un file arrivato prima dell'indice nuovo (GitHub Pages tiene i file 10 minuti) può nominare luoghi
     che l'indice non ha ancora: quelli si saltano. ---------- */
  var scoperte = [], scopertaDi = {}, scoperteLette = false, CHIAVE_SCOPERTE = 'archeologico-scoperte', GIORNI_NUOVE = 30;
  function scopertaVista(x) {
    try { if (x) localStorage.setItem(CHIAVE_SCOPERTE, x); else return localStorage.getItem(CHIAVE_SCOPERTE) || ''; } catch (e) { return ''; }
  }
  function scoperteDaVedere() {
    var visto = scopertaVista(), limite = new Date(Date.now() - GIORNI_NUOVE * 864e5).toISOString().slice(0, 10);
    return scoperte.filter(function (v) { return v.aggiunta > visto && v.aggiunta >= limite; }).length;
  }
  function inLinguaDi(t) { return (t && (t[L.attuale()] || t.it)) || ''; }
  /* che cosa è ogni fonte (idee del controllo totale, 30/12/2026): l'etichetta accanto al nome, come fa Ancient Herald */
  var TIPI_FONTE = { articolo: 'articolo scientifico con revisione', ente: 'annuncio dell\'ente', libro: 'libro o rapporto di scavo',
    comunicato: 'comunicato stampa', giornale: 'giornale o agenzia' };
  /* il nome di una fonte: un testo uguale in ogni lingua (il nome proprio della rivista o dell'ente) o le 5 lingue; la data
     (AAAA-MM-GG) scritta nella lingua di chi legge (30/12/2026: prima «…, 26 dicembre 2026» restava in italiano dappertutto) */
  function nomeFonte(f) {
    var n = typeof f.nome === 'string' ? f.nome : inLinguaDi(f.nome);
    return n + (/^\d{4}-\d{2}-\d{2}$/.test(f.data || '') ? ', ' + dataNota(f.data) : '');
  }
  function fontiScoperta(v) {
    return statoScoperta(v) + '<p class="scoperte-fonti">' + A.sicuro(tr('Fonti')) + duePunti() + v.fonti.map(function (f) {
      var dette = [];
      if (TIPI_FONTE[f.tipo]) dette.push(tr(TIPI_FONTE[f.tipo]));
      if (f.primaria) dette.push(tr('fonte primaria'));
      var nome = A.sicuro(nomeFonte(f)) + (dette.length ? ' <small>(' + A.sicuro(dette.join(' · ')) + ')</small>' : '');
      return /^https:\/\/[^\s"<>]+$/.test(f.url || '') ? '<a href="' + A.sicuro(f.url) + '" target="_blank" rel="noopener noreferrer">' + nome + '</a>' : nome;
    }).join(' · ') + '</p>';
  }
  /* Stato della prova (controllo totale, 29/12/2026): se lo studio è stato ritirato o corretto, o altri studiosi lo mettono in
     dubbio, lo si dice sopra le fonti, con la data e la fonte dell'avviso (scoperte_recenti.py ritiri ogni mattina; deciso a mano). */
  var STATI_SCOPERTA = { ritirata: 'Studio ritirato dalla rivista il {data}', corretta: 'Correzione pubblicata il {data}',
    discussa: 'Messa in dubbio da altri studiosi dal {data}' };
  function statoScoperta(v) {
    var st = v && v.stato;
    if (!st || !STATI_SCOPERTA[st.tipo] || !/^\d{4}-\d{2}-\d{2}$/.test(st.dal || '')) return '';
    var f = st.fonte || {}, perche = inLinguaDi(st.perche), nomeF = f.nome ? nomeFonte(f) : '';
    return '<p class="scoperta-stato scoperta-' + st.tipo + '"><strong>⚠ ' + A.sicuro(tr(STATI_SCOPERTA[st.tipo], { data: dataNota(st.dal) })) +
      '</strong>' + (perche ? duePunti() + A.sicuro(perche) : '') + (nomeF ? ' ' + (/^https:\/\/[^\s"<>]+$/.test(f.url || '') ?
      '<a href="' + A.sicuro(f.url) + '" target="_blank" rel="noopener noreferrer">' + A.sicuro(nomeF) + '</a>' : A.sicuro(nomeF)) : '') + '</p>';
  }
  function segnaScoperte() {
    var b = $('apri-scoperte'), m = $('apri-pannello'), nuove = scoperteDaVedere(), v = scoperte[0];
    if (b) {
      b.hidden = !v;
      b.classList.toggle('con-novita', nuove > 0);
      b.innerHTML = '<strong>🆕 ' + A.sicuro(tr('Scoperte recenti')) + (nuove ? '<span class="nascosto"> (' + A.sicuro(tr('da vedere')) + ')</span>' : '') +
        '</strong>' + (v ? '<small>' + A.sicuro(dataNota(v.annuncio)) + ' · ' + A.sicuro(inLinguaDi(v.titolo)) + '</small>' : '');
    }
    if (m) {   // l'etichetta per i lettori di schermo comincia sempre con la scritta che si vede (prova_logica.py)
      var base = m.getAttribute('data-it-aria-label') || 'Menu: apri o chiudi ricerca e filtri';
      m.setAttribute('data-it-aria-label', base);
      m.classList.toggle('con-novita', nuove > 0);
      m.setAttribute('aria-label', tr(base) + (nuove ? ' · ' + tr('scoperte nuove da vedere') : ''));
    }
  }
  /* il registro pubblico delle correzioni (idee del controllo totale, 30/12/2026, come la pagina «Corrections» di Ancient Herald):
     sotto ogni scoperta ciò che si è cambiato dopo l'uscita, e in fondo alla pagina tutte le correzioni, anche i ritiri delle riviste */
  function correzioniDi(v) {
    return (v.correzioni || []).filter(function (c) { return /^\d{4}-\d{2}-\d{2}$/.test(c.data || '') && inLinguaDi(c.cosa); });
  }
  function righeCorrezioni(v) {
    var c = correzioniDi(v);
    return c.length ? '<ul class="scoperte-correzioni">' + c.map(function (x) {
      return '<li>' + A.sicuro(tr('Corretta il {data}', { data: dataNota(x.data) })) + duePunti() + A.sicuro(inLinguaDi(x.cosa)) + '</li>';
    }).join('') + '</ul>' : '';
  }
  function registroCorrezioni() {
    var righe = [];
    scoperte.forEach(function (v) {
      correzioniDi(v).forEach(function (x) { righe.push({ data: x.data, v: v, cosa: inLinguaDi(x.cosa) }); });
      if (v.stato && STATI_SCOPERTA[v.stato.tipo] && /^\d{4}-\d{2}-\d{2}$/.test(v.stato.dal || '')) {
        righe.push({ data: v.stato.dal, v: v, cosa: tr(STATI_SCOPERTA[v.stato.tipo], { data: dataNota(v.stato.dal) }) });
      }
    });
    righe.sort(function (a, b) { return a.data < b.data ? 1 : a.data > b.data ? -1 : 0; });
    return '<h3>' + A.sicuro(tr('Registro delle correzioni')) + '</h3>' + (righe.length ? '<ul class="scoperte-registro">' + righe.map(function (r) {
      return '<li><span class="scoperte-quando">' + A.sicuro(dataNota(r.data)) + '</span> · ' + A.sicuro(inLinguaDi(r.v.titolo)) + duePunti() + A.sicuro(r.cosa) + '</li>';
    }).join('') + '</ul>' : '<p class="nota">' + A.sicuro(tr('Nessuna correzione finora. Se una fonte corregge o ritira una scoperta, la correzione compare qui con la data.')) + '</p>');
  }
  /* quante scoperte per continente (idee del controllo totale: le notizie trascurano Africa, Asia del Sud, America Latina; ma quasi
     metà degli annunci leggibili viene da Cina e Corea): il conto lo rende visibile a chi legge e a chi sceglie le fonti */
  var NOMI_CONTINENTI = { africa: 'Africa', asia: 'Asia', europa: 'Europa', nordamerica: 'America del Nord e Centrale', sudamerica: 'America del Sud', oceania: 'Oceania' };
  function scoperteContinenti() {
    var n = {};
    scoperte.forEach(function (v) {
      var s = perId[v.id], k = s && typeof Giochi !== 'undefined' ? Giochi.continente(A.bandieraDi(s.paese, BANDIERE)) : '';
      if (k) n[k] = (n[k] || 0) + 1;
    });
    var k = Object.keys(NOMI_CONTINENTI).filter(function (c) { return n[c]; });
    return k.length ? '<p class="nota scoperte-continenti">' + A.sicuro(tr('Per continente')) + duePunti() + k.map(function (c) {
      return A.sicuro(tr(NOMI_CONTINENTI[c])) + ' ' + L.numero(n[c]);
    }).join(' · ') + '</p>' : '';
  }
  function linkRss() {
    var l = L.attuale();
    return '<p class="nota"><a href="scoperte-' + A.sicuro(/^(it|en|es|fr|ca)$/.test(l) ? l : 'it') + '.xml" type="application/rss+xml">' +
      A.sicuro(tr('Segui le scoperte con un lettore RSS')) + '</a> · ' + A.sicuro(tr('un elenco che i programmi di notizie controllano da soli: niente mail, niente iscrizione')) + '</p>';
  }
  /* «Il luogo del giorno» (idee del controllo totale, 30/12/2026, come «Bird of the Day» di Merlin): ogni giorno un luogo diverso,
     uguale per tutti nello stesso giorno, fra le schede scritte a mano e i siti UNESCO; mai un luogo fragile */
  $('luogo-giorno').addEventListener('click', function () { var s = perId[this.getAttribute('data-id')]; if (s) apriSito(s, true); });
  function luogoDelGiorno() {
    var b = $('luogo-giorno');
    var s = A.luogoDelGiorno(siti.filter(function (x) { return (x.curato || x.unesco) && !(x.zonaKm > 0) && isFinite(x.lat); }), oggi());
    b.hidden = !s;
    if (!s) return;
    b.setAttribute('data-id', s.id);
    var band = A.bandieraDi(s.paese, BANDIERE);
    b.innerHTML = '<strong>🏛 ' + A.sicuro(tr('Il luogo del giorno')) + '</strong><small>' + (band ? bandierina(band) + ' ' : '') +
      A.sicuro(nomeDi(s)) + ' · ' + A.sicuro(L.nome(s.paese)) + '</small>';
  }
  function riquadroScoperta(s) {
    var v = s && scopertaDi[s.id];
    if (!v) return '';
    return '<h3>🆕 ' + A.sicuro(tr('Scoperta recente')) + '</h3>' +
      '<p class="scoperte-quando">' + A.sicuro(tr('Annunciata il {data}', { data: dataNota(v.annuncio) })) + '</p>' +
      '<p class="scoperte-titolo">' + A.sicuro(inLinguaDi(v.titolo)) + '</p><p>' + A.sicuro(inLinguaDi(v.testo)) + '</p>' + fontiScoperta(v) + righeCorrezioni(v) +
      '<p class="nota"><a href="#scoperte">' + A.sicuro(tr('Tutte le scoperte recenti')) + '</a></p>';
  }
  function riempiScoperta(s) {
    var box = $('scoperta-recente'), html = riquadroScoperta(s);
    if (!box) return;
    box.innerHTML = html;
    box.hidden = !html;
  }
  function apriScoperte() {
    if (voceScheda) voceScheda.ferma();
    document.body.classList.remove('pannello-aperto');   // sul telefono il pannello coprirebbe la pagina
    var html = '<h2>🆕 ' + A.sicuro(tr('Scoperte recenti')) + '</h2>' +
      '<p class="nota">' + A.sicuro(tr('Le scoperte archeologiche annunciate dagli enti che hanno scavato e dalle riviste scientifiche. Ogni mattina l\'Atlante legge le loro pagine e aggiunge solo le scoperte confermate da due fonti, almeno una dell\'ente o della rivista.')) + '</p>';
    if (!scoperteLette) html += '<p>' + A.sicuro(tr('Un attimo: sto caricando i dati…')) + '</p>';
    else if (!scoperte.length) html += '<p>' + A.sicuro(tr('Per ora non ci sono scoperte controllate: l\'Atlante legge le fonti ogni mattina.')) + '</p>';
    else html += scoperteContinenti() + '<ol class="scoperte-elenco">' + scoperte.map(function (v) {
      var s = perId[v.id], band = A.bandieraDi(s.paese, BANDIERE);
      return '<li><p class="scoperte-quando">' + A.sicuro(dataNota(v.annuncio)) + ' · ' + (band ? bandierina(band) + ' ' : '') + A.sicuro(L.nome(s.paese)) +
        (v.nuovo ? ' · <span class="scoperte-nuovo">' + A.sicuro(tr('Luogo nuovo nell\'Atlante')) + '</span>' : '') + '</p>' +
        '<h3>' + A.sicuro(inLinguaDi(v.titolo)) + '</h3><p>' + A.sicuro(inLinguaDi(v.testo)) + '</p>' + fontiScoperta(v) + righeCorrezioni(v) +
        '<p class="azioni"><button type="button" class="bottone-piccolo pieno" data-scoperta="' + A.sicuro(v.id) + '">' +
        A.sicuro(tr('Apri la scheda: {luogo}', { luogo: nomeLetto(s) })) + '</button></p></li>';
    }).join('') + '</ol>';
    if (scoperteLette) html += registroCorrezioni() + linkRss();
    html += '<p class="nota testo-ia">' + A.sicuro(tr('Testi scritti con l\'intelligenza artificiale a partire dalle fonti e controllati da un secondo revisore automatico; non ancora riletti da un archeologo.')) +
      ' ' + A.sicuro(tr('Nessuna immagine è fatta con l\'intelligenza artificiale.')) + '</p>';
    $('scheda-corpo').innerHTML = html;
    schedaAperta = null;
    zonaAperta = null;
    evidenzia(null);
    ricorda('scoperte');
    $('scheda').setAttribute('data-sito', 'scoperte');
    mostraScheda();
    [].forEach.call($('scheda-corpo').querySelectorAll('[data-scoperta]'), function (b) {
      b.addEventListener('click', function () { var s = perId[b.getAttribute('data-scoperta')]; if (s) apriSito(s, true); });
    });
    var ultima = scoperte.reduce(function (m, v) { return (v.aggiunta || '') > m ? v.aggiunta : m; }, '');
    if (ultima) scopertaVista(ultima);
    segnaScoperte();
    scoperteSuiMiei();
  }
  function caricaScoperte() {
    fetch('dati/scoperte.json').then(function (r) { return r.ok ? r.json() : { scoperte: [] }; }).then(function (d) {
      scoperte = ((d && d.scoperte) || []).filter(function (v) {
        return v && perId[v.id] && /^\d{4}-\d{2}-\d{2}$/.test(v.annuncio || '') && v.titolo && v.titolo.it && v.testo && v.testo.it &&
          Array.isArray(v.fonti) && v.fonti.length;
      }).sort(function (a, b) { return a.annuncio < b.annuncio ? 1 : a.annuncio > b.annuncio ? -1 : 0; });
      scopertaDi = {};
      scoperte.forEach(function (v) { if (!scopertaDi[v.id]) scopertaDi[v.id] = v; });
    }).catch(function () {}).then(function () {
      scoperteLette = true;
      segnaScoperte();
      scoperteSuiMiei();
      if (!$('scheda').hidden && $('scheda').getAttribute('data-sito') === 'scoperte') apriScoperte();
      else if (!$('scheda').hidden && schedaAperta) riempiScoperta(schedaAperta);
    });
  }
  $('apri-scoperte').addEventListener('click', apriScoperte);

  /* ---------- Benvenuto alla prima apertura (28/12/2026): quattro porte grandi in cima al pannello invece di tutti i bottoni insieme.
     Non copre la mappa né i suoi crediti; sparisce per sempre al primo tocco (chiave archeologico-benvenuto, strumenti/ricordi.json). ---------- */
  var CHIAVE_BENVENUTO = 'archeologico-benvenuto';
  function chiudiBenvenuto() {
    $('benvenuto').hidden = true;
    try { localStorage.setItem(CHIAVE_BENVENUTO, '1'); } catch (e) {}
  }
  function mostraBenvenuto() {
    var visto = true;
    try { visto = localStorage.getItem(CHIAVE_BENVENUTO) === '1'; } catch (e) {}
    if (!visto) $('benvenuto').hidden = false;
  }
  $('benvenuto-via').addEventListener('click', chiudiBenvenuto);
  [].forEach.call($('benvenuto').querySelectorAll('[data-porta]'), function (b) {
    b.addEventListener('click', function () {
      var porta = b.getAttribute('data-porta');
      chiudiBenvenuto();
      if (porta === 'mappa') { document.body.classList.remove('pannello-aperto'); if (mappa) mappa.getCanvas().focus({ preventScroll: true }); }
      else if (porta === 'giochi') $('apri-giochi').click();
      else if (porta === 'percorsi') { document.body.classList.remove('pannello-aperto'); apriQuandoPronto('apri-percorsi'); }
      else if (porta === 'insegnanti') apriInsegnanti();
    });
  });
  $('apri-numeri').addEventListener('click', function () { $('scheda').hidden = true; $('scheda').removeAttribute('data-sito'); apriNumeri(true); });
  $('chiudi-numeri').addEventListener('click', function () { $('numeri').hidden = true; });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('scheda').hidden) chiudiScheda();
    else $('numeri').hidden = true;
  });
  $('apri-pannello').addEventListener('click', function () { document.body.classList.toggle('pannello-aperto'); });
  $('chiudi-pannello').addEventListener('click', function () { document.body.classList.remove('pannello-aperto'); });
  /* Sul telefono, toccare la mappa accanto al pannello aperto lo richiude (e richiude anche il menu «Mappa»). */
  $('mappa').addEventListener('pointerdown', function () { document.body.classList.remove('pannello-aperto'); apriComandi(false); });

  /* Sul telefono i comandi della mappa stanno in un solo menu «Mappa», così non coprono il globo. */
  function apriComandi(si) {
    $('comandi').classList.toggle('aperti', si);
    $('apri-comandi').setAttribute('aria-expanded', String(si));
  }
  $('apri-comandi').addEventListener('click', function () { apriComandi(!$('comandi').classList.contains('aperti')); });

  /* Sul telefono la casella di ricerca (con la sua tendina e i messaggi) sta sempre in vista sopra la mappa;
     sul computer resta in cima al pannello. Gli ascoltatori restano attaccati: sposto gli stessi elementi. */
  function sistemaRicerca() {
    var pezzi = [document.querySelector('label.cerca'), $('luogo-stato')];   // la tendina di ricerca.js sta dentro la casella
    if (TELEFONO.matches) {
      pezzi.forEach(function (el) { $('barra-telefono').appendChild(el); });
    } else if (pezzi[0].parentNode !== $('pannello')) {
      $('pannello').insertBefore(pezzi[0], $('vicino-a-me'));
      $('vicino-a-me').insertAdjacentElement('afterend', pezzi[1]);
    }
  }
  sistemaRicerca();
  if (TELEFONO.addEventListener) TELEFONO.addEventListener('change', sistemaRicerca);
  else if (TELEFONO.addListener) TELEFONO.addListener(sistemaRicerca);

  /* ---------- Lingua dell'app ---------- */
  var paesiConSiti = [];
  var NON_TRADURRE = { elenco: 1, 'scheda-corpo': 1, 'numeri-corpo': 1, 'galleria-nastro': 1, epoche: 1, categorie: 1, paese: 1, 'tipo-luogo': 1, 'cerca-tendina': 1, 'lingua-app': 1,
    mappa: 1, conta: 1, 'conta-testo': 1, 'tempo-valore': 1, 'confini-valore': 1, 'confini-stato': 1, 'mondo-stato': 1, 'luogo-stato': 1, 'mappa-errore': 1, 'galleria-chiudi': 1,
    'rete-stato': 1, 'apri-scoperte': 1 };

  /* Traduce le scritte fisse della pagina; l'italiano di partenza resta ricordato su ogni elemento. */
  /* ----- uso senza rete: un «service worker» tiene una copia dell'app e delle schede già lette o salvate ----- */
  var puoSenzaRete = 'serviceWorker' in navigator && 'caches' in window && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
  var MAX_FOTO_SALVATE = 150;
  var COPIA_APP = 'atlante-2';                 // lo stesso nome di SALVATE in sw.js: non cambia mai (le schede salvate)
  function statoRete(testo) { $('rete-stato').textContent = testo; }
  /* se il browser rifiuta il service worker (dati dei siti bloccati, certe navigazioni private) il salvataggio non può
     partire: «ready» non arriverebbe mai e il bottone resterebbe fermo per sempre */
  var registrato = puoSenzaRete ? navigator.serviceWorker.register('sw.js').then(function () { return true; }, function () { return false; }) : null;
  /* una scheda rimasta aperta per ore si aggiorna quando ci si torna (versione.js, pezzo comune, COMPITO-VERSIONE 26/12/2026): la scheda
     aperta torna da sola perché sta nell'indirizzo (#…). Giochi, note e caselle li riconosce il pezzo; qui ciò che è solo dell'Atlante e
     non va mai interrotto: la musica accesa, un percorso guidato aperto, le schede che si stanno salvando per l'uso senza rete */
  if (typeof Versione !== 'undefined') Versione.collega({ occupato: function () {
    return (typeof Musica !== 'undefined' && Musica.accesa()) || $('senza-rete').disabled ||
      [].some.call(document.querySelectorAll('.percorsi'), function (p) { return !p.hidden && p.getClientRects().length > 0; });
  } });
  if (!puoSenzaRete) $('senza-rete-box').hidden = true;
  $('senza-rete').addEventListener('click', function () {
    var b = this, lista = visibili;
    if (!filtri.paese && !filtri.miei && !filtri.testo) {
      if (!mappa) { statoRete(tr('Scegli prima un paese, oppure avvicina la mappa alla zona che ti interessa.')); return; }
      var lim = mappa.getBounds();
      lista = visibili.filter(function (s) { return lim.contains([s.lon, s.lat]); });
    }
    var file = {}, extra = { 'dati/extra/base.json': 1 };
    lista.forEach(function (s) {
      if (!s.curato) file[s.file] = 1;
      extra[fileExtraDi(s.id)] = 1;      /* studiosi, nomi antichi e collegamenti della scheda */
    });
    var schede = Object.keys(file);
    if (!schede.length) { statoRete(tr('Qui non ci sono schede da salvare.')); return; }
    if (schede.length > 80) { statoRete(tr('Sono troppi siti per salvarli tutti insieme: scegli un paese, oppure avvicina la mappa.')); return; }
    var nomi = schede.map(function (n) { return 'dati/schede/' + (n < 10 ? '0' : '') + n + '.json'; }).concat(Object.keys(extra));
    b.disabled = true;
    var fatti = 0, falliti = 0;
    var pronto = registrato.then(function (ok) {
      if (!ok) throw new Error('senza service worker');
      return navigator.serviceWorker.ready;
    });
    nomi.reduce(function (prima, n) {
      return prima.then(function () {
        statoRete(tr('Salvo le schede: {fatti} di {tutti}…', { fatti: fatti + 1, tutti: nomi.length }));
        var indirizzo = new URL(n, location.href).href;
        /* la copia la mette da parte la pagina stessa (come per le foto): alla prima visita il service worker
           può non controllare ancora la pagina e i primi file passerebbero senza essere salvati */
        return fetch(indirizzo, { cache: 'no-cache' })
          .then(function (r) {
            if (!r.ok) { falliti++; return; }
            return caches.open(COPIA_APP).then(function (c) { return c.put(indirizzo, r); });
          }).catch(function () { falliti++; })
          .then(function () { fatti++; });
      });
    }, pronto).then(function () {
      if (falliti) return 0;
      /* le foto principali dei siti più noti fra quelli salvati (fino a MAX_FOTO_SALVATE), una alla volta */
      var scelti = lista.filter(function (s) { return !s.curato; }).sort(function (x, y) { return y.fama - x.fama; }).slice(0, MAX_FOTO_SALVATE);
      var messe = 0;
      return caches.open('atlante-foto-1').then(function (scatola) {
        return scelti.reduce(function (prima, s, i) {
          return prima.then(function () {
            statoRete(tr('Salvo le foto: {fatti} di {tutti}…', { fatti: i + 1, tutti: scelti.length }));
            return fotoDi(s).then(function (indirizzo) {
              if (!indirizzo) return;
              var chiave = indirizzo.split('?')[0];
              return scatola.match(chiave).then(function (gia) {
                if (gia) { messe++; return; }
                var c = new AbortController();
                return fetch(indirizzo, { mode: 'cors', signal: c.signal }).then(function (r) {
                  /* le foto enormi non le tengo: riempirebbero la memoria del telefono */
                  if (!r.ok || +(r.headers.get('content-length') || 0) > 2500000) { c.abort(); return; }
                  return scatola.put(chiave, r).then(function () { messe++; });
                });
              });
            }).catch(function () {});
          });
        }, Promise.resolve()).then(function () { return messe; });
      }).catch(function () { return 0; });
    }).then(function (messe) {
      b.disabled = false;
      statoRete(falliti ? tr('Non sono riuscito a salvare tutto: controlla la rete e riprova.') :
        tr('Fatto: {n} schede e {foto} foto si possono vedere anche senza rete. Della mappa restano le zone che hai già guardato.', { n: L.numero(lista.length), foto: L.numero(messe) }));
    }).catch(function () {
      b.disabled = false;
      statoRete(tr('Questo browser non lascia salvare l\'Atlante per l\'uso senza rete.'));
    });
  });

  function traduciPagina(el) {
    /* l'etichetta dei riquadri che si riempiono da soli («Lingua dell'app», «Mappa del mondo…») si traduce lo stesso,
       il contenuto no */
    ['placeholder', 'title', 'aria-label'].forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      if (!el.hasAttribute('data-it-' + a)) el.setAttribute('data-it-' + a, el.getAttribute(a));
      el.setAttribute(a, tr(el.getAttribute('data-it-' + a)));
    });
    if (el.id && NON_TRADURRE[el.id]) return;
    [].forEach.call(el.childNodes, function (n) {
      if (n.nodeType === 1) { traduciPagina(n); return; }
      if (n.nodeType !== 3) return;
      if (n.inItaliano === undefined) n.inItaliano = n.nodeValue;
      var nudo = n.inItaliano.trim();
      if (nudo) n.nodeValue = n.inItaliano.replace(nudo, tr(nudo));
    });
  }

  /* Scelta del tipo di luogo, per famiglie, con quanti luoghi ha ciascuna nelle categorie accese. */
  function riempiTipi() {
    var scelta = $('tipo-luogo'), quanti = {};
    siti.forEach(function (s) { if (filtri.categorie[s.categoria] !== false) quanti[s.famiglia] = (quanti[s.famiglia] || 0) + 1; });
    scelta.innerHTML = '';
    var tutti = document.createElement('option');
    tutti.value = '';
    tutti.textContent = tr('Tutti i tipi');
    scelta.appendChild(tutti);
    A.FAMIGLIE.forEach(function (f) {
      if (!quanti[f.id] && filtri.famiglia !== f.id) return;
      var o = document.createElement('option');
      o.value = f.id;
      o.textContent = tr(f.nome) + ' (' + L.numero(quanti[f.id] || 0) + ')';
      scelta.appendChild(o);
    });
    scelta.value = filtri.famiglia;
  }

  function riempiPaesi() {
    var scelta = $('paese'), prima = filtri.paese;
    scelta.innerHTML = '';
    var tutti = document.createElement('option');
    tutti.value = '';
    tutti.textContent = tr('Tutti i paesi');
    scelta.appendChild(tutti);
    paesiConSiti.map(function (p) { return { valore: p.nome, nome: L.nome(p.nome), n: p.n }; })
      .sort(function (a, b) { return A.semplifica(a.nome) < A.semplifica(b.nome) ? -1 : 1; })
      .forEach(function (p) {
        var o = document.createElement('option');
        o.value = p.valore;
        o.textContent = p.nome + ' (' + L.numero(p.n) + ')';
        scelta.appendChild(o);
      });
    scelta.value = prima;
  }

  /* Ridisegna tutto ciò che contiene parole nella lingua scelta. */
  /* chi installa l'Atlante mentre legge in catalano ha nome e avvio in catalano (app.ca.webmanifest: stesso id, è la stessa app).
     Sull'iPhone «Aggiungi alla schermata Home» può prendere l'indirizzo della pagina: in catalano l'indirizzo tiene ?avvio=ca,
     sempre con il #sito aperto (chi ha già un link con # non lo perde). I link da condividere non lo portano (origin + pathname + #). */
  function appNellaLingua() {
    var ca = L.attuale() === 'ca', man = document.querySelector('link[rel="manifest"]'), nome = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (man) man.setAttribute('href', ca ? 'app.ca.webmanifest' : 'manifest.webmanifest');
    if (nome) nome.setAttribute('content', ca ? 'Arqueologia' : 'Archeologia');
    try {
      var u = new URL(location.href);
      if (ca === (u.searchParams.get('avvio') === 'ca')) return;
      if (ca) u.searchParams.set('avvio', 'ca'); else u.searchParams.delete('avvio');
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }
  function applicaLingua() {
    /* anche mentre i secoli scorrono: il testo «■ Ferma» scritto nella lingua di prima non si ritradurrebbe più */
    $('tempo-via').textContent = tr(giroTempo ? '■ Ferma' : '▶ Fai scorrere i secoli');
    disegnaMiei(); disegnaPuntiMiei();
    document.documentElement.lang = L.attuale();
    document.title = tr('Atlante Archeologico');
    appNellaLingua();
    traduciPagina($('app'));
    if (novita) novita.carica();     // il pallino e l'etichetta del bottone «Novità» nella lingua nuova
    if (viaggio) viaggio.aggiorna();  // il pannello e il bottone «Il mio viaggio» nella lingua nuova
    if (ricordi) ricordi.disegna();   // «I miei ricordi» nella lingua nuova
    [].forEach.call($('lingua-app').children, function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-app-lingua') === L.attuale()));
    });
    if (testo) testo.disegna();   // «Aa»: il nome per la voce nella lingua nuova (traduciPagina qui sopra lo riscrive in italiano)
    if (globoDritto) globoDritto.disegna();   // «Raddrizza la mappa» nella lingua nuova
    if (adesso) adesso.aggiorna(); if (percorsi) percorsi.disegna();
    $('galleria-chiudi').textContent = tr($('galleria').classList.contains('chiusa') ? 'Mostra le foto' : 'Nascondi');
    mappaNellaLingua();
    if (pronta && mappa.getLayer('gruppi-numero')) mappa.setLayoutProperty('gruppi-numero', 'text-field', numeroGruppi());
    scriviTempo();
    disegnaCategorie(); riempiTipi();
    disegnaEpoche();
    riempiPaesi();
    linguaNomi();
    nomiRicerca();
    aggiorna();
    caricaZona();
    if (schedaAperta && !$('scheda').hidden) apriSito(schedaAperta, false);
    else if (zonaAperta && !$('scheda').hidden && $('scheda').getAttribute('data-sito') === zonaAperta.id) apriSchedaZona(zonaAperta);
    else if (!$('scheda').hidden && $('scheda').getAttribute('data-sito') === 'fonti') apriFonti();
    else if (!$('scheda').hidden && $('scheda').getAttribute('data-sito') === 'insegnanti') apriInsegnanti();
    else if (!$('scheda').hidden && $('scheda').getAttribute('data-sito') === 'scoperte') apriScoperte();
    else if (!$('scheda').hidden && $('scheda').getAttribute('data-sito') === 'famiglie') apriFoglio();
    segnaScoperte();
    if (siti.length && perId[siti[0].id]) luogoDelGiorno();
  }

  /* la ricerca trova i siti con il nome italiano e con quelli inglese, castigliano, francese e catalano, in qualunque lingua sia l'app
     (i nomi delle altre lingue arrivano subito dopo l'apertura: quando ci sono, si rifà questo conto) */
  function nomiRicerca() {
    siti.forEach(function (s) {
      var ovunque = L.nomiSitoOvunque(s.id, s.nome);
      s.altriNomi = ovunque;
      s._nomi = undefined;
      s.cerca = A.chiaveRicerca(s) + ' ' + A.semplifica(ovunque.join(' ')) + (L.attuale() === 'it' ? '' :
        ' ' + A.semplifica([L.nome(s.paese), L.nome(s.tipo)].join(' ')));
    });
    giroNomi++;          // anche la tendina di ricerca.js deve rifare i suoi testi (nomi nuovi o lingua nuova)
    preparaIndice(false);
  }

  var linguaChiesta = '';
  function cambiaLingua(codice) {
    try { localStorage.setItem('atlante-lingua', codice); } catch (e) {}
    if (fumettoStrada) fumettoStrada.remove();   // il fumetto aperto di una strada è scritto nella lingua di prima
    if (fumettoConfine) fumettoConfine.remove(); // anche quello di un impero
    if (pila) pila.remove();
    linguaChiesta = codice;
    /* prima i nomi tradotti di quella lingua (un file piccolo, di solito già arrivato), poi si cambia tutto insieme;
       con due tocchi veloci vince l'ultima lingua scelta, anche se il suo file arriva prima dell'altro */
    nomiPronti(codice).then(function () {
      if (codice !== linguaChiesta) return;
      L.imposta(codice);
      applicaLingua();
      regolaPronta(codice);
    });
  }

  L.CODICI.forEach(function (codice) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = L.NOMI_LINGUE[codice];
    b.setAttribute('data-app-lingua', codice);
    b.setAttribute('aria-pressed', String(codice === L.attuale()));
    b.addEventListener('click', function () { cambiaLingua(codice); });
    $('lingua-app').appendChild(b);
  });
  /* anche il titolo della pagina (prima restava in italiano finché non si cambiava lingua) */
  if (L.attuale() !== 'it') { document.documentElement.lang = L.attuale(); document.title = tr('Atlante Archeologico'); traduciPagina($('app')); }
  appNellaLingua();

  function leggi(f) {
    return fetch(f, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(f); return r.json(); });
  }

  /* nomi tradotti: un file per lingua (dati/nomi/xx.json); all'avvio solo quello della lingua scelta */
  var lingueCaricate = {};
  function nomiPronti(l) {
    if (L.ALTRE.indexOf(l) === -1) return Promise.resolve();
    if (!lingueCaricate[l]) {
      lingueCaricate[l] = leggi('dati/nomi/' + l + '.json').then(function (d) { L.caricaLingua(l, d); })
        .catch(function () { delete lingueCaricate[l]; });
    }
    return lingueCaricate[l];
  }
  /* nomi di regola (dati/nomi/regola-it.json, regola-ca.json): solo quello della lingua scelta, dopo, senza far aspettare;
     quando arriva, la ricerca li trova e la scheda aperta mostra la riga «Traduzione dell'Atlante:» */
  var regoleCaricate = {};
  function regolaPronta(l) {
    if ((l !== 'it' && l !== 'ca') || regoleCaricate[l]) return;
    regoleCaricate[l] = leggi('dati/nomi/regola-' + l + '.json').then(function (d) {
      L.caricaRegola(l, d);
      if (l !== L.attuale() || !siti.length) return;
      nomiRicerca();
      if (schedaAperta && !$('scheda').hidden && L.nomeRegola(schedaAperta.id)) apriSito(schedaAperta, false);
    }).catch(function () { delete regoleCaricate[l]; });
  }

  /* All'apertura si scaricano insieme (non uno dopo l'altro) solo le schede scritte a mano, l'elenco compatto dei luoghi,
     le bandiere e i nomi nella lingua scelta. Il resto arriva quando serve (vedi leggiExtra) o subito dopo, senza far aspettare. */
  var caricati = Promise.all([
    Promise.all(FILE_CURATI.map(leggi)),
    leggi('dati/indice.json').catch(function () { return null; }),   /* i siti "dal mondo" sono un di più: senza, restano le schede a mano */
    leggi('dati/bandiere.json').catch(function () { return {}; }),
    nomiPronti(L.attuale())
  ]).then(function (r) {
    var parti = r[0];
    [].concat.apply([], parti).forEach(function (s) {
      s.curato = true;
      s.categoria = 'a';   // le schede scritte a mano sono tutte di archeologia
      s.famiglia = A.famigliaDi(s.tipo);
      s.fama = 1000;
      s.unesco = s.unesco === true;
      s.annoScoperta = typeof s.annoScoperta === 'number' ? s.annoScoperta : null;
      s.scopritore = s.scopritore || '';
      s.scopritori = s.scopritore;
      siti.push(s);
    });
    if (r[1]) {
      fonteMondo = r[1].fonte || '';
      try { A.daColonne(r[1]).forEach(function (v) { siti.push(A.daIndice(v)); }); } catch (e) {}
    }
    BANDIERE = r[2] || {};
  }).then(function () {
    segnaPosizioniVaghe();
    siti.forEach(function (s) {
      perId[s.id] = s;
      nomiConScheda[A.semplifica(s.nome)] = true;
      nomiConScheda[A.semplifica(nomeDi(s))] = true;
    });
    var fame = siti.filter(function (s) { return !s.curato; }).map(function (s) { return s.fama; })
      .sort(function (a, b) { return b - a; });
    sogliaFama = fame.length > MAX_DA_LONTANO ? fame[MAX_DA_LONTANO] + 1 : 0;
    sogliaNoti = fame.length > QUANTI_NOTI ? Math.max(2, fame[QUANTI_NOTI - 1]) : 0;
    paesiConSiti = A.elencoPaesi(siti).filter(function (p) { return p.n >= 2; });
    applicaLingua();
    caricaAdesso(); caricaPercorsi();   // «Qui e adesso» e «Percorsi guidati» conoscono i luoghi solo da qui in poi
    caricaScoperte();                   // «Scoperte recenti»: la striscia in cima al pannello e il riquadro nelle schede
    luogoDelGiorno();                   // «Il luogo del giorno», sotto la striscia delle scoperte
    mostraBenvenuto();                  // la prima volta: le quattro porte in cima al pannello
    /* senza mappa (dispositivo che non la disegna) il link condiviso apre lo stesso la sua scheda */
    if (!mappa) apriDaIndirizzo();
    if (giochi) giochi.sfidaPronta();   // arrivo da un link «Sfida un amico» (…/#sfida=…)
    if (viaggio) viaggio.controllaLink();   // arrivo da un link «Condividi il viaggio» (…/#viaggio=…)
    /* subito dopo, senza far aspettare: i nomi nelle altre lingue (la ricerca trova «Knossos» o «Pompéi» in ogni lingua) */
    setTimeout(function () {
      Promise.all(L.ALTRE.map(nomiPronti).concat([leggi('dati/nomi/inglese.json').then(L.caricaInglese).catch(function () {})]))
        .then(function () {
          nomiRicerca();
          /* una scheda aperta da un link (…/#Q123) prima dell'arrivo dei nomi: ora sa quali nomi sono solo inglesi */
          if (schedaAperta && !$('scheda').hidden) apriSito(schedaAperta, false);
          regolaPronta(L.attuale());   // dopo «inglese.json»: il nome di regola italiano vale solo per i luoghi col nome solo inglese
        });
    }, 1200);
  }).catch(function () {
    $('elenco').innerHTML = '<li class="vuoto">' + A.sicuro(tr('Non riesco a leggere l\'elenco dei siti.')) + '</li>';
  });

  if (mappa) {
    mappa.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    mappa.once('idle', caricaScritture);
    /* i punti si disegnano appena lo stile della mappa è letto (style.load), senza aspettare tutte le tessere del satellite
       (punto 9 del controllo dei 43 punti, come nel modello); styledata e load restano di riserva: la guardia prepara gli strati una volta sola */
    var stratiAvviati = false;
    var allaPartenza = function () {
      if (stratiAvviati) return;
      stratiAvviati = true;
      caricati.then(preparaStrati);
    };
    mappa.on('style.load', allaPartenza);
    mappa.on('styledata', allaPartenza);
    if (mappa.style && mappa.style._loaded) allaPartenza();   // stile già letto prima di arrivare qui
    mappa.on('load', function () {
      allaPartenza();
      /* Sui telefoni la riga dei crediti parte chiusa (si apre toccando la «i»), per non coprire le foto. */
      var crediti = document.querySelector('.maplibregl-ctrl-attrib');
      if (crediti && TELEFONO.matches) crediti.classList.remove('maplibregl-compact-show');
    });
  }

  window.AtlanteApp = {
    mappa: mappa, siti: function () { return siti; }, visibili: function () { return visibili; },
    apri: function (id) { if (perId[id]) apriSito(perId[id], true); }, vista: impostaVista,
    sfondo: impostaSfondo, rilievi: impostaRilievi, vola: function (id) { if (perId[id]) voloRavvicinato(perId[id]); },
    lingua: cambiaLingua,
    confronta: function (ids) { confronto = ids.map(function (i) { return perId[i]; }).filter(Boolean); apriNumeri(true); }
  };
  /* come il modello: il collaudo d'apertura del Metodo (strumenti/collaudo_apertura.mjs) con App controlla anche i punti disegnati e il
     volo verso il primo luogo. Niente cambiaLingua: il collaudo allora cambia lingua coi bottoni, come una persona (28/12/2026) */
  window.App = {
    mappa: function () { return mappa; },
    apri: function (id, vola) { if (perId[id]) apriSito(perId[id], vola !== false); }
  };
})();
