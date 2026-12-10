/* Musica di sottofondo dell'Atlante: un tema lento, rilassante ma «da esplorazione», scritto nota per nota qui sotto.
   Strumenti (tutti sintetizzati, nessuna registrazione):
   - un flauto che canta il tema;
   - un'arpa che accompagna con arpeggi larghi;
   - un tappeto di archi morbidi e un basso profondo;
   - un tamburo lontano e leggero, che dà il passo del viaggio.
   Per non pesare sul telefono (dove la musica calcolata nota per nota «gracchiava»), il brano viene preparato
   una volta sola in memoria, quando accendi la musica, e poi semplicemente ripetuto: mentre suona non costa quasi niente.
   Parte solo se la accendi tu. */
var Musica = (function () {
  'use strict';
  var BPM = 66, TEMPO = 60 / BPM, BATTUTE = 16, DURATA = BATTUTE * 4 * TEMPO, CODA = 6, VOLUME = 0.55;

  /* Un accordo per battuta (numeri MIDI: 60 = do centrale). Re minore, con aperture in maggiore che danno respiro. */
  var ACCORDI = [
    { nome: 'Re m',  basso: 38, note: [50, 57, 62, 65] }, { nome: 'Re m',  basso: 38, note: [50, 57, 62, 65] },
    { nome: 'Si♭',   basso: 34, note: [46, 53, 58, 62] }, { nome: 'Fa',    basso: 41, note: [48, 53, 57, 60] },
    { nome: 'Sol m', basso: 43, note: [50, 55, 58, 62] }, { nome: 'Re m',  basso: 38, note: [50, 57, 62, 65] },
    { nome: 'Si♭',   basso: 34, note: [46, 53, 58, 62] }, { nome: 'Do',    basso: 36, note: [48, 55, 60, 64] },
    { nome: 'Fa',    basso: 41, note: [48, 53, 57, 60] }, { nome: 'Do',    basso: 36, note: [48, 55, 60, 64] },
    { nome: 'Re m',  basso: 38, note: [50, 57, 62, 65] }, { nome: 'Si♭',   basso: 34, note: [46, 53, 58, 62] },
    { nome: 'Sol m', basso: 43, note: [50, 55, 58, 62] }, { nome: 'Re m',  basso: 38, note: [50, 57, 62, 65] },
    { nome: 'Do',    basso: 36, note: [48, 55, 60, 64] }, { nome: 'Re m',  basso: 38, note: [50, 57, 62, 65] }
  ];
  /* Il tema del flauto: per ogni battuta, coppie [nota, quanti tempi]; 0 = pausa. Ogni battuta dura quattro tempi. */
  var MELODIA = [
    [[0, 4]],
    [[0, 4]],
    [[74, 2], [77, 1], [79, 1]],
    [[81, 3], [79, 1]],
    [[77, 1.5], [79, 0.5], [74, 2]],
    [[0, 1], [69, 1], [74, 1], [77, 1]],
    [[79, 2], [77, 1], [74, 1]],
    [[76, 3], [0, 1]],
    [[81, 2], [84, 2]],
    [[79, 3], [76, 1]],
    [[77, 1], [76, 1], [74, 2]],
    [[0, 2], [74, 1], [77, 1]],
    [[79, 2], [81, 1], [82, 1]],
    [[81, 3], [77, 1]],
    [[76, 2], [79, 2]],
    [[74, 4]]
  ];
  /* Arpa: quale nota dell'accordo a ogni mezzo tempo (-1 = silenzio; 4 = la prima nota un'ottava sopra). */
  var ARPA = [0, 1, 2, 3, 4, 3, 2, 1];
  /* Tamburo: in quali mezzi tempi della battuta batte, e quanto forte. */
  var TAMBURO = [[0, 1], [3, 0.45], [4, 0.7], [7, 0.35]];

  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  /* ----- scrittura del brano dentro un contesto «fuori linea» (calcolato in anticipo, non in diretta) ----- */
  function scrivi(c) {
    var asciutto = c.createGain(), sala = c.createConvolver(), quantaSala = c.createGain();
    asciutto.connect(c.destination);
    /* la sala: una coda di rumore che si spegne in tre secondi e mezzo */
    var lungo = Math.floor(c.sampleRate * 3.5), coda = c.createBuffer(2, lungo, c.sampleRate);
    for (var canale = 0; canale < 2; canale++) {
      var d = coda.getChannelData(canale);
      for (var i = 0; i < lungo; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / lungo, 3);
    }
    sala.buffer = coda; quantaSala.gain.value = 0.42;
    sala.connect(quantaSala); quantaSala.connect(c.destination);
    function manda(nodo, diretto, inSala, dove) {
      var a = c.createGain(); a.gain.value = diretto;
      var p = c.createStereoPanner ? c.createStereoPanner() : null;
      if (p) { p.pan.value = dove || 0; nodo.connect(p); p.connect(a); } else nodo.connect(a);
      a.connect(asciutto);
      var b = c.createGain(); b.gain.value = inSala; nodo.connect(b); b.connect(sala);
    }

    /* archi morbidi: due onde dolci per nota, appena scordate, che entrano e sfumano lentamente */
    function archi(accordo, quando, durata) {
      var g = c.createGain(), f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 1100; f.Q.value = 0.4;
      g.gain.setValueAtTime(0.0001, quando);
      g.gain.linearRampToValueAtTime(0.05, quando + 1.4);
      g.gain.setValueAtTime(0.05, quando + durata - 0.3);
      g.gain.linearRampToValueAtTime(0.0001, quando + durata + 1.6);
      accordo.note.forEach(function (n) {
        [-5, 5].forEach(function (scordo) {
          var o = c.createOscillator();
          o.type = 'triangle'; o.frequency.value = hz(n); o.detune.value = scordo;
          o.connect(f); o.start(quando); o.stop(quando + durata + 1.7);
        });
      });
      f.connect(g); manda(g, 0.8, 0.9, 0);
    }
    function basso(midi, quando, durata) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = hz(midi);
      g.gain.setValueAtTime(0.0001, quando);
      g.gain.linearRampToValueAtTime(0.16, quando + 0.12);
      g.gain.setValueAtTime(0.16, quando + durata * 0.7);
      g.gain.linearRampToValueAtTime(0.0001, quando + durata);
      o.connect(g); g.connect(asciutto);
      o.start(quando); o.stop(quando + durata + 0.05);
    }
    /* arpa: una corda pizzicata, chiara all'attacco e subito più scura */
    function arpa(freq, quando, forza, dove) {
      var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain();
      o.type = 'triangle'; o.frequency.value = freq;
      o2.type = 'sine'; o2.frequency.value = freq * 2;
      g2.gain.setValueAtTime(0.5, quando); g2.gain.exponentialRampToValueAtTime(0.01, quando + 0.35);
      g.gain.setValueAtTime(0.0001, quando);
      g.gain.linearRampToValueAtTime(0.085 * forza, quando + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, quando + 2.2);
      o.connect(g); o2.connect(g2); g2.connect(g);
      manda(g, 0.9, 0.55, dove);
      o.start(quando); o2.start(quando); o.stop(quando + 2.3); o2.stop(quando + 2.3);
    }
    /* flauto: nota tenuta con un leggero tremolio (vibrato) che arriva dopo l'attacco, e un filo di soffio */
    function flauto(midi, quando, durata) {
      var f0 = hz(midi), o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain();
      var vib = c.createOscillator(), quantoVib = c.createGain();
      o.type = 'sine'; o.frequency.value = f0;
      o2.type = 'sine'; o2.frequency.value = f0 * 2; g2.gain.value = 0.16;
      vib.frequency.value = 4.8;
      quantoVib.gain.setValueAtTime(0, quando);
      quantoVib.gain.linearRampToValueAtTime(f0 * 0.006, quando + Math.min(0.6, durata * 0.6));
      vib.connect(quantoVib); quantoVib.connect(o.frequency); quantoVib.connect(o2.frequency);
      var fine = quando + durata;
      g.gain.setValueAtTime(0.0001, quando);
      g.gain.linearRampToValueAtTime(0.10, quando + 0.09);
      g.gain.linearRampToValueAtTime(0.082, quando + Math.min(0.5, durata * 0.5));
      g.gain.setValueAtTime(0.082, fine - 0.08);
      g.gain.linearRampToValueAtTime(0.0001, fine + 0.22);
      o.connect(g); o2.connect(g2); g2.connect(g);
      var soffio = c.createBufferSource(), fs = c.createBiquadFilter(), gs = c.createGain();
      soffio.buffer = rumore; soffio.loop = true; fs.type = 'bandpass'; fs.frequency.value = f0 * 2; fs.Q.value = 1.5;
      gs.gain.setValueAtTime(0.0001, quando); gs.gain.linearRampToValueAtTime(0.012, quando + 0.05);
      gs.gain.linearRampToValueAtTime(0.004, quando + 0.3); gs.gain.linearRampToValueAtTime(0.0001, fine + 0.1);
      soffio.connect(fs); fs.connect(gs); gs.connect(g);
      manda(g, 0.85, 0.8, 0.12);
      [o, o2, vib, soffio].forEach(function (x) { x.start(quando); x.stop(fine + 0.3); });
    }
    /* tamburo a cornice, lontano: un colpo grave e morbido */
    function tamburo(quando, forza) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(105, quando); o.frequency.exponentialRampToValueAtTime(58, quando + 0.18);
      g.gain.setValueAtTime(0.0001, quando);
      g.gain.linearRampToValueAtTime(0.2 * forza, quando + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, quando + 0.5);
      o.connect(g); manda(g, 0.7, 0.6, -0.15);
      o.start(quando); o.stop(quando + 0.55);
    }

    var n = Math.floor(c.sampleRate * 0.5), rumore = c.createBuffer(1, n, c.sampleRate), r = rumore.getChannelData(0);
    for (var j = 0; j < n; j++) r[j] = Math.random() * 2 - 1;

    for (var b = 0; b < BATTUTE; b++) {
      var t0 = b * 4 * TEMPO, accordo = ACCORDI[b];
      archi(accordo, t0, 4 * TEMPO);
      basso(accordo.basso, t0, 4 * TEMPO * 0.97);
      for (var m = 0; m < 8; m++) {
        var k = ARPA[m];
        if (k < 0 || (b % 8 === 7 && m > 4)) continue;          // a fine frase l'arpa lascia spazio
        var nota = k === 4 ? accordo.note[0] + 12 : accordo.note[k];
        arpa(hz(nota + 12), t0 + m * TEMPO / 2 + (m % 2 ? 0.012 : 0), m === 0 ? 1 : 0.6, m % 2 ? 0.3 : -0.3);
      }
      if (b >= 2) TAMBURO.forEach(function (colpo) { tamburo(t0 + colpo[0] * TEMPO / 2, colpo[1]); });
      var t = t0;
      MELODIA[b].forEach(function (x) { if (x[0]) flauto(x[0], t, x[1] * TEMPO * 0.94); t += x[1] * TEMPO; });
    }
  }

  /* Prepara il brano in memoria e lo chiude ad anello: la coda finale viene sommata all'inizio, così la ripetizione non si sente. */
  function prepara(frequenza) {
    var Fuori = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var c = new Fuori(2, Math.floor((DURATA + CODA) * frequenza), frequenza);
    scrivi(c);
    return new Promise(function (fatto, errore) {
      c.oncomplete = function (e) { fatto(e.renderedBuffer); };
      var p;
      try { p = c.startRendering(); } catch (err) { errore(err); return; }
      if (p && p.then) p.then(fatto, errore);
    }).then(function (grezzo) {
      var lungo = Math.floor(DURATA * frequenza), anello = ctx.createBuffer(2, lungo, frequenza), picco = 0, canale, i;
      for (canale = 0; canale < 2; canale++) {
        var da = grezzo.getChannelData(canale), a = anello.getChannelData(canale);
        for (i = 0; i < lungo; i++) a[i] = da[i];
        for (i = lungo; i < da.length; i++) a[i - lungo] += da[i];
        for (i = 0; i < lungo; i++) if (Math.abs(a[i]) > picco) picco = Math.abs(a[i]);
      }
      /* porto il punto più forte a un livello sicuro: così non può mai distorcere */
      var scala = picco > 0 ? 0.7 / picco : 1;
      for (canale = 0; canale < 2; canale++) {
        var v = anello.getChannelData(canale);
        for (i = 0; i < lungo; i++) v[i] *= scala;
      }
      return anello;
    });
  }

  /* ----- accensione e spegnimento ----- */
  var ctx = null, uscita = null, misura = null, brano = null, inPreparazione = null, sorgente = null, accesa = false, statoCambiato = null;
  function avvisa() { if (statoCambiato) statoCambiato(); }
  function suona() {
    if (!accesa || !brano) return;
    if (sorgente) { try { sorgente.stop(); } catch (e) {} }
    sorgente = ctx.createBufferSource();
    sorgente.buffer = brano; sorgente.loop = true;
    sorgente.connect(uscita);
    sorgente.start();
    uscita.gain.cancelScheduledValues(ctx.currentTime);
    uscita.gain.setValueAtTime(0.0001, ctx.currentTime);
    uscita.gain.exponentialRampToValueAtTime(VOLUME, ctx.currentTime + 2.5);
    avvisa();
  }
  function accendi() {
    if (accesa) return true;
    var Tipo = window.AudioContext || window.webkitAudioContext;
    if (!Tipo || !(window.OfflineAudioContext || window.webkitOfflineAudioContext)) return false;
    if (!ctx) {
      ctx = new Tipo();
      uscita = ctx.createGain(); uscita.gain.value = 0.0001;
      misura = ctx.createAnalyser(); misura.fftSize = 2048;
      uscita.connect(ctx.destination); uscita.connect(misura);
    }
    if (ctx.state === 'suspended') ctx.resume();
    accesa = true;
    if (brano) { suona(); return true; }
    if (!inPreparazione) {
      inPreparazione = prepara(32000).catch(function () { return prepara(44100); }).then(function (b) {
        brano = b; inPreparazione = null; suona();
      }).catch(function () { inPreparazione = null; accesa = false; avvisa(); });
    }
    return true;
  }
  function spegni() {
    if (!accesa) return;
    accesa = false;
    if (!ctx || !sorgente) return;
    var s = sorgente;
    sorgente = null;
    uscita.gain.cancelScheduledValues(ctx.currentTime);
    uscita.gain.setValueAtTime(Math.max(uscita.gain.value, 0.0001), ctx.currentTime);
    uscita.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
    setTimeout(function () {
      try { s.stop(); } catch (e) {}
      if (!accesa && ctx.state === 'running') ctx.suspend();
    }, 1400);
  }
  /* Quanto è forte il suono in questo istante (0 = silenzio, 1 = massimo): serve a controllare che suoni e non distorca. */
  function livello() {
    if (!misura) return 0;
    var d = new Float32Array(misura.fftSize), picco = 0;
    misura.getFloatTimeDomainData(d);
    for (var i = 0; i < d.length; i++) if (Math.abs(d[i]) > picco) picco = Math.abs(d[i]);
    return picco;
  }

  return { accendi: accendi, spegni: spegni, accesa: function () { return accesa; },
    pronta: function () { return !!brano; }, quandoCambia: function (f) { statoCambiato = f; },
    disponibile: function () {
      return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext) &&
        !!(window.OfflineAudioContext || window.webkitOfflineAudioContext);
    },
    livello: livello, ACCORDI: ACCORDI, MELODIA: MELODIA, ARPA: ARPA, TAMBURO: TAMBURO, BATTUTE: BATTUTE, DURATA: DURATA };
})();
if (typeof module !== 'undefined') module.exports = Musica;
