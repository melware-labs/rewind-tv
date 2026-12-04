// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { horaCorta } from '../domain/parrilla.js';

/**
 * Reloj y ON AIR de la radio reloj (encendido solo cuando la tele emite) y menú de la tele: se
 * despliega en la pantalla con la tecla MENU, marca la sección que se está viendo y se maneja con
 * las flechas, Enter y Escape.
 * @spec REQ-22
 * @param {{ reloj: HTMLElement, onAir: HTMLElement, onAirTexto: HTMLElement, menu: HTMLElement, boton: HTMLButtonElement }} refs
 * @returns {{ alAire: (encendida: boolean) => void, alternarMenu: () => void, cerrarMenu: () => void }}
 */
export function crearCabecera(refs) {
  const tic = () => { refs.reloj.textContent = horaCorta(Date.now(), true); };
  tic();
  setInterval(tic, 1000);

  const opciones = [...refs.menu.querySelectorAll('.menu-item')];
  const enlaces = opciones.filter((o) => o.dataset.seccion);
  const marcar = (id) => {
    for (const enlace of enlaces) {
      if (enlace.dataset.seccion === id) enlace.setAttribute('aria-current', 'true');
      else enlace.removeAttribute('aria-current');
    }
  };
  marcar('inicio');

  // La sección activa es la que cruza la franja central de la ventana.
  const secciones = enlaces.map((a) => document.getElementById(a.dataset.seccion)).filter(Boolean);
  const observador = new IntersectionObserver((entradas) => {
    for (const e of entradas) if (e.isIntersecting) marcar(e.target.id);
  }, { rootMargin: '-45% 0px -50% 0px' });
  for (const s of secciones) observador.observe(s);

  // Las secciones van apareciendo al bajar, una sola vez.
  const aparecer = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (e.isIntersecting) { e.target.classList.add('visible'); aparecer.unobserve(e.target); }
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  for (const s of document.querySelectorAll('.seccion')) aparecer.observe(s);

  // Menú en pantalla
  const abierto = () => refs.menu.classList.contains('abierto');
  function abrirMenu() {
    refs.menu.classList.add('abierto');
    refs.boton.setAttribute('aria-expanded', 'true');
    (opciones.find((o) => o.getAttribute('aria-current') === 'true') ?? opciones[0]).focus({ preventScroll: true });
  }
  function cerrarMenu(devolverFoco = false) {
    if (!abierto()) return;
    refs.menu.classList.remove('abierto');
    refs.boton.setAttribute('aria-expanded', 'false');
    if (devolverFoco) refs.boton.focus({ preventScroll: true });
  }
  const alternarMenu = () => (abierto() ? cerrarMenu(true) : abrirMenu());
  refs.menu.addEventListener('keydown', (e) => {
    // Las flechas mueven la selección y no cambian de canal mientras el menú está abierto
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const i = opciones.indexOf(document.activeElement);
      const paso = e.key === 'ArrowDown' ? 1 : -1;
      opciones[(i + paso + opciones.length) % opciones.length].focus({ preventScroll: true });
    } else if (e.key === 'Escape') {
      cerrarMenu(true);
    } else {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
  });
  for (const enlace of enlaces) enlace.addEventListener('click', () => cerrarMenu());
  document.addEventListener('pointerdown', (e) => {
    if (abierto() && !refs.menu.contains(e.target) && !refs.boton.contains(e.target)) cerrarMenu();
  });

  function alAire(encendida) {
    refs.onAir.classList.toggle('on', encendida);
    refs.onAirTexto.textContent = encendida ? 'On air' : 'Off air';
  }

  return { alAire, alternarMenu, cerrarMenu: () => cerrarMenu() };
}
