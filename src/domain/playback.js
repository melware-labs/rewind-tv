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
  // Códigos propios: la API de YouTube no cargó y los fallos del <video> de Internet Archive
  'yt-api': { tipo: 'reproductor', mensaje: 'No se pudo cargar el reproductor de YouTube. Revisa tu conexión y abre la página con start.cmd, no con doble clic.' },
  'ia-red': { tipo: 'reproductor', mensaje: 'Se cortó la conexión con Internet Archive.' },
  'ia-formato': { tipo: 'reproductor', mensaje: 'Este video no se pudo decodificar.' },
  'ia-no-disponible': { tipo: 'no-disponible', mensaje: 'Internet Archive ya no tiene este video.' },
};

/**
 * Traduce un código de error del reproductor (de YouTube o propio) a un aviso para mostrar en la tele.
 * @spec REQ-13
 * @param {number | string} codigo
 * @returns {{ tipo: string, mensaje: string }}
 */
export function clasificarErrorReproductor(codigo) {
  return ERRORES[codigo] ?? { tipo: 'desconocido', mensaje: 'No se pudo reproducir este video.' };
}

/** Segundos que se muestra el aviso antes de pasar al siguiente video (REQ-13). */
export const SEGUNDOS_AVISO = 5;

/**
 * URL pública del video en YouTube. Solo con IDs válidos.
 * @spec REQ-13
 * @param {string} id
 * @returns {string | null}
 */
export function urlDeYouTube(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube.com/watch?v=${id}` : null;
}

/** Codifica cada tramo de "<item>/<ruta>" sin tocar las barras. */
const codificarRuta = (ruta) => ruta.split('/').map(encodeURIComponent).join('/');

/**
 * URL del archivo de video en Internet Archive, para el elemento <video>.
 * @param {string} archivo "<item>/<ruta del mp4>"
 * @returns {string}
 */
export function urlDeArchivo(archivo) {
  return `https://archive.org/download/${codificarRuta(archivo)}`;
}

/**
 * Enlace "Abrir en ..." de un video para el aviso de error (REQ-13): la ficha del item en Internet Archive
 * o el video en YouTube. Null si el video no tiene un enlace seguro.
 * @param {{ id: string, fuente?: string, archivo?: string }} video
 * @returns {{ url: string, texto: string } | null}
 */
export function enlaceDeVideo(video) {
  if (video.fuente === 'archive') {
    const item = typeof video.archivo === 'string' ? video.archivo.split('/')[0] : '';
    return item ? { url: `https://archive.org/details/${encodeURIComponent(item)}`, texto: 'Abrir en Internet Archive' } : null;
  }
  const url = urlDeYouTube(video.id);
  return url ? { url, texto: 'Abrir en YouTube' } : null;
}
