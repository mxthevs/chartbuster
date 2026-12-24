// @ts-check
// A look is a group of groups, as in look.neck.color. A path such as "neck.color" names one value in it.
import { LOOK_FIELDS, problemWith } from './fields.js';

/** @import {LookData} from '../types.js' */

/**
 * @template T
 * @param {T} value
 */
const copy = (value) => /** @type {T} */ (Array.isArray(value) ? [...value] : value);

/**
 * The default look, with some values changed.
 *
 * @param {Record<string, unknown>} [changes] By path.
 */
export function newLook(changes = {}) {
  const look = /** @type {LookData} */ ({});
  for (const { path, standard } of LOOK_FIELDS) setValue(look, path, copy(changes[path] ?? standard));
  return look;
}

/**
 * @param {any} look
 * @param {string} path
 * @returns {any} Undefined if there is nothing there.
 */
export function getValue(look, path) {
  const [group, name] = path.split('.');
  return look?.[group]?.[name];
}

/**
 * @param {any} look Changed in place.
 * @param {string} path
 * @param {unknown} value
 */
export function setValue(look, path, value) {
  const [group, name] = path.split('.');
  look[group] ||= {};
  look[group][name] = value;
}

/**
 * Makes a complete look of whatever the browser had saved. What cannot be used
 * becomes the default.
 *
 * @param {any} saved
 */
export function repairLook(saved) {
  const look = newLook();
  if (!saved || typeof saved !== 'object') return look;
  for (const field of LOOK_FIELDS) {
    const value = getValue(saved, field.path);
    if (value !== undefined && !problemWith(field, value)) setValue(look, field.path, copy(value));
  }
  return look;
}
