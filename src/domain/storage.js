// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { ok, err } from './result.js';

/** Se conserva la clave del nombre anterior (RetroZap) para no perder los favoritos ya guardados. */
export const CLAVE = 'retrozap:v1';
/** Un ID de YouTube (11 caracteres) o uno propio de Internet Archive ("ia-" y un texto corto). */
export const ID_VIDEO = /^(?:[A-Za-z0-9_-]{11}|ia-[a-z0-9-]{3,40})$/;
const MAX_FAVORITOS = 500;

/** @typedef {{ canal: number, volumen: number, favoritos: string[] }} Preferencias */

/** @returns {Preferencias} */
export function preferenciasPorDefecto() {
  return { canal: 1, volumen: 50, favoritos: [] };
}

/**
 * Limpia datos de origen no fiable (localStorage) y rellena con valores por defecto
 * lo que no sea válido. Nunca devuelve datos sin validar.
 * @spec REQ-12
 * @param {unknown} bruto
 * @returns {import('./result.js').Result<Preferencias>}
 */
export function sanitizarPreferencias(bruto) {
  if (bruto === null || typeof bruto !== 'object' || Array.isArray(bruto)) {
    return err('Las preferencias guardadas no tienen un formato válido');
  }
  const base = preferenciasPorDefecto();
  const datos = /** @type {Record<string, unknown>} */ (bruto);
  const canal = Number.isInteger(datos.canal) && datos.canal >= 1 ? datos.canal : base.canal;
  const volumen =
    Number.isFinite(datos.volumen) ? Math.min(100, Math.max(0, Math.round(datos.volumen))) : base.volumen;
  const favoritos = Array.isArray(datos.favoritos)
    ? [...new Set(datos.favoritos.filter((id) => typeof id === 'string' && ID_VIDEO.test(id)))].slice(0, MAX_FAVORITOS)
    : base.favoritos;
  return ok({ canal, volumen, favoritos });
}

function interpretar(texto) {
  let resultado;
  try {
    resultado = sanitizarPreferencias(JSON.parse(texto));
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    resultado = err('Las preferencias guardadas están dañadas');
  }
  return resultado;
}

/**
 * @spec REQ-12
 * @param {Pick<Storage, 'getItem'> | null | undefined} almacen
 * @returns {import('./result.js').Result<Preferencias>}
 */
export function cargarPreferencias(almacen) {
  if (!almacen) return err('Almacenamiento no disponible');
  let resultado;
  try {
    const texto = almacen.getItem(CLAVE);
    resultado = texto === null ? ok(preferenciasPorDefecto()) : interpretar(texto);
  } catch (e) {
    if (!(e instanceof DOMException)) throw e;
    resultado = err('No se pudo leer el almacenamiento');
  }
  return resultado;
}

/**
 * @spec REQ-12
 * @param {Pick<Storage, 'setItem'> | null | undefined} almacen
 * @param {unknown} preferencias
 * @returns {import('./result.js').Result<true>}
 */
export function guardarPreferencias(almacen, preferencias) {
  if (!almacen) return err('Almacenamiento no disponible');
  const limpias = sanitizarPreferencias(preferencias);
  if (!limpias.ok) return limpias;
  let resultado;
  try {
    almacen.setItem(CLAVE, JSON.stringify(limpias.value));
    resultado = ok(true);
  } catch (e) {
    if (!(e instanceof DOMException)) throw e;
    resultado = err('No se pudo guardar en el almacenamiento');
  }
  return resultado;
}
