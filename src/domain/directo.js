// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/**
 * Suma de las duraciones (segundos) de una lista: lo que dura una vuelta del canal.
 * @spec REQ-14
 * @param {{ duration: number }[]} videos
 * @returns {number}
 */
export function duracionCiclo(videos) {
  return videos.reduce((suma, v) => suma + v.duration, 0);
}

/**
 * Qué video y en qué segundo está emitiendo un canal a una hora dada. Todos los
 * espectadores obtienen lo mismo porque solo depende del reloj.
 * @spec REQ-14
 * @param {{ duration: number }[]} videos
 * @param {number} ahoraMs Marca de tiempo en milisegundos (Date.now()).
 * @returns {{ indice: number, segundos: number } | null} null si el canal no tiene videos.
 */
export function posicionEnDirecto(videos, ahoraMs) {
  const ciclo = duracionCiclo(videos);
  if (videos.length === 0 || ciclo <= 0 || !Number.isFinite(ahoraMs)) return null;
  let restante = Math.floor(ahoraMs / 1000) % ciclo;
  for (let indice = 0; indice < videos.length; indice += 1) {
    if (restante < videos[indice].duration) return { indice, segundos: restante };
    restante -= videos[indice].duration;
  }
  return { indice: 0, segundos: 0 };
}

/**
 * Qué reproducir cuando termina un video de un canal en directo. Si el reloj ya apunta a
 * otro video se usa esa posición; si aún apunta al mismo (el video acabó unos instantes
 * antes de lo previsto) se pasa al siguiente desde el segundo 0.
 * @spec REQ-14
 * @param {{ duration: number }[]} videos
 * @param {number} indiceActual
 * @param {number} ahoraMs
 * @returns {{ indice: number, segundos: number }}
 */
export function siguienteEnDirecto(videos, indiceActual, ahoraMs) {
  const posicion = posicionEnDirecto(videos, ahoraMs);
  if (posicion !== null && posicion.indice !== indiceActual) return posicion;
  return { indice: videos.length === 0 ? 0 : (indiceActual + 1) % videos.length, segundos: 0 };
}
