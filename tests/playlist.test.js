// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alternarFavorito, esFavorito, moverFavorito } from '../src/domain/playlist.js';

const A = 'aaaaaaaaaaa';
const B = 'bbbbbbbbbbb';
const C = 'ccccccccccc';

// @spec REQ-11
test('REQ-11: marcar y desmarcar un favorito', () => {
  assert.deepEqual(alternarFavorito([], A), [A]);
  assert.deepEqual(alternarFavorito([A, B], A), [B]);
});

// @spec REQ-11
test('REQ-11: no se crean duplicados y no se modifica la lista original', () => {
  const original = [A];
  const nueva = alternarFavorito(original, B);
  assert.deepEqual(original, [A]);
  assert.deepEqual(nueva, [A, B]);
  assert.deepEqual(alternarFavorito(nueva, B), [A]);
});

// @spec REQ-11
test('REQ-11: un ID inválido no entra a la parrilla', () => {
  assert.deepEqual(alternarFavorito([A], 'x'), [A]);
  assert.deepEqual(alternarFavorito([A], undefined), [A]);
});

// @spec REQ-11
test('REQ-11: mover reordena y en los extremos no cambia nada', () => {
  assert.deepEqual(moverFavorito([A, B, C], B, -1), [B, A, C]);
  assert.deepEqual(moverFavorito([A, B, C], B, 1), [A, C, B]);
  assert.deepEqual(moverFavorito([A, B, C], A, -1), [A, B, C]);
  assert.deepEqual(moverFavorito([A, B, C], C, 1), [A, B, C]);
});

// @spec REQ-11
test('REQ-11: mover un ID ausente o con salto raro no rompe el orden', () => {
  assert.deepEqual(moverFavorito([A, B], C, 1), [A, B]);
  assert.deepEqual(moverFavorito([A, B], A, 5), [A, B]);
});

// @spec REQ-11
test('REQ-11: esFavorito', () => {
  assert.equal(esFavorito([A], A), true);
  assert.equal(esFavorito([A], B), false);
});
