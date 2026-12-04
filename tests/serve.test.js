// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve, sep } from 'node:path';
import { resolverRuta } from '../scripts/serve.mjs';

const RAIZ = resolve('/proyecto/retrozap');

// @spec RNF-07
test('RNF-07: la raíz sirve index.html', () => {
  const r = resolverRuta('/', RAIZ);
  assert.equal(r.ok, true);
  assert.equal(r.value, RAIZ + sep + 'index.html');
});

// @spec RNF-07
test('RNF-07: sirve archivos de css y src', () => {
  assert.equal(resolverRuta('/src/main.js', RAIZ).ok, true);
  assert.equal(resolverRuta('/css/styles.css?v=2', RAIZ).ok, true);
});

// @spec RNF-07
test('RNF-07: rechaza salir de la raíz', () => {
  assert.equal(resolverRuta('/../secreto.txt', RAIZ).ok, false);
  assert.equal(resolverRuta('/%2e%2e/secreto.txt', RAIZ).ok, false);
  assert.equal(resolverRuta('/src/../../x', RAIZ).ok, false);
});

// @spec RNF-07
test('RNF-07: no sirve carpetas ajenas al sitio', () => {
  assert.equal(resolverRuta('/dbv-specs-ops/task.md', RAIZ).ok, false);
  assert.equal(resolverRuta('/.git/config', RAIZ).ok, false);
  assert.equal(resolverRuta('/package.json', RAIZ).ok, false);
});

// @spec RNF-07
test('RNF-07: rutas mal codificadas o con byte nulo se rechazan', () => {
  assert.equal(resolverRuta('/%E0%A4%A', RAIZ).ok, false);
  assert.equal(resolverRuta('/src/a%00.js', RAIZ).ok, false);
  assert.equal(resolverRuta(undefined, RAIZ).ok, false);
});
