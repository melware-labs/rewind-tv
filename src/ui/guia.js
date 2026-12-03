// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/**
 * Guía de controles que abre el botón MENU (o la tecla H) y se cierra con Esc o con la X.
 * @spec REQ-19
 * @param {{ guia: HTMLElement, cerrar: HTMLButtonElement }} refs
 */
export function crearGuia(refs) {
  const { guia, cerrar } = refs;
  let foco = null;

  function abrir() {
    foco = document.activeElement;
    guia.hidden = false;
    cerrar.focus();
  }

  function ocultar() {
    if (guia.hidden) return;
    guia.hidden = true;
    if (foco instanceof HTMLElement) foco.focus();
  }

  function alternar() {
    if (guia.hidden) abrir();
    else ocultar();
  }

  cerrar.addEventListener('click', ocultar);
  guia.addEventListener('click', (e) => { if (e.target === guia) ocultar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') ocultar(); });
  return { alternar, ocultar };
}
