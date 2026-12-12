// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { urlDeArchivo } from '../domain/playback.js';

const URL_API = 'https://www.youtube.com/iframe_api';
const ESPERA_API_MS = 10000;
/** Códigos de MediaError del elemento <video> → códigos propios que entiende clasificarErrorReproductor. */
const ERROR_VIDEO = { 2: 'ia-red', 3: 'ia-formato', 4: 'ia-no-disponible' };

/**
 * Carga la API del reproductor de YouTube (una sola vez).
 * @returns {Promise<any>}
 */
export function cargarApiYouTube() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  return new Promise((resolver, rechazar) => {
    const limite = setTimeout(() => rechazar(new Error('YouTube no respondió')), ESPERA_API_MS);
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(limite);
      resolver(window.YT);
    };
    const script = document.createElement('script');
    script.src = URL_API;
    script.onerror = () => {
      clearTimeout(limite);
      rechazar(new Error('No se pudo cargar el reproductor de YouTube'));
    };
    document.head.append(script);
  });
}

/**
 * Envoltorio del reproductor de YouTube (dominio sin cookies, RNF-04).
 * @spec REQ-01, REQ-06, REQ-13, REQ-14, REQ-22
 * @param {string} idElemento
 * @param {{ volumen: number, onFin: () => void, onError: (codigo: number) => void, onReproduciendo: () => void, onPublicidad?: (activa: boolean) => (number | null | void) }} opciones
 *   onPublicidad avisa de que empieza (true) o acaba (false) un anuncio de YouTube; al acabar puede
 *   devolver el segundo en el que debe estar ahora la emisión en directo.
 * @returns {Promise<{ cargar: (id: string, segundos?: number) => void, volumen: (n: number) => void, silenciar: (s: boolean) => void, detener: () => void, pausar: () => void, reanudar: () => void }>}
 */
async function crearReproductorYouTube(idElemento, opciones) {
  const YT = await cargarApiYouTube();
  return new Promise((resolver) => {
    let listo = false;
    let pendiente = null;
    // Video que debería estar sonando y segundo de la emisión en el que debía empezar. Los anuncios
    // de YouTube se cuelan antes (o en medio) y, si no los vigilamos, descolocan la programación.
    let actual = null;
    let ajustado = true;
    let enAnuncio = false;
    let tramoVisto = 0; // último segundo visto mientras el video no arranca
    const MARGEN_SEGUNDOS = 5;

    function avisarAnuncio(activo) {
      if (enAnuncio === activo) return;
      enAnuncio = activo;
      return opciones.onPublicidad?.(activo);
    }

    // Un anuncio previo no emite ningún aviso propio: el estado sigue en "sin empezar" (-1) pero el
    // reloj avanza. Eso lo distingue de una carga normal, donde el reloj está quieto hasta que arranca.
    setInterval(() => {
      if (!listo || !actual || enAnuncio) return;
      try {
        const t = jugador.getCurrentTime();
        const avanza = t > tramoVisto + 0.3;
        tramoVisto = t;
        if (jugador.getPlayerState() === YT.PlayerState.UNSTARTED && avanza && t > 0.5 && Math.abs(t - actual.startSeconds) > 1) avisarAnuncio(true);
      } catch { /* el reproductor aún no está listo */ }
    }, 500);

    /** Es el video del canal (y no un anuncio) el que está sonando. */
    const esElVideo = () => {
      try {
        const datos = jugador.getVideoData?.();
        return !actual || !datos?.video_id || datos.video_id === actual.videoId;
      } catch {
        return true;
      }
    };
    const jugador = new YT.Player(idElemento, {
      host: 'https://www.youtube-nocookie.com',
      width: '100%',
      height: '100%',
      playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, rel: 0, modestbranding: 1, playsinline: 1, origin: window.location.origin },
      events: {
        onReady: () => {
          listo = true;
          jugador.setVolume(opciones.volumen);
          if (pendiente !== null) {
            actual = pendiente;
            tramoVisto = 0;
            ajustado = actual.startSeconds === 0;
            jugador.loadVideoById(pendiente);
          }
          pendiente = null;
          resolver({
            cargar: (id, segundos = 0) => {
              const datos = { videoId: id, startSeconds: Math.max(0, Math.floor(segundos)) };
              if (listo) {
                actual = datos;
                tramoVisto = 0;
                enAnuncio = false;
                ajustado = datos.startSeconds === 0;
                jugador.loadVideoById(datos);
              } else pendiente = datos;
            },
            volumen: (n) => jugador.setVolume(n),
            silenciar: (s) => (s ? jugador.mute() : jugador.unMute()),
            detener: () => {
              actual = null;
              enAnuncio = false;
              jugador.stopVideo();
            },
            pausar: () => jugador.pauseVideo(),
            reanudar: () => jugador.playVideo(),
          });
        },
        onStateChange: (e) => {
          if (!actual) return;
          if (e.data === YT.PlayerState.ENDED) {
            // Al acabar un anuncio YouTube a veces avisa de "fin" aunque el video ni haya empezado:
            // solo cuenta como fin si el video del canal llegó de verdad a su final.
            const duracion = jugador.getDuration?.() ?? 0;
            const llegoAlFinal = esElVideo() && duracion > 0 && jugador.getCurrentTime() >= duracion - MARGEN_SEGUNDOS;
            if (llegoAlFinal) opciones.onFin();
            else jugador.loadVideoById(actual);
          }
          if (e.data === YT.PlayerState.PLAYING) {
            // Anuncio en pantalla: no damos el video por empezado ni tocamos su posición
            if (!esElVideo()) return;
            // Terminó el anuncio: la emisión siguió su curso, así que el video entra "ya empezado"
            const vivo = enAnuncio ? avisarAnuncio(false) : undefined;
            const destino = typeof vivo === 'number' ? vivo : actual.startSeconds;
            if (!ajustado || typeof vivo === 'number') {
              ajustado = true;
              if (Math.abs(jugador.getCurrentTime() - destino) > MARGEN_SEGUNDOS) jugador.seekTo(destino, true);
            }
            if (vivo === undefined || typeof vivo === 'number') opciones.onReproduciendo();
          }
        },
        onError: (e) => opciones.onError(e.data),
      },
    });
  });
}

