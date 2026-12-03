// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buscarVideos, normalizar } from '../src/domain/search.js';

const videos = [
  { id: 'aaaaaaaaaaa', title: 'Crazy in Love', artist: 'Beyoncé', year: 2003, channel: 2 },
  { id: 'bbbbbbbbbbb', title: 'In the End', artist: 'Linkin Park', year: 2001, channel: 2 },
  { id: 'ccccccccccc', title: 'Hey Ya!', artist: 'OutKast', year: 2003, channel: 2 },
];

test('REQ-10: la búsqueda ignora mayúsculas y acentos', () => {
  assert.deepEqual(buscarVideos(videos, 'BEYONCE').map((v) => v.id), ['aaaaaaaaaaa']);
  assert.deepEqual(buscarVideos(videos, 'beyoncé').map((v) => v.id), ['aaaaaaaaaaa']);
});

test('REQ-10: se busca por título, artista y año', () => {
  assert.equal(buscarVideos(videos, 'in the end').length, 1);
  assert.equal(buscarVideos(videos, 'linkin').length, 1);
  assert.equal(buscarVideos(videos, '2003').length, 2);
  assert.deepEqual(buscarVideos(videos, 'outkast 2003').map((v) => v.id), ['ccccccccccc']);
});

test('REQ-10: sin coincidencias o sin texto devuelve lista vacía', () => {
  assert.deepEqual(buscarVideos(videos, 'zzzz'), []);
  assert.deepEqual(buscarVideos(videos, '   '), []);
  assert.deepEqual(buscarVideos(videos, undefined), []);
});

test('REQ-10: respeta el límite de resultados', () => {
  assert.equal(buscarVideos(videos, '2003', 1).length, 1);
});

test('normalizar limpia acentos y espacios', () => {
  assert.equal(normalizar('  Ñandú   Épico '), 'nandu epico');
  assert.equal(normalizar(5), '');
});
