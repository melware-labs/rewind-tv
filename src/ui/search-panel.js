// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { el } from './dom.js';

/**
 * Panel de búsqueda: filtra el catálogo mientras se escribe.
 * @spec REQ-10, REQ-11
 * @param {{ entrada: HTMLInputElement, formulario: HTMLFormElement, lista: HTMLElement, vacio: HTMLElement }} refs
 * @param {{ buscar: (texto: string) => import('../domain/catalog.js').Video[], nombreCanal: (n: number) => string,
 *           esFavorito: (id: string) => boolean, reproducir: (v: import('../domain/catalog.js').Video) => void,
 *           alternarFavorito: (id: string) => void }} acciones
 */
export function crearPanelBusqueda(refs, acciones) {
  const { entrada, formulario, lista, vacio } = refs;

  function pintar() {
    const clave = document.activeElement?.getAttribute?.('data-clave') ?? null;
    const texto = entrada.value;
    const resultados = acciones.buscar(texto);
    lista.replaceChildren();
    vacio.hidden = texto.trim() === '' || resultados.length > 0;
    for (const video of resultados) {
      const fav = acciones.esFavorito(video.id);
      lista.append(
        el('li', { class: 'fila' },
          el('button', { type: 'button', class: 'fila-texto', onclick: () => acciones.reproducir(video) },
            el('strong', {}, video.title),
            el('span', {}, `${video.artist} · ${video.year} · Canal ${video.channel}: ${acciones.nombreCanal(video.channel)}`),
            ...(video.nota ? [el('span', { class: 'nota' }, video.nota)] : [])),
          el('button', {
            type: 'button', class: 'mini fav', 'aria-pressed': String(fav), 'data-clave': `fav:${video.id}`,
            'aria-label': `${fav ? 'Quitar de' : 'Añadir a'} favoritos: ${video.title}`,
            onclick: () => acciones.alternarFavorito(video.id),
          }, '\u2605')));
    }
    if (clave) lista.querySelector(`[data-clave="${CSS.escape(clave)}"]`)?.focus();
  }

  entrada.addEventListener('input', pintar);
  formulario.addEventListener('submit', (e) => e.preventDefault());
  return { refrescar: pintar };
}
