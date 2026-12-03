// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { horaCorta, programacionDesde, progresoPrograma } from '../domain/parrilla.js';
import { etiquetaCanal } from './canales.js';
import { imagen } from './discoteca.js';
import { el } from './dom.js';

const PROXIMOS = 3;

/** Texto corto de un programa: artista o serie y título. */
const titular = (video) => `${video.artist} · ${video.title}`;
const franja = (p) => `${horaCorta(p.inicioMs)} – ${horaCorta(p.finMs)}`;

/**
 * Guía de programación: el canal que está en la tele en grande y, debajo, qué emite ahora
 * y qué viene después en cada canal en directo. Las filas se crean una vez y luego solo se
 * actualizan sus textos, para no perder el foco del teclado.
 * @spec REQ-22
 * Si se le da un cartel, lo rellena con el canal que está en la tele: nombre, década y las
 * portadas de lo que suena ahora y de lo que viene, como un póster pegado en la pared.
 * @param {{ antena: HTMLElement, lista: HTMLElement, cartel?: HTMLElement }} refs
 * @param {{ canales: { numero: number, nombre: string, tipo: string }[], listaDe: (n: number) => any[], sintonizar: (n: number) => void }} opciones
 * @returns {{ actualizar: (canalActual: number, encendida: boolean) => void }}
 */
export function crearProgramacion(refs, opciones) {
  const enDirecto = opciones.canales.filter((c) => c.tipo !== 'parrilla');

  const filas = enDirecto.map((canal) => {
    const nodos = {
      ahora: el('span', { class: 'guia-ahora' }),
      hora: el('span', { class: 'guia-hora' }),
      barra: el('span', { class: 'guia-barra' }),
      sigue: el('span', { class: 'guia-sigue' }),
    };
    const boton = el('button', { type: 'button', class: 'guia-fila', onclick: () => opciones.sintonizar(canal.numero) },
      el('span', { class: 'guia-canal' }, el('b', {}, String(canal.numero).padStart(2, '0')), el('span', {}, canal.nombre)),
      el('span', { class: 'guia-programa' }, nodos.hora, nodos.ahora, el('span', { class: 'guia-progreso' }, nodos.barra)),
      nodos.sigue);
    return { canal, boton, nodos, li: el('li', {}, boton) };
  });
  refs.lista.replaceChildren(...filas.map((f) => f.li));

  function pintarAntena(canalActual, encendida, ahora) {
    const canal = opciones.canales.find((c) => c.numero === canalActual) ?? enDirecto[0];
    const programas = canal.tipo === 'parrilla' ? [] : programacionDesde(opciones.listaDe(canal.numero), ahora, PROXIMOS + 1);
    const cabecera = el('p', { class: 'antena-cabecera' },
      el('span', { class: encendida ? 'punto-vivo' : 'punto-vivo apagado' }),
      encendida ? 'Ahora en antena' : 'En antena (tele apagada)',
      el('b', {}, `CH ${String(canal.numero).padStart(2, '0')} · ${canal.nombre}`));
    const cuerpo = [];
    if (programas.length > 0) {
      const [actual, ...despues] = programas;
      cuerpo.push(
        el('div', { class: 'antena-actual' },
          el('span', { class: 'antena-hora' }, franja(actual)),
          el('span', { class: 'antena-titulo' }, actual.video.title),
          el('span', { class: 'antena-artista' }, `${actual.video.artist} · ${actual.video.year}`),
          el('span', { class: 'guia-progreso grande' }, el('span', { class: 'guia-barra', style: `--avance:${progresoPrograma(actual, ahora)}` }))),
        el('div', { class: 'antena-despues' },
          el('p', { class: 'antena-etiqueta' }, 'Después'),
          el('ul', {}, ...despues.map((p) => el('li', {}, el('span', { class: 'antena-hora' }, horaCorta(p.inicioMs)), el('span', {}, titular(p.video)))))));
    } else {
      cuerpo.push(el('p', { class: 'antena-vacia' }, canal.tipo === 'parrilla'
        ? 'Mi parrilla no tiene horario: suena en el orden en que guardaste tus favoritos.'
        : 'Este canal no tiene programación ahora.'));
    }
    refs.antena.replaceChildren(cabecera, ...cuerpo);
  }

  let claveCartel = '';
  function pintarCartel(canalActual, ahora) {
    const canal = opciones.canales.find((c) => c.numero === canalActual) ?? enDirecto[0];
    const videos = canal.tipo === 'parrilla'
      ? opciones.listaDe(canal.numero).slice(0, 3)
      : programacionDesde(opciones.listaDe(canal.numero), ahora, 3).map((p) => p.video);
    const clave = `${canal.numero}|${videos.map((v) => v.id).join(',')}`;
    if (clave === claveCartel) return;
    claveCartel = clave;
    const [actual] = videos;
    refs.cartel.replaceChildren(
      el('span', { class: 'cartel-numero' }, String(canal.numero).padStart(2, '0')),
      el('span', { class: 'cartel-fotos' }, ...videos.map((v, i) => el('span', { class: `cartel-foto cartel-foto-${i + 1}` }, imagen(v, 'cartel-imagen')))),
      el('strong', { class: 'cartel-nombre' }, canal.nombre),
      el('span', { class: 'cartel-nota' }, etiquetaCanal(canal)),
      el('span', { class: 'cartel-pie' }, actual ? `Ahora: ${actual.artist}` : 'Sin programación'));
    refs.cartel.setAttribute('aria-label', `Canal ${canal.numero}, ${canal.nombre}${actual ? `. Ahora suena ${actual.artist}, ${actual.title}` : ''}`);
  }

  function actualizar(canalActual, encendida) {
    const ahora = Date.now();
    pintarAntena(canalActual, encendida, ahora);
    if (refs.cartel) pintarCartel(canalActual, ahora);
    for (const { canal, boton, nodos } of filas) {
      const [actual, siguiente] = programacionDesde(opciones.listaDe(canal.numero), ahora, 2);
      nodos.hora.textContent = actual ? franja(actual) : '';
      nodos.ahora.textContent = actual ? titular(actual.video) : 'Sin programación';
      nodos.barra.style.setProperty('--avance', actual ? String(progresoPrograma(actual, ahora)) : '0');
      nodos.sigue.textContent = siguiente ? `${horaCorta(siguiente.inicioMs)} ${siguiente.video.title}` : '';
      boton.setAttribute('aria-label', `Canal ${canal.numero}, ${canal.nombre}. Ahora: ${nodos.ahora.textContent}. Sintonizar`);
      if (canal.numero === canalActual) boton.setAttribute('aria-current', 'true');
      else boton.removeAttribute('aria-current');
    }
  }

  return { actualizar };
}
