// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CLAVE, cargarPreferencias, guardarPreferencias, preferenciasPorDefecto, sanitizarPreferencias,
} from '../src/domain/storage.js';

const falso = (contenido = {}) => ({
  getItem: (k) => (k in contenido ? contenido[k] : null),
  setItem: (k, v) => { contenido[k] = v; },
});

// @spec REQ-12
test('REQ-12: sin datos guardados se usan los valores por defecto', () => {
  const r = cargarPreferencias(falso());
  assert.deepEqual(r, { ok: true, value: preferenciasPorDefecto() });
});

// @spec REQ-12
test('REQ-12: guarda y recupera canal, volumen y favoritos', () => {
  const almacen = falso();
  const prefs = { canal: 4, volumen: 80, favoritos: ['dQw4w9WgXcQ', 'kJQP7kiw5Fk'] };
  assert.equal(guardarPreferencias(almacen, prefs).ok, true);
  assert.deepEqual(cargarPreferencias(almacen), { ok: true, value: prefs });
});

// @spec REQ-12
test('REQ-12: JSON corrupto devuelve error, no lanza', () => {
  const r = cargarPreferencias(falso({ [CLAVE]: '{no es json' }));
  assert.equal(r.ok, false);
});

// @spec REQ-12
test('REQ-12: un valor que no es objeto se rechaza', () => {
  assert.equal(cargarPreferencias(falso({ [CLAVE]: '[1,2]' })).ok, false);
  assert.equal(cargarPreferencias(falso({ [CLAVE]: 'null' })).ok, false);
  assert.equal(sanitizarPreferencias(42).ok, false);
});

// @spec REQ-12
test('REQ-12: campos inválidos se sustituyen y se filtran favoritos mal formados', () => {
  const r = sanitizarPreferencias({
    canal: 'x', volumen: 900, favoritos: ['dQw4w9WgXcQ', 'corto', 5, 'dQw4w9WgXcQ', '<script>aaa'],
  });
  assert.equal(r.ok, true);
  assert.deepEqual(r.value, { canal: 1, volumen: 100, favoritos: ['dQw4w9WgXcQ'] });
});

// @spec REQ-12
test('REQ-12: almacenamiento bloqueado no rompe la lectura ni el guardado', () => {
  const bloqueado = {
    getItem: () => { throw new DOMException('bloqueado', 'SecurityError'); },
    setItem: () => { throw new DOMException('lleno', 'QuotaExceededError'); },
  };
  assert.equal(cargarPreferencias(bloqueado).ok, false);
  assert.equal(guardarPreferencias(bloqueado, preferenciasPorDefecto()).ok, false);
  assert.equal(cargarPreferencias(null).ok, false);
  assert.equal(guardarPreferencias(undefined, preferenciasPorDefecto()).ok, false);
});

// @spec REQ-12
test('REQ-12: un error inesperado no se silencia', () => {
  const roto = { getItem: () => { throw new TypeError('bug'); } };
  assert.throws(() => cargarPreferencias(roto), TypeError);
});
