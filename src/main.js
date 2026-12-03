// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { CATALOGO } from './data/catalog.js';
import { aniosConContenido, contarPorCategoria, videosDelAnio } from './domain/anios.js';
import { validarCatalogo } from './domain/catalog.js';
import { canalAnterior, canalDesdeTexto, canalSiguiente, indiceSiguiente, puedeSeguirDigito, videosDelCanal } from './domain/channels.js';
import { clasificarErrorReproductor, SEGUNDOS_AVISO, urlDeYouTube } from './domain/playback.js';
import { posicionEnDirecto, siguienteEnDirecto } from './domain/directo.js';
import { estadoInicial } from './domain/estado.js';
import { ajustarVolumen, MS_CENTRO, cabeceraCanal, lineaVideo, textoModo, textoRotulo, textoVolumen } from './domain/osd.js';
import { alternarFavorito, esFavorito, moverFavorito } from './domain/playlist.js';
import { buscarVideos } from './domain/search.js';
import { cargarPreferencias, guardarPreferencias, preferenciasPorDefecto } from './domain/storage.js';
import { crearSelectorAnios } from './ui/anios-panel.js';
import { crearDiscoteca } from './ui/discoteca.js';
import { crearGuia } from './ui/guia.js';
import { crearReproductor } from './ui/player.js';
import { crearPanelParrilla } from './ui/playlist-panel.js';
import { conectarMando } from './ui/remote.js';
import { crearPanelBusqueda } from './ui/search-panel.js';
import { crearTele } from './ui/tv.js';

const $ = (id) => document.getElementById(id);

/** El acceso a localStorage puede lanzar SecurityError (REQ-12). */
function obtenerAlmacen() {
  let almacen = null;
  try {
    almacen = window.localStorage;
  } catch (e) {
    if (!(e instanceof DOMException)) throw e;
  }
  return almacen;
}

