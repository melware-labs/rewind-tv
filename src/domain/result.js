// =============================================================================
// Rewind TV — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

/**
 * @template T
 * @typedef {{ ok: true, value: T } | { ok: false, error: string }} Result
 */

/**
 * @template T
 * @param {T} value
 * @returns {Result<T>}
 */
export const ok = (value) => ({ ok: true, value });

/**
 * @param {string} error
 * @returns {Result<never>}
 */
export const err = (error) => ({ ok: false, error });
