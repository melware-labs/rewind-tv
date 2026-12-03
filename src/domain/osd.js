// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/** Milisegundos que se muestra el OSD (REQ-04). */
export const MS_OSD = 3000;
/** Milisegundos de estática entre canales (REQ-07). */
export const MS_ESTATICA = 500;

const dosDigitos = (n) => String(n).padStart(2, '0');

/**
 * Primera línea del OSD: número y nombre del canal.
 * @spec REQ-04
 * @param {number} numero
 * @param {string} nombre
 * @returns {string}
 */
export function cabeceraCanal(numero, nombre) {
  return `CH ${dosDigitos(numero)}  ${String(nombre).toUpperCase()}`;
}

/**
 * Segunda línea del OSD: título y artista o serie.
 * @spec REQ-04
 * @param {{ title: string, artist: string }} video
 * @returns {string}
 */
export function lineaVideo(video) {
  return `${video.title} · ${video.artist}`;
}

/**
 * Sube o baja el volumen en pasos y lo mantiene entre 0 y 100.
 * @spec REQ-05
 * @param {number} actual
 * @param {number} delta
 * @returns {number}
 */
export function ajustarVolumen(actual, delta) {
  const base = Number.isFinite(actual) ? actual : 50;
  const paso = Number.isFinite(delta) ? delta : 0;
  return Math.min(100, Math.max(0, Math.round(base + paso)));
}

/**
 * Texto del OSD de volumen con barra de 10 bloques, o SILENCIO.
 * @spec REQ-05
 * @param {number} volumen
 * @param {boolean} silencio
 * @returns {string}
 */
export function textoVolumen(volumen, silencio) {
  const bloques = Math.min(10, Math.max(0, Math.round(volumen / 10)));
  return silencio ? 'SILENCIO' : `VOL ${'█'.repeat(bloques)}${'░'.repeat(10 - bloques)} ${volumen}`;
}

/**
 * Duración de la estática: 0 si el sistema pide reducir el movimiento.
 * @spec REQ-07
 * @param {boolean} reducirMovimiento
 * @param {number} ms
 * @returns {number}
 */
export function duracionEstatica(reducirMovimiento, ms = MS_ESTATICA) {
  return reducirMovimiento ? 0 : ms;
}
