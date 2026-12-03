// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

const CATEGORIA_DE_TIPO = { videoclip: 'musica', cancion: 'musica', episodio: 'series', clip: 'series', pelicula: 'peliculas' };

/**
 * Categoría de un tipo de video, o null si no pertenece a ninguna (los anuncios).
 * @spec REQ-21
 * @param {string} kind
 * @returns {string | null}
 */
export function categoriaDe(kind) {
  return CATEGORIA_DE_TIPO[kind] ?? null;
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
