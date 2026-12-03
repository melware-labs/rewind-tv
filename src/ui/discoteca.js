// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { categoriaDe, formatoDisco } from '../domain/formatos.js';
import { el } from './dom.js';

/** Portada original del catálogo o, si no hay, un rótulo con el artista o el título. */
export const imagen = (video, clase) => (video.portada
  ? el('img', { class: clase, src: video.portada, alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' })
  : el('span', { class: `${clase} portada-texto` }, categoriaDe(video.kind) === 'musica' ? video.artist : video.title));

/**
 * Carrusel de portadas de los módulos de la portada (Discoteca y Videoteca): tres fundas a la
 * vista y flechas que pasan de tres en tres. Al elegir una, se pone en la tele.
 * @spec REQ-21, REQ-22
 * @param {HTMLElement} contenedor Elemento .carrusel con su pista y sus flechas [data-paso].
 * @param {{ videos: import('../domain/catalog.js').Video[], reproducir: (v: import('../domain/catalog.js').Video) => void }} opciones
 * @returns {{ marcar: (id: string | null) => void }}
 */
export function crearCarrusel(contenedor, opciones) {
  const pista = contenedor.querySelector('.carrusel-pista');
  const flechas = [...contenedor.querySelectorAll('[data-paso]')];
  // Cada funda lleva debajo su etiqueta de estantería (artista), como en una tienda de discos.
  const fundas = opciones.videos.map((video) => el('li', {},
    el('button', {
      type: 'button', class: `funda funda-${formatoDisco(video)}`, 'data-id': video.id, onclick: () => opciones.reproducir(video),
      'aria-label': `Poner ${video.title} de ${video.artist} (${video.year})`, title: `${video.artist} · ${video.title}`,
    }, imagen(video, 'funda-portada')),
    el('span', { class: 'funda-etiqueta', 'aria-hidden': 'true' }, categoriaDe(video.kind) === 'musica' ? video.artist : video.title)));
  pista.replaceChildren(...fundas);

  const actualizarFlechas = () => {
    const fin = pista.scrollWidth - pista.clientWidth - 2;
    for (const f of flechas) f.disabled = Number(f.dataset.paso) < 0 ? pista.scrollLeft <= 2 : pista.scrollLeft >= fin;
  };
  for (const f of flechas) f.addEventListener('click', () => pista.scrollBy({ left: Number(f.dataset.paso) * pista.clientWidth, behavior: 'smooth' }));
  pista.addEventListener('scroll', actualizarFlechas, { passive: true });
  new ResizeObserver(actualizarFlechas).observe(pista);
  actualizarFlechas();

  function marcar(id) {
    for (const b of pista.querySelectorAll('.funda')) {
      if (b.dataset.id === id) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    }
  }
  return { marcar };
}

/**
 * Estantería de casetes, CDs o VHS con la portada original; al elegir uno se pone en la tele.
 * La usan la Discoteca (música) y la Videoteca (series y películas), cada una con sus estantes.
 * @spec REQ-21, REQ-22
 * @param {{ pestanas: HTMLElement, estante: HTMLElement }} refs
 * @param {{ estantes: { id: string, nombre: string, incluye: (v: import('../domain/catalog.js').Video) => boolean }[], videos: import('../domain/catalog.js').Video[], reproducir: (v: import('../domain/catalog.js').Video) => void }} opciones
 * @returns {{ marcar: (id: string | null) => void }}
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

  function caja(video) {
    const formato = formatoDisco(video);
    return el('li', {},
      el('button', {
        type: 'button', class: `disco disco-${formato}`, 'data-id': video.id, onclick: () => opciones.reproducir(video),
        'aria-label': `Poner ${video.title} de ${video.artist} (${video.year})`,
      },
      FORMAS[formato](video),
      el('span', { class: 'disco-titulo' }, video.title),
      el('span', { class: 'disco-artista' }, `${video.artist} · ${video.year}`)));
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
  return { marcar };
}
