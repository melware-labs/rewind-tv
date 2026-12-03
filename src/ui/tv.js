// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { duracionEstatica, MS_OSD, MS_ROTULO, MS_VELO_EXTRA, MS_VELO_MAX } from '../domain/osd.js';

/**
 * Pantalla de la tele: OSD, estática entre canales, avisos y estado apagado.
 * @spec REQ-04, REQ-07, REQ-13, REQ-15
 * @param {Record<string, HTMLElement>} refs
 */
export function crearTele(refs) {
  const { rotulo, osd, estatica, apagada, aviso, avisoTexto, avisoEnlace, sinPrograma, luz } = refs;
  let temporizadorOsd = null;
  let temporizadorRotulo = null;

  const reducirMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mostrarOsd(lineas) {
    osd.textContent = lineas.join('\n');
    osd.hidden = false;
    clearTimeout(temporizadorOsd);
    temporizadorOsd = setTimeout(() => { osd.hidden = true; }, MS_OSD);
  }

  /** Rótulo inferior estilo canal de música (REQ-15). Sin animación si se pide reducir movimiento. */
  function mostrarRotulo(texto) {
    for (const [clave, valor] of Object.entries(texto)) {
      const nodo = rotulo.querySelector(`[data-campo="${clave}"]`);
      if (nodo) { nodo.textContent = valor; nodo.hidden = valor === ''; }
    }
    rotulo.classList.toggle('sin-animacion', reducirMovimiento());
    rotulo.hidden = false;
    clearTimeout(temporizadorRotulo);
    temporizadorRotulo = setTimeout(() => { rotulo.hidden = true; }, MS_ROTULO);
  }

  function ocultarRotulo() {
    clearTimeout(temporizadorRotulo);
    rotulo.hidden = true;
  }

  function ocultarOsd() {
    clearTimeout(temporizadorOsd);
    osd.hidden = true;
  }

  /** Estática de 0,5 s; con "reducir movimiento" el cambio es inmediato (REQ-07). */
  function pasarEstatica() {
    const ms = duracionEstatica(reducirMovimiento());
    if (ms === 0) return Promise.resolve();
    return new Promise((resolver) => {
      const ancho = 160;
      const alto = 90;
      estatica.width = ancho;
      estatica.height = alto;
      const ctx = estatica.getContext('2d');
      const imagen = ctx.createImageData(ancho, alto);
      const fin = performance.now() + ms;
      estatica.hidden = false;
      const cuadro = (ahora) => {
        if (ahora >= fin) {
          estatica.hidden = true;
          resolver();
        } else {
          for (let i = 0; i < imagen.data.length; i += 4) {
            const v = Math.floor(Math.random() * 255);
            imagen.data[i] = v;
            imagen.data[i + 1] = v;
            imagen.data[i + 2] = v;
            imagen.data[i + 3] = 255;
          }
          ctx.putImageData(imagen, 0, 0);
          requestAnimationFrame(cuadro);
        }
      };
      requestAnimationFrame(cuadro);
    });
  }

  /**
   * Tapa la pantalla con estática mientras el video arranca y YouTube muestra su botón de pausa,
   * como en un cambio de canal. Con "reducir movimiento" se usa un fondo fijo sin animación (REQ-07).
   */
  let velando = false;
  let temporizadorVelo = null;
  function velar() {
    clearTimeout(temporizadorVelo);
    temporizadorVelo = setTimeout(revelar, MS_VELO_MAX);
    if (velando) return;
    velando = true;
    const ancho = 160;
    const alto = 90;
    estatica.width = ancho;
    estatica.height = alto;
    estatica.hidden = false;
    const ctx = estatica.getContext('2d');
    const imagen = ctx.createImageData(ancho, alto);
    const cuadro = () => {
      if (!velando) return;
      if (!reducirMovimiento()) {
        for (let i = 0; i < imagen.data.length; i += 4) {
          const v = Math.floor(Math.random() * 255);
          imagen.data[i] = v;
          imagen.data[i + 1] = v;
          imagen.data[i + 2] = v;
          imagen.data[i + 3] = 255;
        }
        ctx.putImageData(imagen, 0, 0);
        requestAnimationFrame(cuadro);
      } else {
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, ancho, alto);
      }
    };
    requestAnimationFrame(cuadro);
  }

  function revelar() {
    clearTimeout(temporizadorVelo);
    velando = false;
    estatica.hidden = true;
  }

  /** Cuando el video ya suena, la estática se quita un momento después. */
  function revelarTras(ms = MS_VELO_EXTRA) {
    clearTimeout(temporizadorVelo);
    temporizadorVelo = setTimeout(revelar, ms);
  }

  function encender(encendida) {
    apagada.hidden = encendida;
    luz.classList.toggle('on', encendida);
    if (!encendida) {
      ocultarOsd();
      ocultarRotulo();
      revelar();
      aviso.hidden = true;
      sinPrograma.hidden = true;
    }
  }

  function mostrarAviso(mensaje, url) {
    avisoTexto.textContent = mensaje;
    avisoEnlace.hidden = url === null;
    if (url !== null) avisoEnlace.setAttribute('href', url);
    aviso.hidden = false;
  }

  function ocultarAviso() {
    aviso.hidden = true;
  }

  function mostrarSinPrograma(texto) {
    sinPrograma.textContent = texto ?? '';
    sinPrograma.hidden = texto === null;
  }

  return { mostrarRotulo, ocultarRotulo, mostrarOsd, ocultarOsd, pasarEstatica, velar, revelar, revelarTras, encender, mostrarAviso, ocultarAviso, mostrarSinPrograma };
}
