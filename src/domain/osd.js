// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/** Milisegundos que se muestra el OSD (REQ-04). */
export const MS_OSD = 3000;
/** Milisegundos que el número de canal tapa el centro de la pantalla, donde YouTube dibuja su botón de pausa. */
export const MS_CENTRO = 5000;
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

const FUENTES = { vhs: 'Cinta VHS', cd: 'Video CD', casete: 'Casete' };

/**
 * Nombre del aparato conectado a la entrada AV, como en las teles clásicas: lo que se elige en la
 * Discoteca o la Videoteca no se emite por un canal, se "mete" en el vídeo o el lector.
 * @spec REQ-04
 * @param {string} formato 'vhs', 'cd' o 'casete'
 * @returns {string}
 */
export function nombreFuente(formato) {
  return FUENTES[formato] ?? 'Vídeo';
}

/**
 * Primera línea del OSD cuando la tele está en la entrada AV.
 * @spec REQ-04
 * @param {string} formato
 * @returns {string}
 */
export function cabeceraFuente(formato) {
  return `AV  ${nombreFuente(formato).toUpperCase()}`;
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

/** Milisegundos que se muestra el rótulo al empezar un video (REQ-15). */
export const MS_ROTULO = 8000;

const ETIQUETA_TIPO = { videoclip: 'VIDEOCLIP', cancion: 'CANCIÓN', anuncio: 'TRÁILER', clip: 'ESCENA', episodio: 'EPISODIO', pelicula: 'PELÍCULA' };

/**
 * Etiqueta del tipo de video para el rótulo.
 * @spec REQ-15
 * @param {string} kind
 * @returns {string}
 */
export function etiquetaTipo(kind) {
  return ETIQUETA_TIPO[kind] ?? '';
}

/**
 * Texto del modo de emisión.
 * @spec REQ-14
 * @param {boolean} directo
 * @returns {string}
 */
export function textoModo(directo) {
  return directo ? 'EN DIRECTO' : 'A LA CARTA';
}

/**
 * Líneas del rótulo estilo canal de música.
 * @spec REQ-15, REQ-16
 * @param {import('./catalog.js').Video} video
 * @param {import('./catalog.js').Video | null} siguiente
 * @returns {{ etiqueta: string, artista: string, titulo: string, detalle: string, nota: string, continuacion: string }}
 */
export function textoRotulo(video, siguiente) {
  return {
    etiqueta: video.kind === 'anuncio' ? 'EN BREVE' : video.kind === 'episodio' || video.kind === 'clip' || video.kind === 'pelicula' ? 'AHORA EN PANTALLA' : 'AHORA SUENA',
    artista: video.artist,
    titulo: video.title,
    detalle: `${video.year} · ${etiquetaTipo(video.kind)}`,
    nota: video.nota ?? '',
    continuacion: siguiente ? `A CONTINUACIÓN: ${siguiente.artist} · ${siguiente.title}` : 'A CONTINUACIÓN: fin de la lista',
  };
}
