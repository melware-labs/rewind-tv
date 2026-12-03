// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGO } from '../src/data/catalog.js';
import { validarCatalogo } from '../src/domain/catalog.js';

test('REQ-08, REQ-09: el catálogo real es válido y no descarta ninguna entrada', () => {
  const r = validarCatalogo(CATALOGO);
  assert.equal(r.ok, true);
  assert.deepEqual(r.value.descartados, []);
});

test('REQ-02: hay 8 canales y el 8 es la parrilla', () => {
  const r = validarCatalogo(CATALOGO);
  assert.equal(r.value.canales.length, 8);
  assert.equal(r.value.canales[7].tipo, 'parrilla');
});

test('REQ-02: cada canal con programación fija tiene al menos un video', () => {
  const r = validarCatalogo(CATALOGO);
  for (const canal of r.value.canales.filter((c) => c.tipo !== 'parrilla')) {
    const n = r.value.videos.filter((v) => v.channel === canal.numero).length;
    assert.ok(n >= 1, `el canal ${canal.numero} (${canal.nombre}) no tiene videos`);
  }
});

test('REQ-08: los videoclips son de antes de 2010', () => {
  const r = validarCatalogo(CATALOGO);
  for (const v of r.value.videos.filter((x) => x.channel <= 2)) assert.ok(v.year < 2010, v.title);
});