function iniciar() {
  const barraLcd = document.getElementById('barra-lcd');
  const tele = crearTele({
    centro: $('centro'), centroTexto: $('centro-texto'), rotulo: $('rotulo'), osd: $('osd'), estatica: $('estatica'), apagada: $('apagada'), aviso: $('aviso'),
    avisoTexto: $('aviso-texto'), avisoEnlace: $('aviso-enlace'), sinPrograma: $('sin-programa'), luz: $('luz'),
  });
  const catalogo = validarCatalogo(CATALOGO);
  if (!catalogo.ok) {
    $('apagada').textContent = catalogo.error;
    return;
  }
  const { canales, videos, descartados } = catalogo.value;
  if (descartados.length > 0) console.warn('RetroZap: entradas descartadas del catálogo', descartados);

  const almacen = obtenerAlmacen();
  const cargadas = cargarPreferencias(almacen);
  const prefs = cargadas.ok ? cargadas.value : preferenciasPorDefecto();
  const total = canales.length;
  const canalParrilla = canales.find((c) => c.tipo === 'parrilla')?.numero ?? total;
  const estado = estadoInicial(prefs, total);
  let reproductor = null;
  let segundos = 0;
  let temporizadorAviso = null;
  let fallos = 0;
  let digitos = '';
  let temporizadorDigitos = null;

  const lista = () => (estado.anio === null
    ? videosDelCanal(canales, videos, estado.canal, estado.favoritos)
    : videosDelAnio(videos, estado.anio, estado.categorias));
  const enParrilla = () => estado.anio === null && estado.canal === canalParrilla;
  const textoCentro = () => (estado.anio === null ? String(estado.canal).padStart(2, '0') : String(estado.anio));
  const nombreCanal = (n) => canales.find((c) => c.numero === n)?.nombre ?? '';
  const guardar = () => guardarPreferencias(almacen, { canal: estado.canal, volumen: estado.volumen, favoritos: estado.favoritos });

  function actualizarBotonFavorito() {
    const video = lista()[estado.indice];
    const marcado = Boolean(video) && esFavorito(estado.favoritos, video.id);
    $('btn-fav').setAttribute('aria-pressed', String(marcado));
    $('btn-fav').setAttribute('aria-label', marcado ? 'Quitar de favoritos' : 'Marcar como favorito');
  }

  /** El video que viene después del actual, o null si no hay (último de la parrilla). */
  function siguienteVideo() {
    const videosCanal = lista();
    if (enParrilla()) return videosCanal[estado.indice + 1] ?? null;
    return videosCanal.length > 1 ? videosCanal[(estado.indice + 1) % videosCanal.length] : null;
  }

  /** @spec REQ-15, REQ-16 */
  function mostrarRotuloActual() {
    const video = lista()[estado.indice];
    if (estado.encendida && video) tele.mostrarRotulo(textoRotulo(video, siguienteVideo()));
  }

  /** @spec REQ-01, REQ-04, REQ-07, REQ-14, REQ-15 */
  function reproducirActual(conEstatica) {
    clearTimeout(temporizadorAviso);
    tele.ocultarAviso();
    const video = lista()[estado.indice];
    const cabecera = estado.anio === null ? cabeceraCanal(estado.canal, nombreCanal(estado.canal)) : `AÑO ${estado.anio}`;
    if (conEstatica) tele.pasarEstatica();
    if (video) {
      tele.mostrarSinPrograma(null);
      if (reproductor) reproductor.cargar(video.id, segundos);
      tele.mostrarCentro(textoCentro(), MS_CENTRO + 3000);
      tele.mostrarOsd([cabecera, lineaVideo(video), textoModo(estado.directo)]);
      barraLcd.textContent = `${video.artist} - ${video.title} (${video.year})`.toUpperCase();
      mostrarRotuloActual();
    } else {
      tele.ocultarCentro();
      tele.mostrarSinPrograma('SIN PROGRAMACIÓN');
      tele.ocultarRotulo();
      if (reproductor) reproductor.detener();
      tele.mostrarOsd([cabecera]);
      barraLcd.textContent = '';
    }
    actualizarBotonFavorito();
  }

  /** Coloca el canal en la posición que marca el reloj (REQ-14). */
  function sintonizarDirecto() {
    const posicion = posicionEnDirecto(lista(), Date.now());
    estado.directo = posicion !== null;
    estado.indice = posicion?.indice ?? 0;
    segundos = posicion?.segundos ?? 0;
  }

  /** Pasa al siguiente video desde el segundo 0 (REQ-06, y tras un error REQ-13). */
  function avanzarDesdeElInicio() {
    estado.indice = indiceSiguiente(estado.indice, lista().length);
    segundos = 0;
    reproducirActual(false);
  }

  /** @spec REQ-06, REQ-14 */
  function alFinDeVideo() {
    if (estado.directo) {
      const siguiente = siguienteEnDirecto(lista(), estado.indice, Date.now());
      estado.indice = siguiente.indice;
      segundos = siguiente.segundos;
      reproducirActual(false);
    } else {
      avanzarDesdeElInicio();
    }
  }

  /** Vuelve a la emisión en directo del canal actual. @spec REQ-14 */
  function volverAlDirecto() {
    if (!estado.encendida) return;
    if (enParrilla()) {
      tele.mostrarOsd(['Mi parrilla no tiene directo', 'Cambia a otro canal']);
      return;
    }
    fallos = 0;
    sintonizarDirecto();
    reproducirActual(true);
  }

  /** @spec REQ-13 */
  function alErrorDeVideo(codigo) {
    fallos += 1;
    const info = clasificarErrorReproductor(codigo);
    const video = lista()[estado.indice];
    const enlace = video ? urlDeYouTube(video.id) : null;
    clearTimeout(temporizadorAviso);
    if (fallos >= lista().length) {
      tele.mostrarAviso(`${info.mensaje} Ningún video de este canal se puede ver ahora.`, enlace);
    } else {
      tele.mostrarAviso(`${info.mensaje} Pasando al siguiente en ${SEGUNDOS_AVISO} s.`, enlace);
      temporizadorAviso = setTimeout(avanzarDesdeElInicio, SEGUNDOS_AVISO * 1000);
    }
  }

  /** @param {boolean} conservar Si es true se respeta el video ya elegido (a la carta). */
  async function alternarEnergia(conservar = false) {
    estado.encendida = !estado.encendida;
    tele.encender(estado.encendida);
    clearTimeout(temporizadorAviso);
    if (!estado.encendida) {
      barraLcd.textContent = '';
      if (reproductor) reproductor.detener();
    } else {
      if (!reproductor) {
        try {
          reproductor = await crearReproductor('reproductor', {
            volumen: estado.volumen,
            onFin: alFinDeVideo,
            onError: alErrorDeVideo,
            onReproduciendo: () => { fallos = 0; tele.ocultarAviso(); tele.mostrarCentro(textoCentro()); },
          });
        } catch (e) {
          if (!(e instanceof Error)) throw e;
          tele.mostrarAviso('No se pudo cargar el reproductor de YouTube. Revisa tu conexión y abre la página con start.cmd, no con doble clic.', null);
        }
      }
      if (estado.encendida) {
        if (!conservar) {
          estado.directo = false;
          segundos = 0;
          if (!enParrilla()) sintonizarDirecto();
        }
        reproducirActual(true);
      }
    }
  }

  /** @spec REQ-03 */
  function irACanal(numero) {
    if (!estado.encendida) return;
    estado.anio = null;
    pintarAnios();
    estado.canal = numero;
    estado.indice = 0;
    segundos = 0;
    estado.directo = false;
    if (numero !== canalParrilla) sintonizarDirecto();
    fallos = 0;
    guardar();
    reproducirActual(true);
  }

  /** Con más de 9 canales, un dígito puede ser el inicio de otro (1 y luego 0 es el 10). @spec REQ-03 */
  function teclearDigito(digito) {
    if (!estado.encendida) return;
    clearTimeout(temporizadorDigitos);
    let intento = (digitos + digito).slice(-2);
    if (canalDesdeTexto(intento, total) === null) intento = digito;
    digitos = intento;
    const numero = canalDesdeTexto(digitos, total);
    if (numero === null) {
      temporizadorDigitos = setTimeout(() => { digitos = ''; }, 1500);
    } else if (puedeSeguirDigito(digitos, total)) {
      temporizadorDigitos = setTimeout(() => { digitos = ''; irACanal(numero); }, 900);
    } else {
      digitos = '';
      irACanal(numero);
    }
  }

  /** @spec REQ-05 */
  function mostrarVolumen() {
    tele.mostrarOsd([textoVolumen(estado.volumen, estado.silencio)]);
  }

  function cambiarVolumen(delta) {
    if (!estado.encendida) return;
    estado.volumen = ajustarVolumen(estado.volumen, delta);
    estado.silencio = false;
    $('mando').querySelector('[data-accion="silencio"]').setAttribute('aria-pressed', 'false');
    if (reproductor) {
      reproductor.volumen(estado.volumen);
      reproductor.silenciar(false);
    }
    guardar();
    mostrarVolumen();
  }

  function alternarSilencio() {
    if (!estado.encendida) return;
    estado.silencio = !estado.silencio;
    $('mando').querySelector('[data-accion="silencio"]').setAttribute('aria-pressed', String(estado.silencio));
    if (reproductor) reproductor.silenciar(estado.silencio);
    mostrarVolumen();
  }

  /** Mantiene el video actual al reordenar o quitar favoritos en la parrilla. */
  function actualizarFavoritos(nuevos, idActual) {
    estado.favoritos = nuevos;
    guardar();
    if (enParrilla() && estado.encendida) {
      const posicion = lista().findIndex((v) => v.id === idActual);
      estado.indice = posicion === -1 ? Math.min(estado.indice, Math.max(0, lista().length - 1)) : posicion;
      if (posicion === -1) reproducirActual(false);
    }
    panelBusqueda.refrescar();
    panelParrilla.refrescar();
    actualizarBotonFavorito();
  }

  function alternarFavoritoActual() {
    const video = lista()[estado.indice];
    if (!estado.encendida || !video || video.kind === 'anuncio') return;
    const eraFavorito = esFavorito(estado.favoritos, video.id);
    actualizarFavoritos(alternarFavorito(estado.favoritos, video.id), video.id);
    tele.mostrarOsd([eraFavorito ? 'Quitado de favoritos' : '★ Añadido a favoritos']);
  }

  function verVideo(canal, indice) {
    estado.anio = null;
    pintarAnios();
    estado.canal = canal;
    estado.indice = indice;
    estado.directo = false;
    segundos = 0;
    fallos = 0;
    guardar();
    if (estado.encendida) reproducirActual(true);
    else alternarEnergia(true);
  }

  /** Con un año elegido, CH ▲ y CH ▼ pasan de video dentro de ese año (REQ-20). */
  function zapEnAnio(delta) {
    const total = lista().length;
    if (!estado.encendida || total === 0) return;
    estado.indice = (estado.indice + delta + total) % total;
    segundos = 0;
    estado.directo = false;
    fallos = 0;
    reproducirActual(true);
  }

  function cambiarCanal(delta) {
    if (estado.anio !== null) zapEnAnio(delta);
    else irACanal(delta > 0 ? canalSiguiente(estado.canal, total) : canalAnterior(estado.canal, total));
  }

  /** Pulsar un año pone todo lo de ese año; pulsar el mismo otra vez vuelve a los canales. @spec REQ-20 */
  function elegirAnio(anio) {
    estado.anio = estado.anio === anio ? null : anio;
    pintarAnios();
    estado.indice = 0;
    segundos = 0;
    estado.directo = false;
    fallos = 0;
    if (!estado.encendida) {
      alternarEnergia(false);
    } else {
      if (!enParrilla()) sintonizarDirecto();
      reproducirActual(true);
    }
  }

  /** @spec REQ-20 */
  function cambiarCategorias(activas) {
    estado.categorias = activas;
    pintarAnios();
    if (estado.anio !== null && estado.encendida) {
      estado.indice = 0;
      segundos = 0;
      sintonizarDirecto();
      reproducirActual(true);
    }
  }

  const selectorAnios = crearSelectorAnios(
    { anios: $('anios'), categorias: $('categorias') },
    { conteo: contarPorCategoria(videos), activas: estado.categorias, elegirAnio, cambiarCategorias },
  );
  function pintarAnios() {
    selectorAnios.pintar(estado.anio, aniosConContenido(videos, estado.categorias));
  }

  const guia = crearGuia({ guia: $('guia'), cerrar: $('guia-cerrar') });
  const reproducirDesdeLista = (video) => verVideo(video.channel, videosDelCanal(canales, videos, video.channel, estado.favoritos).findIndex((v) => v.id === video.id));
  crearDiscoteca({ pestanas: $('pestanas'), estante: $('estante') }, { videos, reproducir: reproducirDesdeLista });

  const panelBusqueda = crearPanelBusqueda(
    { entrada: $('entrada-busqueda'), formulario: $('form-busqueda'), lista: $('resultados'), vacio: $('busqueda-vacia') },
    {
      buscar: (texto) => buscarVideos(videos, texto),
      nombreCanal,
      esFavorito: (id) => esFavorito(estado.favoritos, id),
      reproducir: reproducirDesdeLista,
      alternarFavorito: (id) => actualizarFavoritos(alternarFavorito(estado.favoritos, id), lista()[estado.indice]?.id),
    },
  );

  const panelParrilla = crearPanelParrilla(
    { lista: $('parrilla'), vacio: $('parrilla-vacia') },
    {
      obtener: () => videosDelCanal(canales, videos, canalParrilla, estado.favoritos),
      reproducir: (indice) => verVideo(canalParrilla, indice),
      mover: (id, delta) => actualizarFavoritos(moverFavorito(estado.favoritos, id, delta), lista()[estado.indice]?.id),
      quitar: (id) => actualizarFavoritos(alternarFavorito(estado.favoritos, id), lista()[estado.indice]?.id),
    },
  );

  conectarMando($('mando'), {
    energia: () => alternarEnergia(false),
    'canal-mas': () => cambiarCanal(1),
    'canal-menos': () => cambiarCanal(-1),
    menu: () => guia.alternar(),
    'vol-mas': () => cambiarVolumen(10),
    'vol-menos': () => cambiarVolumen(-10),
    silencio: alternarSilencio,
    digito: teclearDigito,
    favorito: alternarFavoritoActual,
    directo: volverAlDirecto,
    rotulo: mostrarRotuloActual,
  });

  tele.encender(false);
  pintarAnios();
  panelBusqueda.refrescar();
  panelParrilla.refrescar();
}

iniciar();
