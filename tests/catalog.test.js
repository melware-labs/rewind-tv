// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarCatalogo } from '../src/domain/catalog.js';

const canales = [
  { numero: 1, nombre: 'Hits 90', tipo: 'musica', desde: 1990, hasta: 1999 },
  { numero: 2, nombre: 'Hits 2000', tipo: 'musica', desde: 2000, hasta: 2009 },
  { numero: 3, nombre: 'Marvel', tipo: 'fandom' },
  { numero: 8, nombre: 'Mi parrilla', tipo: 'parrilla' },
];
const video = (extra = {}) => ({ id: 'abcdefghijk', title: 'Canción', artist: 'Artista', year: 1999, channel: 1, kind: 'videoclip', duration: 200, ...extra });

// @spec REQ-09
test('REQ-09: un catálogo válido pasa entero', () => {
  const r = validarCatalogo({ channels: canales, videos: [video(), video({ id: 'bcdefghijkl', year: 2003, channel: 2 })] });
  assert.equal(r.ok, true);
  assert.equal(r.value.videos.length, 2);
  assert.equal(r.value.descartados.length, 0);
});

// @spec REQ-09
test('REQ-09: se descartan ID mal formado, canal inexistente y año fuera de rango', () => {
  const r = validarCatalogo({
    channels: canales,
    videos: [
      video({ id: 'corto' }),
      video({ id: 'bcdefghijkl', channel: 99 }),
      video({ id: 'cdefghijklm', year: 2005 }),
      video({ id: 'defghijklmn' }),
    ],
  });
  assert.equal(r.ok, true);
  assert.equal(r.value.videos.length, 1);
  assert.deepEqual(r.value.descartados.map((d) => d.indice), [0, 1, 2]);
});

// @spec REQ-09
test('REQ-09: campos vacíos, años absurdos y entradas no objeto se descartan', () => {
  const r = validarCatalogo({
    channels: canales,
    videos: [video({ title: '  ' }), video({ id: 'bcdefghijkl', artist: '' }), video({ id: 'cdefghijklm', year: 'x' }), null, 7],
  });
  assert.equal(r.value.videos.length, 0);
  assert.equal(r.value.descartados.length, 5);
});

// @spec REQ-09
test('REQ-09: no se aceptan IDs repetidos ni videos fijos en el canal de la parrilla', () => {
  const r = validarCatalogo({ channels: canales, videos: [video(), video(), video({ id: 'bcdefghijkl', channel: 8 })] });
  assert.equal(r.value.videos.length, 1);
  assert.equal(r.value.descartados.length, 2);
});

// @spec REQ-08
test('REQ-08: los textos se limpian de espacios', () => {
  const r = validarCatalogo({ channels: canales, videos: [video({ title: '  Hola  ' })] });
  assert.equal(r.value.videos[0].title, 'Hola');
});

// @spec REQ-09
test('REQ-09: formato roto devuelve error en vez de lanzar', () => {
  assert.equal(validarCatalogo(null).ok, false);
  assert.equal(validarCatalogo({}).ok, false);
  assert.equal(validarCatalogo({ channels: [], videos: [] }).ok, false);
  assert.equal(validarCatalogo({ channels: [{ numero: 1, nombre: '', tipo: 'musica' }], videos: [] }).ok, false);
});

// @spec REQ-02
test('REQ-02: números de canal repetidos o con rango invertido se descartan', () => {
  const r = validarCatalogo({
    channels: [canales[0], { numero: 1, nombre: 'Otro', tipo: 'musica' }, { numero: 5, nombre: 'X', tipo: 'musica', desde: 2009, hasta: 2000 }],
    videos: [],
  });
  assert.equal(r.value.canales.length, 1);
});

// @spec REQ-08, REQ-16
test('REQ-08, REQ-16: tipo, duración y nota se validan', () => {
  const r = validarCatalogo({
    channels: canales,
    videos: [
      video({ kind: 'otro' }),
      video({ id: 'bcdefghijkl', duration: 5 }),
      video({ id: 'cdefghijklm', duration: 90.5 }),
      video({ id: 'defghijklmn', nota: '  ' }),
      video({ id: 'efghijklmno', nota: 'x'.repeat(121) }),
      video({ id: 'fghijklmnop', nota: '  Suena en una serie.  ', kind: 'cancion' }),
    ],
  });
  assert.equal(r.value.videos.length, 1);
  assert.equal(r.value.videos[0].nota, 'Suena en una serie.');
  assert.equal(r.value.descartados.length, 5);
});

// @spec REQ-21
test('REQ-21: el álbum y la portada se conservan y solo se aceptan portadas de Apple Music', async () => {
  const { validarCatalogo } = await import('../src/domain/catalog.js');
  const canales = [{ numero: 1, nombre: 'Uno', tipo: 'musica' }];
  const base = { title: 'T', artist: 'A', year: 2000, channel: 1, kind: 'videoclip', duration: 200 };
  const buena = 'https://is1-ssl.mzstatic.com/image/thumb/Music/v4/aa/bb/x.jpg/300x300bb.jpg';
  assert.match('https://image.tmdb.org/t/p/w342/abc123.jpg', (await import('../src/domain/catalog.js')).PORTADA);
  const r = validarCatalogo({ channels: canales, videos: [
    { ...base, id: 'aaaaaaaaaaa', album: 'Disco', portada: buena },
    { ...base, id: 'bbbbbbbbbbb', portada: 'https://evil.example/x.jpg' },
    { ...base, id: 'ccccccccccc', portada: 'javascript:alert(1)' },
  ] });
  assert.equal(r.ok, true);
  assert.deepEqual(r.value.videos.map((v) => [v.id, v.album, v.portada]), [['aaaaaaaaaaa', 'Disco', buena]]);
  assert.equal(r.value.descartados.length, 2);
});

// @spec REQ-09
test('REQ-09: los videos de Internet Archive llevan ID "ia-" y un archivo mp4 con su item', () => {
  const ia = (extra = {}) => video({ id: 'ia-kenan-1', fuente: 'archive', archivo: 'kenan-y-kel/S01/01x01.mp4', channel: 3, kind: 'episodio', ...extra });
  const r = validarCatalogo({
    channels: canales,
    videos: [
      ia(),
      ia({ id: 'ia-sin-archivo', archivo: undefined }),
      ia({ id: 'ia-no-es-video', archivo: 'kenan-y-kel/S01/01x01.exe' }),
      ia({ id: 'ia-sube-carpeta', archivo: 'kenan-y-kel/../x.mp4' }),
      ia({ id: 'ia-sin-item', archivo: 'solo.mp4' }),
      ia({ id: 'abcdefghijk' }), // ID de YouTube con fuente archive
      video({ id: 'bcdefghijkl', archivo: 'kenan-y-kel/a.mp4' }), // YouTube con archivo
      ia({ id: 'ia-fuente-rara', fuente: 'vimeo' }),
    ],
  });
  assert.equal(r.ok, true);
  assert.deepEqual(r.value.videos.map((v) => v.id), ['ia-kenan-1']);
  assert.equal(r.value.videos[0].fuente, 'archive');
  assert.equal(r.value.videos[0].archivo, 'kenan-y-kel/S01/01x01.mp4');
  assert.equal(r.value.descartados.length, 7);
});

// @spec REQ-09
test('REQ-09: un video de YouTube sale del validador sin los campos de Internet Archive', () => {
  const r = validarCatalogo({ channels: canales, videos: [video()] });
  assert.equal('fuente' in r.value.videos[0], false);
  assert.equal('archivo' in r.value.videos[0], false);
});
