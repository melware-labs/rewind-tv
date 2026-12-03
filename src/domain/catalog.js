// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { ok, err } from './result.js';
import { ID_VIDEO } from './storage.js';

const TIPOS = ['musica', 'fandom', 'parrilla'];

/**
 * @typedef {{ numero: number, nombre: string, tipo: 'musica' | 'fandom' | 'parrilla', desde?: number, hasta?: number }} Canal
 * @typedef {{ id: string, title: string, artist: string, year: number, channel: number }} Video
 */

function esTextoNoVacio(valor) {
  return typeof valor === 'string' && valor.trim().length > 0;
}

function esCanalValido(c, vistos) {
  if (c === null || typeof c !== 'object') return false;
  if (!Number.isInteger(c.numero) || c.numero < 1 || vistos.has(c.numero)) return false;
  if (!esTextoNoVacio(c.nombre) || !TIPOS.includes(c.tipo)) return false;
  const tieneRango = c.desde !== undefined || c.hasta !== undefined;
  return !tieneRango || (Number.isInteger(c.desde) && Number.isInteger(c.hasta) && c.desde <= c.hasta);
}

function motivoDescarte(v, canales, idsVistos) {
  if (v === null || typeof v !== 'object') return 'entrada no válida';
  if (typeof v.id !== 'string' || !ID_VIDEO.test(v.id)) return 'ID de video mal formado';
  if (idsVistos.has(v.id)) return 'ID de video repetido';
  if (!esTextoNoVacio(v.title) || !esTextoNoVacio(v.artist)) return 'título o artista vacío';
  if (!Number.isInteger(v.year) || v.year < 1900 || v.year > 2100) return 'año no válido';
  const canal = canales.get(v.channel);
  if (!canal) return 'canal inexistente';
  if (canal.tipo === 'parrilla') return 'el canal de la parrilla no admite videos fijos';
  if (canal.desde !== undefined && (v.year < canal.desde || v.year > canal.hasta)) {
    return 'año fuera del rango del canal';
  }
  return null;
}

/**
 * Valida el catálogo: descarta las entradas inválidas (y dice cuáles) y conserva el resto.
 * @spec REQ-08, REQ-09
 * @param {unknown} bruto
 * @returns {import('./result.js').Result<{ canales: Canal[], videos: Video[], descartados: { indice: number, motivo: string }[] }>}
 */
export function validarCatalogo(bruto) {
  if (bruto === null || typeof bruto !== 'object') return err('Catálogo con formato inválido');
  if (!Array.isArray(bruto.channels) || !Array.isArray(bruto.videos)) return err('Catálogo con formato inválido');
  const canales = [];
  const numeros = new Set();
  for (const c of bruto.channels) {
    if (esCanalValido(c, numeros)) {
      numeros.add(c.numero);
      canales.push({ ...c, nombre: c.nombre.trim() });
    }
  }
  if (canales.length === 0) return err('El catálogo no tiene canales válidos');
  const porNumero = new Map(canales.map((c) => [c.numero, c]));
  const videos = [];
  const descartados = [];
  const ids = new Set();
  bruto.videos.forEach((v, indice) => {
    const motivo = motivoDescarte(v, porNumero, ids);
    if (motivo === null) {
      ids.add(v.id);
      videos.push({ id: v.id, title: v.title.trim(), artist: v.artist.trim(), year: v.year, channel: v.channel });
    } else {
      descartados.push({ indice, motivo });
    }
  });
  return ok({ canales, videos, descartados });
}
