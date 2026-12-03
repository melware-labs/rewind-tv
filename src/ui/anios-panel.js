// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { ANIOS, CATEGORIAS } from '../domain/anios.js';
import { el } from './dom.js';

/**
 * Fila de años bajo la pantalla y casillas de categorías, como en las teles de MyRetroTVs.
 * @spec REQ-20
 * @param {{ anios: HTMLElement, categorias: HTMLElement }} refs
 * @param {{ conteo: Record<string, number>, activas: string[], elegirAnio: (anio: number) => void,
 *           cambiarCategorias: (activas: string[]) => void }} opciones
 */
export function crearSelectorAnios(refs, opciones) {
  const botones = ANIOS.map((anio) => el('button', {
    type: 'button', class: 'anio', 'aria-pressed': 'false', 'data-anio': anio,
    'aria-label': `Ver programación de ${anio}`, onclick: () => opciones.elegirAnio(anio),
  }, String(anio)));
  refs.anios.replaceChildren(...botones);

  const casillas = CATEGORIAS.map((c) => el('input', {
    type: 'checkbox', id: `cat-${c.id}`, value: c.id, checked: opciones.activas.includes(c.id),
    onchange: () => opciones.cambiarCategorias(casillas.filter((x) => x.checked).map((x) => x.value)),
  }));
  refs.categorias.replaceChildren(...CATEGORIAS.map((c, i) => el('label', { class: 'categoria', for: `cat-${c.id}` },
    casillas[i], el('span', {}, `${c.nombre} (${opciones.conteo[c.id] ?? 0})`))));

  /** Marca el año que se está viendo (o ninguno) y apaga los que no tienen nada. */
  function pintar(anioActual, conContenido) {
    for (const boton of botones) {
      const anio = Number(boton.dataset.anio);
      boton.setAttribute('aria-pressed', String(anio === anioActual));
      boton.disabled = !conContenido.has(anio);
    }
  }
  return { pintar };
}
