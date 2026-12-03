// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// =============================================================================
//
// Intro del canal: jingle propio compuesto para Rewind TV y sintetizado en el
// navegador con Web Audio (no hay archivos de audio). Suena en la primera vez
// que se enciende la tele en cada visita, a su volumen y respetando el silencio.
//
// Guion (a 124 pulsaciones por minuto):
//   0,00 s  rebobinado de cinta (silbido que baja y tartamudea) y soplido de cinta
//   0,78 s  "clunk" del vídeo al parar
//   0,90 s  2 compases: bombo, caja, charles, bajo, acordes cortos y un gancho en la menor
//   4,77 s  golpe final: acorde abierto y platillo

/** Duración total de la intro (imagen y sonido), en milisegundos. */
export const MS_INTRO = 5600;

const BPM = 124;
const PULSO = 60 / BPM;
const INICIO_MUSICA = 0.9;

/** Frecuencia de una nota MIDI. */
const hz = (nota) => 440 * 2 ** ((nota - 69) / 12);

/** Acordes de la progresión (la menor, fa, do, sol), dos pulsos cada uno. */
const ACORDES = [
  { bajo: 33, notas: [57, 60, 64] },
  { bajo: 29, notas: [53, 57, 60] },
  { bajo: 36, notas: [55, 60, 64] },
  { bajo: 31, notas: [55, 59, 62] },
];
/** Gancho: [pulso, nota, duración en pulsos]. */
const GANCHO = [
  [0, 76, 0.45], [0.5, 74, 0.45], [1, 72, 0.45], [1.5, 69, 0.9],
  [2.5, 72, 0.45], [3, 74, 0.45], [3.5, 76, 0.45],
  [4, 79, 0.9], [5, 76, 0.45], [5.5, 74, 0.45], [6, 72, 0.45], [6.5, 74, 0.45], [7, 76, 0.9],
];

