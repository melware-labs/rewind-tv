// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/**
 * Crea un elemento del DOM. El texto siempre se inserta como texto, nunca como HTML,
 * porque viene del catálogo, del buscador y del almacenamiento local.
 * @param {string} etiqueta
 * @param {Record<string, unknown>} atributos
 * @param {...(string | Node)} hijos
 * @returns {HTMLElement}
 */
export function el(etiqueta, atributos = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) {
    if (clave.startsWith('on') && typeof valor === 'function') {
      nodo.addEventListener(clave.slice(2), valor);
    } else if (valor === true) {
      nodo.setAttribute(clave, '');
    } else if (valor !== false && valor !== null && valor !== undefined) {
      nodo.setAttribute(clave, String(valor));
    }
  }
  nodo.append(...hijos);
  return nodo;
}
