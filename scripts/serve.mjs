// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { createServer } from 'node:http';
import { readFile, writeFile, rm } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ok, err } from '../src/domain/result.js';

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PERMITIDOS = ['index.html', 'css', 'src'];
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
};

/**
 * Convierte la ruta de una petición en una ruta de archivo dentro de la raíz.
 * Solo se sirven index.html, css/ y src/: nunca el resto del repositorio.
 * @spec RNF-07
 * @param {string} urlPath
 * @param {string} raiz
 * @returns {import('../src/domain/result.js').Result<string>}
 */
export function resolverRuta(urlPath, raiz = RAIZ) {
  if (typeof urlPath !== 'string') return err('Ruta inválida');
  let decodificada;
  try {
    decodificada = decodeURIComponent(urlPath.split('?')[0]);
  } catch (e) {
    if (!(e instanceof URIError)) throw e;
    return err('Ruta mal codificada');
  }
  if (decodificada.includes('\0')) return err('Ruta inválida');
  const relativa = decodificada === '/' ? 'index.html' : decodificada.replace(/^\/+/, '');
  const completa = resolve(join(raiz, relativa));
  if (completa !== raiz && !completa.startsWith(raiz + sep)) return err('Fuera de la raíz');
  const primero = completa.slice(raiz.length + 1).split(sep)[0];
  if (!PERMITIDOS.includes(primero)) return err('Recurso no permitido');
  return ok(completa);
}

async function atender(req, res) {
  const ruta = resolverRuta(req.url ?? '/');
  let estado = 404;
  let cuerpo = 'No encontrado';
  let tipo = 'text/plain; charset=utf-8';
  if (ruta.ok) {
    try {
      cuerpo = await readFile(ruta.value);
      tipo = TIPOS[extname(ruta.value)] ?? 'application/octet-stream';
      estado = 200;
    } catch (e) {
      if (e?.code !== 'ENOENT' && e?.code !== 'EISDIR') throw e;
    }
  }
  res.writeHead(estado, { 'Content-Type': tipo, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' });
  res.end(cuerpo);
}

async function arrancar() {
  const puerto = Number(process.env.PORT) || 5173;
  const servidor = createServer((req, res) => {
    atender(req, res).catch(() => {
      res.writeHead(500);
      res.end('Error interno');
    });
  });
  const pidFile = join(RAIZ, '.retrozap.pid');
  servidor.listen(puerto, '127.0.0.1', async () => {
    await writeFile(pidFile, String(process.pid));
    console.log(`Rewind TV en http://localhost:${puerto}  (Ctrl+C para parar)`);
  });
  const cerrar = async () => {
    await rm(pidFile, { force: true });
    process.exit(0);
  };
  process.on('SIGINT', cerrar);
  process.on('SIGTERM', cerrar);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  arrancar();
}
