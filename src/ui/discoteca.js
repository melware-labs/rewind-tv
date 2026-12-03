// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { formatoDisco } from '../domain/formatos.js';
import { el } from './dom.js';

const ESTANTES = [
  { id: 'casete', nombre: 'Casetes de los 90' },
  { id: 'cd', nombre: 'CDs de los 2000' },
  { id: 'vhs', nombre: 'VHS de series y pelis' },
];

/**
 * Discoteca: estantes de casetes, CDs y VHS con la portada original; al elegir uno se pone en la tele.
 * @spec REQ-21
 * @param {{ pestanas: HTMLElement, estante: HTMLElement }} refs
 * @param {{ videos: import('../domain/catalog.js').Video[], reproducir: (v: import('../domain/catalog.js').Video) => void }} opciones
 */
export function crearDiscoteca(refs, opciones) {
  let actual = 'casete';

  const pestanas = ESTANTES.map((e) => el('button', {
    type: 'button', class: 'pestana', role: 'tab', 'aria-selected': 'false', 'data-estante': e.id,
    onclick: () => { actual = e.id; pintar(); },
  }, e.nombre));
  refs.pestanas.replaceChildren(...pestanas);

  const imagen = (video, clase) => (video.portada
    ? el('img', { class: clase, src: video.portada, alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' })
    : el('span', { class: `${clase} portada-texto` }, video.artist));

  /** CD: el estuche es la portada y al pasar el cursor sale el disco holográfico, que gira. */
  const cd = (video) => el('span', { class: 'estuche' },
    el('span', { class: 'cd' }, imagen(video, 'cd-etiqueta'), el('span', { class: 'cd-brillo' })),
    imagen(video, 'portada'));

  /** Casete: carcasa con la portada en la etiqueta, ventana y dos ruedas que giran al pasar el cursor. */
  const casete = (video) => el('span', { class: 'estuche' },
    el('span', { class: 'casete' },
      imagen(video, 'casete-etiqueta'),
      el('span', { class: 'casete-ventana' }, el('i', { class: 'rueda' }), el('i', { class: 'rueda' })),
      el('span', { class: 'casete-tornillos' })));

  /** VHS: caja negra alta con la portada en el frente. */
  const vhs = (video) => el('span', { class: 'estuche' }, imagen(video, 'portada'));

  const FORMAS = { cd, casete, vhs };

  function caja(video) {
    const formato = formatoDisco(video);
    return el('li', {},
      el('button', {
        type: 'button', class: `disco disco-${formato}`, onclick: () => opciones.reproducir(video),
        'aria-label': `Poner ${video.title} de ${video.artist} (${video.year})`,
      },
      FORMAS[formato](video),
      el('span', { class: 'disco-titulo' }, video.title),
      el('span', { class: 'disco-artista' }, `${video.artist} · ${video.year}`)));
  }

  function pintar() {
    for (const p of pestanas) p.setAttribute('aria-selected', String(p.dataset.estante === actual));
    const elegidos = opciones.videos.filter((v) => v.kind !== 'anuncio' && formatoDisco(v) === actual)
      .sort((a, b) => a.year - b.year || a.artist.localeCompare(b.artist));
    refs.estante.replaceChildren(...elegidos.map(caja));
  }

  pintar();
}
