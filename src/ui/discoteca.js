// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { categoriaDe, formatoDisco } from '../domain/formatos.js';
import { el } from './dom.js';
import { pixelar } from './pixel.js';

/** Lado de las portadas en píxeles de arte: grano de pixel art, pero con detalle y color suficientes para reconocerlas. */
const LADO_PORTADA = 72;

/** Portada original del catálogo o, si no hay, un rótulo con el artista o el título. */
export const imagen = (video, clase) => (video.portada
  ? el('img', { class: clase, crossorigin: 'anonymous', src: video.portada, alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' })
  : el('span', { class: `${clase} portada-texto` }, categoriaDe(video.kind) === 'musica' ? video.artist : video.title));

/**
 * Encuadre de una portada que llena un hueco de otra forma: busca la franja con más detalle (bordes entre
 * píxeles: caras, letras, figuras) y coloca ahí el recorte con object-position. A lo alto se favorece un poco
 * la parte de arriba, donde suelen ir las caras y los títulos.
 * @param {HTMLCanvasElement} lienzo
 */
export function enfocar(lienzo) {
  const w = lienzo.clientWidth;
  const h = lienzo.clientHeight;
  const W = lienzo.width;
  const H = lienzo.height;
  if (!w || !h || !W || !H) return;
  let datos;
  try { datos = lienzo.getContext('2d').getImageData(0, 0, W, H).data; } catch { return; }
  const luz = (i) => datos[i] * 0.3 + datos[i + 1] * 0.59 + datos[i + 2] * 0.11;
  const filas = new Float32Array(H);
  const columnas = new Float32Array(W);
  for (let y = 1; y < H; y += 1) {
    for (let x = 1; x < W; x += 1) {
      const i = (y * W + x) * 4;
      const borde = Math.abs(luz(i) - luz(i - 4)) + Math.abs(luz(i) - luz(i - W * 4));
      filas[y] += borde;
      columnas[x] += borde;
    }
  }
  /** Inicio de la ventana de tamaño n con más detalle; sesgo > 0 favorece el principio. */
  const mejorVentana = (perfil, n, sesgo) => {
    let suma = 0;
    for (let k = 0; k < n; k += 1) suma += perfil[k];
    const total = perfil.reduce((a, b) => a + b, 0) || 1;
    let mejor = 0;
    let mejorNota = -Infinity;
    for (let s = 0; s + n <= perfil.length; s += 1) {
      if (s > 0) suma += perfil[s + n - 1] - perfil[s - 1];
      const nota = suma / total - sesgo * (s / perfil.length);
      if (nota > mejorNota) { mejorNota = nota; mejor = s; }
    }
    return mejor;
  };
  const caja = w / h;
  if (W / H > caja + 0.01) {
    const n = Math.max(1, Math.round(H * caja));
    const s = mejorVentana(columnas, n, 0);
    lienzo.style.objectPosition = `${W > n ? (s / (W - n)) * 100 : 50}% 50%`;
  } else if (W / H < caja - 0.01) {
    const n = Math.max(1, Math.round(W / caja));
    const s = mejorVentana(filas, n, 0.15);
    lienzo.style.objectPosition = `50% ${H > n ? (s / (H - n)) * 100 : 50}%`;
  }
}

/**
 * Estantería de casetes, CDs o VHS con la portada original; al elegir uno se pone en la tele.
 * La usan la Discoteca (música) y la Videoteca (series y películas), cada una con sus estantes.
 * @spec REQ-21, REQ-22
 * @param {{ pestanas: HTMLElement, estante: HTMLElement }} refs
 * La portada se pasa a pixel art con la paleta de la sala en cuanto carga. Si hay un aparato en la
 * sección (meter), la caja vuela hasta él antes de sonar.
 * @param {{ estantes: { id: string, nombre: string, incluye: (v: import('../domain/catalog.js').Video) => boolean }[], videos: import('../domain/catalog.js').Video[], reproducir: (v: import('../domain/catalog.js').Video) => void, meter?: (boton: HTMLElement, listo: () => void) => void }} opciones
 * @returns {{ marcar: (id: string | null) => void, alAzar: () => void }}
 */
export function crearDiscoteca(refs, opciones) {
  let actual = opciones.estantes[0].id;
  let enTele = null;

  const pestanas = opciones.estantes.map((e) => el('button', {
    type: 'button', class: 'pestana', role: 'tab', 'aria-selected': 'false', 'data-estante': e.id,
    onclick: () => { actual = e.id; pintar(); },
  }, e.nombre));
  refs.pestanas.replaceChildren(...pestanas);

  /** CD: caja de plástico transparente con la portada; al pasar el cursor sale el disco holográfico y gira. */
  const cd = (video) => el('span', { class: 'estuche' },
    el('span', { class: 'cd' }, imagen(video, 'cd-etiqueta'), el('span', { class: 'cd-brillo' })),
    el('span', { class: 'caja-cd' }, imagen(video, 'portada'), el('span', { class: 'caja-bisagra' }), el('span', { class: 'caja-reflejo' })));

  /** Casete: carcasa con la portada en la etiqueta, ventana y dos ruedas que giran al pasar el cursor. */
  const casete = (video) => el('span', { class: 'estuche' },
    el('span', { class: 'casete' },
      imagen(video, 'casete-etiqueta'),
      el('span', { class: 'casete-ventana' }, el('i', { class: 'rueda' }), el('i', { class: 'rueda' })),
      el('span', { class: 'casete-tornillos' })));

  /** VHS: funda de videoclub con la portada al frente y la etiqueta de alquiler. */
  const vhs = (video) => el('span', { class: 'estuche' }, imagen(video, 'portada'), el('span', { class: 'vhs-lomo' }));

  const FORMAS = { cd, casete, vhs };

  /** Cambia la foto de la portada por su versión en pixel art (un lienzo con la misma clase). */
  function pixelarPortada(img) {
    const pasar = () => {
      const lienzo = el('canvas', { class: `${img.className} pixelada`, 'aria-hidden': 'true' });
      // con la forma original de la imagen; el recorte para llenar el hueco lo encuadra enfocar()
      pixelar(lienzo, img, LADO_PORTADA, img.naturalHeight / img.naturalWidth || 1, { paleta: false });
      img.replaceWith(lienzo);
      requestAnimationFrame(() => enfocar(lienzo));
    };
    if (img.complete && img.naturalWidth) pasar();
    else img.addEventListener('load', pasar, { once: true });
  }

  function caja(video) {
    const formato = formatoDisco(video);
    const elegir = (e) => {
      const boton = e.currentTarget;
      if (opciones.meter) opciones.meter(boton, () => opciones.reproducir(video));
      else opciones.reproducir(video);
    };
    const li = el('li', {},
      el('button', {
        type: 'button', class: `disco disco-${formato}`, 'data-id': video.id, onclick: elegir,
        'aria-label': `Poner ${video.title} de ${video.artist} (${video.year})`,
      },
      FORMAS[formato](video),
      el('span', { class: 'disco-titulo' }, video.title),
      el('span', { class: 'disco-artista' }, `${video.artist} · ${video.year}`)));
    for (const img of li.querySelectorAll('img')) pixelarPortada(img);
    return li;
  }

  /** Pone una caja al azar del estante visible (la usa el aparato de la sección). */
  function alAzar() {
    const botones = refs.estante.querySelectorAll('.disco');
    if (botones.length) botones[Math.floor(Math.random() * botones.length)].click();
  }

  function pintar() {
    for (const p of pestanas) p.setAttribute('aria-selected', String(p.dataset.estante === actual));
    const estante = opciones.estantes.find((e) => e.id === actual);
    const elegidos = opciones.videos.filter((v) => v.kind !== 'anuncio' && estante.incluye(v))
      .sort((a, b) => a.year - b.year || a.artist.localeCompare(b.artist));
    refs.estante.replaceChildren(...elegidos.map(caja));
    marcar(enTele);
  }

  /** Resalta el disco que está sonando en la tele, si está en el estante visible. */
  function marcar(id) {
    enTele = id;
    for (const b of refs.estante.querySelectorAll('.disco')) {
      if (b.dataset.id === id) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    }
  }

  pintar();
  return { marcar, alAzar };
}
