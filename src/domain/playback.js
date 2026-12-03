// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

const ERRORES = {
  2: { tipo: 'invalido', mensaje: 'El video tiene un identificador no válido.' },
  5: { tipo: 'reproductor', mensaje: 'El reproductor tuvo un problema con este video.' },
  100: { tipo: 'no-disponible', mensaje: 'El video fue eliminado o es privado.' },
  101: { tipo: 'no-incrustable', mensaje: 'El dueño del video no permite verlo aquí.' },
  150: { tipo: 'no-incrustable', mensaje: 'El dueño del video no permite verlo aquí.' },
};

/**
 * Traduce un código de error de YouTube a un aviso para mostrar en la tele.
 * @spec REQ-13
 * @param {number} codigo
 * @returns {{ tipo: string, mensaje: string }}
 */
export function clasificarErrorReproductor(codigo) {
  return ERRORES[codigo] ?? { tipo: 'desconocido', mensaje: 'No se pudo reproducir este video.' };
}

/** Segundos que se muestra el aviso antes de pasar al siguiente video (REQ-13). */
export const SEGUNDOS_AVISO = 5;

/**
 * URL pública del video para ofrecer "Abrir en YouTube". Solo con IDs válidos.
 * @spec REQ-13
 * @param {string} id
 * @returns {string | null}
 */
export function urlDeYouTube(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube.com/watch?v=${id}` : null;
}
