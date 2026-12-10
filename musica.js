/* Musica di sottofondo dell'Atlante: un accompagnamento d'atmosfera, moderno e scorrevole, composto al momento dal browser.
   Non è una registrazione. È fatta di quattro strati che si muovono insieme su un giro di accordi lento:
   - un tappeto di suoni lunghi e caldi (gli accordi), che si aprono e si chiudono piano;
   - un arpeggio morbido, tipo piano elettrico, che scorre sulle note dell'accordo;
   - un basso profondo che tiene la nota di fondo;
   - ogni tanto una breve frase di melodia, più in alto, con un'eco lunga.
   Parte solo se la accendi tu. */
var Musica = (function () {
  'use strict';
  var ctx = null, uscita = null, riverbero = null, eco = null, timer = null, accesa = false;
  var prossimoPasso = 0, passo = 0, battuta = 0, grado = 4, fraseFinoA = 0;
  var VOLUME = 0.5, BPM = 76, PASSI = 16;          // sedici crome per accordo: due battute lente
  var CROMA = 60 / BPM / 2;

  /* Note come numeri MIDI (60 = do centrale). Giro in re minore, con accordi «aperti» di sapore moderno. */
  var ACCORDI = [
    { nome: 'Re m9',    basso: 38, note: [50, 57, 60, 64, 65] },
    { nome: 'Si♭ maj7', basso: 34, note: [46, 53, 57, 62, 65] },
    { nome: 'Fa maj9',  basso: 41, note: [48, 53, 57, 60, 64] },
    { nome: 'Do 6/9',   basso: 36, note: [48, 52, 57, 62, 64] },
    { nome: 'Sol m9',   basso: 43, note: [46, 50, 53, 57, 62] },
    { nome: 'Si♭ maj7', basso: 34, note: [50, 53, 57, 62, 65] },
    { nome: 'La m7',    basso: 33, note: [48, 52, 55, 60, 64] },
    { nome: 'La sus4',  basso: 33, note: [45, 52, 57, 62, 64] }
  ];
  /* Scala della melodia: re minore pentatonica, su due ottave (sta bene sopra tutti gli accordi del giro). */
  var SCALA = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84].map(hz);
  /* Disegno dell'arpeggio: quale nota dell'accordo suonare a ogni croma (-1 = silenzio). Scorre in su e torna giù. */
  var DISEGNI = [
    [0, 2, 3, 4, 3, 2, 1, 2, 0, 2, 3, 4, 3, 2, 4, -1],
    [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 4, 3, 2, 1, 2, -1],
    [0, 2, 4, 2, 3, 1, 2, -1, 0, 3, 4, 3, 2, 3, 1, -1]
  ];

  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  /* Un passo della melodia sulla scala: piccoli movimenti, mai salti bruschi. */
  function mossa(casuale) {
    var r = casuale();
    if (r < 0.36) return 1;
    if (r < 0.72) return -1;
    if (r < 0.84) return 2;
    if (r < 0.95) return -2;
    return r < 0.975 ? 3 : -3;
  }
  function prossimoGrado(g, casuale) {
    var n = g + mossa(casuale || Math.random);
    if (n < 0) n = 1;
    if (n > SCALA.length - 1) n = SCALA.length - 2;
    return n;
  }

  /* ----- gli strumenti ----- */
  function manda(nodo, asciutto, bagnato, inEco) {
    var a = ctx.createGain(); a.gain.value = asciutto; nodo.connect(a); a.connect(uscita);
    if (bagnato) { var b = ctx.createGain(); b.gain.value = bagnato; nodo.connect(b); b.connect(riverbero); }
    if (inEco) { var e = ctx.createGain(); e.gain.value = inEco; nodo.connect(e); e.connect(eco); }
  }

  /* Tappeto: per ogni nota due onde appena scordate fra loro, filtrate, che entrano ed escono lentamente. */
  function tappeto(accordo, quando, durata) {
    var filtro = ctx.createBiquadFilter(), g = ctx.createGain();
    filtro.type = 'lowpass'; filtro.Q.value = 0.6;
    filtro.frequency.setValueAtTime(500, quando);
    filtro.frequency.linearRampToValueAtTime(1500, quando + durata * 0.55);
    filtro.frequency.linearRampToValueAtTime(600, quando + durata + 2.5);
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.linearRampToValueAtTime(0.085, quando + 2.2);
    g.gain.setValueAtTime(0.085, quando + durata - 0.5);
    g.gain.linearRampToValueAtTime(0.0001, quando + durata + 2.8);
    accordo.note.forEach(function (n, i) {
      [-6, 7].forEach(function (scordo) {
        var o = ctx.createOscillator();
        o.type = i % 2 ? 'sawtooth' : 'triangle';
        o.frequency.value = hz(n);
        o.detune.value = scordo + (i - 2) * 1.5;
        o.connect(filtro); o.start(quando); o.stop(quando + durata + 3);
      });
    });
    filtro.connect(g);
    manda(g, 0.55, 0.7, 0);
  }

  /* Piano elettrico morbido: una nota pura «colorata» da una seconda onda che ne fa vibrare il timbro, poi si spegne dolcemente. */
  function tasto(freq, quando, forza, lunga) {
    var portante = ctx.createOscillator(), modula = ctx.createOscillator(), quanto = ctx.createGain(), g = ctx.createGain();
    var dura = lunga || 1.6;
    portante.type = 'sine'; portante.frequency.value = freq;
    modula.type = 'sine'; modula.frequency.value = freq * 2;
    quanto.gain.setValueAtTime(freq * 1.1 * forza, quando);
    quanto.gain.exponentialRampToValueAtTime(Math.max(freq * 0.05, 1), quando + 0.5);
    modula.connect(quanto); quanto.connect(portante.frequency);
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.linearRampToValueAtTime(0.13 * forza, quando + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, quando + dura);
    portante.connect(g);
    manda(g, 0.7, 0.35, lunga ? 0.5 : 0.22);
    portante.start(quando); modula.start(quando); portante.stop(quando + dura + 0.1); modula.stop(quando + dura + 0.1);
  }

  /* Basso: una nota profonda e rotonda, lunga quanto mezza frase. */
  function basso(midi, quando, durata) {
    var o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = hz(midi);
    f.type = 'lowpass'; f.frequency.value = 260;
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.linearRampToValueAtTime(0.2, quando + 0.08);
    g.gain.setValueAtTime(0.2, quando + durata * 0.6);
    g.gain.linearRampToValueAtTime(0.0001, quando + durata);
    o.connect(f); f.connect(g); g.connect(uscita);
    o.start(quando); o.stop(quando + durata + 0.1);
  }

  /* Un soffio leggero che segna il tempo senza farsi notare (al posto di una batteria). */
  function soffio(quando, forza) {
    var n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = rumore; f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = 1.2;
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.linearRampToValueAtTime(0.022 * forza, quando + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, quando + 0.16);
    n.connect(f); f.connect(g); manda(g, 1, 0.3, 0);
    n.start(quando); n.stop(quando + 0.2);
  }

  /* ----- il direttore: decide cosa suona a ogni croma ----- */
  var rumore = null, disegno = DISEGNI[0];
  function suonaPasso(quando) {
    var accordo = ACCORDI[battuta % ACCORDI.length], giro = Math.floor(battuta / ACCORDI.length);
    if (passo === 0) {
      tappeto(accordo, quando, PASSI * CROMA);
      disegno = DISEGNI[(giro + (battuta % 3 === 2 ? 1 : 0)) % DISEGNI.length];
    }
    if (passo === 0 || passo === 8) basso(accordo.basso + (passo === 8 && battuta % 2 ? 7 : 0), quando, 8 * CROMA * 0.96);
    /* l'arpeggio entra dopo il primo accordo e ogni tanto tace per un accordo intero, per far respirare */
    var conArpeggio = battuta > 0 && !(giro % 3 === 2 && battuta % ACCORDI.length === 7);
    var k = disegno[passo];
    if (conArpeggio && k >= 0) {
      var ritardo = passo % 2 ? CROMA * 0.06 : 0;              // crome appena «appoggiate»: è questo che la rende fluida
      tasto(hz(accordo.note[k] + 12), quando + ritardo, passo % 4 === 0 ? 0.9 : 0.55 + Math.random() * 0.2);
    }
    if (battuta > 1 && passo % 2 === 0) soffio(quando, passo % 8 === 4 ? 1 : 0.45);
    /* la melodia: brevi frasi ogni due o tre accordi */
    if (battuta > 2 && passo === 0 && battuta >= fraseFinoA && Math.random() < 0.6) {
      var note = 3 + Math.floor(Math.random() * 4), t = quando + CROMA * (2 + 2 * Math.floor(Math.random() * 2));
      for (var i = 0; i < note; i++) {
        grado = prossimoGrado(grado);
        tasto(SCALA[grado], t, 0.75, 3.2);
        t += CROMA * [2, 2, 3, 4][Math.floor(Math.random() * 4)];
      }
      fraseFinoA = battuta + 2 + Math.floor(Math.random() * 2);
    }
    passo++;
    if (passo === PASSI) { passo = 0; battuta++; }
  }
  function programma() {
    if (!accesa || !ctx) return;
    while (prossimoPasso < ctx.currentTime + 0.6) {
      suonaPasso(prossimoPasso);
      prossimoPasso += CROMA;
    }
  }

  function costruisci() {
    var Tipo = window.AudioContext || window.webkitAudioContext;
    if (!Tipo) return false;
    ctx = new Tipo();
    var limite = ctx.createDynamicsCompressor();
    limite.threshold.value = -16; limite.ratio.value = 4; limite.attack.value = 0.02; limite.release.value = 0.4;
    uscita = ctx.createGain();
    uscita.gain.value = 0.0001;
    limite.connect(uscita); uscita.connect(ctx.destination);
    misura = ctx.createAnalyser(); misura.fftSize = 2048; uscita.connect(misura);
    var somma = limite;
    /* Riverbero di una sala grande: una coda di rumore che si spegne in quattro secondi. */
    var lungo = Math.floor(ctx.sampleRate * 4), coda = ctx.createBuffer(2, lungo, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = coda.getChannelData(c);
      for (var i = 0; i < lungo; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / lungo, 2.6);
    }
    riverbero = ctx.createConvolver(); riverbero.buffer = coda;
    var quantoRiverbero = ctx.createGain(); quantoRiverbero.gain.value = 0.5;
    riverbero.connect(quantoRiverbero); quantoRiverbero.connect(somma);
    /* Eco a tempo, che rimbalza piano. */
    eco = ctx.createDelay(2); eco.delayTime.value = CROMA * 3;
    var ritorno = ctx.createGain(), ecoFiltro = ctx.createBiquadFilter();
    ritorno.gain.value = 0.38; ecoFiltro.type = 'lowpass'; ecoFiltro.frequency.value = 2200;
    eco.connect(ecoFiltro); ecoFiltro.connect(ritorno); ritorno.connect(eco); ecoFiltro.connect(somma); ecoFiltro.connect(riverbero);
    /* gli strumenti scrivono su «uscita»: da qui in poi è il punto dove si mescolano, prima del limitatore */
    var mescola = ctx.createGain(); mescola.connect(somma);
    uscitaFinale = uscita; uscita = mescola;
    var n = Math.floor(ctx.sampleRate * 0.25);
    rumore = ctx.createBuffer(1, n, ctx.sampleRate);
    var r = rumore.getChannelData(0);
    for (var j = 0; j < n; j++) r[j] = Math.random() * 2 - 1;
    return true;
  }
  var uscitaFinale = null, misura = null;
  /* Quanto è forte il suono in questo istante (0 = silenzio, 1 = massimo): serve a controllare che la musica suoni davvero e non distorca. */
  function livello() {
    if (!misura) return 0;
    var d = new Float32Array(misura.fftSize), picco = 0;
    misura.getFloatTimeDomainData(d);
    for (var i = 0; i < d.length; i++) if (Math.abs(d[i]) > picco) picco = Math.abs(d[i]);
    return picco;
  }

  function accendi() {
    if (accesa) return true;
    if (!ctx && !costruisci()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    accesa = true;
    passo = 0; battuta = 0; fraseFinoA = 0;
    prossimoPasso = ctx.currentTime + 0.25;
    uscitaFinale.gain.cancelScheduledValues(ctx.currentTime);
    uscitaFinale.gain.setValueAtTime(Math.max(uscitaFinale.gain.value, 0.0001), ctx.currentTime);
    uscitaFinale.gain.exponentialRampToValueAtTime(VOLUME, ctx.currentTime + 2);
    timer = setInterval(programma, 120);
    programma();
    return true;
  }
  function spegni() {
    if (!accesa) return;
    accesa = false;
    clearInterval(timer);
    uscitaFinale.gain.cancelScheduledValues(ctx.currentTime);
    uscitaFinale.gain.setValueAtTime(Math.max(uscitaFinale.gain.value, 0.0001), ctx.currentTime);
    uscitaFinale.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5);
    setTimeout(function () { if (!accesa && ctx && ctx.state === 'running') ctx.suspend(); }, 4000);
  }

  return { accendi: accendi, spegni: spegni, accesa: function () { return accesa; },
    disponibile: function () { return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext); },
    livello: livello, SCALA: SCALA, ACCORDI: ACCORDI, DISEGNI: DISEGNI, PASSI: PASSI, prossimoGrado: prossimoGrado };
})();
if (typeof module !== 'undefined') module.exports = Musica;
