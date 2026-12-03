// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/**
 * Siguiente canal con vuelta al principio.
 * @spec REQ-03
 * @param {number} actual
 * @param {number} total
 * @returns {number}
 */
export function canalSiguiente(actual, total) {
  if (!Number.isInteger(total) || total < 1) return 1;
  if (!Number.isInteger(actual) || actual < 1 || actual > total) return 1;
  return (actual % total) + 1;
}

/**
 * Canal anterior con vuelta al final.
 * @spec REQ-03
 * @param {number} actual
 * @param {number} total
 * @returns {number}
 */
export function canalAnterior(actual, total) {
  if (!Number.isInteger(total) || total < 1) return 1;
  if (!Number.isInteger(actual) || actual < 1 || actual > total) return total;
  return ((actual - 2 + total) % total) + 1;
}

/**
 * Interpreta los dígitos tecleados. Devuelve null si el canal no existe.
 * @spec REQ-03
 * @param {string} texto
 * @param {number} total
 * @returns {number | null}
 */
export function canalDesdeTexto(texto, total) {
  if (typeof texto !== 'string' || !/^\d{1,2}$/.test(texto)) return null;
  const numero = Number(texto);
  return numero >= 1 && numero <= total ? numero : null;
}

/**
 * Índice del siguiente video de un canal; al terminar el último vuelve al primero.
 * @spec REQ-06
 * @param {number} indice
 * @param {number} longitud
 * @returns {number}
 */
export function indiceSiguiente(indice, longitud) {
  if (!Number.isInteger(longitud) || longitud <= 0) return 0;
  if (!Number.isInteger(indice) || indice < 0) return 0;
  return (indice + 1) % longitud;
}

/**
 * Videos que emite un canal. El canal de la parrilla emite los favoritos, en su orden.
 * @spec REQ-02, REQ-11
 * @param {import('./catalog.js').Canal[]} canales
 * @param {import('./catalog.js').Video[]} videos
 * @param {number} numero
 * @param {string[]} favoritos
 * @returns {import('./catalog.js').Video[]}
 */
export function videosDelCanal(canales, videos, numero, favoritos) {
  const canal = canales.find((c) => c.numero === numero);
  if (!canal) return [];
  if (canal.tipo !== 'parrilla') return videos.filter((v) => v.channel === numero);
  const porId = new Map(videos.map((v) => [v.id, v]));
  return favoritos.map((id) => porId.get(id)).filter((v) => v !== undefined);
}
