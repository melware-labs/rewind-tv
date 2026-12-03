// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

const URL_API = 'https://www.youtube.com/iframe_api';
const ESPERA_API_MS = 10000;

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
 * @spec REQ-01, REQ-06, REQ-13
 * @param {string} idElemento
 * @param {{ volumen: number, onFin: () => void, onError: (codigo: number) => void, onReproduciendo: () => void }} opciones
 * @returns {Promise<{ cargar: (id: string) => void, volumen: (n: number) => void, silenciar: (s: boolean) => void, detener: () => void }>}
 */
export async function crearReproductor(idElemento, opciones) {
  const YT = await cargarApiYouTube();
  return new Promise((resolver) => {
    let listo = false;
    let pendiente = null;
    const jugador = new YT.Player(idElemento, {
      host: 'https://www.youtube-nocookie.com',
      width: '100%',
      height: '100%',
      playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, origin: window.location.origin },
      events: {
        onReady: () => {
          listo = true;
          jugador.setVolume(opciones.volumen);
          if (pendiente !== null) jugador.loadVideoById(pendiente);
          pendiente = null;
          resolver({
            cargar: (id) => (listo ? jugador.loadVideoById(id) : (pendiente = id)),
            volumen: (n) => jugador.setVolume(n),
            silenciar: (s) => (s ? jugador.mute() : jugador.unMute()),
            detener: () => jugador.stopVideo(),
          });
        },
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.ENDED) opciones.onFin();
          if (e.data === YT.PlayerState.PLAYING) opciones.onReproduciendo();
        },
        onError: (e) => opciones.onError(e.data),
      },
    });
  });
}
