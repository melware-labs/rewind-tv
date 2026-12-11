// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { CATALOGO } from './data/catalog.js';
import { validarCatalogo } from './domain/catalog.js';
import { canalAnterior, canalDesdeTexto, canalSiguiente, indiceSiguiente, puedeSeguirDigito, videosDelCanal } from './domain/channels.js';
import { clasificarErrorReproductor, SEGUNDOS_AVISO, urlDeYouTube } from './domain/playback.js';
import { posicionEnDirecto, siguienteEnDirecto } from './domain/directo.js';
import { estadoInicial } from './domain/estado.js';
import { categoriaDe, formatoDisco } from './domain/formatos.js';
import { horaCorta, programacionDesde } from './domain/parrilla.js';
import { ajustarVolumen, MS_CENTRO, cabeceraCanal, cabeceraFuente, lineaVideo, nombreFuente, textoModo, textoRotulo, textoVolumen } from './domain/osd.js';
import { alternarFavorito, esFavorito } from './domain/playlist.js';
import { cargarPreferencias, guardarPreferencias, preferenciasPorDefecto } from './domain/storage.js';
import { crearAparato } from './ui/aparatos.js';
import { crearCabecera } from './ui/cabecera.js';
import { crearCanales } from './ui/canales.js';
import { crearDiscoteca } from './ui/discoteca.js';
import { crearEscritorio } from './ui/escritorio.js';
import { POSTERS } from './data/posters.js';
import { crearGuia } from './ui/guia.js';
import { crearIntro, MS_INTRO } from './ui/intro.js';
import { hacerGirable } from './ui/perilla.js';
import { crearProgramacion } from './ui/programacion.js';
import { crearReproductor } from './ui/player.js';
import { conectarMando } from './ui/remote.js';
import { crearTele } from './ui/tv.js';

