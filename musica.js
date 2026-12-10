/* Musica di sottofondo dell'Atlante: una melodia lenta di lira, composta al momento dal browser.
   Non è una registrazione: le note sono scelte a caso dentro una scala antica (modo dorico),
   sopra un bordone basso, come nelle ricostruzioni della musica greca. Parte solo se la accendi tu. */
var Musica = (function () {
  'use strict';
  var ctx = null, uscita = null, timer = null, accesa = false, prossima = 0, grado = 4, bordone = [];
  /* Re dorico su due ottave (frequenze in hertz). */
  var SCALA = [146.83, 164.81, 174.61, 196.00, 220.00, 246.94, 261.63, 293.66, 329.63, 349.23, 392.00, 440.00];
  var VOLUME = 0.16;

  /* Una frase è una fila di passi sulla scala: piccoli salti, ogni tanto una pausa, e alla fine si torna a casa. */
  function passo(casuale) {
    var r = casuale();
    if (r < 0.34) return 1;
    if (r < 0.68) return -1;
    if (r < 0.80) return 2;
    if (r < 0.92) return -2;
    return r < 0.96 ? 4 : -3;
  }
  function prossimoGrado(g, casuale) {
    var n = g + passo(casuale || Math.random);
    if (n < 0) n = 1;
    if (n > SCALA.length - 1) n = SCALA.length - 2;
    return n;
  }

  function pizzico(freq, quando, forza) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 2.003;
    f.type = 'lowpass'; f.frequency.setValueAtTime(2600, quando); f.frequency.exponentialRampToValueAtTime(600, quando + 1.6);
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.exponentialRampToValueAtTime(forza, quando + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, quando + 2.8);
    var g2 = ctx.createGain(); g2.gain.value = 0.25;
    o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(uscita);
    o.start(quando); o2.start(quando); o.stop(quando + 3); o2.stop(quando + 3);
  }

  function programma() {
    if (!accesa || !ctx) return;
    while (prossima < ctx.currentTime + 1.2) {
      var r = Math.random();
      if (r < 0.14) { prossima += 1.4; grado = Math.random() < 0.5 ? 0 : 4; continue; }   // respiro, poi si riparte da casa
      grado = prossimoGrado(grado);
      pizzico(SCALA[grado], prossima, 0.5 + Math.random() * 0.3);
      if (Math.random() < 0.18 && grado + 4 < SCALA.length) pizzico(SCALA[grado + 4], prossima + 0.03, 0.28);   // bicordo
      prossima += [0.55, 0.55, 0.8, 1.1, 1.1, 1.65][Math.floor(Math.random() * 6)];
    }
  }

  function costruisci() {
    var Tipo = window.AudioContext || window.webkitAudioContext;
    if (!Tipo) return false;
    ctx = new Tipo();
    uscita = ctx.createGain();
    uscita.gain.value = 0.0001;
    /* Un po' di eco, come in una sala di pietra. */
    var eco = ctx.createDelay(1), ritorno = ctx.createGain(), ecoFiltro = ctx.createBiquadFilter();
    eco.delayTime.value = 0.31; ritorno.gain.value = 0.32; ecoFiltro.type = 'lowpass'; ecoFiltro.frequency.value = 1800;
    uscita.connect(ctx.destination);
    uscita.connect(eco); eco.connect(ecoFiltro); ecoFiltro.connect(ritorno); ritorno.connect(eco); ritorno.connect(ctx.destination);
    /* Bordone: la nota di casa e la sua quinta, molto piano. */
    [73.42, 110.00].forEach(function (f, i) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f; g.gain.value = i ? 0.10 : 0.16;
      o.connect(g); g.connect(uscita); o.start();
      bordone.push(o);
    });
    return true;
  }

  function accendi() {
    if (accesa) return true;
    if (!ctx && !costruisci()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    accesa = true;
    prossima = ctx.currentTime + 0.3;
    uscita.gain.cancelScheduledValues(ctx.currentTime);
    uscita.gain.setValueAtTime(Math.max(uscita.gain.value, 0.0001), ctx.currentTime);
    uscita.gain.exponentialRampToValueAtTime(VOLUME, ctx.currentTime + 2.5);
    timer = setInterval(programma, 400);
    programma();
    return true;
  }
  function spegni() {
    if (!accesa) return;
    accesa = false;
    clearInterval(timer);
    uscita.gain.cancelScheduledValues(ctx.currentTime);
    uscita.gain.setValueAtTime(Math.max(uscita.gain.value, 0.0001), ctx.currentTime);
    uscita.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
    setTimeout(function () { if (!accesa && ctx && ctx.state === 'running') ctx.suspend(); }, 1500);
  }

  return { accendi: accendi, spegni: spegni, accesa: function () { return accesa; },
    disponibile: function () { return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext); },
    SCALA: SCALA, prossimoGrado: prossimoGrado };
})();
if (typeof module !== 'undefined') module.exports = Musica;
