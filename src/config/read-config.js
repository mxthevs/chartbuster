// @ts-check
// Turns the text of a config file into settings. A mistake stops it, with the line to look at.
import { FORMAT, LOOK_FIELDS, PLAY_FIELDS, problemWith, quote } from './fields.js';
import { ConfigError, readJson } from './json.js';
import { isBindable } from './keys.js';
import { getValue, newLook, setValue } from './look.js';

/**
 * @import {
 *   KeyBindings,
 *   LookData,
 *   PlaySettings
 * } from '../types.js'
 */
/** @import {Field} from './fields.js' */

/**
 * What a config file asks for. A part that it leaves out is null.
 *
 * @typedef {object} Config
 * @property {string} name
 * @property {string} by
 * @property {LookData | null} look
 * @property {Partial<PlaySettings> | null} play
 * @property {KeyBindings | null} keys
 * @property {string[]} unknown Names in the file that the game does not know.
 */

/**
 * The file while it is being read.
 *
 * @typedef {object} File
 * @property {any} value
 * @property {Map<string, number>} lines
 * @property {string[]} unknown
 */

/**
 * The name of the game, which marks a file as its config. Files with the two
 * earlier names still open.
 */
const MARKS = ['chartbuster', 'powerchord', 'threefret'];
const MAX_LENGTH = 20000;
const MAX_TEXT = 60;

/**
 * @param {string} source
 * @returns {Config}
 */
export function readConfig(source) {
  if (source.length > MAX_LENGTH) throw new ConfigError('This file is too long to be a config', 1);
  /** @type {File} */
  const file = { ...readJson(source), unknown: [] };
  const mark = checkFormat(file);
  const name = readText(file, 'name');
  const by = readText(file, 'by');
  listUnknown(file, '', ['$schema', mark, 'name', 'by', 'look', 'play', 'keys']);
  return { name, by, look: readLook(file), play: readPlay(file), keys: readKeys(file), unknown: file.unknown };
}

/**
 * @param {File} file
 * @param {string} path
 * @param {string} message
 * @returns {never}
 */
function failAt({ lines }, path, message) {
  throw new ConfigError(message, lines.get(path) ?? 1);
}

/** @param {unknown} value */
const isGroup = (value) => !!value && typeof value === 'object' && !Array.isArray(value);

/**
 * @param {File} file
 * @returns {string} The mark that the file has.
 */
function checkFormat(file) {
  const { value } = file;
  if (!isGroup(value)) failAt(file, '', 'A config starts with “{”');
  const mark = MARKS.find((name) => value[name] !== undefined);
  if (!mark) return failAt(file, '', 'This is not a Chartbuster config. It needs "chartbuster": 1 at the top');
  const format = value[mark];
  if (typeof format !== 'number' || format < 1 || format % 1) {
    failAt(file, mark, `"${mark}" must be 1, the version of the format`);
  }
  if (format > FORMAT) failAt(file, mark, `This config needs a newer version of the game (format ${format})`);
  return mark;
}

/**
 * @param {File} file
 * @param {string} name
 */
function readText(file, name) {
  const text = file.value[name] ?? '';
  if (file.value[name] === null || typeof text !== 'string' || text.length > MAX_TEXT) {
    failAt(file, name, `"${name}" must be text of up to ${MAX_TEXT} letters`);
  }
  return text.trim();
}

/**
 * Finds a group of the file, and lists the names in it that are not known.
 *
 * @param {File} file
 * @param {string} path
 * @param {string[]} known
 * @returns {any} Undefined if the file leaves it out.
 */
function findGroup(file, path, known) {
  const group = path.split('.').reduce((value, name) => value?.[name], file.value);
  if (group === undefined) return undefined;
  if (!isGroup(group)) failAt(file, path, `"${path}" must be a group in { }`);
  listUnknown(file, path, known, group);
  return group;
}

/**
 * @param {File} file
 * @param {string} path Of the group.
 * @param {string[]} known
 */
function listUnknown(file, path, known, group = file.value) {
  for (const name in group) if (!known.includes(name)) file.unknown.push(path ? `${path}.${name}` : name);
}

/**
 * @param {File} file
 * @param {string} group
 * @param {Field} field
 * @param {unknown} value
 */
function checkValue(file, group, field, value) {
  const problem = problemWith(field, value);
  const name = field.path.split('.').at(-1);
  if (problem) failAt(file, `${group}.${field.path}`, `"${name}" ${problem}`);
}

/** @param {File} file */
function readLook(file) {
  /** @type {Map<string, string[]>} */
  const names = new Map();
  for (const { path } of LOOK_FIELDS) {
    const [group, name] = path.split('.');
    names.set(group, [...(names.get(group) ?? []), name]);
  }
  const given = findGroup(file, 'look', [...names.keys()]);
  if (!given) return null;
  for (const [group, known] of names) findGroup(file, `look.${group}`, known);

  const look = newLook();
  for (const field of LOOK_FIELDS) {
    const value = getValue(given, field.path);
    if (value === undefined) continue;
    checkValue(file, 'look', field, value);
    setValue(look, field.path, inLowerCase(field, value));
  }
  return look;
}

/**
 * Colours are kept in lower case, so that two looks can be compared.
 *
 * @param {Field} field
 * @param {any} value
 */
function inLowerCase({ type }, value) {
  if (type === 'colors') return value.map((/** @type {string} */ color) => color.toLowerCase());
  return type === 'color' ? value.toLowerCase() : value;
}

/** @param {File} file */
function readPlay(file) {
  const given = findGroup(
    file,
    'play',
    PLAY_FIELDS.map(({ path }) => path),
  );
  if (!given) return null;
  /** @type {Record<string, number | boolean>} */
  const play = {};
  for (const field of PLAY_FIELDS) {
    const value = given[field.path];
    if (value === undefined) continue;
    checkValue(file, 'play', field, value);
    play[field.setting] = value;
  }
  return play;
}

/**
 * @param {File} file
 * @returns {KeyBindings | null}
 */
function readKeys(file) {
  const given = findGroup(file, 'keys', ['three', 'five', 'star']);
  if (!given) return null;
  const three = readLanes(file, given, 'three', 3);
  const five = readLanes(file, given, 'five', 5);
  const { star } = given;
  if (!isKey(star)) failAt(file, star === undefined ? 'keys' : 'keys.star', '"star" must be a key, such as "Space"');
  if (three.includes(star) || five.includes(star)) failAt(file, 'keys.star', `${quote(star)} is already a lane key`);
  return { 3: three, 5: five, star };
}

/**
 * @param {File} file
 * @param {any} given
 * @param {string} name
 * @param {number} count
 * @returns {string[]}
 */
function readLanes(file, given, name, count) {
  const keys = given[name];
  const path = `keys.${name}`;
  if (!Array.isArray(keys) || keys.length !== count) {
    return failAt(file, keys === undefined ? 'keys' : path, `"${name}" must be a list of ${count} keys`);
  }
  keys.forEach((key, lane) => {
    if (!isKey(key)) {
      failAt(
        file,
        `${path}.${lane}`,
        `${quote(key)} is not a key the game can use. Write "a", "7", "Space" or "ArrowLeft"`,
      );
    }
    if (keys.indexOf(key) !== lane) failAt(file, `${path}.${lane}`, `${quote(key)} is used for two lanes`);
  });
  return [...keys];
}

/** @param {unknown} key */
function isKey(key) {
  return typeof key === 'string' && /^([a-z0-9]|[A-Z][A-Za-z]+\d?)$/.test(key) && isBindable(key);
}
