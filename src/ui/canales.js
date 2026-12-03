// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { programacionDesde } from '../domain/parrilla.js';
import { imagen } from './discoteca.js';
import { el } from './dom.js';

/** Etiqueta del tipo de canal, con la década si es de música. */
export function etiquetaCanal(canal) {
  if (canal.tipo === 'parrilla') return 'Tus favoritos';
  if (canal.tipo === 'fandom') return 'Fandom';
  return `Años ${String(canal.desde).slice(2)}`;
}

/**
 * Selector de canales: una botonera de presintonías, como las teclas de canal de una tele vieja.
 * Cada tecla dice qué suena ahora en ese canal; elegir una enciende la tele si hace falta.
 * Si se le da una pared de monitores, cada monitor muestra lo que emite otro canal en directo
 * (los siguientes al que está en la tele) y al tocarlo se sintoniza.
 * @spec REQ-22
 * @param {{ lista: HTMLElement, monitores?: HTMLElement }} refs
 * @param {{ canales: { numero: number, nombre: string, tipo: string, desde?: number }[], listaDe: (n: number) => any[], sintonizar: (n: number) => void }} opciones
 * @returns {{ actualizar: (canalActual: number, encendida: boolean) => void }}
 */
export function crearCanales(refs, opciones) {
  const teclas = opciones.canales.map((canal) => {
    const ahora = el('span', { class: 'tecla-ahora' });
    const boton = el('button', { type: 'button', class: `tecla-canal tecla-${canal.tipo}`, onclick: () => opciones.sintonizar(canal.numero) },
      el('span', { class: 'tecla-numero' }, String(canal.numero).padStart(2, '0')),
      el('span', { class: 'tecla-tipo' }, etiquetaCanal(canal)),
      el('span', { class: 'tecla-nombre' }, canal.nombre),
      ahora);
    return { canal, boton, ahora, li: el('li', {}, boton) };
  });
  refs.lista.replaceChildren(...teclas.map((t) => t.li));

  const enDirecto = opciones.canales.filter((c) => c.tipo !== 'parrilla');
  const monitores = refs.monitores ? Array.from({ length: Math.min(4, enDirecto.length - 1) }, () => {
    const pantalla = el('span', { class: 'monitor-pantalla' });
    const rotulo = el('span', { class: 'monitor-canal' });
    const boton = el('button', { type: 'button', class: 'monitor' }, pantalla, rotulo);
    boton.addEventListener('click', () => opciones.sintonizar(Number(boton.dataset.canal)));
    return { boton, pantalla, rotulo, id: null, li: el('li', {}, boton) };
  }) : [];
  if (refs.monitores) refs.monitores.replaceChildren(...monitores.map((m) => m.li));

  /** Los monitores enseñan los canales en directo que siguen al actual, en orden y dando la vuelta. */
  function pintarMonitores(canalActual, momento) {
    const desde = Math.max(0, enDirecto.findIndex((c) => c.numero >= canalActual));
    const otros = [...enDirecto.slice(desde), ...enDirecto.slice(0, desde)].filter((c) => c.numero !== canalActual);
    monitores.forEach((m, i) => {
      const canal = otros[i];
      const [actual] = programacionDesde(opciones.listaDe(canal.numero), momento, 1);
      const video = actual?.video;
      m.boton.dataset.canal = String(canal.numero);
      m.rotulo.textContent = `CH ${String(canal.numero).padStart(2, '0')}`;
      if ((video?.id ?? null) !== m.id) {
        m.id = video?.id ?? null;
        m.pantalla.replaceChildren(...(video ? [imagen(video, 'monitor-imagen')] : []));
      }
      m.boton.setAttribute('aria-label', `Sintonizar el canal ${canal.numero}, ${canal.nombre}${video ? `. Ahora: ${video.artist}` : ''}`);
      m.boton.title = video ? `${canal.nombre} · ${video.artist}` : canal.nombre;
    });
  }

  function actualizar(canalActual, encendida) {
    const momento = Date.now();
    for (const { canal, boton, ahora } of teclas) {
      const lista = opciones.listaDe(canal.numero);
      const [actual] = canal.tipo === 'parrilla' ? [] : programacionDesde(lista, momento, 1);
      ahora.textContent = canal.tipo === 'parrilla'
        ? `${lista.length} ${lista.length === 1 ? 'video guardado' : 'videos guardados'}`
        : actual ? `Ahora: ${actual.video.artist}` : 'Sin programación';
      const activa = canal.numero === canalActual;
      boton.classList.toggle('en-aire', activa && encendida);
      if (activa) boton.setAttribute('aria-current', 'true');
      else boton.removeAttribute('aria-current');
      boton.setAttribute('aria-label', `Canal ${canal.numero}, ${canal.nombre}. ${ahora.textContent}`);
    }
    if (monitores.length > 0) pintarMonitores(canalActual, momento);
  }

  return { actualizar };
}
