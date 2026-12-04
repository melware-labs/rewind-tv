// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { horaCorta, programacionDesde, progresoPrograma } from '../src/domain/parrilla.js';
import { posicionEnDirecto } from '../src/domain/directo.js';

const lista = [{ id: 'a', duration: 100 }, { id: 'b', duration: 200 }, { id: 'c', duration: 50 }];
const seg = (s) => s * 1000;

// @spec REQ-22
test('REQ-22: la guía empieza por el programa en antena, con su hora real de inicio', () => {
  const guia = programacionDesde(lista, seg(250), 2);
  assert.equal(guia.length, 2);
  assert.equal(guia[0].video.id, 'b');
  assert.equal(guia[0].inicioMs, seg(100));
  assert.equal(guia[0].finMs, seg(300));
  assert.equal(guia[1].video.id, 'c');
  assert.equal(guia[1].inicioMs, seg(300));
});

// @spec REQ-22, REQ-14
test('REQ-22: la guía coincide con lo que emite la tele (REQ-14) y da la vuelta al ciclo', () => {
  const ahora = seg(1_000_123);
  const posicion = posicionEnDirecto(lista, ahora);
  const guia = programacionDesde(lista, ahora, 5);
  assert.equal(guia[0].video, lista[posicion.indice]);
  for (let i = 1; i < guia.length; i += 1) assert.equal(guia[i].inicioMs, guia[i - 1].finMs);
  assert.equal(guia[3].video, guia[0].video);
});

// @spec REQ-22
test('REQ-22: sin videos o con cantidad inválida la guía queda vacía', () => {
  assert.deepEqual(programacionDesde([], seg(10), 3), []);
  assert.deepEqual(programacionDesde(lista, seg(10), 0), []);
  assert.deepEqual(programacionDesde(lista, seg(10), 1.5), []);
});

// @spec REQ-22
test('REQ-22: el progreso va de 0 a 1 y no se sale del rango', () => {
  const programa = { inicioMs: seg(100), finMs: seg(300) };
  assert.equal(progresoPrograma(programa, seg(200)), 0.5);
  assert.equal(progresoPrograma(programa, seg(50)), 0);
  assert.equal(progresoPrograma(programa, seg(400)), 1);
  assert.equal(progresoPrograma({ inicioMs: 5, finMs: 5 }, 5), 0);
});

// @spec REQ-22
test('REQ-22: la hora se escribe con dos dígitos', () => {
  const ms = new Date(2026, 11, 3, 7, 5, 9).getTime();
  assert.equal(horaCorta(ms), '07:05');
  assert.equal(horaCorta(ms, true), '07:05:09');
});
