// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANIOS, aniosConContenido, categoriaDe, contarPorCategoria, formatoDisco, videosDelAnio } from '../src/domain/anios.js';

const v = (id, year, kind) => ({ id, title: id, artist: 'A', year, channel: 1, kind, duration: 200 });
const VIDEOS = [v('a', 1999, 'videoclip'), v('b', 1999, 'episodio'), v('c', 2003, 'pelicula'), v('d', 1999, 'anuncio'), v('e', 2003, 'videoclip')];
const TODAS = ['musica', 'series', 'peliculas'];

test('REQ-20: la fila de años va de 1990 a 2009', () => {
  assert.equal(ANIOS.length, 20);
  assert.equal(ANIOS[0], 1990);
  assert.equal(ANIOS.at(-1), 2009);
});

test('REQ-20: cada tipo cae en su categoría y los anuncios en ninguna', () => {
  assert.equal(categoriaDe('videoclip'), 'musica');
  assert.equal(categoriaDe('cancion'), 'musica');
  assert.equal(categoriaDe('episodio'), 'series');
  assert.equal(categoriaDe('pelicula'), 'peliculas');
  assert.equal(categoriaDe('anuncio'), null);
});

test('REQ-20: videos de un año filtrados por categorías activas', () => {
  assert.deepEqual(videosDelAnio(VIDEOS, 1999, TODAS).map((x) => x.id), ['a', 'b']);
  assert.deepEqual(videosDelAnio(VIDEOS, 1999, ['series']).map((x) => x.id), ['b']);
  assert.deepEqual(videosDelAnio(VIDEOS, 1999, []), []);
  assert.deepEqual(videosDelAnio(VIDEOS, 1990, TODAS), []);
});

test('REQ-20: conteo por categoría y años con contenido', () => {
  assert.deepEqual(contarPorCategoria(VIDEOS), { musica: 2, series: 1, peliculas: 1 });
  assert.deepEqual([...aniosConContenido(VIDEOS, TODAS)], [1999, 2003]);
  assert.deepEqual([...aniosConContenido(VIDEOS, ['peliculas'])], [2003]);
});

test('REQ-21: casete para los 90, CD para los 2000 y VHS para series y películas', () => {
  assert.equal(formatoDisco(v('x', 1997, 'videoclip')), 'casete');
  assert.equal(formatoDisco(v('x', 2004, 'videoclip')), 'cd');
  assert.equal(formatoDisco(v('x', 1997, 'episodio')), 'vhs');
  assert.equal(formatoDisco(v('x', 2004, 'pelicula')), 'vhs');
});
