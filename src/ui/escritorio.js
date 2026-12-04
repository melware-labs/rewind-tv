// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { cargar, pixelar } from './pixel.js';

/** Un píxel del lienzo de efectos son 3 píxeles de pantalla: el mismo grano que el pixel art del fondo. */
const ESCALA = 3;
/** Medidas de la imagen de fondo (css/img/sala.webp). */
const IMG_ANCHO = 1536;
const IMG_ALTO = 864;
/** Centro del resplandor de la lámpara de lava (px de css/img/sala.webp). */
const LAVA = { x: 208, y: 420 };
/** Pantalla de la lámpara de pie y el centro de su luz sobre la pared. */
const PIE = { luzX: 1478, luzY: 440 };
/** Un píxel de arte del póster mide unos 2,2 píxeles de pantalla; nunca menos de LADO_POSTER de ancho. */
const PX_POSTER = 2.2;
const LADO_POSTER = 36;
/** Tonos por canal en los pósters: colores reconocibles con trama de pixel art. */
const NIVELES_POSTER = 6;
/** Tonos de papel de los pósters, uno detrás de otro; uno de cada tres tiene la esquina despegada. */
const PAPELES = ['blanco', 'crema', 'gris'];
/**
 * Sala del hero. En la pared hay pósters quietos con arte oficial pasado a pixel art; la lámpara de lava y la lámpara de pie
 * se encienden y se apagan, la planta se agita, el tocadiscos gira y la gata se despierta: son sprites
 * animados de cuatro fotogramas. En un lienzo a baja resolución respiran las luces y flota el polvo.
 * Se para fuera de pantalla, con la pestaña oculta y si se pide menos movimiento.
 * @spec REQ-22
 * @param {{ escena: HTMLElement, lienzo: HTMLCanvasElement }} refs
 * @param {{ posters: { titulo: string, anio?: number, url: string }[], alSacar?: (video: any) => void }} opciones
 * @returns {{ llenarEstantes: (favoritos: { video: any, formato: string }[]) => void }}
 */
