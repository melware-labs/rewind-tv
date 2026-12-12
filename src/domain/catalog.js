// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { ok, err } from './result.js';
import { ID_VIDEO } from './storage.js';

const TIPOS = ['musica', 'fandom', 'parrilla'];
/** Tipos de video (REQ-08). */
export const KINDS = ['videoclip', 'cancion', 'anuncio', 'clip', 'episodio', 'pelicula'];
const DURACION_MIN = 10;
const DURACION_MAX = 7200;
const NOTA_MAX = 120;
/** Las portadas solo pueden venir del servidor de imágenes de Apple Music o del de TMDB (REQ-21, RNF-05). */
export const PORTADA = /^https:\/\/(?:is[1-5]-ssl\.mzstatic\.com\/image\/thumb\/[A-Za-z0-9/._%-]+\.(?:jpg|png|webp)|image\.tmdb\.org\/t\/p\/w(?:185|342|500)\/[A-Za-z0-9_-]+\.(?:jpg|png))$/;

/** Un video de Internet Archive se identifica por "<item>/<ruta del archivo>"; el item solo lleva letras, números y . _ - */
export const ARCHIVO = /^[A-Za-z0-9][A-Za-z0-9._-]*\/[^\?#\x00-\x1f]+\.(?:mp4|webm|ogv)$/;
const FUENTES = ['youtube', 'archive'];

/**
 * @typedef {{ numero: number, nombre: string, tipo: 'musica' | 'fandom' | 'parrilla', desde?: number, hasta?: number }} Canal
 * @typedef {'videoclip' | 'cancion' | 'anuncio' | 'clip' | 'episodio' | 'pelicula'} Kind
 * @typedef {{ id: string, fuente?: 'youtube' | 'archive', archivo?: string, title: string, artist: string, year: number, channel: number, kind: Kind, duration: number, nota?: string, album?: string, portada?: string }} Video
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
  if (v.fuente !== undefined && !FUENTES.includes(v.fuente)) return 'fuente no válida';
  if (v.fuente === 'archive') {
    if (!v.id.startsWith('ia-')) return 'ID de Internet Archive mal formado';
    if (typeof v.archivo !== 'string' || !ARCHIVO.test(v.archivo) || v.archivo.split('/').includes('..')) return 'archivo de Internet Archive no válido';
  } else if (!/^[A-Za-z0-9_-]{11}$/.test(v.id) || v.archivo !== undefined) {
    return 'ID de video mal formado';
  }
  if (!esTextoNoVacio(v.title) || !esTextoNoVacio(v.artist)) return 'título o artista vacío';
  if (!Number.isInteger(v.year) || v.year < 1900 || v.year > 2100) return 'año no válido';
  if (!KINDS.includes(v.kind)) return 'tipo no válido';
  if (!Number.isInteger(v.duration) || v.duration < DURACION_MIN || v.duration > DURACION_MAX) return 'duración no válida';
  if (v.nota !== undefined && (!esTextoNoVacio(v.nota) || v.nota.trim().length > NOTA_MAX)) return 'nota no válida';
  if (v.album !== undefined && (!esTextoNoVacio(v.album) || v.album.trim().length > NOTA_MAX)) return 'álbum no válido';
  if (v.portada !== undefined && (typeof v.portada !== 'string' || !PORTADA.test(v.portada))) return 'portada no válida';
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
 * @spec REQ-08, REQ-09, REQ-16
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
      const limpio = { id: v.id, title: v.title.trim(), artist: v.artist.trim(), year: v.year, channel: v.channel, kind: v.kind, duration: v.duration };
      const extras = {
        ...(v.fuente === 'archive' ? { fuente: 'archive', archivo: v.archivo } : {}),
        ...(v.nota === undefined ? {} : { nota: v.nota.trim() }),
        ...(v.album === undefined ? {} : { album: v.album.trim() }),
        ...(v.portada === undefined ? {} : { portada: v.portada }),
      };
      videos.push({ ...limpio, ...extras });
    } else {
      descartados.push({ indice, motivo });
    }
  });
  return ok({ canales, videos, descartados });
}
