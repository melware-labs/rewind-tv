// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { duracionCiclo, posicionEnDirecto, siguienteEnDirecto } from '../src/domain/directo.js';
import { etiquetaTipo, textoModo, textoRotulo, MS_ROTULO } from '../src/domain/osd.js';
import { buscarVideos } from '../src/domain/search.js';
import { intercalarAnuncios, videosDelCanal } from '../src/domain/channels.js';

const lista = [{ duration: 100 }, { duration: 200 }, { duration: 50 }];
const seg = (s) => s * 1000;

test('REQ-14: la duración del ciclo es la suma de los videos', () => {
  assert.equal(duracionCiclo(lista), 350);
  assert.equal(duracionCiclo([]), 0);
});

test('REQ-14: la posición sale del reloj y entra a mitad de video', () => {
  assert.deepEqual(posicionEnDirecto(lista, seg(0)), { indice: 0, segundos: 0 });
  assert.deepEqual(posicionEnDirecto(lista, seg(99)), { indice: 0, segundos: 99 });
  assert.deepEqual(posicionEnDirecto(lista, seg(100)), { indice: 1, segundos: 0 });
  assert.deepEqual(posicionEnDirecto(lista, seg(250)), { indice: 1, segundos: 150 });
  assert.deepEqual(posicionEnDirecto(lista, seg(300)), { indice: 2, segundos: 0 });
});

test('REQ-14: al terminar el ciclo vuelve a empezar y dos espectadores ven lo mismo', () => {
  assert.deepEqual(posicionEnDirecto(lista, seg(350)), { indice: 0, segundos: 0 });
  assert.deepEqual(posicionEnDirecto(lista, seg(350 * 1000 + 120)), posicionEnDirecto(lista, seg(120)));
  assert.deepEqual(posicionEnDirecto(lista, 1_700_000_000_500), posicionEnDirecto(lista, 1_700_000_000_999));
});

test('REQ-14: sin videos o con una hora inválida no hay posición', () => {
  assert.equal(posicionEnDirecto([], seg(10)), null);
  assert.equal(posicionEnDirecto(lista, Number.NaN), null);
  assert.equal(posicionEnDirecto([{ duration: 0 }], seg(10)), null);
});

test('REQ-14: al terminar un video se usa el reloj o, si aún marca el mismo, el siguiente desde 0', () => {
  assert.deepEqual(siguienteEnDirecto(lista, 0, seg(100)), { indice: 1, segundos: 0 });
  assert.deepEqual(siguienteEnDirecto(lista, 0, seg(98)), { indice: 1, segundos: 0 });
  assert.deepEqual(siguienteEnDirecto(lista, 2, seg(340)), { indice: 0, segundos: 0 });
  assert.deepEqual(siguienteEnDirecto([], 0, seg(1)), { indice: 0, segundos: 0 });
});

const clip = { id: 'abcdefghijk', title: 'Running Up That Hill', artist: 'Kate Bush', year: 1985, channel: 4, kind: 'cancion', duration: 300, nota: 'Suena en la temporada 4 de Stranger Things.' };

test('REQ-15: el rótulo muestra artista, título, año, tipo y lo que viene después', () => {
  const t = textoRotulo(clip, { ...clip, title: 'Otro', artist: 'Alguien' });
  assert.equal(t.etiqueta, 'AHORA SUENA');
  assert.equal(t.artista, 'Kate Bush');
  assert.equal(t.titulo, 'Running Up That Hill');
  assert.equal(t.detalle, '1985 · CANCIÓN');
  assert.equal(t.continuacion, 'A CONTINUACIÓN: Alguien · Otro');
  assert.equal(textoRotulo(clip, null).continuacion, 'A CONTINUACIÓN: fin de la lista');
  assert.equal(MS_ROTULO, 8000);
});

test('REQ-16: la nota se ve en el rótulo y la búsqueda por la serie encuentra la canción', () => {
  assert.equal(textoRotulo(clip, null).nota, 'Suena en la temporada 4 de Stranger Things.');
  assert.equal(textoRotulo({ ...clip, nota: undefined }, null).nota, '');
  assert.equal(buscarVideos([clip], 'stranger things').length, 1);
  assert.equal(buscarVideos([clip], 'kate bush').length, 1);
});

test('REQ-14, REQ-15: etiquetas de tipo y de modo', () => {
  assert.equal(etiquetaTipo('videoclip'), 'VIDEOCLIP');
  assert.equal(etiquetaTipo('pelicula'), 'PELÍCULA');
  assert.equal(etiquetaTipo('raro'), '');
  assert.equal(textoModo(true), 'EN DIRECTO');
  assert.equal(textoModo(false), 'A LA CARTA');
});

const prog = (id, kind = 'episodio') => ({ id, title: id, artist: 'X', year: 2000, channel: 3, kind, duration: 100 });

test('REQ-18: los anuncios van después de cada programa y rotan', () => {
  const r = intercalarAnuncios([prog('a'), prog('b'), prog('c'), prog('t1', 'anuncio'), prog('t2', 'anuncio')]);
  assert.deepEqual(r.map((v) => v.id), ['a', 't1', 'b', 't2', 'c', 't1']);
});

test('REQ-18: sin anuncios solo hay programas, y sin programas solo anuncios', () => {
  assert.deepEqual(intercalarAnuncios([prog('a'), prog('b')]).map((v) => v.id), ['a', 'b']);
  assert.deepEqual(intercalarAnuncios([prog('t1', 'anuncio')]).map((v) => v.id), ['t1']);
  assert.deepEqual(intercalarAnuncios([]), []);
});

test('REQ-18: la programación del canal usa los anuncios y la parrilla no', () => {
  const canales = [{ numero: 3, nombre: 'M', tipo: 'fandom' }, { numero: 9, nombre: 'P', tipo: 'parrilla' }];
  const videos = [prog('a'), prog('t1', 'anuncio')];
  assert.deepEqual(videosDelCanal(canales, videos, 3, []).map((v) => v.id), ['a', 't1']);
  assert.deepEqual(videosDelCanal(canales, videos, 9, ['a']).map((v) => v.id), ['a']);
});

test('REQ-18: el rótulo de un anuncio dice EN BREVE y el buscador no lo encuentra', () => {
  const anuncio = prog('t1', 'anuncio');
  assert.equal(textoRotulo(anuncio, null).etiqueta, 'EN BREVE');
  assert.equal(textoRotulo(anuncio, null).detalle, '2000 · TRÁILER');
  assert.equal(textoRotulo(prog('a'), null).etiqueta, 'AHORA EN PANTALLA');
  assert.equal(buscarVideos([anuncio], 't1').length, 0);
  assert.equal(buscarVideos([prog('a')], 'a').length, 1);
});
