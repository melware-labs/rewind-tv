// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/**
 * Pasa a minúsculas, quita acentos y espacios sobrantes.
 * @param {string} texto
 * @returns {string}
 */
export function normalizar(texto) {
  if (typeof texto !== 'string') return '';
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Busca por título, artista o serie, año y nota (así una canción se encuentra por la serie a la que está ligada). Todas las palabras deben aparecer.
 * @spec REQ-10, REQ-16, REQ-18
 * @param {import('./catalog.js').Video[]} videos
 * @param {string} consulta
 * @param {number} limite
 * @returns {import('./catalog.js').Video[]}
 */
export function buscarVideos(videos, consulta, limite = 50) {
  const palabras = normalizar(consulta).split(' ').filter(Boolean);
  if (palabras.length === 0) return [];
  return videos
    .filter((v) => {
      if (v.kind === 'anuncio') return false;
      const pajar = normalizar(`${v.title} ${v.artist} ${v.year} ${v.nota ?? ''}`);
      return palabras.every((p) => pajar.includes(p));
    })
    .slice(0, limite);
}