/**
 * Reproductor de la tele: un <video> para los archivos de Internet Archive y el de YouTube para el
 * resto. El de YouTube solo se carga la primera vez que hace falta, así que un canal de series no
 * depende de YouTube. Solo se ve el que está en uso.
 * @spec REQ-01, REQ-06, REQ-13, REQ-14, REQ-22
 * @param {string} idYouTube id del <div> donde YouTube pone su iframe
 * @param {string} idArchive id del <video> para Internet Archive
 * @param {{ volumen: number, onFin: () => void, onError: (codigo: number | string) => void, onReproduciendo: () => void, onCargando?: (cargando: boolean) => void, onPublicidad?: (activa: boolean) => (number | null | void) }} opciones
 * @returns {{ cargar: (video: { id: string, fuente?: string, archivo?: string }, segundos?: number) => void, volumen: (n: number) => void, silenciar: (s: boolean) => void, detener: () => void, pausar: () => void, reanudar: () => void }}
 */
export function crearReproductor(idYouTube, idArchive, opciones) {
  const archive = document.getElementById(idArchive);
  let youtube = null; // Promise del reproductor de YouTube
  let activo = null; // 'archive' | 'youtube' | null
  let peticion = 0; // descarta las cargas de YouTube que llegan tarde
  let volumen = opciones.volumen;
  let silencio = false;

  archive.addEventListener('ended', () => opciones.onFin());
  // Archive tarda en arrancar y se corta si la conexión falla: mientras no hay imagen se ve la estática de la tele
  const cargando = (si) => opciones.onCargando?.(si);
  archive.addEventListener('waiting', () => { if (activo === 'archive') cargando(true); });
  archive.addEventListener('playing', () => { cargando(false); opciones.onReproduciendo(); });
  archive.addEventListener('error', () => {
    cargando(false);
    const codigo = archive.error?.code;
    if (activo === 'archive' && codigo !== undefined && codigo !== 1) opciones.onError(ERROR_VIDEO[codigo] ?? 'ia-formato');
  });

  const elementoYouTube = () => document.getElementById(idYouTube);

  function mostrar(cual) {
    activo = cual;
    archive.hidden = cual !== 'archive';
    const yt = elementoYouTube();
    if (yt) yt.hidden = cual !== 'youtube';
  }

  function parar() {
    peticion += 1;
    cargando(false);
    archive.pause();
    archive.removeAttribute('src');
    archive.load();
    if (youtube) youtube.then((r) => r.detener());
  }

  function reproductorYouTube() {
    if (!youtube) {
      youtube = crearReproductorYouTube(idYouTube, { ...opciones, volumen }).then((r) => {
        r.volumen(volumen);
        r.silenciar(silencio);
        return r;
      });
      youtube.catch(() => { youtube = null; });
    }
    return youtube;
  }

  return {
    cargar: (video, segundos = 0) => {
      const inicio = Math.max(0, Math.floor(segundos));
      parar();
      const mia = peticion;
      if (video.fuente === 'archive') {
        mostrar('archive');
        archive.volume = volumen / 100;
        archive.muted = silencio;
        // "#t=" coloca el video en el segundo de la emisión en directo sin esperar a los metadatos
        cargando(true);
        archive.src = `${urlDeArchivo(video.archivo)}${inicio > 0 ? `#t=${inicio}` : ''}`;
        // Si se corta una carga por otra, el navegador rechaza la promesa: el "error" del <video> ya avisa de lo demás
        archive.play().catch(() => {});
      } else {
        mostrar('youtube');
        reproductorYouTube().then(
          (r) => { if (mia === peticion) r.cargar(video.id, inicio); },
          () => { if (mia === peticion) opciones.onError('yt-api'); },
        );
      }
    },
    volumen: (n) => {
      volumen = n;
      archive.volume = n / 100;
      if (youtube) youtube.then((r) => r.volumen(n));
    },
    silenciar: (s) => {
      silencio = s;
      archive.muted = s;
      if (youtube) youtube.then((r) => r.silenciar(s));
    },
    detener: () => {
      parar();
      activo = null;
    },
    pausar: () => {
      if (activo === 'archive') archive.pause();
      else if (youtube) youtube.then((r) => r.pausar());
    },
    reanudar: () => {
      if (activo === 'archive') archive.play().catch(() => {});
      else if (youtube) youtube.then((r) => r.reanudar());
    },
  };
}
