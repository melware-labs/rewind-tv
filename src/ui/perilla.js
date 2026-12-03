// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

const UMBRAL_ARRASTRE = 6;
const PAUSA_RUEDA_MS = 140;

/**
 * Hace girable una pieza de la tele: se arrastra con el ratón o el dedo, se gira con la rueda
 * del ratón y, si tiene foco, con las flechas. Cada "clic" de giro llama a onPaso con +1 o -1.
 * Tras un arrastre se anula el clic que el navegador dispara al soltar, para que las mitades
 * de las perillas (que son botones) no sumen un paso extra.
 * @spec REQ-19, REQ-22
 * @param {HTMLElement} pieza
 * @param {{ pxPorPaso?: number, onPaso: (delta: 1 | -1) => void, onSoltar?: () => void, teclado?: boolean }} opciones
 */
export function hacerGirable(pieza, opciones) {
  const pxPorPaso = opciones.pxPorPaso ?? 22;
  let inicio = null;
  let acumulado = 0;
  let arrastrando = false;
  let ultimaRueda = 0;

  const paso = (delta) => {
    pieza.classList.remove('gira-mas', 'gira-menos');
    void pieza.offsetWidth;
    pieza.classList.add(delta > 0 ? 'gira-mas' : 'gira-menos');
    opciones.onPaso(delta);
  };

  pieza.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    inicio = { x: e.clientX, y: e.clientY };
    acumulado = 0;
    arrastrando = false;
  });

  pieza.addEventListener('pointermove', (e) => {
    if (inicio === null) return;
    // Arriba o a la derecha suma; abajo o a la izquierda resta.
    const recorrido = (e.clientX - inicio.x) - (e.clientY - inicio.y);
    if (!arrastrando && Math.abs(recorrido) > UMBRAL_ARRASTRE) {
      arrastrando = true;
      pieza.setPointerCapture(e.pointerId);
      pieza.classList.add('arrastrando');
    }
    if (arrastrando) {
      const pasos = Math.trunc((recorrido - acumulado) / pxPorPaso);
      for (let i = 0; i < Math.abs(pasos); i += 1) paso(pasos > 0 ? 1 : -1);
      acumulado += pasos * pxPorPaso;
    }
  });

  const soltar = () => {
    if (inicio === null) return;
    inicio = null;
    pieza.classList.remove('arrastrando');
    if (arrastrando && opciones.onSoltar) opciones.onSoltar();
  };
  pieza.addEventListener('pointerup', soltar);
  pieza.addEventListener('pointercancel', soltar);

  pieza.addEventListener('click', (e) => {
    if (!arrastrando) return;
    arrastrando = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);

  pieza.addEventListener('wheel', (e) => {
    e.preventDefault();
    const ahora = performance.now();
    if (ahora - ultimaRueda < PAUSA_RUEDA_MS || e.deltaY === 0) return;
    ultimaRueda = ahora;
    paso(e.deltaY < 0 ? 1 : -1);
    if (opciones.onSoltar) opciones.onSoltar();
  }, { passive: false });

  if (opciones.teclado) {
    pieza.addEventListener('keydown', (e) => {
      const delta = { ArrowUp: 1, ArrowRight: 1, PageUp: 1, ArrowDown: -1, ArrowLeft: -1, PageDown: -1 }[e.key];
      if (delta === undefined) return;
      // Sin esto, el atajo global de las flechas cambiaría el canal o el volumen otra vez.
      e.preventDefault();
      e.stopPropagation();
      paso(delta);
      if (opciones.onSoltar) opciones.onSoltar();
    });
  }
}
