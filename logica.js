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
    if (anno < 0) return migliaia(-anno) + ' a.C.';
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
  /* Suggerimenti mentre scrivi un nome: prima i nomi uguali, poi quelli che iniziano così, poi quelli che lo contengono;
     a parità, prima i più noti. Restituisce { siti: i primi «quanti», esatti: quanti hanno proprio quel nome }. */
  function suggerisci(siti, testo, quanti) {
    var q = semplifica(testo || '').trim();
    if (q.length < 2) return { siti: [], esatti: 0 };
    var trovati = [], esatti = 0;
    for (var i = 0; i < siti.length; i++) {
      var s = siti[i];
      if (s._nomi === undefined) s._nomi = [s.nome, s.titolo].concat(s.altriNomi || []).map(function (x) { return semplifica(x || ''); }).filter(Boolean);
      var voto = 9;
      for (var j = 0; j < s._nomi.length; j++) {
        var n = s._nomi[j], v = 9, k = n.indexOf(q);
        if (k === -1) continue;
        if (n === q || n.replace(/ *\(.*\)$/, '') === q) v = 0;
        else if (k === 0) v = 1;
        else if (n.charAt(k - 1) === ' ') v = 2;
        else v = 3;
        if (v < voto) voto = v;
      }
      if (voto === 9) continue;
      if (voto === 0) esatti++;
      trovati.push({ sito: s, voto: voto });
    }
    trovati.sort(function (a, b) { return a.voto - b.voto || (b.sito.fama || 0) - (a.sito.fama || 0); });
    return { siti: trovati.slice(0, quanti || 7).map(function (x) { return x.sito; }), esatti: esatti };
  }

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
      famiglia: famigliaDi(v.t || '')
    };
  }

  /* L'elenco dei luoghi arriva «a colonne» (dati/indice.json, scritto da strumenti/prepara_app.py): ogni campo è una lista
     lunga quanto i luoghi; coordinate e numero del file sono scritti come differenze dal luogo precedente.
     Restituisce le stesse voci di prima ({id, n, la, lo, p, t…}), da passare a daIndice. */
  function daColonne(c) {
    var fuori = [], la = 0, lo = 0, f = 0, sd = c.sd || {}, sc = c.sc || {};
    for (var i = 0; i < c.quanti; i++) {
      la += c.la[i]; lo += c.lo[i]; f += c.f[i];
      var n = c.id[i], lingua = c.lingue[c.l[i]];
      var v = { id: n > 0 ? 'Q' + n : 'pl' + (-n), n: c.n[i], la: la / 100000, lo: lo / 100000, p: c.paesi[c.p[i]], t: c.tipi[c.t[i]], k: c.k[i], f: f };
      if (c.c.charAt(i) !== 'a') v.c = c.c.charAt(i);
      if (lingua !== 'it') v.l = lingua;
      if (c.w[i]) v.w = c.w[i];
      if (c.a[i] !== null && c.a[i] !== undefined) v.a = c.a[i];
      if (c.as.charAt(i) === '1') v.as = 1;
      if (c.u.charAt(i) === '1') v.u = 1;
      if (sd[i] !== undefined) v.sd = sd[i];
      if (sc[i] !== undefined) v.sc = sc[i];
      fuori.push(v);
    }
    return fuori;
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

  return {
    EPOCHE: EPOCHE, TAPPE: TAPPE, epocaDi: epocaDi, formattaAnno: formattaAnno, filtra: filtra,
    sicuro: sicuro, semplifica: semplifica, domandaMondo: domandaMondo, leggiMondo: leggiMondo,
    domandaOsm: domandaOsm, leggiOsm: leggiOsm,
    spezza: spezza, sigleCatalane: sigleCatalane, chiaveRicerca: chiaveRicerca, vicini: vicini, elencoPaesi: elencoPaesi, riquadro: riquadro,
    daIndice: daIndice, daColonne: daColonne, FAMIGLIE: FAMIGLIE.concat([ALTRA_FAMIGLIA]), famigliaDi: famigliaDi, suggerisci: suggerisci, bandieraDi: bandieraDi, coordinate: coordinate, CATEGORIE: CATEGORIE, categoriaDaTipo: categoriaDaTipo, quando: quando, distanzaKm: distanzaKm, statistiche: statistiche
  };
})();
if (typeof module !== 'undefined') module.exports = Atlante;
