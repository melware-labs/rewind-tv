// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { CATALOGO } from '../src/data/catalog.js';

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');
const html = leer('index.html');
const css = leer('css/styles.css');
const archivosSrc = (dir) => readdirSync(new URL(`../${dir}`, import.meta.url)).map((f) => join(dir, f));
const todoElCodigo = [...archivosSrc('src'), ...archivosSrc('src/ui'), ...archivosSrc('src/domain')]
  .filter((f) => f.endsWith('.js'))
  .map(leer)
  .join('\n');

test('RNF-01: no hay dependencias de npm', () => {
  const paquete = JSON.parse(leer('package.json'));
  assert.equal(paquete.dependencies, undefined);
  assert.equal(paquete.devDependencies, undefined);
});

test('RNF-01: la página solo carga sus propios archivos (la API de YouTube se pide desde el código)', () => {
  const externos = [...html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(externos.filter((u) => !u.includes('youtube.com/watch')), []);
});

test('RNF-02: todos los botones tienen texto o nombre accesible, y la página declara idioma', () => {
  assert.match(html, /<html lang="es">/);
  const botones = [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
  assert.ok(botones.length >= 10);
  for (const [, atributos, contenido] of botones) {
    const tieneNombre = /aria-label="[^"]+"/.test(atributos) || contenido.replace(/<[^>]+>/g, '').trim().length > 0;
    assert.ok(tieneNombre, `botón sin nombre accesible: ${atributos}`);
  }
});

test('RNF-02: el foco del teclado es visible', () => {
  assert.match(css, /:focus-visible\s*\{[^}]*outline:\s*3px/);
});

test('RNF-03: viewport móvil, botones de al menos 44 px y diseño que se adapta', () => {
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
  assert.match(css, /\.pulsador\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /\.pestana\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /@media \(min-width: 900px\)/);
});

test('RNF-04: el reproductor usa el dominio sin cookies y no hay analítica', () => {
  assert.match(todoElCodigo, /youtube-nocookie\.com/);
  assert.doesNotMatch(html + todoElCodigo, /google-analytics|googletagmanager|gtag\(|fbq\(|hotjar/i);
  assert.doesNotMatch(todoElCodigo, /document\.cookie/);
});

test('RNF-05: no hay logotipos ni imágenes en la página', () => {
  assert.doesNotMatch(html, /<img\b|<picture\b|<svg\b/i);
  assert.doesNotMatch(css, /url\(/i);
  const archivos = readdirSync(new URL('../css', import.meta.url));
  assert.deepEqual(archivos.filter((f) => /\.(png|jpe?g|gif|svg|webp|ico)$/i.test(f)), []);
});

test('RNF-06: todo video del catálogo figura en la tabla de validación', () => {
  const tabla = leer('docs/CATALOGO.md');
  for (const v of CATALOGO.videos) assert.ok(tabla.includes(v.id), `${v.title} (${v.id}) no está en docs/CATALOGO.md`);
});

test('el texto del usuario nunca se inserta como HTML', () => {
  assert.doesNotMatch(todoElCodigo, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
});

test('RNF-05: las únicas imágenes son portadas del servidor de Apple Music y se piden sin referrer', () => {
  for (const v of CATALOGO.videos) {
    if (v.portada !== undefined) assert.match(v.portada, /^https:\/\/is[1-5]-ssl\.mzstatic\.com\/image\/thumb\//, `${v.title}: portada fuera de Apple Music`);
  }
  assert.match(leer('src/ui/discoteca.js'), /referrerpolicy: 'no-referrer'/);
});

test('REQ-19: la tele tiene POWER, CH, VOL, MUTE, MENU y FAV, y la guía es un diálogo', () => {
  for (const accion of ['energia', 'canal-mas', 'canal-menos', 'vol-mas', 'vol-menos', 'silencio', 'menu', 'favorito']) {
    assert.match(html, new RegExp(`data-accion="${accion}"`));
  }
  assert.match(html, /id="guia"[^>]*role="dialog"[^>]*aria-modal="true"/);
});
