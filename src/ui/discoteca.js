// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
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

  function caja(video) {
    const formato = formatoDisco(video);
    const portada = video.portada
      ? el('img', { class: 'portada', src: video.portada, alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' })
      : el('span', { class: 'portada portada-texto' }, video.artist);
    return el('li', {},
      el('button', {
        type: 'button', class: `disco disco-${formato}`, onclick: () => opciones.reproducir(video),
        'aria-label': `Poner ${video.title} de ${video.artist} (${video.year})`,
      },
      el('span', { class: 'estuche' }, portada),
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
