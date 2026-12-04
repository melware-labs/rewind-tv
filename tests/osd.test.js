// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ajustarVolumen, cabeceraCanal, cabeceraFuente, nombreFuente, duracionEstatica, lineaVideo, MS_ESTATICA, MS_OSD, textoVolumen,
} from '../src/domain/osd.js';
import { estadoInicial } from '../src/domain/estado.js';

// @spec REQ-01
test('REQ-01: la tele arranca apagada y en el canal guardado si existe', () => {
  const e = estadoInicial({ canal: 4, volumen: 70, favoritos: ['aaaaaaaaaaa'] }, 8);
  assert.equal(e.encendida, false);
  assert.equal(e.canal, 4);
  assert.equal(e.volumen, 70);
  assert.equal(e.silencio, false);
});

// @spec REQ-01, REQ-12
test('REQ-01, REQ-12: un canal guardado inexistente se sustituye por el 1', () => {
  assert.equal(estadoInicial({ canal: 99, volumen: 50, favoritos: [] }, 8).canal, 1);
  assert.equal(estadoInicial({ canal: 0, volumen: 50, favoritos: [] }, 8).canal, 1);
});

// @spec REQ-01
test('REQ-01: el estado inicial no comparte la lista de favoritos con las preferencias', () => {
  const prefs = { canal: 1, volumen: 50, favoritos: ['aaaaaaaaaaa'] };
  const e = estadoInicial(prefs, 8);
  e.favoritos.push('bbbbbbbbbbb');
  assert.deepEqual(prefs.favoritos, ['aaaaaaaaaaa']);
});

// @spec REQ-04
test('REQ-04: el OSD muestra número, nombre del canal, título y artista', () => {
  assert.equal(cabeceraCanal(3, 'Marvel'), 'CH 03  MARVEL');
  assert.equal(cabeceraCanal(8, 'Mi parrilla'), 'CH 08  MI PARRILLA');
  assert.equal(lineaVideo({ title: 'Umbrella', artist: 'Rihanna' }), 'Umbrella · Rihanna');
});

// @spec REQ-04
test('REQ-04: lo elegido en la Discoteca o la Videoteca entra por AV con su aparato', () => {
  assert.equal(cabeceraFuente('vhs'), 'AV  CINTA VHS');
  assert.equal(cabeceraFuente('cd'), 'AV  VIDEO CD');
  assert.equal(nombreFuente('casete'), 'Casete');
  assert.equal(nombreFuente('otro'), 'Vídeo');
});

// @spec REQ-04
test('REQ-04: el OSD dura 3 segundos', () => {
  assert.equal(MS_OSD, 3000);
});

// @spec REQ-05
test('REQ-05: el volumen sube y baja de 10 en 10 sin salir de 0 a 100', () => {
  assert.equal(ajustarVolumen(50, 10), 60);
  assert.equal(ajustarVolumen(50, -10), 40);
  assert.equal(ajustarVolumen(95, 10), 100);
  assert.equal(ajustarVolumen(5, -10), 0);
});

// @spec REQ-05
test('REQ-05: valores raros no rompen el volumen', () => {
  assert.equal(ajustarVolumen(NaN, 10), 60);
  assert.equal(ajustarVolumen(50, NaN), 50);
});

// @spec REQ-05
test('REQ-05: el OSD de volumen muestra la barra o SILENCIO', () => {
  assert.equal(textoVolumen(60, false), 'VOL ██████░░░░ 60');
  assert.equal(textoVolumen(0, false), 'VOL ░░░░░░░░░░ 0');
  assert.equal(textoVolumen(100, false), 'VOL ██████████ 100');
  assert.equal(textoVolumen(60, true), 'SILENCIO');
});

// @spec REQ-07
test('REQ-07: la estática dura 0,5 s, o nada si se pide reducir el movimiento', () => {
  assert.equal(MS_ESTATICA, 500);
  assert.equal(duracionEstatica(false), 500);
  assert.equal(duracionEstatica(true), 0);
});
