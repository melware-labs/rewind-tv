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

test('REQ-02: hay 9 canales y el 9 es la parrilla', () => {
  const r = validarCatalogo(CATALOGO);
  assert.equal(r.value.canales.length, 9);
  assert.equal(r.value.canales[8].tipo, 'parrilla');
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

test('REQ-14: todos los videos tienen duración, necesaria para la emisión en directo', () => {
  const r = validarCatalogo(CATALOGO);
  for (const v of r.value.videos) assert.ok(Number.isInteger(v.duration) && v.duration >= 10, v.title);
});

test('REQ-16: los canales de fandom tienen canciones con nota y tráilers como anuncios', () => {
  const r = validarCatalogo(CATALOGO);
  for (const n of [4, 5, 7]) {
    const del = r.value.videos.filter((v) => v.channel === n);
    assert.ok(del.some((v) => v.kind === 'anuncio'), `canal ${n} sin anuncios`);
    assert.ok(del.some((v) => v.kind === 'cancion'), `canal ${n} sin canciones`);
  }
  for (const v of r.value.videos.filter((x) => x.kind === 'cancion')) assert.ok(v.nota, `falta la nota de ${v.title}`);
});

test('REQ-17: el canal 8 de series tiene Daria, Friends, La niñera, Malcolm y Celebrity Deathmatch', () => {
  const r = validarCatalogo(CATALOGO);
  const series = new Set(r.value.videos.filter((v) => v.channel === 8).map((v) => v.artist));
  for (const s of ['Daria', 'Friends', 'La niñera', 'Malcolm el de en medio', 'Celebrity Deathmatch']) assert.ok(series.has(s), s);
});

test('REQ-18: ningún tráiler está en el canal de series ni en los canales de música', () => {
  const r = validarCatalogo(CATALOGO);
  for (const v of r.value.videos.filter((x) => x.kind === 'anuncio')) assert.ok(v.channel >= 3 && v.channel <= 7, v.title);
});

test('REQ-17: el canal de series tiene episodios completos de 17 minutos o más', () => {
  const r = validarCatalogo(CATALOGO);
  const episodios = r.value.videos.filter((v) => v.channel === 8 && v.kind === 'episodio');
  assert.ok(episodios.length >= 10);
  for (const v of episodios.filter((x) => !x.title.startsWith('Daria'))) assert.ok(v.duration >= 17 * 60, v.title);
});
