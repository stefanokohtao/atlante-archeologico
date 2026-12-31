/* Logica pura dell'Atlante (niente mappa, niente rete): così si può provare in automatico. */
var Atlante = (function () {
  'use strict';

  var EPOCHE = [
    { id: 'preistoria', nome: 'Preistoria', da: -Infinity, a: -3000, colore: '#8a5a2b', descr: 'prima del 3000 a.C.' },
    { id: 'antica', nome: 'Prime civiltà', da: -3000, a: -800, colore: '#c9862b', descr: '3000 – 800 a.C.' },
    { id: 'classica', nome: 'Età classica', da: -800, a: 476, colore: '#b23a48', descr: '800 a.C. – 476 d.C.' },
    { id: 'medioevo', nome: 'Medioevo', da: 476, a: 1492, colore: '#2f7f73', descr: '476 – 1492' },
    { id: 'moderna', nome: 'Età moderna e oggi', da: 1492, a: Infinity, colore: '#3d5a99', descr: 'dal 1492 a oggi' },
    { id: 'ignota', nome: 'Epoca non indicata', da: NaN, a: NaN, colore: '#8d8478', descr: 'data non registrata negli archivi' }
  ];

  /* Tappe del cursore "Viaggio nel tempo" (anni; i negativi sono a.C.). L'ultima vuol dire "oggi". */
  var TAPPE = [-3300000, -1000000, -100000, -40000, -20000, -10000, -8000, -6000, -5000, -4000, -3500,
    -3000, -2500, -2000, -1500, -1000, -800, -600, -400, -200, 1, 200, 400, 600, 800, 1000, 1200, 1400,
    1600, 1800, 9999];

  function epocaDi(anno) {
    if (typeof anno !== 'number' || isNaN(anno)) return EPOCHE[5];
    for (var i = 0; i < 5; i++) {
      if (anno >= EPOCHE[i].da && anno < EPOCHE[i].a) return EPOCHE[i];
    }
    return EPOCHE[4];
  }

  function migliaia(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function formattaAnno(anno) {
    if (anno >= 9999) return 'oggi';
    if (anno <= -1000000) {
      var m = Math.round(-anno / 100000) / 10;
      return m === 1 ? '1 milione di anni fa' : String(m).replace('.', ',') + ' milioni di anni fa';
    }
    if (anno <= -10000) return migliaia(2000 - anno) + ' anni fa';
    /* gli anni non hanno il punto delle migliaia («3200 a.C.», come le schede scritte a mano, Treccani e l'IEC), le misure sì («12.000 anni fa») */
    if (anno < 0) return Math.round(-anno) + ' a.C.';
    return anno + ' d.C.';
  }

  function semplifica(testo) {
    return String(testo || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  /* Parole su cui si cerca un sito: nome, titolo originale della pagina, paese, civiltà e tipo. */
  function chiaveRicerca(s) {
    return semplifica([s.nome, s.titolo, s.paese, s.civilta, s.tipo].join(' '));
  }

  /* «Grecia (Creta)», «Regno Unito (Orcadi)»: conta il paese, non l'isola fra parentesi */
  function paesiDi(s) {
    return String(s.paese || '').replace(/\s*\([^)]*\)/g, '').split(/\s*[,\/]\s*/).map(function (p) { return p.trim(); }).filter(Boolean);
  }

  /* filtri: { testo, epoche: {id: true/false}, finoA: anno, paese: nome }
     Il testo può avere più parole, in qualsiasi ordine: devono esserci tutte. */
  function filtra(siti, filtri) {
    var parole = semplifica(filtri.testo).split(/\s+/).filter(Boolean);
    return siti.filter(function (s) {
      if (filtri.paese && paesiDi(s).indexOf(filtri.paese) === -1) return false;
      if (filtri.epoche && filtri.epoche[epocaDi(s.anno).id] === false) return false;
      if (filtri.famiglia && (s.famiglia || famigliaDi(s.tipo)) !== filtri.famiglia) return false;
      /* chi cerca un nome lo trova in tutte le categorie, anche in quelle spente */
      if (!parole.length && filtri.categorie && filtri.categorie[s.categoria || 'a'] === false) return false;
      if (typeof filtri.finoA === 'number' && filtri.finoA < 9999 &&
        (typeof s.anno !== 'number' || s.anno > filtri.finoA)) return false;
      if (parole.length) {
        var dove = s.cerca || chiaveRicerca(s);
        for (var i = 0; i < parole.length; i++) if (dove.indexOf(parole[i]) === -1) return false;
      }
      return true;
    });
  }

  function sicuro(testo) {
    return String(testo == null ? '' : testo)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* Domanda all'archivio mondiale Wikidata: siti archeologici dentro un rettangolo della mappa. */
  function domandaMondo(sud, ovest, nord, est, limite) {
    function n(x) { return Number(x).toFixed(4); }
    return 'SELECT ?s ?sLabel ?c ?it ?en WHERE { { SELECT DISTINCT ?s ?c WHERE { ' +
      'SERVICE wikibase:box { ?s wdt:P625 ?c . ' +
      'bd:serviceParam wikibase:cornerSouthWest "Point(' + n(ovest) + ' ' + n(sud) + ')"^^geo:wktLiteral . ' +
      'bd:serviceParam wikibase:cornerNorthEast "Point(' + n(est) + ' ' + n(nord) + ')"^^geo:wktLiteral . } ' +
      '?s wdt:P31 wd:Q839954 . } LIMIT ' + (limite || 400) + ' } ' +
      'OPTIONAL { ?it schema:about ?s ; schema:isPartOf <https://it.wikipedia.org/> } ' +
      'OPTIONAL { ?en schema:about ?s ; schema:isPartOf <https://en.wikipedia.org/> } ' +
      'SERVICE wikibase:label { bd:serviceParam wikibase:language "it,en" } }';
  }

  /* Trasforma la risposta di Wikidata in una lista semplice, senza doppioni. */
  function leggiMondo(risposta) {
    var visti = {}, out = [];
    var righe = (risposta && risposta.results && risposta.results.bindings) || [];
    righe.forEach(function (r) {
      var id = r.s && r.s.value ? r.s.value.split('/').pop() : '';
      var m = r.c && /Point\(([-\d.eE]+) ([-\d.eE]+)\)/.exec(r.c.value);
      if (!id || !m || visti[id]) return;
      var nome = r.sLabel ? r.sLabel.value : '';
      if (!nome || /^Q\d+$/.test(nome)) return;
      visti[id] = true;
      out.push({
        id: id, nome: nome, lat: parseFloat(m[2]), lon: parseFloat(m[1]),
        it: r.it ? titoloDa(r.it.value) : '', en: r.en ? titoloDa(r.en.value) : '', wikidata: id, info: true
      });
    });
    return out;
  }

  /* Domanda all'archivio di OpenStreetMap (Overpass): siti archeologici con un nome dentro un rettangolo. */
  function domandaOsm(sud, ovest, nord, est, limite) {
    function n(x) { return Number(x).toFixed(4); }
    return '[out:json][timeout:20];nwr["historic"="archaeological_site"]["name"](' +
      [n(sud), n(ovest), n(nord), n(est)].join(',') + ');out center tags ' + (limite || 400) + ';';
  }

  var TIPI_OSM = {
    tumulus: 'Tumulo', megalith: 'Megalito', fortification: 'Fortificazione', settlement: 'Insediamento',
    city: 'Città antica', necropolis: 'Necropoli', tomb: 'Tomba', roman_villa: 'Villa romana',
    villa: 'Villa antica', temple: 'Tempio', sacrificial_site: 'Luogo di culto', rock_art: 'Arte rupestre',
    petroglyph: 'Incisioni rupestri', hillfort: 'Castelliere', castle: 'Castello', bath: 'Terme',
    aqueduct: 'Acquedotto', theatre: 'Teatro', amphitheatre: 'Anfiteatro', church: 'Chiesa',
    monastery: 'Monastero', mine: 'Miniera antica', quarry: 'Cava antica', cave: 'Grotta',
    nuraghe: 'Nuraghe', crannog: 'Villaggio su palafitte', pyramid: 'Piramide', road: 'Strada antica',
    shipwreck: 'Relitto', industrial: 'Sito produttivo', pit_alignment: 'Allineamento di fosse'
  };

  /* Trasforma la risposta di OpenStreetMap in una lista semplice, senza doppioni. */
  function leggiOsm(risposta) {
    var visti = {}, out = [];
    var righe = (risposta && risposta.elements) || [];
    righe.forEach(function (r) {
      var t = r.tags || {};
      var lat = typeof r.lat === 'number' ? r.lat : (r.center && r.center.lat);
      var lon = typeof r.lon === 'number' ? r.lon : (r.center && r.center.lon);
      var nome = t['name:it'] || t.name;
      if (!nome || typeof lat !== 'number' || typeof lon !== 'number') return;
      var chiave = semplifica(nome) + '|' + lat.toFixed(2) + '|' + lon.toFixed(2);
      if (visti[chiave]) return;
      visti[chiave] = true;
      var sito = { id: r.type + '/' + r.id, nome: nome, lat: lat, lon: lon, it: '', en: '', altra: null,
        wikidata: /^Q\d+$/.test(t.wikidata || '') ? t.wikidata : '',
        tipo: TIPI_OSM[t.site_type || t['archaeological_site']] || '',
        descrizione: t['description:it'] || '' };
      ['wikipedia', 'wikipedia:it', 'wikipedia:en'].forEach(function (k) {
        var m = /^([a-z-]+):(.+)$/.exec(t[k] || '');
        if (k === 'wikipedia:it' && t[k] && !m) m = [0, 'it', t[k]];
        if (k === 'wikipedia:en' && t[k] && !m) m = [0, 'en', t[k]];
        if (m && m[1] === 'it' && !sito.it) sito.it = m[2].replace(/_/g, ' ');
        if (m && m[1] === 'en' && !sito.en) sito.en = m[2].replace(/_/g, ' ');
        if (m && m[1] !== 'it' && m[1] !== 'en' && !sito.altra && /^[a-z]{2,3}(-[a-z]{2,10})?$/.test(m[1])) {
          sito.altra = { lingua: m[1], titolo: m[2].replace(/_/g, ' ') };
        }
      });
      sito.info = !!(sito.it || sito.en || sito.wikidata || sito.altra || sito.descrizione);
      out.push(sito);
    });
    return out;
  }

  /* Trasforma una riga dell'indice "dal mondo" (nomi corti per risparmiare spazio) in un sito dell'app. */
  /* Le quattro categorie dei luoghi. */
  var CATEGORIE = [
    { id: 'a', nome: 'Siti archeologici', segno: '⛏' },
    { id: 't', nome: 'Templi e luoghi sacri', segno: '🛕' },
    { id: 'f', nome: 'Castelli e fortezze', segno: '🏰' },
    { id: 'u', nome: 'Altri luoghi UNESCO', segno: '★' }
  ];
  /* Sigla della bandiera di un paese («Grecia (Creta)» e «Italia / Austria» valgono per il primo nome). */
  function bandieraDi(paese, tabella) {
    var primo = String(paese || '').split(/\s*[,\/]\s*/)[0].replace(/\s*\(.*$/, '').trim();
    var sigla = primo && tabella ? tabella[primo] : '';
    return /^[a-z]{2}$/.test(sigla || '') ? sigla : '';
  }

  /* Coordinate scritte come sulle carte: 37,9715° N, 23,7267° E */
  function coordinate(lat, lon) {
    if (typeof lat !== 'number' || typeof lon !== 'number' || isNaN(lat) || isNaN(lon)) return '';
    function g(v) { return Math.abs(v).toFixed(4).replace('.', ','); }
    return g(lat) + '° ' + (lat >= 0 ? 'N' : 'S') + ', ' + g(lon) + '° ' + (lon >= 0 ? 'E' : 'O');
  }

  /* Famiglie di luoghi: mettono ordine fra le centinaia di tipi diversi registrati negli archivi.
     Conta l'ordine: vince la prima famiglia il cui modello compare nel tipo. */
  var FAMIGLIE = [
    { id: 'relitti', nome: 'Relitti e navi antiche', modello: /relitt|nave|naufrag/ },
    { id: 'megaliti', nome: 'Megaliti e pietre erette', modello: /dolmen|menhir|megalit|cerchio di pietre|cromlech|allineamento|nuragh|stele|anta \(|tomba dei giganti|moai|henge|geoglif|runic/ },
    { id: 'tombe', nome: 'Tombe e necropoli', modello: /tomb|necropol|tumul|kofun|kurgan|cimiter|sepol|cista|catacomb|mausole|piramid|cairn|ipoge|sarcofag|funerar/ },
    { id: 'grotte', nome: 'Grotte e arte rupestre', modello: /grott|riparo|rupestr|incision|petroglif|pittur|caverna|fossil|resti umani|paleolit/ },
    { id: 'sacri', nome: 'Templi, santuari e chiese', modello: /templ|tempi|santuar|mitreo|chies|cattedral|monaster|abbazi|basilic|candi|stupa|pagod|mosche|sinagog|priori|cappell|mandir|sacr|convent|battister|ziggurat|dzong|ninfeo|eremo/ },
    { id: 'difese', nome: 'Castelli e fortificazioni', modello: /castel|castr|fort|burgstall|motta|mura|muraglia|torre|chateau|vallo|limes|cittadella|rocca|bastion|accampament|kremlin|cremlin|ridotta|casamatta/ },
    { id: 'spettacoli', nome: 'Teatri, terme e opere pubbliche', modello: /teatr|anfiteatr|terme|acquedott|ponte|strada|\bcirco\b|stadio|\bforo\b|\bporto\b|\barco\b|cistern|\bfaro\b|ippodrom|odeon|diga|canale|spettacol|porta cittadina|mansio/ },
    { id: 'case', nome: 'Ville, palazzi e case', modello: /villa\b|villa |domus|palazz|casa|fattoria|residenz|reggia/ },
    { id: 'citta', nome: 'Città e villaggi antichi', modello: /citta|polis|oppidum|insediament|villagg|tell \(|dava|abitato|vicus|colonia|capitale|pueblo|castellier|sambaqui|palafitt|centro storico|capann|quartiere|localita scomparsa/ },
    { id: 'lavoro', nome: 'Cave, miniere e officine', modello: /cava|minier|fornac|officin|industrial|salin|laboratori/ },
    { id: 'musei', nome: 'Musei e parchi archeologici', modello: /museo|parco/ }
  ];
  var ALTRA_FAMIGLIA = { id: 'altro', nome: 'Altri siti archeologici' };
  function famigliaDi(tipo) {
    var t = semplifica(tipo || '');
    for (var i = 0; i < FAMIGLIE.length; i++) if (FAMIGLIE[i].modello.test(t)) return FAMIGLIE[i].id;
    return 'altro';
  }

  /* Categoria di una scheda scritta a mano, ricavata dal tipo. */
  function categoriaDaTipo(tipo) {
    var t = semplifica(tipo || '');
    if (/tempi|santuari|chies|monaster|abbazi|moschea|pagoda|stupa|basilica|cattedral/.test(t)) return 't';
    if (/castell|fortezz|forte\b|rocca|cittadella/.test(t)) return 'f';
    return 'a';
  }

  function daIndice(v) {
    return {
      id: v.id, nome: v.n, lat: v.la, lon: v.lo, paese: v.p || '', tipo: v.t || 'Sito archeologico',
      anno: typeof v.a === 'number' ? v.a : null, annoScoperta: typeof v.sd === 'number' ? v.sd : null,
      titolo: typeof v.w === 'string' ? v.w : '', scopritore: v.sc || '', unesco: v.u === 1, annoStimato: v.as === 1, fama: v.k || 0, file: v.f, curato: false, civilta: '',
      lingua: typeof v.l === 'string' ? v.l : 'it',
      categoria: v.c === 't' || v.c === 'f' || v.c === 'u' ? v.c : 'a',
      famiglia: famigliaDi(v.t || ''),
      zonaKm: typeof v.z === 'number' && v.z > 0 ? v.z : 0   // luogo fragile: il punto è solo il centro della zona (raggio in km)
    };
  }

  /* L'elenco dei luoghi arriva «a colonne» (dati/indice.json, scritto da strumenti/prepara_app.py): ogni campo è una lista
     lunga quanto i luoghi; coordinate e numero del file sono scritti come differenze dal luogo precedente.
     Restituisce le stesse voci di prima ({id, n, la, lo, p, t…}), da passare a daIndice. */
  var BASE_RICERCHE = 2000000000;   // come in strumenti/prepara_app.py: sotto ci sono i luoghi di Pleiades, sopra i siti delle ricerche
  var ZONA_BASE = 3000000000;       // come in strumenti/fragili_atlante.py: luoghi fragili, codice «zona-N» (solo la zona, LINEE-GUIDA §2)
  function codiceDa(n) {
    return n > 0 ? 'Q' + n : -n >= ZONA_BASE ? 'zona-' + (-n - ZONA_BASE) : -n >= BASE_RICERCHE ? 'sc' + (-n - BASE_RICERCHE) : 'pl' + (-n);
  }
  function daColonne(c) {
    var fuori = [], la = 0, lo = 0, f = 0, sd = c.sd || {}, sc = c.sc || {}, z = c.z || {};
    for (var i = 0; i < c.quanti; i++) {
      la += c.la[i]; lo += c.lo[i]; f += c.f[i];
      var n = c.id[i], lingua = c.lingue[c.l[i]];
      var v = { id: codiceDa(n), n: c.n[i], la: la / 100000, lo: lo / 100000, p: c.paesi[c.p[i]], t: c.tipi[c.t[i]], k: c.k[i], f: f };
      if (c.c.charAt(i) !== 'a') v.c = c.c.charAt(i);
      if (lingua !== 'it') v.l = lingua;
      if (c.w[i]) v.w = c.w[i];
      if (c.a[i] !== null && c.a[i] !== undefined) v.a = c.a[i];
      if (c.as.charAt(i) === '1') v.as = 1;
      if (c.u.charAt(i) === '1') v.u = 1;
      if (sd[i] !== undefined) v.sd = sd[i];
      if (sc[i] !== undefined) v.sc = sc[i];
      if (typeof z[i] === 'number' && z[i] > 0) v.z = z[i];
      fuori.push(v);
    }
    return fuori;
  }

  /* «Il luogo del giorno» (30/12/2026): lo stesso luogo per tutti nello stesso giorno, un altro il giorno dopo. L'elenco si mette in
     ordine fisso (per codice) e si avanza di un numero primo: si passa per tutti i luoghi prima di ripeterne uno. */
  function luogoDelGiorno(luoghi, giorno) {
    if (!luoghi || !luoghi.length || !/^\d{4}-\d{2}-\d{2}$/.test(giorno || '')) return null;
    var elenco = luoghi.slice().sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
    var n = Math.round(Date.UTC(+giorno.slice(0, 4), +giorno.slice(5, 7) - 1, +giorno.slice(8, 10)) / 864e5);
    return elenco[(n * 7919) % elenco.length];
  }
  /* «Prossimi da scoprire» (30/12/2026): i candidati più vicini a uno dei luoghi di partenza, entro maxKm, al più «quanti»;
     rende [{ s, km, da }] dal più vicino */
  function prossimiDa(base, candidati, quanti, maxKm) {
    var gia = {}, scelti = [];
    base.forEach(function (m) { gia[m.id] = true; });
    candidati.forEach(function (s) {
      if (gia[s.id]) return;
      var da = null, km = maxKm + 1;
      base.forEach(function (m) {
        if (Math.abs(s.lat - m.lat) * 111 > maxKm) return;
        var d = distanzaKm(m, s);
        if (d < km) { km = d; da = m; }
      });
      if (da) scelti.push({ s: s, km: km, da: da });
    });
    scelti.sort(function (a, b) { return a.km - b.km || (a.s.id < b.s.id ? -1 : 1); });
    return scelti.slice(0, quanti);
  }
  function distanzaKm(a, b) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(x))));
  }

  /* I siti con scheda più vicini a uno dato, con la distanza in km. */
  function vicini(siti, s, quanti) {
    var rad = Math.PI / 180, cosLat = Math.cos(s.lat * rad);
    return siti.filter(function (x) { return x !== s && x.id !== s.id; }).map(function (x) {
      var dLon = Math.abs(x.lon - s.lon);
      if (dLon > 180) dLon = 360 - dLon;
      var dLat = x.lat - s.lat;
      return { sito: x, d: dLat * dLat + dLon * dLon * cosLat * cosLat };
    }).sort(function (a, b) { return a.d - b.d; }).slice(0, quanti || 6).map(function (v) {
      return { sito: v.sito, km: distanzaKm(s, v.sito) };
    });
  }

  /* Elenco dei paesi con il numero di siti, in ordine alfabetico. */
  function elencoPaesi(siti) {
    var conta = {};
    siti.forEach(function (s) { paesiDi(s).forEach(function (p) { conta[p] = (conta[p] || 0) + 1; }); });
    return Object.keys(conta).map(function (k) { return { nome: k, n: conta[k] }; })
      .sort(function (a, b) { return semplifica(a.nome) < semplifica(b.nome) ? -1 : 1; });
  }

  /* Rettangolo che contiene quasi tutti i siti dati (scarta i pochi lontanissimi, come le isole d'oltremare). */
  function riquadro(siti) {
    if (!siti.length) return null;
    function taglia(valori) {
      valori.sort(function (a, b) { return a - b; });
      var k = siti.length > 20 ? Math.floor(valori.length * 0.04) : 0;
      return [valori[k], valori[valori.length - 1 - k]];
    }
    var la = taglia(siti.map(function (s) { return s.lat; })), lo = taglia(siti.map(function (s) { return s.lon; }));
    return { sud: la[0], nord: la[1], ovest: lo[0], est: lo[1] };
  }

  /* Il traduttore automatico verso il catalano (modelli di Softcatalà) scrive male le sigle delle date che trova nel testo
     di partenza: «500 a.C.» diventa «500 aC. C.», «av. J.-C.» «aC. -C.». In catalano si scrive «aC» e «dC». */
  function sigleCatalane(testo) {
    /* il punto che chiudeva la frase finisce dentro la sigla rovinata: resta se dopo c'è la fine o una maiuscola */
    function fine(l, pos, tutto) {
      var dopo = tutto.slice(pos).replace(/^\s+/, '');
      return l + 'C' + (!dopo || /^[A-ZÀ-Ý«"(]/.test(dopo) && !/^\(/.test(dopo) ? '.' : '');
    }
    return String(testo || '')
      .replace(/\b([ad])C\.\s*-?\s*C\.(?=$|[\s,;:)])/g, function (m, l, i, tutto) { return fine(l, i + m.length, tutto); })
      .replace(/\b([ad])\.\s?C\.(?=$|[\s,;:)])/g, function (m, l, i, tutto) { return fine(l, i + m.length, tutto); })
      .replace(/\b([ad])C\.(?=\s+[a-zà-ú(])/g, '$1C');
  }

  /* Nomi propri protetti dal traduttore automatico (Metodo Atlanti, punto 3; modello: proteggiNomi dell'Atlante dei Personaggi,
     nato nella Fauna, dove «sterna» diventava «stern»). Il traduttore traduce anche i nomi dei luoghi come parole qualsiasi.
     nomi: [[forma nel testo, forma da rimettere dopo]]. Ogni forma intera (mai dentro un'altra parola, maiuscole comprese)
     diventa un segnaposto «XQZ1Z» che il traduttore lascia stare; rimettiNomi() poi lo sostituisce con il nome giusto.
     Le forme più lunghe vanno prima: «Minareto di Jam» si protegge tutto intero, non solo «Jam». */
  function proteggiNomi(testo, nomi) {
    var segni = [], lettere = '0-9A-Za-z\u00C0-\u024F';
    testo = String(testo || '');
    (nomi || []).filter(function (n) { return n && n[0] && String(n[0]).length >= 3; })
      .sort(function (a, b) { return b[0].length - a[0].length; }).forEach(function (n) {
        var re = new RegExp('(^|[^' + lettere + '])' + String(n[0]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![' + lettere + '])', 'g');
        var k = 'XQZ' + (segni.length + 1) + 'Z', usato = false;
        testo = testo.replace(re, function (tutto, prima) { usato = true; return prima + k; });
        if (usato) segni.push([k, String(n[1] || n[0])]);
      });
    return { testo: testo, segni: segni };
  }
  /* il traduttore a volte stacca il segnaposto («XQZ 1 Z») o lo scrive in minuscolo: si riconosce lo stesso */
  function rimettiNomi(testo, segni) {
    testo = String(testo || '');
    (segni || []).forEach(function (s) {
      var giusto = s[1];
      testo = testo.replace(new RegExp(s[0].replace(/(\d+)/, '\\s*$1\\s*') + '(?!\\d)', 'gi'), function () { return giusto; });
    });
    return testo;
  }

  /* Divide un testo lungo in pezzi non più lunghi di «massimo», tagliando alla fine delle frasi:
     serve per mandarlo al traduttore un po' alla volta. */
  function spezza(testo, massimo) {
    massimo = massimo || 1400;
    var frasi = String(testo || '').match(/[^.!?。！？]+[.!?。！？]*\s*/g) || [];
    var pezzi = [], corrente = '';
    frasi.forEach(function (f) {
      while (f.length > massimo) {            // una frase lunghissima: la taglio a uno spazio
        var taglio = f.lastIndexOf(' ', massimo);
        if (taglio < massimo / 2) taglio = massimo;
        if (corrente) { pezzi.push(corrente); corrente = ''; }
        pezzi.push(f.slice(0, taglio));
        f = f.slice(taglio);
      }
      if (corrente && corrente.length + f.length > massimo) { pezzi.push(corrente); corrente = ''; }
      corrente += f;
    });
    if (corrente.trim()) pezzi.push(corrente);
    return pezzi.map(function (p) { return p.trim(); }).filter(Boolean);
  }

  var PERIODI_SCOPERTA = [
    { nome: 'prima del 1700', da: -Infinity, a: 1700 }, { nome: '1700–1799', da: 1700, a: 1800 },
    { nome: '1800–1849', da: 1800, a: 1850 }, { nome: '1850–1899', da: 1850, a: 1900 },
    { nome: '1900–1949', da: 1900, a: 1950 }, { nome: '1950–1999', da: 1950, a: 2000 },
    { nome: 'dal 2000 a oggi', da: 2000, a: Infinity }
  ];

  function classifica(conteggi, quanti) {
    return Object.keys(conteggi).map(function (k) { return { nome: k, n: conteggi[k] }; })
      .sort(function (a, b) { return b.n - a.n || (a.nome < b.nome ? -1 : 1); }).slice(0, quanti);
  }

  /* Numeri e confronti ricavati da un insieme di siti. */
  function statistiche(siti) {
    var perEpoca = {}, perPaese = {}, perTipo = {}, perScopritore = {};
    var periodi = PERIODI_SCOPERTA.map(function (p) { return { nome: p.nome, n: 0 }; });
    var conData = 0, conScoperta = 0, unesco = 0, curati = 0;
    EPOCHE.forEach(function (e) { perEpoca[e.id] = 0; });
    siti.forEach(function (s) {
      perEpoca[epocaDi(s.anno).id]++;
      if (typeof s.anno === 'number') conData++;
      if (s.curato) curati++;
      if (s.unesco) unesco++;
      paesiDi(s).forEach(function (p) { perPaese[p] = (perPaese[p] || 0) + 1; });
      if (s.tipo) perTipo[s.tipo] = (perTipo[s.tipo] || 0) + 1;
      if (s.scopritore) perScopritore[s.scopritore] = (perScopritore[s.scopritore] || 0) + 1;
      if (typeof s.annoScoperta === 'number') {
        conScoperta++;
        for (var i = 0; i < PERIODI_SCOPERTA.length; i++) {
          if (s.annoScoperta >= PERIODI_SCOPERTA[i].da && s.annoScoperta < PERIODI_SCOPERTA[i].a) { periodi[i].n++; break; }
        }
      }
    });
    var datati = siti.filter(function (s) { return typeof s.anno === 'number' && !s.annoStimato; });
    var antichi = datati.slice().sort(function (a, b) { return a.anno - b.anno; }).slice(0, 10);
    var recenti = datati.slice().sort(function (a, b) { return b.anno - a.anno; }).slice(0, 5);
    var ultime = siti.filter(function (s) { return typeof s.annoScoperta === 'number'; })
      .sort(function (a, b) { return b.annoScoperta - a.annoScoperta; }).slice(0, 8);
    return {
      totale: siti.length, curati: curati, conData: conData, conScoperta: conScoperta, unesco: unesco,
      paesi: Object.keys(perPaese).length,
      perEpoca: EPOCHE.map(function (e) { return { id: e.id, nome: e.nome, colore: e.colore, n: perEpoca[e.id] }; }),
      perPaese: classifica(perPaese, 15), perTipo: classifica(perTipo, 12),
      perScopritore: classifica(perScopritore, 10), periodiScoperta: periodi,
      piuAntichi: antichi, piuRecenti: recenti, ultimeScoperte: ultime
    };
  }

  /* Testo breve con la data di un sito; se l'epoca è solo stimata lo dice. */
  function quando(s) {
    if (s.datazione) return s.datazione;
    if (typeof s.anno !== 'number') return '';
    return s.annoStimato ? epocaDi(s.anno).nome.toLowerCase() + ' (stima)' : formattaAnno(s.anno);
  }

  function titoloDa(indirizzo) {
    try { return decodeURIComponent(indirizzo.split('/wiki/')[1] || '').replace(/_/g, ' '); }
    catch (e) { return ''; }
  }

  /* ---------- Giochi e carte (giochi.js, pezzo comune del Metodo Atlanti, 23/12/2026) ----------
     Rarità di una carta, solo da dati veri: più alto = più raro. Le quote (60% comuni, 25% non comuni, 12% rare, 3% leggendarie)
     le applica giochi.js mettendo in fila questi numeri.
     - fama: in quante lingue di Wikipedia c'è la voce del sito (campo «fama» di dati/indice.json, preso da Wikidata);
       le 117 schede scritte a mano contano come le più famose. Meno lingue = più raro (scala logaritmica, peso 0,6).
     - antichità: gli anni dal campo «anno» del sito (data degli archivi o, se manca, stimata dall'epoca) fino a oggi,
       in scala logaritmica da 50 anni (0) a 3,3 milioni di anni (1: gli strumenti di pietra più antichi, Lomekwi).
     - UNESCO: i siti Patrimonio dell'umanità stanno sopra tutti gli altri (+1,5), così le leggendarie sono le meraviglie
       UNESCO più antiche (DOTAZIONE.md del Metodo Atlanti, «Idee pronte» dell'Archeologico); fra gli altri, rari i poco noti e antichi.
     Senza anno e senza UNESCO non c'è numero: il motore la fa comune. */
  function raritaSito(s, oggi) {
    oggi = oggi || new Date().getFullYear();
    var k = s.curato ? 200 : Math.max(0, Math.min(Number(s.fama) || 0, 200));
    var fama = 0.6 * (1 - Math.log(1 + k) / Math.log(201));
    var eta = null;
    if (typeof s.anno === 'number' && isFinite(s.anno)) {
      eta = (Math.log(Math.max(50, oggi - s.anno)) - Math.log(50)) / (Math.log(3.3e6) - Math.log(50));
      eta = Math.min(1, Math.max(0, eta));
    }
    if (s.unesco) return 1.5 + fama + (eta || 0);
    return eta == null ? null : fama + eta;
  }

  /* Gioco proprio dell'Archeologico «Quale civiltà?» (idea pronta di DOTAZIONE.md: riconoscere la civiltà).
     Solo dati veri: la civiltà scritta a mano nelle schede curate (campo «civilta» di dati/siti_*.json).
     Le risposte sbagliate sono civiltà di altre schede senza nessuna parola importante in comune con quella giusta
     (se la giusta è «Romani», «Greci, Romani» non esce: sarebbe giusta anche lei). Una civiltà compare una volta sola,
     e nemmeno due sbagliate si somigliano («Paleolitico superiore» e «Paleolitico superiore (Aurignaziano)» insieme no).
     Piccoli: civiltà di siti lontani almeno 3000 km (più facile); grandi: quelle dei siti più vicini (più difficile); ragazzi: a caso.
     Non si chiede un sito che ha la civiltà nel nome (Teotihuacan → «Teotihuacan»).
     o = { civilta: s => testo italiano o '', mostra: testo italiano => testo nella lingua scelta, nome: s => nome mostrato,
           id: s => id, quante: 3 o 4, spiega: s => frase già tradotta (facoltativa) } */
  var PAROLE_VUOTE = ['del', 'della', 'delle', 'dei', 'degli', 'di', 'ed', 'eta', 'cultura', 'civilta', 'dinastia', 'impero', 'regno',
    'popoli', 'periodo', 'antico', 'antica', 'primi', 'tarda', 'media', 'valle'];
  function paroleImportanti(t) {
    return semplifica(t).split(/[^a-z0-9]+/).filter(function (p) { return p.length >= 3 && PAROLE_VUOTE.indexOf(p) < 0; });
  }
  function domandaCivilta(voci, fascia, rng, o) {
    var quante = o.quante || (fascia === 'piccoli' ? 3 : 4);
    function mescola(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
    var con = voci.filter(function (s) { return o.civilta(s); });
    var buone = con.filter(function (s) {
      var nome = semplifica(o.nome(s));
      return !paroleImportanti(o.civilta(s)).some(function (p) { return p.length >= 5 && nome.indexOf(p) >= 0; });
    });
    if (!buone.length) return null;
    var v = buone[Math.floor(rng() * buone.length)], giusta = o.civilta(v), sue = paroleImportanti(giusta), lontano = {};
    con.forEach(function (w) {
      var c = o.civilta(w);
      if (c === giusta || paroleImportanti(c).some(function (p) { return sue.indexOf(p) >= 0; })) return;
      var d = distanzaKm(v, w);
      if (!(c in lontano) || d < lontano[c]) lontano[c] = d;
    });
    var altre = Object.keys(lontano).sort().map(function (c) { return { c: c, d: lontano[c] }; });
    if (fascia === 'piccoli') {
      var lontane = altre.filter(function (x) { return x.d >= 3000; });
      altre = mescola(lontane.length >= quante - 1 ? lontane : altre);
    } else if (fascia === 'grandi') {
      altre = altre.map(function (x) { return { c: x.c, d: x.d + rng() * 400 }; }).sort(function (a, b) { return a.d - b.d; });
    } else altre = mescola(altre);
    var prese = [], usate = sue.slice();
    altre.forEach(function (x) {
      var p = paroleImportanti(x.c);
      if (prese.length >= quante - 1 || p.some(function (w) { return usate.indexOf(w) >= 0; })) return;
      prese.push(x.c); usate = usate.concat(p);
    });
    if (prese.length < quante - 1) return null;
    var scelte = mescola([{ testo: o.mostra(giusta), giusta: true }].concat(prese.map(function (c) { return { testo: o.mostra(c), giusta: false }; })));
    return { tipo: 'civilta', testo: 'A quale civiltà o epoca appartiene {nome}?', dati: { nome: o.nome(v) }, soggetto: String(o.id(v)),
      scelte: scelte, spiega: o.spiega ? o.spiega(v) : '' };
  }

  /* ----- lingua d'apertura (25/12/2026, COMPITO-CATALA del Metodo, come linguaIniziale del modello) -----
     candidati in ordine: la lingua del link (?lingua=ca), quella scelta prima e salvata, quella dell'icona installata (?avvio=ca),
     poi le lingue del telefono («ca-ES» vale «ca»). Vince la prima che l'Atlante conosce; se nessuna, l'italiano. */
  function primaLingua(candidati, codici) {
    for (var i = 0; i < (candidati || []).length; i++) {
      var c = String(candidati[i] || '').slice(0, 2).toLowerCase();
      if (codici.indexOf(c) >= 0) return c;
    }
    return 'it';
  }

  function mescolaCon(l, rng) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
  /* «In fila nel tempo» (25/12/2026, idea pronta di DOTAZIONE.md): siti da mettere in fila dal più antico al più recente,
     come domanda «in fila» del motore giochi.js (d.ordina). Solo date vere. Piccoli: 3 siti lontani almeno 1000 anni;
     ragazzi: 4 lontani almeno 300; grandi: 4 lontani almeno 60. Le scelte non sono mai già in fila.
     o = { anno: s => numero o null, nome: s => nome, id: s => id, quando: s => data scritta (dopo la risposta), bandiera: s => emoji (facoltativa) } */
  function domandaFila(voci, fascia, rng, o) {
    var k = fascia === 'piccoli' ? 3 : 4, stacco = fascia === 'piccoli' ? 1000 : fascia === 'ragazzi' ? 300 : 60, scelti = [];
    var buone = voci.filter(function (s) { var a = o.anno(s); return a !== null && a !== undefined && a !== '' && isFinite(Number(a)); });
    if (buone.length < k) return null;
    for (var z = 0; z < 4000 && scelti.length < k; z++) {
      var s = buone[Math.floor(rng() * buone.length)], a = Number(o.anno(s));
      if (scelti.every(function (x) { return x !== s && Math.abs(Number(o.anno(x)) - a) >= stacco && semplifica(o.nome(x)) !== semplifica(o.nome(s)); })) scelti.push(s);
    }
    if (scelti.length < k) return null;
    var giusto = scelti.slice().sort(function (x, y) { return Number(o.anno(x)) - Number(o.anno(y)); });
    if (scelti.every(function (x, i) { return x === giusto[i]; })) scelti.push(scelti.shift());   // già in fila sarebbe una domanda regalata
    return { tipo: 'fila', testo: 'Metti in fila dal più antico al più recente', dati: {}, ordina: true, soggetto: String(o.id(giusto[0])),
      scelte: scelti.map(function (x) {
        var c = { testo: o.nome(x), posto: giusto.indexOf(x), dopo: o.quando ? o.quando(x) : String(o.anno(x)) };
        if (o.bandiera) c.bandiera = o.bandiera(x);
        return c;
      }) };
  }
  /* «Come si chiamava?» (25/12/2026, idea pronta di DOTAZIONE.md): il nome antico di un luogo (Pleiades) e i luoghi di oggi fra cui
     scegliere; niente per i piccoli. Ragazzi 3 risposte, grandi 4 dello stesso paese quando ce ne sono abbastanza (più difficile).
     Un nome antico che somiglia a quello di oggi (nella lingua scelta) svelerebbe la risposta: quei luoghi restano fuori.
     o = { antico: s => nome antico o '', nome, id, paese: s => paese, bandiera: s => emoji (facoltativa), spiega: s => frase (facoltativa) } */
  /* Due nomi «si somigliano» quando uno svelerebbe l'altro. Prima si tolgono accenti, h, lettere doppie e le grafie greche e latine
     (k/q→c, ph→f, th→t, y/j→i, w→v, ou→u, ae/ai/oe→e, ei→i): Rhodos→rodos, Ithaca→itaca, Karambis→carambis. Poi si somigliano se
     una parola (di almeno 4 lettere) o il nome intero sta dentro l'altro, comincia con le stesse 4 lettere (o con le stesse 3
     contando tutte le vocali uguali), ha 5 lettere di fila in comune, o differisce in non più di metà delle lettere (distanza di Levenshtein). La stessa regola è in strumenti/prepara_app.py (radice_nome, somiglia). */
  function radiceNome(t) {
    return semplifica(t).replace(/[^a-z ]/g, ' ').replace(/ph/g, 'f').replace(/([tckr])h/g, '$1').replace(/[kq]/g, 'c').replace(/[yj]/g, 'i')
      .replace(/w/g, 'v').replace(/ou/g, 'u').replace(/ae|ai|oe/g, 'e').replace(/ei/g, 'i').replace(/h/g, '').replace(/([a-z])\1+/g, '$1')
      .split(/\s+/).filter(Boolean);
  }
  function distanzaNomi(a, b) {
    var p = [], i, j, q;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      q = [i];
      for (j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = q;
    }
    return p[b.length];
  }
  function pezzoComune(x, y) {   // 5 lettere di fila in comune: Hypochalkis/Calcide
    for (var i = 0; i + 5 <= x.length; i++) if (y.indexOf(x.slice(i, i + 5)) >= 0) return true;
    return false;
  }
  function scheletro(x) { return x.replace(/[aeiou]/g, 'a'); }   // le vocali contano tutte uguali: Sipous/Siponto, Agion/Aegium
  function somiglia(a, b) {
    var pa = radiceNome(a), pb = radiceNome(b);
    if (!pa.length || !pb.length) return true;
    var parti = function (l) { return l.filter(function (x) { return x.length >= 4; }).concat([l.join('')]); };
    var A = parti(pa), B = parti(pb);
    return A.some(function (x) {
      return B.some(function (y) {
        return x.indexOf(y) >= 0 || y.indexOf(x) >= 0 || (x.length >= 4 && x.slice(0, 4) === y.slice(0, 4)) ||
          (x.length >= 4 && y.length >= 4 && scheletro(x).slice(0, 3) === scheletro(y).slice(0, 3)) || pezzoComune(x, y) ||
          distanzaNomi(x, y) <= Math.max(x.length, y.length) / 2;
      });
    });
  }
  function domandaNomeAntico(voci, fascia, rng, o) {
    if (fascia === 'piccoli') return null;
    var k = fascia === 'grandi' ? 4 : 3;
    var con = voci.filter(function (s) { var x = o.antico(s); return x && !somiglia(x, o.nome(s)); });
    if (con.length < k + 2) return null;
    var v = con[Math.floor(rng() * con.length)], nome = o.nome(v), antico = o.antico(v);
    var altri = con.filter(function (s) { return s !== v && semplifica(o.nome(s)) !== semplifica(nome) && o.antico(s) !== antico && !somiglia(antico, o.nome(s)); });
    if (fascia === 'grandi') {
      var stessi = altri.filter(function (s) { return o.paese(s) === o.paese(v); });
      if (stessi.length >= k - 1) altri = stessi;
    }
    var presi = [], visti = {};
    visti[semplifica(nome)] = 1;
    mescolaCon(altri, rng).some(function (s) {
      var n = semplifica(o.nome(s));
      if (!visti[n]) { visti[n] = 1; presi.push(s); }
      return presi.length >= k - 1;
    });
    if (presi.length < k - 1) return null;
    return { tipo: 'antico', testo: 'Fra i nomi antichi di questo luogo c\'è «{antico}». Quale luogo è?', dati: { antico: antico }, soggetto: String(o.id(v)),
      spiega: o.spiega ? o.spiega(v) : '',
      scelte: mescolaCon([v].concat(presi), rng).map(function (s) {
        var c = { testo: o.nome(s), giusta: s === v };
        if (o.bandiera) c.bandiera = o.bandiera(s);
        return c;
      }) };
  }

  /* ----- note personali sui siti, solo sul dispositivo (localStorage «atlante-note», 25/12/2026) -----
     forma: { id: { t: 'testo', d: 'AAAA-MM-GG' } }. Si legge anche la forma semplice { id: 'testo' };
     ciò che non si capisce si salta senza buttare le altre note. */
  var MAX_NOTA = 2000;
  function leggiNote(testo) {
    var o;
    try { o = JSON.parse(testo || '{}'); } catch (e) { return {}; }
    if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
    var r = {};
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (typeof v === 'string') v = { t: v, d: '' };
      if (!v || typeof v !== 'object' || typeof v.t !== 'string' || !v.t.trim()) return;
      r[k] = { t: v.t.slice(0, MAX_NOTA), d: /^\d{4}-\d{2}-\d{2}$/.test(v.d || '') ? v.d : '' };
    });
    return r;
  }
  /* scrive (o cancella, se il testo è vuoto) la nota di un sito; rende vero se il sito ha una nota */
  function scriviNota(note, id, testo, oggi) {
    var t = String(testo == null ? '' : testo).slice(0, MAX_NOTA);
    if (!t.trim()) { delete note[id]; return false; }
    note[id] = { t: t, d: /^\d{4}-\d{2}-\d{2}$/.test(oggi || '') ? oggi : '' };
    return true;
  }

  /* ----- «I miei ricordi» (ricordi.js, 26/12/2026) -----
     «atlante-miei» è { id: segni }, con 1 = preferito e 2 = ci sono stato: unendo una copia si sommano i segni voce per voce («|»),
     così non si perde né il preferito di qui né il «ci sono stato» della copia. Ciò che non è un numero da 1 a 3 si salta. */
  function unisciMiei(ora, copia) {
    var r = {}, buono = function (v) { return typeof v === 'number' && v >= 1 && v <= 3 && Math.floor(v) === v; };
    [ora, copia].forEach(function (o) {
      if (!o || typeof o !== 'object' || Array.isArray(o)) return;
      Object.keys(o).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype' || !buono(o[k])) return;
        r[k] = (r[k] || 0) | o[k];
      });
    });
    return r;
  }
  function mieiValidi(o) {
    return !!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every(function (k) { return typeof o[k] === 'number' && o[k] >= 1 && o[k] <= 3; });
  }
  function noteValide(o) {
    return !!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every(function (k) {
      var v = o[k]; return typeof v === 'string' || (!!v && typeof v === 'object' && typeof v.t === 'string');
    });
  }
  /* I pezzi comuni (giochi, novità, suoni) salvavano con la sigla «atlante»; dal 26/12/2026 tutto l'Archeologico usa «archeologico»,
     come i suoi ricordi: si sposta una volta sola ciò che c'era (l'album delle carte, il mistero del giorno, la fascia d'età, le novità
     viste, i suoni), senza mai coprire una cosa già scritta col nome nuovo. Nessun altro atlante usa questi nomi. */
  var SPOSTATE = ['album', 'mistero', 'fascia', 'novita', 'suoni'];
  function spostaChiavi(d) {
    var n = 0;
    SPOSTATE.forEach(function (x) {
      try {
        var vecchia = d.getItem('atlante-' + x);
        if (vecchia == null) return;
        if (d.getItem('archeologico-' + x) == null) { d.setItem('archeologico-' + x, vecchia); n++; }
        d.removeItem('atlante-' + x);
      } catch (e) {}
    });
    return n;
  }

  return {
    EPOCHE: EPOCHE, TAPPE: TAPPE, epocaDi: epocaDi, formattaAnno: formattaAnno, filtra: filtra,
    sicuro: sicuro, semplifica: semplifica, domandaMondo: domandaMondo, leggiMondo: leggiMondo,
    domandaOsm: domandaOsm, leggiOsm: leggiOsm,
    spezza: spezza, sigleCatalane: sigleCatalane, proteggiNomi: proteggiNomi, rimettiNomi: rimettiNomi, chiaveRicerca: chiaveRicerca, vicini: vicini, elencoPaesi: elencoPaesi, riquadro: riquadro,
    leggiNote: leggiNote, scriviNota: scriviNota, MAX_NOTA: MAX_NOTA, unisciMiei: unisciMiei, mieiValidi: mieiValidi, noteValide: noteValide, spostaChiavi: spostaChiavi, SPOSTATE: SPOSTATE, primaLingua: primaLingua, domandaFila: domandaFila, domandaNomeAntico: domandaNomeAntico, somiglia: somiglia,
    daIndice: daIndice, daColonne: daColonne, raritaSito: raritaSito, domandaCivilta: domandaCivilta, paroleImportanti: paroleImportanti, FAMIGLIE: FAMIGLIE.concat([ALTRA_FAMIGLIA]), famigliaDi: famigliaDi, bandieraDi: bandieraDi, coordinate: coordinate, CATEGORIE: CATEGORIE, categoriaDaTipo: categoriaDaTipo, quando: quando, distanzaKm: distanzaKm, statistiche: statistiche, luogoDelGiorno: luogoDelGiorno, prossimiDa: prossimiDa
  };
})();
if (typeof module !== 'undefined') module.exports = Atlante;
