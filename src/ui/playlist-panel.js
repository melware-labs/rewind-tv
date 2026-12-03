// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { el } from './dom.js';

/**
 * Panel de la parrilla: favoritos en orden, con subir, bajar y quitar.
 * @spec REQ-11
 * @param {{ lista: HTMLElement, vacio: HTMLElement }} refs
 * @param {{ obtener: () => import('../domain/catalog.js').Video[], reproducir: (indice: number) => void,
 *           mover: (id: string, delta: number) => void, quitar: (id: string) => void }} acciones
 */
export function crearPanelParrilla(refs, acciones) {
  const { lista, vacio } = refs;

  function pintar() {
    const clave = document.activeElement?.getAttribute?.('data-clave') ?? null;
    const videos = acciones.obtener();
    lista.replaceChildren();
    vacio.hidden = videos.length > 0;
    videos.forEach((video, indice) => {
      lista.append(
        el('li', { class: 'fila' },
          el('button', { type: 'button', class: 'fila-texto', onclick: () => acciones.reproducir(indice) },
            el('strong', {}, video.title),
            el('span', {}, `${video.artist} · ${video.year}`)),
          el('button', { type: 'button', class: 'mini', 'data-clave': `sube:${video.id}`, 'aria-label': `Subir: ${video.title}`, disabled: indice === 0, onclick: () => acciones.mover(video.id, -1) }, '\u25B2'),
          el('button', { type: 'button', class: 'mini', 'data-clave': `baja:${video.id}`, 'aria-label': `Bajar: ${video.title}`, disabled: indice === videos.length - 1, onclick: () => acciones.mover(video.id, 1) }, '\u25BC'),
          el('button', { type: 'button', class: 'mini', 'aria-label': `Quitar de la parrilla: ${video.title}`, onclick: () => acciones.quitar(video.id) }, '\u2715')));
    });
    if (clave) lista.querySelector(`[data-clave="${CSS.escape(clave)}"]`)?.focus();
  }

  return { refrescar: pintar };
}
