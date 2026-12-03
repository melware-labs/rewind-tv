// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { ID_VIDEO } from './storage.js';

/**
 * Añade o quita un favorito sin modificar la lista original.
 * @spec REQ-11
 * @param {string[]} favoritos
 * @param {string} id
 * @returns {string[]}
 */
export function alternarFavorito(favoritos, id) {
  if (typeof id !== 'string' || !ID_VIDEO.test(id)) return [...favoritos];
  return favoritos.includes(id) ? favoritos.filter((f) => f !== id) : [...favoritos, id];
}

/**
 * Mueve un video de la parrilla hacia arriba (-1) o hacia abajo (+1).
 * Si ya está en el extremo, la lista queda igual.
 * @spec REQ-11
 * @param {string[]} favoritos
 * @param {string} id
 * @param {number} delta
 * @returns {string[]}
 */
export function moverFavorito(favoritos, id, delta) {
  const origen = favoritos.indexOf(id);
  const destino = origen + delta;
  if (origen === -1 || (delta !== -1 && delta !== 1)) return [...favoritos];
  if (destino < 0 || destino >= favoritos.length) return [...favoritos];
  const copia = [...favoritos];
  [copia[origen], copia[destino]] = [copia[destino], copia[origen]];
  return copia;
}

/**
 * @spec REQ-11
 * @param {string[]} favoritos
 * @param {string} id
 * @returns {boolean}
 */
export function esFavorito(favoritos, id) {
  return favoritos.includes(id);
}
