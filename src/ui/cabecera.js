// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { horaCorta } from '../domain/parrilla.js';

/**
 * Cabecera: reloj digital, cartel ON AIR (encendido solo cuando la tele emite) y menú que marca
 * la sección que se está viendo.
 * @spec REQ-22
 * @param {{ reloj: HTMLElement, onAir: HTMLElement, onAirTexto: HTMLElement, menu: NodeListOf<HTMLAnchorElement> }} refs
 * @returns {{ alAire: (encendida: boolean) => void }}
 */
export function crearCabecera(refs) {
  const tic = () => { refs.reloj.textContent = horaCorta(Date.now(), true); };
  tic();
  setInterval(tic, 1000);

  const marcar = (id) => {
    for (const enlace of refs.menu) {
      if (enlace.dataset.seccion === id) enlace.setAttribute('aria-current', 'true');
      else enlace.removeAttribute('aria-current');
    }
  };
  marcar('inicio');

  // La sección activa es la que cruza la franja central de la ventana.
  const secciones = [...refs.menu].map((a) => document.getElementById(a.dataset.seccion)).filter(Boolean);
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

  // Al bajar, la cabecera se vuelve una barra fija: fondo ciruela, línea de separación y logo pequeño.
  if (refs.cabecera) {
    const fijar = () => refs.cabecera.classList.toggle('fija', window.scrollY > 24);
    window.addEventListener('scroll', fijar, { passive: true });
    fijar();
  }

  function alAire(encendida) {
    refs.onAir.classList.toggle('on', encendida);
    refs.onAirTexto.textContent = encendida ? 'On air' : 'Off air';
  }

  return { alAire };
}
