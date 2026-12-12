// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  canalAnterior, canalDesdeTexto, canalSiguiente, indiceSiguiente, videosDelCanal,
} from '../src/domain/channels.js';
import { clasificarErrorReproductor, enlaceDeVideo, urlDeArchivo, urlDeYouTube } from '../src/domain/playback.js';

// @spec REQ-03
test('REQ-03: del último canal se vuelve al primero y viceversa', () => {
  assert.equal(canalSiguiente(8, 8), 1);
  assert.equal(canalSiguiente(3, 8), 4);
  assert.equal(canalAnterior(1, 8), 8);
  assert.equal(canalAnterior(5, 8), 4);
});

// @spec REQ-03
test('REQ-03: valores fuera de rango no rompen el zapping', () => {
  assert.equal(canalSiguiente(99, 8), 1);
  assert.equal(canalSiguiente(NaN, 8), 1);
  assert.equal(canalAnterior(0, 8), 8);
  assert.equal(canalSiguiente(1, 0), 1);
});

// @spec REQ-03
test('REQ-03: el número tecleado se acepta solo si el canal existe', () => {
  assert.equal(canalDesdeTexto('3', 8), 3);
  assert.equal(canalDesdeTexto('08', 8), 8);
  assert.equal(canalDesdeTexto('9', 8), null);
  assert.equal(canalDesdeTexto('0', 8), null);
  assert.equal(canalDesdeTexto('', 8), null);
  assert.equal(canalDesdeTexto('abc', 8), null);
  assert.equal(canalDesdeTexto('123', 8), null);
  assert.equal(canalDesdeTexto(undefined, 8), null);
});

// @spec REQ-06
test('REQ-06: al terminar el último video se vuelve al primero', () => {
  assert.equal(indiceSiguiente(0, 3), 1);
  assert.equal(indiceSiguiente(2, 3), 0);
  assert.equal(indiceSiguiente(0, 1), 0);
  assert.equal(indiceSiguiente(0, 0), 0);
  assert.equal(indiceSiguiente(-4, 3), 0);
});

const canales = [
  { numero: 1, nombre: 'Hits 90', tipo: 'musica' },
  { numero: 8, nombre: 'Mi parrilla', tipo: 'parrilla' },
];
const videos = [
  { id: 'aaaaaaaaaaa', title: 'A', artist: 'X', year: 1995, channel: 1 },
  { id: 'bbbbbbbbbbb', title: 'B', artist: 'Y', year: 1996, channel: 1 },
];

// @spec REQ-02
test('REQ-02: un canal emite sus videos y uno inexistente, ninguno', () => {
  assert.equal(videosDelCanal(canales, videos, 1, []).length, 2);
  assert.deepEqual(videosDelCanal(canales, videos, 5, []), []);
});

// @spec REQ-11
test('REQ-11: la parrilla emite los favoritos en su orden e ignora IDs desconocidos', () => {
  const lista = videosDelCanal(canales, videos, 8, ['bbbbbbbbbbb', 'zzzzzzzzzzz', 'aaaaaaaaaaa']);
  assert.deepEqual(lista.map((v) => v.id), ['bbbbbbbbbbb', 'aaaaaaaaaaa']);
  assert.deepEqual(videosDelCanal(canales, videos, 8, []), []);
});

// @spec REQ-13
test('REQ-13: los errores de YouTube se traducen a avisos', () => {
  assert.equal(clasificarErrorReproductor(101).tipo, 'no-incrustable');
  assert.equal(clasificarErrorReproductor(150).tipo, 'no-incrustable');
  assert.equal(clasificarErrorReproductor(100).tipo, 'no-disponible');
  assert.equal(clasificarErrorReproductor(999).tipo, 'desconocido');
});

// @spec REQ-13
test('REQ-13: el enlace a YouTube solo se arma con IDs válidos', () => {
  assert.equal(urlDeYouTube('aaaaaaaaaaa'), 'https://www.youtube.com/watch?v=aaaaaaaaaaa');
  assert.equal(urlDeYouTube('x"><script>'), null);
  assert.equal(urlDeYouTube(undefined), null);
});

// @spec REQ-13
test('REQ-13: los fallos del video de Internet Archive también se traducen a avisos', () => {
  assert.equal(clasificarErrorReproductor('ia-no-disponible').tipo, 'no-disponible');
  assert.equal(clasificarErrorReproductor('ia-red').tipo, 'reproductor');
  assert.equal(clasificarErrorReproductor('yt-api').tipo, 'reproductor');
});

// @spec REQ-13
test('REQ-13: la URL del mp4 de Internet Archive codifica cada tramo y el enlace lleva a la ficha del item', () => {
  assert.equal(urlDeArchivo('kenan-y-kel/S01/01x07 Roger, El Ladrón.mp4'), 'https://archive.org/download/kenan-y-kel/S01/01x07%20Roger%2C%20El%20Ladr%C3%B3n.mp4');
  assert.deepEqual(enlaceDeVideo({ id: 'ia-kenan-s1e07', fuente: 'archive', archivo: 'kenan-y-kel/S01/x.mp4' }), { url: 'https://archive.org/details/kenan-y-kel', texto: 'Abrir en Internet Archive' });
  assert.deepEqual(enlaceDeVideo({ id: 'aaaaaaaaaaa' }), { url: 'https://www.youtube.com/watch?v=aaaaaaaaaaa', texto: 'Abrir en YouTube' });
  assert.equal(enlaceDeVideo({ id: 'x"><script>' }), null);
});

// @spec REQ-03
test('REQ-03: con 11 canales, un 1 puede ser el comienzo del 10 o el 11', async () => {
  const { puedeSeguirDigito } = await import('../src/domain/channels.js');
  assert.equal(puedeSeguirDigito('1', 11), true);
  assert.equal(puedeSeguirDigito('2', 11), false);
  assert.equal(puedeSeguirDigito('1', 9), false);
  assert.equal(puedeSeguirDigito('10', 11), false);
});
