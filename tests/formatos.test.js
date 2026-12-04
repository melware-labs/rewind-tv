// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categoriaDe, formatoDisco } from '../src/domain/formatos.js';

const v = (year, kind) => ({ id: 'x', title: 'x', artist: 'A', year, channel: 1, kind, duration: 200 });

// @spec REQ-21
test('REQ-21: cada tipo cae en su categoría y los anuncios en ninguna', () => {
  assert.equal(categoriaDe('videoclip'), 'musica');
  assert.equal(categoriaDe('cancion'), 'musica');
  assert.equal(categoriaDe('episodio'), 'series');
  assert.equal(categoriaDe('pelicula'), 'peliculas');
  assert.equal(categoriaDe('anuncio'), null);
});

// @spec REQ-21
test('REQ-21: casete para los 90, CD para los 2000 y VHS para series y películas', () => {
  assert.equal(formatoDisco(v(1997, 'videoclip')), 'casete');
  assert.equal(formatoDisco(v(2004, 'videoclip')), 'cd');
  assert.equal(formatoDisco(v(1997, 'episodio')), 'vhs');
  assert.equal(formatoDisco(v(2004, 'pelicula')), 'vhs');
});
