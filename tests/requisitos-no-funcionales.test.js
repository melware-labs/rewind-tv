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

// @spec RNF-01
test('RNF-01: no hay dependencias de npm', () => {
  const paquete = JSON.parse(leer('package.json'));
  assert.equal(paquete.dependencies, undefined);
  assert.equal(paquete.devDependencies, undefined);
});

// @spec RNF-01
test('RNF-01: la página solo carga sus propios archivos (la API de YouTube se pide desde el código)', () => {
  const externos = [...html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(externos.filter((u) => !u.includes('youtube.com/watch')), []);
});

// @spec RNF-02
test('RNF-02: todos los botones tienen texto o nombre accesible, y la página declara idioma', () => {
  assert.match(html, /<html lang="es">/);
  const botones = [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
  assert.ok(botones.length >= 10);
  for (const [, atributos, contenido] of botones) {
    const tieneNombre = /aria-label="[^"]+"/.test(atributos) || contenido.replace(/<[^>]+>/g, '').trim().length > 0;
    assert.ok(tieneNombre, `botón sin nombre accesible: ${atributos}`);
  }
});

// @spec RNF-02
test('RNF-02: el foco del teclado es visible', () => {
  assert.match(css, /:focus-visible\s*\{[^}]*outline:\s*3px/);
});

// @spec RNF-03
test('RNF-03: viewport móvil, botones de al menos 44 px y diseño que se adapta', () => {
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
  assert.match(css, /\.pulsador\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /\.pestana\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /@media \(min-width: 900px\)/);
});

// @spec RNF-03
test('RNF-03: el panel de mandos del teléfono trae todas las acciones y botones de al menos 44 px', () => {
  const panel = html.match(/<div class="mandos-movil"[\s\S]*?\r?\n    <\/div>\r?\n  <\/section>/)?.[0] ?? '';
  const acciones = [...panel.matchAll(/data-accion="([a-z-]+)"/g)].map((m) => m[1]);
  for (const a of ['energia', 'canal-mas', 'canal-menos', 'vol-mas', 'vol-menos', 'silencio', 'directo', 'rotulo', 'favorito', 'pausa', 'pantalla']) {
    assert.ok(acciones.includes(a), 'falta la acción ' + a + ' en el panel del teléfono');
  }
  assert.match(css, /\.mando\s*\{[^}]*min-height:\s*(4[4-9]|[5-9]\d)px/);
  assert.match(css, /\.mandos-movil\s*\{\s*display:\s*none/);
});

// @spec RNF-04
test('RNF-04: el reproductor usa el dominio sin cookies y no hay analítica', () => {
  assert.match(todoElCodigo, /youtube-nocookie\.com/);
  assert.doesNotMatch(html + todoElCodigo, /google-analytics|googletagmanager|gtag\(|fbq\(|hotjar/i);
  assert.doesNotMatch(todoElCodigo, /document\.cookie/);
});

// @spec RNF-05
test('RNF-05: sin logotipos ajenos; las únicas imágenes propias son la tele y el escritorio en pixel art', () => {
  assert.doesNotMatch(html, /<img\b|<picture\b/i);
  // El CSS solo enlaza las imágenes propias de css/img y fuentes alojadas en el proyecto (css/fonts/*.woff2)
  const enlaces = [...css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)].map((m) => m[1]);
  const imagenes = enlaces.filter((u) => u.startsWith('img/'));
  const fuentes = enlaces.filter((u) => u.startsWith('fonts/'));
  assert.ok(imagenes.length > 0);
  for (const u of enlaces) assert.match(u, /^(img\/[a-z0-9-]+\.webp|fonts\/[a-z0-9-]+\.woff2)$/, `recurso no permitido en el CSS: ${u}`);
  // css/ no tiene imágenes sueltas y css/img solo tiene la tele y las piezas del escritorio en webp, sin nombres de marca
  const sueltas = readdirSync(new URL('../css', import.meta.url)).filter((f) => /\.(png|jpe?g|gif|svg|webp|avif|ico)$/i.test(f));
  assert.deepEqual(sueltas, []);
  const propias = readdirSync(new URL('../css/img', import.meta.url));
  assert.deepEqual(propias, ['cintas.webp', 'radio.webp', 'sala.webp', 'sprite-antena.webp', 'sprite-gata.webp', 'sprite-lava.webp', 'sprite-pie.webp', 'sprite-planta.webp', 'sprite-radiograbador.webp', 'sprite-remoto.webp', 'sprite-tocadiscos.webp', 'sprite-video.webp', 'tele.webp']);
  for (const u of imagenes) assert.ok(propias.includes(u.slice(4)), `no existe css/${u}`);
  // css/fonts: solo woff2, con su licencia libre al lado
  const archivosFuentes = readdirSync(new URL('../css/fonts', import.meta.url));
  for (const f of archivosFuentes) assert.match(f, /\.woff2$|^(OFL|LICENSE)-[A-Za-z]+\.txt$/, `archivo no permitido en css/fonts: ${f}`);
  for (const u of fuentes) assert.ok(archivosFuentes.includes(u.slice(6)), `no existe css/${u}`);
  assert.ok(archivosFuentes.some((f) => f.endsWith('.txt')), 'faltan las licencias de las fuentes');
});

// @spec RNF-06
test('RNF-06: todo video del catálogo figura en la tabla de validación', () => {
  const tabla = leer('docs/CATALOGO.md');
  for (const v of CATALOGO.videos) assert.ok(tabla.includes(v.id), `${v.title} (${v.id}) no está en docs/CATALOGO.md`);
});

test('el texto del usuario nunca se inserta como HTML', () => {
  assert.doesNotMatch(todoElCodigo, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
});

// @spec RNF-05
test('RNF-05: las únicas imágenes son portadas de Apple Music o TMDB y se piden sin referrer', () => {
  for (const v of CATALOGO.videos) {
    if (v.portada !== undefined) assert.match(v.portada, /^https:\/\/(?:is[1-5]-ssl\.mzstatic\.com\/image\/thumb\/|image\.tmdb\.org\/t\/p\/w\d+\/)/, `${v.title}: portada fuera de Apple Music o TMDB`);
  }
  assert.match(leer('src/ui/discoteca.js'), /referrerpolicy: 'no-referrer'/);
});

// @spec REQ-19
test('REQ-19: la tele tiene POWER, CH, VOL, MUTE, MENU y FAV, y la guía es un diálogo', () => {
  for (const accion of ['energia', 'canal-mas', 'canal-menos', 'vol-mas', 'vol-menos', 'silencio', 'menu', 'favorito']) {
    assert.match(html, new RegExp(`data-accion="${accion}"`));
  }
  assert.match(html, /id="guia"[^>]*role="dialog"[^>]*aria-modal="true"/);
});

// @spec REQ-22
test('REQ-22: menú de secciones en la pantalla, ON AIR, reloj, consola, perilla de canales y PLAY en la tele', () => {
  for (const id of ['inicio', 'discoteca', 'videoteca', 'programacion', 'canales']) {
    assert.match(html, new RegExp(`id="${id}"`));
    assert.match(html, new RegExp(`href="#${id}"`));
  }
  for (const id of ['on-air', 'reloj', 'consola-canal', 'consola-ahora', 'consola-sigue', 'guia-lista', 'canales-lista']) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /id="perilla-canal"[^>]*role="slider"/);
  assert.match(html, /data-accion="pantalla"[^>]*aria-controls="menu-tele"/);
  assert.match(html, /<nav class="menu-tele" id="menu-tele"/);
  assert.doesNotMatch(html, /<header/);
  assert.match(html, /data-accion="pausa"/);
});