const $ = (id) => document.getElementById(id);
/** Cada cuánto se refrescan la guía y los canales (los programas avanzan con el reloj). */
const MS_REFRESCO_GUIA = 15000;
/** Espera tras el último giro de la perilla de canales antes de fijar el canal: así no se carga un video por cada paso. */
const MS_FIJAR_SINTONIA = 450;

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
  // La página siempre abre arriba, con la tele entera a la vista: sin saltos a una sección
  // guardada en la dirección ni a la posición de la visita anterior
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  const tele = crearTele({
    pantalla: $('pantalla'), centro: $('centro'), centroTexto: $('centro-texto'), rotulo: $('rotulo'), osd: $('osd'), estatica: $('estatica'), apagada: $('apagada'), aviso: $('aviso'),
    avisoTexto: $('aviso-texto'), avisoEnlace: $('aviso-enlace'), sinPrograma: $('sin-programa'), luz: $('luz'), pausa: $('pausa'),
  });
  const cabecera = crearCabecera({ reloj: $('reloj'), onAir: $('on-air'), onAirTexto: $('on-air-texto'), menu: $('menu-tele'), boton: document.querySelector('.tecla-menu') });
  const catalogo = validarCatalogo(CATALOGO);
  if (!catalogo.ok) {
    $('apagada').textContent = catalogo.error;
    return;
  }
  const { canales, videos, descartados } = catalogo.value;
  if (descartados.length > 0) console.warn('Rewind TV: entradas descartadas del catálogo', descartados);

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
  let pausado = false;
  let canalSintonia = null;
  /** Cuántos programas por delante muestra la caja DESPUÉS del módulo de programación (botón ›). */
  let desfaseSigue = 1;
  let canalConsola = null;
  let temporizadorSintonia = null;
  let temporizadorRotulo = null;
  /**
   * Entrada AV: formato ('vhs', 'cd' o 'casete') de lo que se eligió en la Discoteca o la
   * Videoteca, como si se metiera la cinta o el disco en el aparato. null = se ve la antena.
   */
  let fuente = null;
  /** La intro con música suena una vez por visita, en el primer encendido. */
  const intro = crearIntro();
  let introHecha = false;
  let finIntro = 0;
  const temporizadoresPantalla = {};

  /** Pone una clase de animación en la pantalla durante ms milisegundos (la reinicia si ya estaba). */
  function marcarPantalla(clase, ms) {
    const pantalla = $('pantalla');
    clearTimeout(temporizadoresPantalla[clase]);
    pantalla.classList.remove(clase);
    void pantalla.offsetWidth;
    pantalla.classList.add(clase);
    temporizadoresPantalla[clase] = setTimeout(() => pantalla.classList.remove(clase), ms);
  }

  const listaDe = (n) => videosDelCanal(canales, videos, n, estado.favoritos);
  const lista = () => listaDe(estado.canal);
  const enParrilla = () => estado.canal === canalParrilla;
  const dosDigitos = (n) => String(n).padStart(2, '0');
  const textoCentro = () => (fuente ? 'AV' : dosDigitos(estado.canal));
  const nombreCanal = (n) => canales.find((c) => c.numero === n)?.nombre ?? '';
  const guardar = () => guardarPreferencias(almacen, { canal: estado.canal, volumen: estado.volumen, favoritos: estado.favoritos });

  function actualizarBotonFavorito() {
    const video = lista()[estado.indice];
    const marcado = Boolean(video) && esFavorito(estado.favoritos, video.id);
    // Los mandos de la tele y los del panel del teléfono comparten acción y estado
    for (const b of document.querySelectorAll('[data-accion="favorito"]')) {
      b.setAttribute('aria-pressed', String(marcado));
      b.setAttribute('aria-label', marcado ? 'Quitar de favoritos' : 'Marcar como favorito');
    }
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

  /**
   * La aguja de la perilla de canales apunta al canal y la de volumen gira con el volumen. @spec REQ-19, REQ-22
   */
  function actualizarPerillas(canal = estado.canal) {
    $('perilla-canal').style.setProperty('--giro', `${(canal - 1) * 30}deg`);
    $('perilla-volumen').style.setProperty('--giro', `${-135 + estado.volumen * 2.7}deg`);
    $('mandos-canal').textContent = dosDigitos(canal);
    $('mandos-nombre').textContent = nombreCanal(canal);
    $('perilla-canal').setAttribute('aria-valuenow', String(canal));
    $('perilla-canal').setAttribute('aria-valuetext', `Canal ${canal}, ${nombreCanal(canal)}`);
  }


  /**
   * Módulo PROGRAMACIÓN de la portada: lo que hay en la tele ahora (o lo que emite el canal si está
   * apagada) y lo que viene después; también la guía, los canales y lo que suena en los estantes.
   * @spec REQ-22
   */
  function refrescarPaneles() {
    const ahora = Date.now();
    const franja = (p) => `${horaCorta(p.inicioMs)} – ${horaCorta(p.finMs)}`;
    if (canalConsola !== estado.canal) { canalConsola = estado.canal; desfaseSigue = 1; }
    const videosCanal = lista();
    const programas = enParrilla() ? [] : programacionDesde(videosCanal, ahora, 4);
    const enTele = estado.encendida ? videosCanal[estado.indice] : undefined;
    const enDirecto = estado.encendida && estado.directo;
    // Lo que está "en antena": en directo, el programa del horario; a la carta, el video elegido.
    const actual = enTele ?? programas[0]?.video;
    const enAv = Boolean(fuente) && estado.encendida;
    const origen = enAv ? nombreFuente(fuente) : nombreCanal(estado.canal);
    $('consola-canal').textContent = enAv ? 'AV' : dosDigitos(estado.canal);
    $('consola-canal').previousElementSibling.textContent = enAv ? 'IN' : 'CH';
    $('consola-estado').textContent = enAv ? `Entrada AV · ${origen}` : estado.encendida ? 'Ahora en antena' : 'En antena · tele apagada';
    $('consola-punto').classList.toggle('apagado', !estado.encendida);
    $('consola-hora').textContent = enAv ? `▶ ${origen}` : actual && (enDirecto || !estado.encendida) && programas[0] ? franja(programas[0]) : estado.encendida && actual ? 'A la carta' : '';
    $('consola-ahora').textContent = actual ? actual.title : 'Sin programación';
    $('consola-nombre').textContent = actual ? `${actual.artist} · ${origen}` : origen;
    // Después: siguiente del horario o de la lista, avanzando con el botón ›.
    let sigue = null;
    let sigueHora = '';
    if ((enDirecto || !estado.encendida) && programas.length > desfaseSigue) {
      sigue = programas[desfaseSigue].video;
      sigueHora = franja(programas[desfaseSigue]);
    } else if (videosCanal.length > 1) {
      const base = estado.encendida ? estado.indice : 0;
      const indice = base + desfaseSigue;
      sigue = enParrilla() ? videosCanal[indice] ?? null : videosCanal[indice % videosCanal.length];
      sigueHora = sigue ? (desfaseSigue === 1 ? 'A continuación' : `Dentro de ${desfaseSigue}`) : '';
    }
    $('consola-sigue-hora').textContent = sigueHora || ' ';
    $('consola-sigue').textContent = sigue ? `${sigue.title} · ${sigue.artist}` : 'Fin de la lista';
    $('consola').classList.toggle('on', estado.encendida);
    $('pantalla').classList.toggle('en-av', enAv);
    cabecera.alAire(estado.encendida);
    programacion.actualizar(estado.canal, estado.encendida);
    selectorCanales.actualizar(estado.canal, estado.encendida);
    for (const estanteria of estanterias) estanteria.marcar(enTele ? enTele.id : null);
    // Los aparatos de las secciones se animan con lo que pone la tele
    const formatoTele = enTele ? formatoDisco(enTele) : null;
    aparatos.disco.activar(formatoTele === 'casete' || formatoTele === 'cd');
    aparatos.video.activar(formatoTele === 'vhs');
    aparatos.antena.activar(enDirecto);
  }

  /** El botón PLAY solo pausa a la carta: el directo no se detiene (REQ-14). @spec REQ-22 */
  function actualizarBotonPausa() {
    for (const b of document.querySelectorAll('[data-accion="pausa"]')) {
      b.setAttribute('aria-pressed', String(pausado));
      b.classList.toggle('bloqueado', estado.directo);
    }
    tele.mostrarPausa(pausado);
  }

  /** @spec REQ-01, REQ-04, REQ-07, REQ-14, REQ-15 */
  function reproducirActual(conEstatica) {
    actualizarPerillas();
    clearTimeout(temporizadorAviso);
    tele.ocultarAviso();
    pausado = false;
    const video = lista()[estado.indice];
    const cabeceraOsd = fuente ? cabeceraFuente(fuente) : cabeceraCanal(estado.canal, nombreCanal(estado.canal));
    if (conEstatica) tele.pasarEstatica();
    if (video) {
      tele.mostrarSinPrograma(null);
      if (reproductor) reproductor.cargar(video.id, segundos);
      tele.mostrarCentro(textoCentro(), MS_CENTRO + 3000);
      tele.mostrarOsd([cabeceraOsd, lineaVideo(video), fuente ? '▶ PLAY' : textoModo(estado.directo)]);
      // Primero el ident con el número y después el rótulo, como en una cadena: nunca a la vez
      tele.ocultarRotulo();
      clearTimeout(temporizadorRotulo);
      temporizadorRotulo = setTimeout(mostrarRotuloActual, MS_CENTRO + 400);
    } else {
      tele.ocultarCentro();
      clearTimeout(temporizadorRotulo);
      tele.mostrarSinPrograma('SIN PROGRAMACIÓN');
      tele.ocultarRotulo();
      if (reproductor) reproductor.detener();
      tele.mostrarOsd([cabeceraOsd]);
    }
    actualizarBotonFavorito();
    actualizarBotonPausa();
    refrescarPaneles();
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

  /**
   * Un anuncio de YouTube ocupa la pantalla antes del video. Se avisa con un rótulo de PUBLICIDAD y, al
   * acabar, la emisión en directo ya ha avanzado: devuelve el segundo en el que debe estar el video
   * (o null si ahora toca otro video, que se carga aquí).
   * @returns {number | null | undefined}
   */
  function alPublicidad(activa) {
    if (activa) {
      clearTimeout(temporizadorRotulo);
      tele.ocultarRotulo();
      tele.ocultarCentro();
      tele.mostrarOsd(['PUBLICIDAD', 'Enseguida sigue tu programa']);
      return undefined;
    }
    tele.ocultarOsd();
    if (!estado.directo || fuente || enParrilla()) return undefined;
    const posicion = posicionEnDirecto(lista(), Date.now());
    if (!posicion) return undefined;
    segundos = posicion.segundos;
    if (posicion.indice === estado.indice) return posicion.segundos;
    estado.indice = posicion.indice;
    reproducirActual(false);
    return null;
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
    fuente = null;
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
    cabecera.alAire(estado.encendida); // ON AIR se enciende con el piloto, sin esperar a YouTube
    clearTimeout(temporizadorAviso);
    clearTimeout(temporizadorSintonia);
    canalSintonia = null;
    if (!estado.encendida) {
      pausado = false;
      actualizarBotonPausa();
      if (reproductor) reproductor.detener();
      refrescarPaneles();
    } else {
      // La intro arranca aquí, dentro del clic: el navegador solo deja sonar audio tras un gesto
      if (!introHecha) {
        introHecha = true;
        finIntro = Date.now() + MS_INTRO;
        marcarPantalla('intro', MS_INTRO);
        if (!estado.silencio) intro.reproducir(estado.volumen);
      }
      if (!reproductor) {
        try {
          reproductor = await crearReproductor('reproductor', {
            volumen: estado.volumen,
            onFin: alFinDeVideo,
            onError: alErrorDeVideo,
            onReproduciendo: () => { fallos = 0; tele.ocultarAviso(); if (!pausado) tele.mostrarCentro(textoCentro()); },
            onPublicidad: alPublicidad,
          });
        } catch (e) {
          if (!(e instanceof Error)) throw e;
          tele.mostrarAviso('No se pudo cargar el reproductor de YouTube. Revisa tu conexión y abre la página con start.cmd, no con doble clic.', null);
        }
      }
      if (estado.encendida) {
        if (!conservar) {
          fuente = null;
          estado.directo = false;
          segundos = 0;
          if (!enParrilla()) sintonizarDirecto();
        }
        reproducirActual(true);
        // Mientras suena el jingle, el video va bajito por debajo y recupera su volumen al terminar
        const quedaIntro = finIntro - Date.now();
        if (reproductor && quedaIntro > 0) {
          const r = reproductor;
          r.volumen(Math.round(estado.volumen * 0.15));
          setTimeout(() => r.volumen(estado.volumen), quedaIntro);
        }
      }
    }
  }

  /** @spec REQ-03 */
  function irACanal(numero) {
    if (!estado.encendida) return;
    fuente = null;
    estado.canal = numero;
    estado.indice = 0;
    segundos = 0;
    estado.directo = false;
    if (numero !== canalParrilla) sintonizarDirecto();
    fallos = 0;
    guardar();
    reproducirActual(true);
  }

  /** Desde la guía o la botonera de canales: si la tele está apagada, se enciende en ese canal. @spec REQ-22 */
  function sintonizarCanal(numero) {
    document.getElementById('inicio').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (estado.encendida) {
      irACanal(numero);
    } else {
      estado.canal = numero;
      guardar();
      alternarEnergia(false);
    }
  }

  /**
   * Ruleta de sintonía: mientras gira se ve nieve y el número de canal va pasando; el canal se
   * fija al dejar de girar. @spec REQ-22
   */
  function girarSintonia(delta) {
    if (!estado.encendida) return;
    const base = canalSintonia ?? estado.canal;
    canalSintonia = delta > 0 ? canalSiguiente(base, total) : canalAnterior(base, total);
    actualizarPerillas(canalSintonia);
    tele.ruido(true);
    tele.mostrarOsd([cabeceraCanal(canalSintonia, nombreCanal(canalSintonia))]);
    clearTimeout(temporizadorSintonia);
  }

  function fijarSintonia() {
    clearTimeout(temporizadorSintonia);
    temporizadorSintonia = setTimeout(() => {
      tele.ruido(false);
      if (canalSintonia !== null && estado.encendida) irACanal(canalSintonia);
      canalSintonia = null;
    }, MS_FIJAR_SINTONIA);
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
    actualizarPerillas();
    estado.silencio = false;
    for (const b of document.querySelectorAll('[data-accion="silencio"]')) b.setAttribute('aria-pressed', 'false');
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
    for (const b of document.querySelectorAll('[data-accion="silencio"]')) b.setAttribute('aria-pressed', String(estado.silencio));
    if (reproductor) reproductor.silenciar(estado.silencio);
    mostrarVolumen();
  }

  /** Pausa y sigue solo a la carta; en directo avisa de que la emisión no se detiene. @spec REQ-14, REQ-22 */
  function alternarPausa() {
    if (!estado.encendida || !reproductor || !lista()[estado.indice]) return;
    if (estado.directo) {
      tele.mostrarOsd(['EN DIRECTO', 'La emisión no se pausa']);
      return;
    }
    pausado = !pausado;
    if (pausado) reproductor.pausar();
    else reproductor.reanudar();
    if (pausado) tele.ocultarOsd();
    else tele.mostrarOsd(['▶ PLAY']);
    actualizarBotonPausa();
  }

  /** Mantiene el video actual al reordenar o quitar favoritos en la parrilla. */
  function actualizarFavoritos(nuevos, idActual) {
    estado.favoritos = nuevos;
    guardar();
    llenarEstantes();
    if (enParrilla() && estado.encendida) {
      const posicion = lista().findIndex((v) => v.id === idActual);
      estado.indice = posicion === -1 ? Math.min(estado.indice, Math.max(0, lista().length - 1)) : posicion;
      if (posicion === -1) reproducirActual(false);
    }
    actualizarBotonFavorito();
    refrescarPaneles();
  }

  function alternarFavoritoActual() {
    const video = lista()[estado.indice];
    if (!estado.encendida || !video || video.kind === 'anuncio') return;
    const eraFavorito = esFavorito(estado.favoritos, video.id);
    actualizarFavoritos(alternarFavorito(estado.favoritos, video.id), video.id);
    tele.mostrarOsd([eraFavorito ? 'Quitado de favoritos' : '★ Añadido a favoritos']);
  }

  /** @param {string | null} formato Si viene de un estante, el aparato por el que entra (AV). */
  function verVideo(canal, indice, formato = null) {
    fuente = formato;
    estado.canal = canal;
    estado.indice = indice;
    estado.directo = false;
    segundos = 0;
    fallos = 0;
    guardar();
    document.getElementById('inicio').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (estado.encendida) reproducirActual(true);
    else alternarEnergia(true);
    // Meter la cinta o el disco: pantalla azul de AV (si no está sonando la intro)
    if (formato && Date.now() >= finIntro) marcarPantalla('cambio-av', 1400);
  }

  const guia = crearGuia({ guia: $('guia'), cerrar: $('guia-cerrar') });
  const reproducirDesdeLista = (video) => verVideo(video.channel, listaDe(video.channel).findIndex((v) => v.id === video.id), formatoDisco(video));
  const deCanal = (n) => (v) => v.channel === n;
  // Un aparato en pixel art sobre cada mueble: el radiograbador y la videocasetera ponen algo al azar
  // de su estante, la antena vuelve al directo y el control remoto hace zapping.
  const aparatos = {
    disco: crearAparato($('aparato-disco'), { alTocar: () => estanterias[0].alAzar() }),
    video: crearAparato($('aparato-video'), { alTocar: () => estanterias[1].alAzar() }),
    antena: crearAparato($('aparato-antena'), {
      alTocar: () => {
        aparatos.antena.pulso();
        if (!estado.encendida) alternarEnergia(true);
        else if (enParrilla()) sintonizarCanal(1); // Mi parrilla no tiene directo: la antena busca el primer canal
        else volverAlDirecto();
      },
    }),
    remoto: crearAparato($('aparato-remoto'), {
      alTocar: () => {
        aparatos.remoto.pulso();
        const n = 1 + Math.floor(Math.random() * (total - 1));
        sintonizarCanal(n >= estado.canal ? n + 1 : n);
      },
    }),
  };
  const estanterias = [
    crearDiscoteca({ pestanas: $('pestanas-disco'), estante: $('estante-disco') }, {
      videos,
      reproducir: reproducirDesdeLista,
      meter: (boton, listo) => aparatos.disco.meter(boton, listo),
      estantes: [
        { id: 'casete', nombre: 'Casetes de los 90', incluye: (v) => formatoDisco(v) === 'casete' },
        { id: 'cd', nombre: 'CDs de los 2000', incluye: (v) => formatoDisco(v) === 'cd' },
      ],
    }),
    crearDiscoteca({ pestanas: $('pestanas-video'), estante: $('estante-video') }, {
      videos: videos.filter((v) => formatoDisco(v) === 'vhs'),
      reproducir: reproducirDesdeLista,
      meter: (boton, listo) => aparatos.video.meter(boton, listo),
      estantes: canales.filter((c) => videos.some((v) => v.channel === c.numero && formatoDisco(v) === 'vhs'))
        .map((c) => ({ id: `canal-${c.numero}`, nombre: c.nombre, incluye: deCanal(c.numero) })),
    }),
  ];
  // Módulos de la portada: discos y cintas con portada, en el orden del catálogo (los más
  // conocidos van primero) y sin repetir portada (dos temas del mismo disco comparten carátula).
  const conPortada = (v) => v.kind !== 'anuncio' && Boolean(v.portada);
  const sinRepetir = (lista) => {
    const vistas = new Set();
    return lista.filter((v) => !vistas.has(v.portada) && vistas.add(v.portada));
  };
  // Dieciséis pósters: los de cine y, para completar la pared, portadas de discos del catálogo (una por artista)
  const porArtista = [...new Map(videos.filter((v) => v.portada).map((v) => [v.artist, { titulo: (v.album || v.title).replace(/\s*[([].*$/, ''), anio: v.year, url: v.portada }])).values()];
  // ...y sin repetir título: dos bandas sonoras de la misma saga no cuelgan dos veces en la pared
  const clave = (titulo) => titulo.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  const colgados = new Set(POSTERS.map((p) => clave(p.titulo)));
  const portadas = porArtista.filter((p) => !colgados.has(clave(p.titulo)) && colgados.add(clave(p.titulo)));
  // Los estantes del mueble se llenan con los favoritos; tocar una cinta la pone en la tele
  const escritorio = crearEscritorio({ escena: $('escena'), lienzo: $('escritorio-fx') }, { posters: [...POSTERS, ...portadas.sort(() => Math.random() - 0.5).slice(0, 8)], alSacar: reproducirDesdeLista });
  const llenarEstantes = () => escritorio.llenarEstantes(estado.favoritos
    .map((id) => videos.find((v) => v.id === id))
    .filter((v) => v && v.kind !== 'anuncio')
    .map((video) => ({ video, formato: formatoDisco(video) })));
  llenarEstantes();
  $('consola-mas').addEventListener('click', () => { desfaseSigue = desfaseSigue >= 3 ? 1 : desfaseSigue + 1; refrescarPaneles(); });
  const programacion = crearProgramacion({ antena: $('en-antena'), lista: $('guia-lista') }, { canales, listaDe, sintonizar: (n) => { aparatos.antena.pulso(); sintonizarCanal(n); } });
  const selectorCanales = crearCanales({ lista: $('canales-lista') }, { canales, listaDe, sintonizar: (n) => { aparatos.remoto.pulso(); sintonizarCanal(n); } });

  conectarMando([document.querySelector('.tele'), document.querySelector('.radio-base'), $('mandos-movil')], {
    energia: () => alternarEnergia(false),
    'canal-mas': () => irACanal(canalSiguiente(estado.canal, total)),
    'canal-menos': () => irACanal(canalAnterior(estado.canal, total)),
    menu: () => { cabecera.cerrarMenu(); guia.alternar(); },
    pantalla: () => cabecera.alternarMenu(),
    'vol-mas': () => cambiarVolumen(10),
    'vol-menos': () => cambiarVolumen(-10),
    silencio: alternarSilencio,
    digito: teclearDigito,
    favorito: alternarFavoritoActual,
    directo: volverAlDirecto,
    rotulo: mostrarRotuloActual,
    pausa: alternarPausa,
  });

  hacerGirable($('perilla-canal'), { pxPorPaso: 30, teclado: true, onPaso: girarSintonia, onSoltar: fijarSintonia });
  hacerGirable($('perilla-volumen'), { pxPorPaso: 12, onPaso: (d) => cambiarVolumen(d * 5) });

  tele.encender(false);
  actualizarPerillas();
  refrescarPaneles();
  setInterval(refrescarPaneles, MS_REFRESCO_GUIA);
}

iniciar();
