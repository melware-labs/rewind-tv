// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

// Pixel art en el navegador: baja una imagen a pocos píxeles y la pasa a la paleta de la sala con
// tramado de Bayer. La usan los pósters de la pared y las portadas de los estantes.
// @spec RNF-05

/** Paleta del atardecer de la sala: tinta, ciruelas, malvas, rosa viejo, crema, ámbar, maderas y un par de azules apagados */
const PALETA = ['#170d1c', '#33193a', '#5a2f55', '#87506e', '#bf7a8a', '#e6b2a3', '#f6e5c8', '#f3bd5c',
  '#d9822b', '#a24d2b', '#5f3424', '#97683f', '#3b4f6b', '#6d93a1', '#a8bf9c', '#fff8ea']
  .map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
/** Matriz de Bayer 4×4 (tramado ordenado, el de las consolas de 16 bits) */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
const FUERZA_TRAMA = 48;

/**
 * Carga una imagen sin referrer. Con CORS se puede reducir su paleta; si el servidor no lo
 * permite, se dibuja igual (solo a baja resolución) y la pixelación sigue viéndose.
 * @param {string} url
 * @returns {Promise<HTMLImageElement>}
 */
export function cargar(url) {
  return new Promise((resolver, rechazar) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.onload = () => resolver(img);
    img.onerror = rechazar;
    img.src = url;
  });
}

/**
 * Dibuja la imagen en el lienzo a lado × lado píxeles y, si se puede, le baja la paleta.
 * Con paleta: false solo se baja la resolución y se conservan los colores (portadas reconocibles).
 * Con niveles: n cada canal se reduce a n tonos con tramado: conserva los colores de la imagen
 * (se reconoce) y le da la textura de pixel art de la sala (los pósters).
 */
export function pixelar(lienzo, img, lado, proporcion = 1, { paleta = true, niveles = 0 } = {}) {
  const alto = Math.round(lado * proporcion);
  lienzo.width = lado;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // recorte con la proporción pedida: centrado a lo ancho y cargado hacia arriba a lo alto, para no cortar cabezas
  const cw = Math.min(img.naturalWidth, img.naturalHeight / proporcion);
  const chh = cw * proporcion;
  ctx.drawImage(img, (img.naturalWidth - cw) / 2, (img.naturalHeight - chh) * 0.2, cw, chh, 0, 0, lado, alto);
  if (!paleta) return;
  try {
    const datos = ctx.getImageData(0, 0, lado, alto);
    if (niveles > 1) {
      const paso = 255 / (niveles - 1);
      const d = datos.data;
      for (let y = 0; y < alto; y += 1) {
        for (let x = 0; x < lado; x += 1) {
          const i = (y * lado + x) * 4;
          const umbral = BAYER[(y % 4) * 4 + (x % 4)] * paso;
          for (let c = 0; c < 3; c += 1) {
            // un poco más de contraste y el canal al tono más cercano
            const v = (d[i + c] - 128) * 1.12 + 128 + umbral;
            d[i + c] = Math.max(0, Math.min(255, Math.round(v / paso) * paso));
          }
        }
      }
      ctx.putImageData(datos, 0, 0);
      return;
    }
    // cada píxel va al color más cercano de la paleta, con el tramado de Bayer para los degradados
    const d = datos.data;
    for (let y = 0; y < alto; y += 1) {
      for (let x = 0; x < lado; x += 1) {
        const i = (y * lado + x) * 4;
        const umbral = BAYER[(y % 4) * 4 + (x % 4)] * FUERZA_TRAMA;
        const r = d[i] + umbral, g = d[i + 1] + umbral, b = d[i + 2] + umbral;
        let mejor = PALETA[0], dist = Infinity;
        for (const p of PALETA) {
          const dr = r - p[0], dg = g - p[1], db = b - p[2];
          const e = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
          if (e < dist) { dist = e; mejor = p; }
        }
        d[i] = mejor[0]; d[i + 1] = mejor[1]; d[i + 2] = mejor[2];
      }
    }
    ctx.putImageData(datos, 0, 0);
  } catch {
    // Sin CORS el lienzo queda bloqueado para leer: se queda solo con la baja resolución
  }
}