export function crearIntro() {
  /** @type {AudioContext | null} */
  let ctx = null;
  let ruidoBlanco = null;

  function ruido() {
    if (ruidoBlanco) return ruidoBlanco;
    const largo = ctx.sampleRate * 2;
    ruidoBlanco = ctx.createBuffer(1, largo, ctx.sampleRate);
    const d = ruidoBlanco.getChannelData(0);
    for (let i = 0; i < largo; i++) d[i] = Math.random() * 2 - 1;
    return ruidoBlanco;
  }

  function envolvente(nodo, t, ataque, pico, caida, fin = 0.0001) {
    nodo.gain.setValueAtTime(0.0001, t);
    nodo.gain.exponentialRampToValueAtTime(pico, t + ataque);
    nodo.gain.exponentialRampToValueAtTime(fin, t + ataque + caida);
  }

  function fuenteRuido(t, duracion) {
    const f = ctx.createBufferSource();
    f.buffer = ruido();
    f.start(t, Math.random());
    f.stop(t + duracion);
    return f;
  }

  // ---------- instrumentos ----------
  function bombo(salida, t, fuerza = 1) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    envolvente(g, t, 0.004, 0.9 * fuerza, 0.32);
    o.connect(g).connect(salida);
    o.start(t);
    o.stop(t + 0.4);
  }

  function caja(salida, t, fuerza = 1) {
    const n = fuenteRuido(t, 0.25);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.8;
    const g = ctx.createGain();
    envolvente(g, t, 0.002, 0.5 * fuerza, 0.17);
    n.connect(bp).connect(g).connect(salida);
    const o = ctx.createOscillator();
    const go = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(240, t);
    o.frequency.exponentialRampToValueAtTime(160, t + 0.08);
    envolvente(go, t, 0.002, 0.3 * fuerza, 0.09);
    o.connect(go).connect(salida);
    o.start(t);
    o.stop(t + 0.15);
  }

  function charles(salida, t, abierto = false) {
    const n = fuenteRuido(t, abierto ? 0.35 : 0.08);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 7000;
    const g = ctx.createGain();
    envolvente(g, t, 0.001, abierto ? 0.16 : 0.12, abierto ? 0.3 : 0.05);
    n.connect(hp).connect(g).connect(salida);
  }

  function bajo(salida, t, nota, duracion) {
    const o = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = hz(nota);
    lp.type = 'lowpass'; lp.Q.value = 6;
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.exponentialRampToValueAtTime(180, t + duracion);
    envolvente(g, t, 0.006, 0.42, duracion);
    o.connect(lp).connect(g).connect(salida);
    o.start(t);
    o.stop(t + duracion + 0.05);
  }

  /** Acorde de sierras desafinadas con filtro que se cierra (los "stabs" de los 90). */
  function acorde(salida, t, notas, duracion, pico = 0.13) {
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    lp.type = 'lowpass'; lp.Q.value = 3;
    lp.frequency.setValueAtTime(4200, t);
    lp.frequency.exponentialRampToValueAtTime(700, t + duracion);
    envolvente(g, t, 0.005, pico, duracion);
    lp.connect(g).connect(salida);
    for (const nota of notas) {
      for (const desvio of [-9, 0, 9]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = hz(nota);
        o.detune.value = desvio;
        o.connect(lp);
        o.start(t);
        o.stop(t + duracion + 0.05);
      }
    }
  }

  function gancho(salida, t, nota, duracion) {
    const o = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibG = ctx.createGain();
    const g = ctx.createGain();
    o.type = 'square';
    o.frequency.value = hz(nota);
    vib.frequency.value = 5.5;
    vibG.gain.value = 6;
    vib.connect(vibG).connect(o.detune);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 2600;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.01);
    g.gain.setValueAtTime(0.11, t + duracion * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    o.connect(lp).connect(g).connect(salida);
    o.start(t); vib.start(t);
    o.stop(t + duracion + 0.05); vib.stop(t + duracion + 0.05);
  }

  function platillo(salida, t) {
    const n = fuenteRuido(t, 1.8);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 5200;
    const g = ctx.createGain();
    envolvente(g, t, 0.003, 0.28, 1.6);
    n.connect(hp).connect(g).connect(salida);
  }

  /** Cinta rebobinando: silbido que baja tartamudeando, con soplido de cinta. */
  function rebobinado(salida, t) {
    const o = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(2400, t);
    o.frequency.exponentialRampToValueAtTime(260, t + 0.72);
    bp.type = 'bandpass'; bp.Q.value = 5;
    bp.frequency.setValueAtTime(2600, t);
    bp.frequency.exponentialRampToValueAtTime(400, t + 0.72);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.28, t + 0.05);
    g.gain.setValueAtTime(0.28, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.76);
    lfo.type = 'square';
    lfo.frequency.setValueAtTime(24, t);
    lfo.frequency.linearRampToValueAtTime(9, t + 0.72);
    lfoG.gain.value = 0.12;
    lfo.connect(lfoG).connect(g.gain);
    o.connect(bp).connect(g).connect(salida);
    o.start(t); lfo.start(t);
    o.stop(t + 0.8); lfo.stop(t + 0.8);
    const n = fuenteRuido(t, 0.8);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 3000;
    const gn = ctx.createGain();
    envolvente(gn, t, 0.04, 0.07, 0.7);
    n.connect(hp).connect(gn).connect(salida);
  }

  function clunk(salida, t) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.12);
    envolvente(g, t, 0.003, 0.7, 0.16);
    o.connect(g).connect(salida);
    o.start(t);
    o.stop(t + 0.22);
    const n = fuenteRuido(t, 0.05);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1200;
    const gn = ctx.createGain();
    envolvente(gn, t, 0.001, 0.35, 0.04);
    n.connect(lp).connect(gn).connect(salida);
  }

  /**
   * Hace sonar la intro.
   * @param {number} volumen 0 a 100 (el de la tele)
   * @returns {boolean} false si el navegador no tiene Web Audio
   */
  function reproducir(volumen) {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return false;
    if (!ctx) ctx = new Contexto();
    if (ctx.state === 'suspended') ctx.resume();

    // Cadena final: saturación suave de cinta, filtro de tele de los 90, compresor y volumen
    const maestro = ctx.createGain();
    maestro.gain.value = Math.max(0, Math.min(1, volumen / 100)) * 0.6;
    const compresor = ctx.createDynamicsCompressor();
    compresor.threshold.value = -16; compresor.ratio.value = 4;
    const tele = ctx.createBiquadFilter();
    tele.type = 'lowpass'; tele.frequency.value = 9500;
    const saturacion = ctx.createWaveShaper();
    const curva = new Float32Array(1024);
    for (let i = 0; i < curva.length; i++) { const x = (i / (curva.length - 1)) * 2 - 1; curva[i] = Math.tanh(1.6 * x); }
    saturacion.curve = curva;
    const mezcla = ctx.createGain();
    mezcla.connect(saturacion).connect(tele).connect(compresor).connect(maestro).connect(ctx.destination);

    const t0 = ctx.currentTime + 0.05;
    rebobinado(mezcla, t0);
    clunk(mezcla, t0 + 0.78);

    const m = t0 + INICIO_MUSICA;
    const p = (pulso) => m + pulso * PULSO;
    for (let pulso = 0; pulso < 8; pulso++) {
      if (pulso % 2 === 0) bombo(mezcla, p(pulso));
      else caja(mezcla, p(pulso));
      charles(mezcla, p(pulso));
      charles(mezcla, p(pulso + 0.5), pulso === 3 || pulso === 7);
      const ac = ACORDES[Math.floor(pulso / 2) % 4];
      bajo(mezcla, p(pulso), ac.bajo, PULSO * 0.45);
      bajo(mezcla, p(pulso + 0.5), ac.bajo + 12, PULSO * 0.4);
      acorde(mezcla, p(pulso + 0.5), ac.notas, PULSO * 0.35);
    }
    bombo(mezcla, p(6.5), 0.7);
    caja(mezcla, p(7.5), 0.6);
    caja(mezcla, p(7.75), 0.8);
    for (const [pulso, nota, dur] of GANCHO) gancho(mezcla, p(pulso), nota, dur * PULSO);

    // Golpe final en la menor abierto
    const fin = p(8);
    bombo(mezcla, fin, 1.1);
    platillo(mezcla, fin);
    acorde(mezcla, fin, [45, 52, 57, 60, 64, 71], 1.4, 0.16);
    bajo(mezcla, fin, 33, 1.2);
    gancho(mezcla, fin, 81, PULSO * 1.6);
    return true;
  }

  return { reproducir };
}
