// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { posicionEnDirecto } from './directo.js';

/**
 * Programación de un canal en directo a partir de una hora: el programa que está en antena
 * y los siguientes, con su hora de inicio y de fin. Sale del mismo reloj que la emisión
 * (REQ-14), así que la guía siempre coincide con lo que se ve en la tele.
 * @spec REQ-22
 * @param {{ duration: number }[]} videos Lista del canal en orden de emisión.
 * @param {number} ahoraMs Marca de tiempo en milisegundos.
 * @param {number} cantidad Cuántos programas devolver.
 * @returns {{ video: any, inicioMs: number, finMs: number }[]} Vacía si el canal no tiene videos.
 */
export function programacionDesde(videos, ahoraMs, cantidad) {
  const posicion = posicionEnDirecto(videos, ahoraMs);
  const programas = [];
  if (posicion !== null && Number.isInteger(cantidad) && cantidad > 0) {
    let inicio = Math.floor(ahoraMs / 1000) * 1000 - posicion.segundos * 1000;
    let indice = posicion.indice;
    for (let n = 0; n < cantidad; n += 1) {
      const video = videos[indice];
      const fin = inicio + video.duration * 1000;
      programas.push({ video, inicioMs: inicio, finMs: fin });
      inicio = fin;
      indice = (indice + 1) % videos.length;
    }
  }
  return programas;
}

/**
 * Cuánto lleva emitido un programa, de 0 a 1.
 * @spec REQ-22
 * @param {{ inicioMs: number, finMs: number }} programa
 * @param {number} ahoraMs
 * @returns {number}
 */
export function progresoPrograma(programa, ahoraMs) {
  const total = programa.finMs - programa.inicioMs;
  const avance = total > 0 ? (ahoraMs - programa.inicioMs) / total : 0;
  return Math.min(1, Math.max(0, avance));
}

/**
 * Hora en formato HH:MM (24 h) para la guía y el reloj.
 * @spec REQ-22
 * @param {number} ms
 * @param {boolean} [conSegundos]
 * @returns {string}
 */
export function horaCorta(ms, conSegundos = false) {
  const fecha = new Date(ms);
  const partes = [fecha.getHours(), fecha.getMinutes()];
  if (conSegundos) partes.push(fecha.getSeconds());
  return partes.map((n) => String(n).padStart(2, '0')).join(':');
}
