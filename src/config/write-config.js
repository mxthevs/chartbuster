// @ts-check
// Turns settings into the text of a config file.
import { FORMAT, PLAY_FIELDS } from './fields.js';

/**
 * @import {
 *   LookData,
 *   PlaySettings
 * } from '../types.js'
 */

/**
 * @param {LookData} look
 * @param {{ name?: string; by?: string; set?: PlaySettings | null }} [options]
 *   Set: to include the play options and the keys.
 */
export function writeConfig(look, { name = '', by = '', set } = {}) {
  /** @type {Record<string, unknown>} */
  const config = { chartbuster: FORMAT, name, by, look };
  if (set) {
    config.play = Object.fromEntries(PLAY_FIELDS.map(({ path, setting }) => [path, set[setting]]));
    config.keys = { three: set.keys[3], five: set.keys[5], star: set.keys.star };
  }
  return toJson(config) + '\n';
}

/**
 * JSON with each list on one line, which JSON.stringify() cannot do.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function toJson(value, indent = '') {
  if (Array.isArray(value)) return `[${value.map((item) => JSON.stringify(item)).join(', ')}]`;
  if (!value || typeof value !== 'object') return JSON.stringify(value);
  const inner = indent + '  ';
  const lines = Object.entries(value).map(([name, item]) => `${inner}${JSON.stringify(name)}: ${toJson(item, inner)}`);
  return `{\n${lines.join(',\n')}\n${indent}}`;
}
