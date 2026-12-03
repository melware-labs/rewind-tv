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

test('REQ-02: hay 11 canales y el 11 es la parrilla', () => {
  const r = validarCatalogo(CATALOGO);
  assert.equal(r.value.canales.length, 11);
  assert.equal(r.value.canales[10].tipo, 'parrilla');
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
  for (const v of r.value.videos.filter((x) => x.channel <= 6)) assert.ok(v.year < 2010, v.title);
});

test('REQ-14: todos los videos tienen duración, necesaria para la emisión en directo', () => {
  const r = validarCatalogo(CATALOGO);
  for (const v of r.value.videos) assert.ok(Number.isInteger(v.duration) && v.duration >= 10, v.title);
});

test('REQ-16: los canales de fandom con canciones llevan nota y tienen tráilers como anuncios', () => {
  const r = validarCatalogo(CATALOGO);
  for (const n of [7, 8]) assert.ok(r.value.videos.some((v) => v.channel === n && v.kind === 'anuncio'), `canal ${n} sin anuncios`);
  const canciones = r.value.videos.filter((x) => x.kind === 'cancion');
  assert.ok(canciones.length >= 6);
  for (const v of canciones) assert.ok(v.nota, `falta la nota de ${v.title}`);
});

test('REQ-18: los tráilers solo van como anuncios en los canales 7 y 8', () => {
  const r = validarCatalogo(CATALOGO);
  for (const v of r.value.videos.filter((x) => x.kind === 'anuncio')) assert.ok(v.channel === 7 || v.channel === 8, v.title);
});

test('REQ-17: solo hay contenido completo, sin escenas ni recortes', () => {
  const r = validarCatalogo(CATALOGO);
  assert.equal(r.value.videos.filter((v) => v.kind === 'clip').length, 0);
  for (const v of r.value.videos.filter((x) => x.kind === 'episodio')) assert.ok(v.duration >= 17 * 60, v.title);
  for (const v of r.value.videos.filter((x) => x.kind === 'pelicula')) assert.ok(v.duration >= 60 * 60, v.title);
});

test('REQ-02: los canales tienen nombres únicos y los de música solo llevan videoclips', () => {
  const r = validarCatalogo(CATALOGO);
  const nombres = r.value.canales.map((c) => c.nombre);
  assert.equal(new Set(nombres).size, nombres.length);
  for (const v of r.value.videos.filter((x) => x.channel <= 6)) assert.equal(v.kind, 'videoclip', v.title);
});
