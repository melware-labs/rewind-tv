// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/** Años de la fila bajo la pantalla (REQ-20). */
export const ANIOS = Array.from({ length: 20 }, (_, i) => 1990 + i);

/** Categorías que se pueden activar o desactivar (REQ-20). */
export const CATEGORIAS = [
  { id: 'musica', nombre: 'Música' },
  { id: 'series', nombre: 'Series' },
  { id: 'peliculas', nombre: 'Películas' },
];

const CATEGORIA_DE_TIPO = { videoclip: 'musica', cancion: 'musica', episodio: 'series', clip: 'series', pelicula: 'peliculas' };

/**
 * Categoría de un tipo de video, o null si no pertenece a ninguna (los anuncios).
 * @spec REQ-20
 * @param {string} kind
 * @returns {string | null}
 */
export function categoriaDe(kind) {
  return CATEGORIA_DE_TIPO[kind] ?? null;
}

/**
 * Videos de un año que pertenecen a las categorías activas, en el orden del catálogo.
 * @spec REQ-20
 * @param {import('./catalog.js').Video[]} videos
 * @param {number} anio
 * @param {string[]} categorias
 * @returns {import('./catalog.js').Video[]}
 */
export function videosDelAnio(videos, anio, categorias) {
  return videos.filter((v) => v.year === anio && categorias.includes(categoriaDe(v.kind) ?? ''));
}

/**
 * Cuántos videos hay de cada categoría.
 * @spec REQ-20
 * @param {import('./catalog.js').Video[]} videos
 * @returns {Record<string, number>}
 */
export function contarPorCategoria(videos) {
  const conteo = Object.fromEntries(CATEGORIAS.map((c) => [c.id, 0]));
  for (const v of videos) {
    const categoria = categoriaDe(v.kind);
    if (categoria) conteo[categoria] += 1;
  }
  return conteo;
}

/**
 * Años de la fila que tienen al menos un video con las categorías activas.
 * @spec REQ-20
 * @param {import('./catalog.js').Video[]} videos
 * @param {string[]} categorias
 * @returns {Set<number>}
 */
export function aniosConContenido(videos, categorias) {
  return new Set(ANIOS.filter((anio) => videosDelAnio(videos, anio, categorias).length > 0));
}

/**
 * Formato de la discoteca: VHS para series y películas, casete para la música de los 90 y CD para la de los 2000.
 * @spec REQ-21
 * @param {import('./catalog.js').Video} video
 * @returns {'vhs' | 'casete' | 'cd'}
 */
export function formatoDisco(video) {
  if (categoriaDe(video.kind) !== 'musica') return 'vhs';
  return video.year < 2000 ? 'casete' : 'cd';
}