export function crearEscritorio(refs, opciones) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(refs.escena);
  const activo = () => visible && !document.hidden && !quieto.matches;
  const $ = (sel) => refs.escena.querySelector(sel);
  const sacudir = (el) => { el.classList.remove('sacude'); void el.offsetWidth; el.classList.add('sacude'); };

  // ---------- Pósters de la pared: quietos, cada uno con su imagen ----------
  const posters = [...refs.escena.querySelectorAll('.poster')];
  const lista = [...opciones.posters].sort(() => Math.random() - 0.5);
  posters.forEach(async (el, i) => {
    const p = lista[i % lista.length];
    if (!p) return;
    el.dataset.papel = PAPELES[i % PAPELES.length];
    if (i % 3 === 1) el.dataset.esquina = '';
    el.setAttribute('aria-label', `Póster de ${p.titulo}`);
    const lienzo = el.querySelector('canvas');
    const proporcion = lienzo.clientHeight && lienzo.clientWidth ? lienzo.clientHeight / lienzo.clientWidth : 1.5;
    const lado = Math.max(LADO_POSTER, Math.round(lienzo.clientWidth / PX_POSTER));
    try {
      pixelar(lienzo, await cargar(p.url), lado, proporcion, { niveles: NIVELES_POSTER });
    } catch { /* si falla una imagen, el póster se queda en negro */ }
  });

  // ---------- Interruptores y objetos ----------
  let lavaEncendida = true;
  let pieEncendida = true;
  const lava = $('.punto-lava');
  const pie = $('.punto-pie');
  lava?.addEventListener('click', () => { lavaEncendida = !lavaEncendida; lava.setAttribute('aria-pressed', String(lavaEncendida)); });
  pie?.addEventListener('click', () => { pieEncendida = !pieEncendida; pie.setAttribute('aria-pressed', String(pieEncendida)); });
  // La planta se agita, el tocadiscos para o vuelve a girar y la gata se despierta, bosteza y vuelve a dormir
  const unaVez = (el, clase) => {
    el.classList.remove(clase);
    void el.offsetWidth;
    el.classList.add(clase);
  };
  const planta = $('.punto-planta');
  planta?.addEventListener('click', () => unaVez(planta, 'agitada'));
  planta?.addEventListener('animationend', () => planta.classList.remove('agitada'));
  const gata = $('.punto-gata');
  gata?.addEventListener('click', () => unaVez(gata, 'despierta'));
  gata?.addEventListener('animationend', () => gata.classList.remove('despierta'));
  // Cintas del mueble: los estantes se llenan con los favoritos. La que tocas sale del estante y suena en la tele
  const huecosVhs = [...refs.escena.querySelectorAll('.cinta-vhs')];
  const huecosCasete = [...refs.escena.querySelectorAll('.cinta-casete')];
  const enHueco = new Map();
  for (const cinta of [...huecosVhs, ...huecosCasete]) {
    cinta.addEventListener('click', () => {
      const video = enHueco.get(cinta);
      if (!video) return;
      unaVez(cinta, 'sacada');
      opciones.alSacar?.(video);
    });
    cinta.addEventListener('animationend', () => cinta.classList.remove('sacada'));
  }

  /**
   * Coloca los favoritos en el mueble, en el orden en que se añadieron: la música en la fila de casetes
   * (y, cuando se llena, entre los VHS) y las series y películas en la de VHS. Los huecos sin favorito no se ven.
   */
  function llenarEstantes(favoritos) {
    enHueco.clear();
    const libresVhs = [...huecosVhs];
    const libresCasete = [...huecosCasete];
    for (const { video, formato } of favoritos) {
      const hueco = formato === 'vhs' ? libresVhs.shift() : (libresCasete.shift() ?? libresVhs.shift());
      if (hueco) enHueco.set(hueco, video);
    }
    for (const cinta of [...huecosVhs, ...huecosCasete]) {
      const video = enHueco.get(cinta);
      cinta.hidden = !video;
      if (video) {
        cinta.dataset.titulo = video.title;
        cinta.setAttribute('aria-label', `Favorito: ${video.title} de ${video.artist}. Ponlo en la tele`);
      } else {
        delete cinta.dataset.titulo;
        cinta.setAttribute('aria-label', 'Hueco libre del estante');
      }
    }
  }
  const tocadiscos = $('.punto-tocadiscos');
  tocadiscos?.addEventListener('click', () => tocadiscos.setAttribute('aria-pressed', String(tocadiscos.getAttribute('aria-pressed') !== 'true')));

  // ---------- Lienzo de efectos ----------
  /** Lo último que se dibujó: con menos movimiento solo se repinta si cambia (o si cambia el tamaño). */
  const pintado = { lava: null, pie: null };
  const ctx = refs.lienzo.getContext('2d');
  let ancho = 0;
  let alto = 0;
  let k = 1;
  let dx = 0;
  let dy = 0;
  const medir = () => {
    const W = refs.lienzo.clientWidth;
    const H = refs.lienzo.clientHeight;
    ancho = Math.max(1, Math.round(W / ESCALA));
    alto = Math.max(1, Math.round(H / ESCALA));
    refs.lienzo.width = ancho;
    refs.lienzo.height = alto;
    // El CSS pone el fondo en cover y anclado abajo al centro: aquí se repite esa cuenta
    k = Math.max(W / IMG_ANCHO, H / IMG_ALTO);
    dx = (W - IMG_ANCHO * k) * 0.5;
    dy = H - IMG_ALTO * k;
    pintado.lava = null;
  };
  new ResizeObserver(medir).observe(refs.lienzo);
  medir();
  /** Punto de la imagen de fondo → píxel del lienzo. */
  const px = (ix) => (dx + ix * k) / ESCALA;
  const py = (iy) => (dy + iy * k) / ESCALA;

  const polvo = Array.from({ length: 22 }, () => ({ x: 1300 + Math.random() * 236, y: 380 + Math.random() * 320, v: 0.00012 + Math.random() * 0.0003, f: Math.random() * 6.28 }));

  /** La cera la anima el sprite; el lienzo solo pone el resplandor rosa sobre la pared mientras está encendida. */
  function pintarLava(f) {
    if (!lavaEncendida) return;
    const cx = px(LAVA.x);
    const cy = py(LAVA.y);
    const radio = (90 * k) / ESCALA;
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, radio);
    halo.addColorStop(0, `rgba(255, 70, 160, ${(0.2 + Math.sin(f * 0.05) * 0.07).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(255, 70, 160, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - radio, cy - radio, radio * 2, radio * 2);
  }

  function pintarPie(f) {
    if (!pieEncendida) {
      // Apagada: se tapa el resplandor de la pared y la pantalla queda sin luz
      const lx = px(PIE.luzX);
      const ly = py(PIE.luzY + 60);
      const radio = (330 * k) / ESCALA;
      const sombra = ctx.createRadialGradient(lx, ly, 0, lx, ly, radio);
      sombra.addColorStop(0, 'rgba(4, 14, 26, 0.62)');
      sombra.addColorStop(1, 'rgba(4, 14, 26, 0)');
      ctx.fillStyle = sombra;
      ctx.fillRect(0, 0, ancho, alto);
      return;
    }
    // Encendida: la luz respira y a veces parpadea como una bombilla vieja
    const parpadeo = f % 113 === 0 || f % 113 === 2 ? 0.35 : 1;
    const lx = px(PIE.luzX);
    const ly = py(PIE.luzY);
    const radio = (300 * k) / ESCALA;
    const luz = ctx.createRadialGradient(lx, ly, 0, lx, ly, radio);
    luz.addColorStop(0, `rgba(255, 180, 90, ${((0.13 + Math.sin(f * 0.03) * 0.05) * parpadeo).toFixed(3)})`);
    luz.addColorStop(1, 'rgba(255, 180, 90, 0)');
    ctx.fillStyle = luz;
    ctx.fillRect(0, 0, ancho, alto);
    for (const m of polvo) {
      m.y += m.v * 14000;
      m.f += 0.08;
      if (m.y > 700) { m.y = 380; m.x = 1300 + Math.random() * 236; }
      const brillo = 0.35 + Math.sin(m.f) * 0.3;
      if (brillo <= 0.08) continue;
      ctx.fillStyle = `rgba(255, 214, 140, ${brillo.toFixed(2)})`;
      ctx.fillRect(Math.round(px(m.x + Math.sin(m.f * 0.3) * 8)), Math.round(py(m.y)), 1, 1);
    }
  }

  let ultimo = 0;
  let f = 0;
  const cuadro = (t) => {
    requestAnimationFrame(cuadro);
    // Con menos movimiento se dibuja un único cuadro quieto cuando algo cambia
    if (!visible || document.hidden || t - ultimo < 66) return; // unos 15 cuadros por segundo, como un juego de 16 bits
    if (quieto.matches && f > 0 && lavaEncendida === pintado.lava && pieEncendida === pintado.pie) return;
    ultimo = t;
    if (!quieto.matches) f += 1;
    ctx.clearRect(0, 0, ancho, alto);
    pintarLava(f);
    pintarPie(f);
    pintado.lava = lavaEncendida;
    pintado.pie = pieEncendida;
    if (quieto.matches) f = Math.max(f, 1);
  };
  requestAnimationFrame(cuadro);
  return { llenarEstantes };
}
