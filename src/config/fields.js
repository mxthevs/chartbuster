// @ts-check
// Every value that a config file can hold, except the keys. This is the whole specification: the settings pages, the
// check of a file, the written format and the JSON Schema are all made from it.

// What a field accepts. "standard" is the default. "allowsSong" lets a colour also be "song", the song's own colour.
/** @typedef {{ type: 'color'; standard: string; allowsSong?: boolean }} ColorKind */
/** @typedef {{ type: 'colors'; standard: string[]; count: number }} ColorsKind */
/**
 * @typedef {{
 *   type: 'number';
 *   standard: number;
 *   min: number;
 *   max: number;
 *   step?: number;
 * }} NumberKind
 */
/** @typedef {{ type: 'switch'; standard: boolean }} SwitchKind */
/**
 * @typedef {{
 *   type: 'choice';
 *   standard: string;
 *   choices: Record<string, string>;
 * }} ChoiceKind
 */
/** @typedef {ColorKind | ColorsKind | NumberKind | SwitchKind | ChoiceKind} Kind */

// "path" is the place in the file, as in "neck.color". "page" is where the settings show it, and "setting" is its name
// in PlaySettings.
/** @typedef {Kind & { path: string; label: string; why: string }} Field */
/** @typedef {Field & { page: string }} LookField */
/** @typedef {Field & { setting: 'speed' | 'fail' | 'buzz' }} PlayField */

/** The version of the file format. */
export const FORMAT = 1;

/** @type {LookField[]} */
export const LOOK_FIELDS = [
  {
    page: 'lanes',
    path: 'lanes.three',
    label: 'Easy and Medium',
    type: 'colors',
    count: 3,
    standard: ['#23b551', '#f03a3f', '#ffc91f'],
    why: 'Left to right.',
  },
  {
    page: 'lanes',
    path: 'lanes.five',
    label: 'Hard and Expert',
    type: 'colors',
    count: 5,
    standard: ['#23b551', '#f03a3f', '#ffc91f', '#2f78ff', '#ff8a1f'],
    why: 'Left to right.',
  },
  {
    page: 'lanes',
    path: 'lanes.tint',
    label: 'Lane tint',
    type: 'number',
    min: 0,
    max: 0.5,
    step: 0.05,
    standard: 0,
    why: 'Washes each lane in its colour all the time, so lanes are easier to tell apart.',
  },
  {
    page: 'lanes',
    path: 'lanes.flash',
    label: 'Lane light on press',
    type: 'number',
    min: 0,
    max: 0.8,
    step: 0.02,
    standard: 0.28,
    why: 'How brightly a lane lights up when you press it. 0 turns it off.',
  },
  {
    page: 'notes',
    path: 'notes.shape',
    label: 'Note shape',
    type: 'choice',
    choices: { disc: 'Disc', bar: 'Bar', diamond: 'Diamond' },
    standard: 'disc',
    why: 'Discs are in the Guitar Hero style, bars in the Rock Band style. The pads match.',
  },
  {
    page: 'notes',
    path: 'notes.size',
    label: 'Note size',
    type: 'number',
    min: 0.6,
    max: 1.25,
    step: 0.05,
    standard: 1,
    why: 'Only changes the drawing. The timing window stays the same.',
  },
  {
    page: 'notes',
    path: 'notes.trail',
    label: 'Hold trail width',
    type: 'number',
    min: 0.5,
    max: 2.5,
    step: 0.1,
    standard: 1,
    why: 'The tail behind a long note.',
  },
  {
    page: 'notes',
    path: 'notes.rim',
    label: 'Rim',
    type: 'color',
    standard: '#8b8b90',
    why: 'The metal edge under each note.',
  },
  {
    page: 'notes',
    path: 'notes.cap',
    label: 'Cap',
    type: 'color',
    standard: '#ffffff',
    why: 'The button in the middle of each note.',
  },
  {
    page: 'notes',
    path: 'power.notes',
    label: 'Star power notes',
    type: 'choice',
    choices: { star: 'Star shape', same: 'Same shape, star on the cap' },
    standard: 'star',
    why: 'How notes in a star phrase stand out.',
  },
  {
    page: 'notes',
    path: 'power.color',
    label: 'Star power colour',
    type: 'color',
    standard: '#4fd8ff',
    why: 'Colours the neck and the notes while star power is on.',
  },
  {
    page: 'neck',
    path: 'neck.color',
    label: 'Neck',
    type: 'color',
    standard: '#3a2519',
    why: 'Fades darker towards you.',
  },
  { page: 'neck', path: 'neck.edge', label: 'Edges', type: 'color', standard: '#efe6d2', why: 'The two rails.' },
  {
    page: 'neck',
    path: 'neck.strings',
    label: 'Strings',
    type: 'color',
    standard: '#c9c2b8',
    why: 'One line down each lane.',
  },
  {
    page: 'neck',
    path: 'neck.frets',
    label: 'Frets',
    type: 'color',
    standard: '#d9d2c4',
    why: 'The beat lines. The first beat of a bar is thicker.',
  },
  {
    page: 'neck',
    path: 'neck.opacity',
    label: 'Solidity',
    type: 'number',
    min: 0.2,
    max: 1,
    step: 0.05,
    standard: 1,
    why: 'Lower lets the background show through.',
  },
  {
    page: 'neck',
    path: 'neck.depth',
    label: 'Perspective',
    type: 'number',
    min: 0.6,
    max: 4,
    step: 0.1,
    standard: 2.4,
    why: 'Low is nearly flat, like a scrolling chart. High leans far back.',
  },
  {
    page: 'background',
    path: 'background.scene',
    label: 'Scene',
    type: 'choice',
    choices: { stage: 'Concert stage', gradient: 'Gradient', plain: 'Plain colour' },
    standard: 'stage',
    why: 'Plain is the least distracting.',
  },
  {
    page: 'background',
    path: 'background.color',
    label: 'Colour',
    type: 'color',
    allowsSong: true,
    standard: 'song',
    why: "Either one colour for every song, or each song's own.",
  },
  {
    page: 'background',
    path: 'background.dim',
    label: 'Dim',
    type: 'number',
    min: 0,
    max: 0.9,
    step: 0.05,
    standard: 0,
    why: 'Darkens everything behind the neck.',
  },
  {
    page: 'labels',
    path: 'labels.pads',
    label: 'Key names on the pads',
    type: 'choice',
    choices: { auto: 'When using a keyboard', always: 'Always', never: 'Never' },
    standard: 'auto',
    why: 'The key to press for each lane.',
  },
  {
    page: 'labels',
    path: 'labels.notes',
    label: 'Marks on the notes',
    type: 'choice',
    choices: { none: 'None', key: 'Key to press', number: 'Lane number', shape: 'A symbol per lane' },
    standard: 'none',
    why: 'Tells lanes apart without relying on colour. On a touch screen, keys show as lane numbers.',
  },
  {
    page: 'labels',
    path: 'labels.timing',
    label: 'Early, Late and No note messages',
    type: 'switch',
    standard: true,
    why: 'Shown above the pad you pressed.',
  },
  {
    page: 'labels',
    path: 'labels.sections',
    label: 'Section names',
    type: 'switch',
    standard: true,
    why: 'Shown as each part of the song begins.',
  },
  {
    page: 'labels',
    path: 'effects.sparks',
    label: 'Sparks',
    type: 'switch',
    standard: true,
    why: 'Fly off the pads when you hit a note.',
  },
];

