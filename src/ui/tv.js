// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { duracionEstatica, MS_CENTRO, MS_OSD, MS_ROTULO } from '../domain/osd.js';

/**
 * Pantalla de la tele: OSD, estática entre canales, avisos y estado apagado.
 * @spec REQ-04, REQ-07, REQ-13, REQ-15, REQ-22
 * @param {Record<string, HTMLElement>} refs
 */
export function crearTele(refs) {
  const { pantalla, centro, centroTexto, rotulo, osd, estatica, apagada, aviso, avisoTexto, avisoEnlace, sinPrograma, luz, pausa } = refs;
  let temporizadorOsd = null;
  let temporizadorRotulo = null;
  let temporizadorCentro = null;
  // La estática la piden dos cosas a la vez: el cambio de canal (por tiempo) y la ruleta (mientras gira).
  let estaticaHasta = 0;
  let ruidoActivo = false;
  let cuadroPendiente = null;
  let terminarEstatica = null;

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

  /** Número de canal en el centro: tapa el botón de pausa que YouTube muestra al empezar el video. */
  function mostrarCentro(texto, ms = MS_CENTRO) {
    centroTexto.textContent = texto;
    centro.hidden = false;
    centro.style.animation = 'none';
    void centro.offsetWidth;
    centro.style.animation = '';
    clearTimeout(temporizadorCentro);
    temporizadorCentro = setTimeout(() => { centro.hidden = true; }, ms);
  }

  function ocultarCentro() {
    clearTimeout(temporizadorCentro);
    centro.hidden = true;
  }

  function ocultarOsd() {
    clearTimeout(temporizadorOsd);
    osd.hidden = true;
  }

  /** Un solo bucle de dibujo para la nieve, mientras alguien la necesite. */
  function dibujarEstatica() {
    if (cuadroPendiente !== null) return;
    const ancho = 160;
    const alto = 120;
    estatica.width = ancho;
    estatica.height = alto;
    const ctx = estatica.getContext('2d');
    const imagen = ctx.createImageData(ancho, alto);
    estatica.hidden = false;
    const cuadro = (ahora) => {
      if (!ruidoActivo && ahora >= estaticaHasta) {
        estatica.hidden = true;
        cuadroPendiente = null;
        if (terminarEstatica) terminarEstatica();
        terminarEstatica = null;
      } else {
        // Franjas horizontales más claras, como la nieve de una antena mal orientada.
        const banda = Math.floor(Math.random() * alto);
        for (let i = 0; i < imagen.data.length; i += 4) {
          const fila = Math.floor(i / 4 / ancho);
          const brillo = Math.abs(fila - banda) < 6 ? 60 : 0;
          const v = Math.min(255, Math.floor(Math.random() * 230) + brillo);
          imagen.data[i] = v;
          imagen.data[i + 1] = v;
          imagen.data[i + 2] = v;
          imagen.data[i + 3] = 255;
        }
        ctx.putImageData(imagen, 0, 0);
        cuadroPendiente = requestAnimationFrame(cuadro);
      }
    };
    cuadroPendiente = requestAnimationFrame(cuadro);
  }

  /** Estática de 0,5 s y sacudida de imagen; con "reducir movimiento" el cambio es inmediato (REQ-07). */
  function pasarEstatica() {
    const ms = duracionEstatica(reducirMovimiento());
    if (ms === 0) return Promise.resolve();
    pantalla.classList.remove('cambiando');
    void pantalla.offsetWidth;
    pantalla.classList.add('cambiando');
    estaticaHasta = performance.now() + ms;
    return new Promise((resolver) => {
      const anterior = terminarEstatica;
      terminarEstatica = () => { if (anterior) anterior(); resolver(); };
      dibujarEstatica();
    });
  }

  /** Nieve continua mientras se gira la ruleta de sintonía (REQ-22). */
  function ruido(activo) {
    ruidoActivo = activo && !reducirMovimiento();
    pantalla.classList.toggle('sintonizando', ruidoActivo);
    if (ruidoActivo) dibujarEstatica();
  }

  /** Dispara la animación del tubo (línea que se abre al encender y se cierra en un punto al apagar). @spec REQ-01 */
  /** Lo que dura la animación más larga del encendido (la cortinilla corta, 2,1 s). */
  const MS_TUBO = 2200;
  let temporizadorTubo = 0;
  function animarTubo(encendida) {
    if (luz.classList.contains('on') === encendida) return;
    pantalla.classList.remove('encendiendo', 'apagando');
    void pantalla.offsetWidth;
    pantalla.classList.add(encendida ? 'encendiendo' : 'apagando');
    // La clase se quita al acabar: si se quedara puesta, al terminar la intro volvería a saltar la cortinilla corta
    clearTimeout(temporizadorTubo);
    temporizadorTubo = setTimeout(() => pantalla.classList.remove('encendiendo'), MS_TUBO);
  }

  function encender(encendida) {
    animarTubo(encendida);
    apagada.hidden = encendida;
    luz.classList.toggle('on', encendida);
    document.body.classList.toggle('al-aire', encendida);
    if (!encendida) {
      ruido(false);
      mostrarPausa(false);
      ocultarOsd();
      ocultarRotulo();
      ocultarCentro();
      aviso.hidden = true;
      sinPrograma.hidden = true;
    }
  }

  /** Cartel de pausa de video casero, arriba a la izquierda (REQ-22). */
  function mostrarPausa(pausado) {
    pausa.hidden = !pausado;
  }

  /** @param {string} mensaje @param {{ url: string, texto: string } | null} enlace */
  function mostrarAviso(mensaje, enlace) {
    avisoTexto.textContent = mensaje;
    avisoEnlace.hidden = enlace === null;
    if (enlace !== null) {
      avisoEnlace.setAttribute('href', enlace.url);
      avisoEnlace.textContent = enlace.texto;
    }
    aviso.hidden = false;
  }

  function ocultarAviso() {
    aviso.hidden = true;
  }

  function mostrarSinPrograma(texto) {
    sinPrograma.textContent = texto ?? '';
    sinPrograma.hidden = texto === null;
  }

  return { mostrarCentro, ocultarCentro, mostrarRotulo, ocultarRotulo, mostrarOsd, ocultarOsd, pasarEstatica, ruido, encender, mostrarPausa, mostrarAviso, ocultarAviso, mostrarSinPrograma };
}
