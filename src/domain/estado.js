// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/**
 * Estado inicial de la tele: siempre apagada (REQ-01); el canal guardado se usa solo si existe.
 * @spec REQ-01, REQ-12, REQ-14, REQ-20
 * @param {{ canal: number, volumen: number, favoritos: string[] }} prefs
 * @param {number} totalCanales
 */
export function estadoInicial(prefs, totalCanales) {
  const canalValido = Number.isInteger(prefs.canal) && prefs.canal >= 1 && prefs.canal <= totalCanales;
  return {
    encendida: false,
    canal: canalValido ? prefs.canal : 1,
    indice: 0,
    directo: false,
    anio: null,
    categorias: ['musica', 'series', 'peliculas'],
    volumen: prefs.volumen,
    silencio: false,
    favoritos: [...prefs.favoritos],
  };
}