/** @type {PlayField[]} */
export const PLAY_FIELDS = [
  {
    path: 'noteSpeed',
    setting: 'speed',
    label: 'Note speed',
    type: 'number',
    min: 0.6,
    max: 2.2,
    standard: 1,
    why: 'How fast notes travel.',
  },
  {
    path: 'booing',
    setting: 'fail',
    label: 'Booing',
    type: 'switch',
    standard: false,
    why: 'The crowd can end a bad run.',
  },
  {
    path: 'vibrate',
    setting: 'buzz',
    label: 'Vibrate',
    type: 'switch',
    standard: true,
    why: 'Vibrate on hits (Android).',
  },
];

/** @param {unknown} value */
const isColor = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

/** @type {(value: unknown, count: number) => boolean} */
const areColors = (value, count) => Array.isArray(value) && value.length === count && value.every(isColor);

/** @type {(value: unknown, min: number, max: number) => boolean} */
const isBetween = (value, min, max) => typeof value === 'number' && value >= min && value <= max;

/**
 * Why a field cannot have a value, to go after its name. Empty if it can.
 *
 * @param {Kind} field
 * @param {unknown} value
 */
export function problemWith(field, value) {
  const expected = accepts(field, value) ? '' : describe(field);
  if (!expected) return '';
  return `must be ${expected}` + (field.type === 'colors' ? '' : `, not ${quote(value)}`);
}

/**
 * @param {Kind} field
 * @param {unknown} value
 */
function accepts(field, value) {
  switch (field.type) {
    case 'color':
      return isColor(value) || (!!field.allowsSong && value === 'song');
    case 'colors':
      return areColors(value, field.count);
    case 'number':
      return isBetween(value, field.min, field.max);
    case 'switch':
      return typeof value === 'boolean';
    case 'choice':
      return typeof value === 'string' && Object.hasOwn(field.choices, value);
  }
}

/** @param {Kind} field */
function describe(field) {
  switch (field.type) {
    case 'color':
      return `a colour like "#23b551"${field.allowsSong ? ' or "song"' : ''}`;
    case 'colors':
      return `a list of ${field.count} colours like "#23b551"`;
    case 'number':
      return `a number from ${field.min} to ${field.max}`;
    case 'switch':
      return 'true or false';
    case 'choice': {
      const names = Object.keys(field.choices).map((name) => `"${name}"`);
      return `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`;
    }
  }
}

/**
 * A value as an error message shows it.
 *
 * @param {unknown} value
 */
export function quote(value) {
  if (typeof value === 'string') return `"${value.slice(0, 24)}"`;
  return value && typeof value === 'object' ? 'a list or group' : String(value);
}
