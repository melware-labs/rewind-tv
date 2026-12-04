// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/** Fotogramas de los efectos (deben coincidir con las animaciones ap-pulso y ap-meter de styles.css). */
const ANIMACIONES_PULSO = new Set(['ap-pulso', 'ap-meter']);
const MS_VUELO = 700;

/**
 * Aparato de una sección: un sprite en pixel art de cuatro fotogramas sobre el mueble (radiograbador,
 * videocasetera, antena o control remoto). Se anima mientras la tele usa su formato, da un salto al
 * tocarlo y recibe volando la cinta o el disco que se elige en su estante.
 * @spec REQ-21, REQ-22
 * @param {HTMLButtonElement} boton
 * @param {{ alTocar?: () => void }} [opciones]
 * @returns {{ activar: (si: boolean) => void, pulso: () => void, meter: (desde: HTMLElement, listo: () => void) => void }}
 */
export function crearAparato(boton, opciones = {}) {
  const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  boton.addEventListener('click', () => opciones.alTocar?.());
  boton.addEventListener('animationend', (e) => { if (ANIMACIONES_PULSO.has(e.animationName)) boton.classList.remove('pulso'); });

  /** Reacción corta: recorre sus fotogramas y da un salto. */
  function pulso() {
    boton.classList.remove('pulso');
    void boton.offsetWidth; // reinicia la animación aunque ya estuviera puesta
    boton.classList.add('pulso');
  }

  /** En bucle mientras la tele pone algo de su formato. */
  function activar(si) { boton.classList.toggle('activo', Boolean(si)); }

  /** La caja elegida sale del estante y vuela a saltos hasta el aparato; al llegar se pone en la tele. */
  function meter(desde, listo) {
    if (quieto() || !boton.isConnected) { pulso(); listo(); return; }
    const a = desde.getBoundingClientRect();
    const b = boton.getBoundingClientRect();
    const copia = desde.cloneNode(true);
    // un lienzo clonado sale en blanco: se le copia el dibujo del original
    const originales = desde.querySelectorAll('canvas');
    copia.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d')?.drawImage(originales[i], 0, 0));
    for (const t of copia.querySelectorAll('.disco-titulo, .disco-artista')) t.remove();
    copia.removeAttribute('aria-current');
    copia.setAttribute('aria-hidden', 'true');
    copia.inert = true;
    copia.classList.add('volando');
    Object.assign(copia.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, margin: '0', zIndex: '50', pointerEvents: 'none' });
    document.body.append(copia);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.width / 2);
    const vuelo = copia.animate([
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${dx * 0.6}px, ${dy * 0.6 - 60}px) scale(0.6)`, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.15)` },
    ], { duration: MS_VUELO, easing: 'steps(9, end)' });
    vuelo.onfinish = () => { copia.remove(); pulso(); listo(); };
  }

  return { activar, pulso, meter };
}
