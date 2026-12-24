// @ts-check
// Key bindings. A key is stored as a name: a letter or digit by what is printed on it, anything else by its position.

/** @import {KeyBindings} from '../types.js' */

export const LANE_NAMES = {
  3: ['Left lane', 'Middle lane', 'Right lane'],
  5: ['Lane 1', 'Lane 2', 'Lane 3', 'Lane 4', 'Lane 5'],
};

/** @type {Record<string, string>} */
const LABELS = {
  Space: 'Space',
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  Backslash: '\\',
  BracketLeft: '[',
  BracketRight: ']',
  Minus: '-',
  Equal: '=',
  Backquote: '`',
};

/** Keys that the page, the browser or the system needs. */
const RESERVED = /^(Escape|Tab|Enter|NumpadEnter|Meta.*|F\d+|CapsLock|Dead|Unidentified|ContextMenu)$/;

/**
 * Three lanes for Easy and Medium, five for Hard and Expert, and star power for
 * both.
 *
 * @returns {KeyBindings}
 */
export function defaultKeys() {
  return { 3: ['a', 's', 'j'], 5: ['a', 's', 'd', 'j', 'k'], star: 'Space' };
}

/**
 * The name of the key that was pressed. It is the same with Shift or Caps Lock,
 * and works on AZERTY and non-Latin layouts.
 *
 * @param {Pick<KeyboardEvent, 'key' | 'code'>} event
 */
export function keyName({ key, code }) {
  if (/^[a-z]$/i.test(key)) return key.toLowerCase();
  const [, letter, digit] = /^(?:Key([A-Z])|Digit(\d))$/.exec(code) ?? [];
  return letter?.toLowerCase() || digit || code || key;
}

/**
 * How to show a key to the player.
 *
 * @param {string} name
 */
export function keyLabel(name) {
  if (LABELS[name]) return LABELS[name];
  if (name.length === 1) return name.toUpperCase();
  return name
    .replace(/^Numpad(\d)$/, 'Num $1')
    .replace(/^(Shift|Control|Alt)(Left|Right)$/, '$2 $1')
    .replace(/([a-z])([A-Z])/g, '$1 $2');
}

/**
 * Whether the player may bind a key.
 *
 * @param {string} name
 */
export function isBindable(name) {
  return !!name && !RESERVED.test(name);
}

/**
 * Makes sound bindings of whatever the browser had saved. What cannot be used
 * becomes the default.
 *
 * @param {any} saved
 * @returns {KeyBindings}
 */
export function repairKeys(saved) {
  if (areKeys(saved, 4)) return upgradeKeys(saved);
  const sound =
    saved &&
    areKeys(saved[3], 3) &&
    areKeys(saved[5], 5) &&
    areKeys([saved.star], 1) &&
    ![...saved[3], ...saved[5]].includes(saved.star);
  return sound ? { 3: [...saved[3]], 5: [...saved[5]], star: saved.star } : defaultKeys();
}

/**
 * Whether a value is a list of different keys, all of them usable.
 *
 * @param {any} value
 * @param {number} count
 */
function areKeys(value, count) {
  return (
    Array.isArray(value) &&
    value.length === count &&
    new Set(value).size === count &&
    value.every((key) => typeof key === 'string' && isBindable(key))
  );
}

/**
 * The first version of the game had three lanes only, and saved [left, middle,
 * right, star].
 *
 * @param {string[]} saved
 */
function upgradeKeys([left, middle, right, star]) {
  const keys = defaultKeys();
  keys[3] = [left, middle, right];
  keys[5] = keys[5].map((key) => (key === star ? keys.star : key)); // star power leaves Space free
  keys.star = star;
  return keys;
}

/**
 * Binds a key. If it is in use already, the two swap places.
 *
 * @param {KeyBindings} keys Changed in place.
 * @param {3 | 5 | 'star'} group
 * @param {number} lane Not used for star power.
 * @param {string} key
 * @returns {string} What to tell the player, or ''.
 */
export function bindKey(keys, group, lane, key) {
  if (group === 'star') {
    for (const lanes of [keys[3], keys[5]]) if (lanes.includes(key)) lanes[lanes.indexOf(key)] = keys.star;
    keys.star = key;
    return '';
  }
  if (key === keys.star) return 'That key is star power. Change star power first.';
  const lanes = keys[group];
  const other = lanes.indexOf(key);
  if (other >= 0) lanes[other] = lanes[lane];
  lanes[lane] = key;
  return other >= 0 && other !== lane ? `Swapped with ${LANE_NAMES[group][other].toLowerCase()}.` : '';
}
