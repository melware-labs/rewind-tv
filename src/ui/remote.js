// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

const TECLAS = {
  ArrowUp: 'canal-mas',
  ArrowDown: 'canal-menos',
  ArrowRight: 'vol-mas',
  ArrowLeft: 'vol-menos',
  '+': 'vol-mas',
  '-': 'vol-menos',
  m: 'silencio',
  f: 'favorito',
  p: 'energia',
  l: 'directo',
  i: 'rotulo',
  h: 'menu',
  ' ': 'pausa',
};

/**
 * Conecta el control remoto en pantalla y el teclado con las acciones de la tele.
 * Las teclas se ignoran mientras se escribe en un campo de texto.
 * @spec REQ-03, REQ-05, REQ-14, REQ-15, REQ-19, REQ-22, RNF-02
 * @param {HTMLElement[]} mandos Control remoto y botones de la propia tele.
 * @param {Record<string, (valor?: string) => void>} acciones
 */
export function conectarMando(mandos, acciones) {
  for (const mando of mandos) {
    mando.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-accion]');
      const accion = boton ? acciones[boton.dataset.accion] : undefined;
      if (accion) accion(boton.dataset.valor);
    });
  }

  document.addEventListener('keydown', (evento) => {
    const destino = evento.target;
    const escribiendo = destino instanceof HTMLElement && destino.matches('input, textarea, select, [contenteditable]');
    if (escribiendo || evento.ctrlKey || evento.altKey || evento.metaKey) return;
    const tecla = evento.key.length === 1 ? evento.key.toLowerCase() : evento.key;
    // El espacio pausa la tele solo si no está pulsando un botón o un enlace con el foco.
    const espacioEnControl = tecla === ' ' && destino instanceof HTMLElement && destino.matches('button, a, [role="slider"], [role="tab"]');
    if (espacioEnControl) return;
    const nombre = /^[0-9]$/.test(tecla) ? 'digito' : TECLAS[tecla];
    const accion = nombre ? acciones[nombre] : undefined;
    if (accion) {
      evento.preventDefault();
      accion(nombre === 'digito' ? tecla : undefined);
    }
  });
}
