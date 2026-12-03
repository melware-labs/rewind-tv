// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { CATALOGO } from './data/catalog.js';
import { validarCatalogo } from './domain/catalog.js';
import { canalAnterior, canalDesdeTexto, canalSiguiente, indiceSiguiente, videosDelCanal } from './domain/channels.js';
import { clasificarErrorReproductor, SEGUNDOS_AVISO, urlDeYouTube } from './domain/playback.js';
import { alternarFavorito, esFavorito, moverFavorito } from './domain/playlist.js';
import { buscarVideos } from './domain/search.js';
import { cargarPreferencias, guardarPreferencias, preferenciasPorDefecto } from './domain/storage.js';
import { crearReproductor } from './ui/player.js';
import { crearPanelParrilla } from './ui/playlist-panel.js';
import { conectarMando } from './ui/remote.js';
import { crearPanelBusqueda } from './ui/search-panel.js';
import { crearTele } from './ui/tv.js';

const $ = (id) => document.getElementById(id);
const dosDigitos = (n) => String(n).padStart(2, '0');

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
  const tele = crearTele({
    osd: $('osd'), estatica: $('estatica'), apagada: $('apagada'), aviso: $('aviso'),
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
  const estado = {
    encendida: false,
    canal: prefs.canal <= total ? prefs.canal : 1,
    indice: 0,
    volumen: prefs.volumen,
    silencio: false,
    favoritos: prefs.favoritos,
  };
  let reproductor = null;
  let temporizadorAviso = null;
  let fallos = 0;
  let digitos = '';
  let temporizadorDigitos = null;

  const lista = () => videosDelCanal(canales, videos, estado.canal, estado.favoritos);
  const nombreCanal = (n) => canales.find((c) => c.numero === n)?.nombre ?? '';
  const guardar = () => guardarPreferencias(almacen, { canal: estado.canal, volumen: estado.volumen, favoritos: estado.favoritos });

  function actualizarBotonFavorito() {
    const video = lista()[estado.indice];
    const marcado = Boolean(video) && esFavorito(estado.favoritos, video.id);
    $('btn-fav').setAttribute('aria-pressed', String(marcado));
    $('btn-fav').setAttribute('aria-label', marcado ? 'Quitar de favoritos' : 'Marcar como favorito');
  }

  /** @spec REQ-01, REQ-04, REQ-07 */
  function reproducirActual(conEstatica) {
    clearTimeout(temporizadorAviso);
    tele.ocultarAviso();
    const video = lista()[estado.indice];
    const cabecera = `CH ${dosDigitos(estado.canal)}  ${nombreCanal(estado.canal).toUpperCase()}`;
    if (conEstatica) tele.pasarEstatica();
    if (video) {
      tele.mostrarSinPrograma(null);
      if (reproductor) reproductor.cargar(video.id);
      tele.mostrarOsd([cabecera, `${video.title} · ${video.artist}`]);
    } else {
      tele.mostrarSinPrograma('SIN PROGRAMACIÓN');
      if (reproductor) reproductor.detener();
      tele.mostrarOsd([cabecera]);
    }
    actualizarBotonFavorito();
  }

  /** @spec REQ-06 */
  function alFinDeVideo() {
    estado.indice = indiceSiguiente(estado.indice, lista().length);
    reproducirActual(false);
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
      temporizadorAviso = setTimeout(alFinDeVideo, SEGUNDOS_AVISO * 1000);
    }
  }

  async function alternarEnergia() {
    estado.encendida = !estado.encendida;
    tele.encender(estado.encendida);
    clearTimeout(temporizadorAviso);
    if (!estado.encendida) {
      if (reproductor) reproductor.detener();
    } else {
      if (!reproductor) {
        try {
          reproductor = await crearReproductor('reproductor', {
            volumen: estado.volumen,
            onFin: alFinDeVideo,
            onError: alErrorDeVideo,
            onReproduciendo: () => { fallos = 0; tele.ocultarAviso(); },
          });
        } catch (e) {
          if (!(e instanceof Error)) throw e;
          tele.mostrarAviso('No se pudo cargar el reproductor de YouTube. Revisa tu conexión y abre la página con start.cmd, no con doble clic.', null);
        }
      }
      if (estado.encendida) reproducirActual(true);
    }
  }

  /** @spec REQ-03 */
  function irACanal(numero) {
    if (!estado.encendida) return;
    estado.canal = numero;
    estado.indice = 0;
    fallos = 0;
    guardar();
    reproducirActual(true);
  }

  /** @spec REQ-03 */
  function teclearDigito(digito) {
    if (!estado.encendida) return;
    clearTimeout(temporizadorDigitos);
    digitos = (digitos + digito).slice(-2);
    const numero = canalDesdeTexto(digitos, total);
    if (numero !== null) {
      irACanal(numero);
      digitos = '';
    }
    temporizadorDigitos = setTimeout(() => { digitos = ''; }, 1500);
  }

  /** @spec REQ-05 */
  function mostrarVolumen() {
    const bloques = Math.round(estado.volumen / 10);
    tele.mostrarOsd(estado.silencio ? ['SILENCIO'] : [`VOL ${'█'.repeat(bloques)}${'░'.repeat(10 - bloques)} ${estado.volumen}`]);
  }

  function cambiarVolumen(delta) {
    if (!estado.encendida) return;
    estado.volumen = Math.min(100, Math.max(0, estado.volumen + delta));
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
    if (estado.canal === canalParrilla && estado.encendida) {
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
    if (!estado.encendida || !video) return;
    const eraFavorito = esFavorito(estado.favoritos, video.id);
    actualizarFavoritos(alternarFavorito(estado.favoritos, video.id), video.id);
    tele.mostrarOsd([eraFavorito ? 'Quitado de favoritos' : '★ Añadido a favoritos']);
  }

  function verVideo(canal, indice) {
    estado.canal = canal;
    estado.indice = indice;
    fallos = 0;
    guardar();
    if (estado.encendida) reproducirActual(true);
    else alternarEnergia();
  }

  const panelBusqueda = crearPanelBusqueda(
    { entrada: $('entrada-busqueda'), formulario: $('form-busqueda'), lista: $('resultados'), vacio: $('busqueda-vacia') },
    {
      buscar: (texto) => buscarVideos(videos, texto),
      nombreCanal,
      esFavorito: (id) => esFavorito(estado.favoritos, id),
      reproducir: (video) => verVideo(video.channel, videos.filter((v) => v.channel === video.channel).findIndex((v) => v.id === video.id)),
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
    energia: alternarEnergia,
    'canal-mas': () => irACanal(canalSiguiente(estado.canal, total)),
    'canal-menos': () => irACanal(canalAnterior(estado.canal, total)),
    'vol-mas': () => cambiarVolumen(10),
    'vol-menos': () => cambiarVolumen(-10),
    silencio: alternarSilencio,
    digito: teclearDigito,
    favorito: alternarFavoritoActual,
  });

  tele.encender(false);
  panelBusqueda.refrescar();
  panelParrilla.refrescar();
}

iniciar();
