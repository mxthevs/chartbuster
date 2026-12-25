// @ts-check
import { LIMITS } from './limits.js';
import { DRUMS, PITCH_CLASSES } from './music.js';

/** @import {Reader} from './reader.js' */

/**
 * One note, drum hit or lane as it is written: a degree of the scale, an exact
 * MIDI note, or a letter for a drum.
 *
 * @typedef {object} Pitch
 * @property {number} [degree] From 1.
 * @property {number} [accidental] 1 for sharp, -1 for flat.
 * @property {number} [octaves] How many octaves up.
 * @property {number} [midi]
 * @property {string} [drum]
 */

/**
 * A step that sounds.
 *
 * @typedef {object} NoteStep
 * @property {Pitch[][]} choices One is picked at random each time. Its pitches
 *   sound together.
 * @property {number} line
 * @property {boolean} [power] Power chord.
 * @property {boolean} [chord]
 * @property {boolean} [palm] Muted with the palm.
 * @property {boolean} [accent]
 * @property {boolean} [maybe] Plays half of the time.
 */

/**
 * @typedef {{ group: Step[]; maybe?: boolean }} GroupStep Several steps in the
 *   time of one.
 */

/** @typedef {{ rest: true } | { tie: true } | GroupStep | NoteStep} Step */

/** @typedef {Step[]} Bar */

const TOKENS = /\n|\||\[|\]|[^\s[\]|]+/g;
/** The most times that * may repeat a step. */
const MOST_REPEATS = 64;

/**
 * Reads notes in curly brackets, as in: { 1 . 3 4 | 5 ~ ~ . }
 *
 * @param {Reader} reader
 */
export function parseNotation(reader) {
  const { text, start } = readBraces(reader);
  /** @type {Bar[]} */
  const bars = [[]];
  // the bar, then every “[” inside it that is still open
  const open = [bars[0]];
  const startBar = () => {
    open[0] = [];
    bars.push(open[0]);
  };
  /** @type {Record<string, (position: number) => void>} */
  const marks = {
    '\n': () => {
      if (open.length === 1 && open[0].length) startBar();
    },
    '|': (position) => {
      if (open.length > 1) reader.fail('Close “]” before the bar line', position);
      startBar();
    },
    '[': (position) => {
      if (open.length > LIMITS.nest) reader.fail('Too many “[” are nested inside each other here', position);
      /** @type {Step[]} */
      const group = [];
      open[open.length - 1].push({ group });
      open.push(group);
    },
    ']': (position) => {
      if (open.length < 2) reader.fail('This “]” has no matching “[”', position);
      if (!open[open.length - 1].length) reader.fail('Empty “[ ]”', position);
      open.pop();
    },
  };
  for (const match of text.matchAll(TOKENS)) {
    const [token] = match;
    const position = start + match.index;
    if (token.length > LIMITS.token) reader.fail('This note is too long', position);
    if (Object.hasOwn(marks, token)) marks[token](position);
    else addSteps(open[open.length - 1], token, reader, position);
  }
  if (open.length > 1) reader.fail('A “[” is never closed', start);
  const filled = bars.filter((bar) => bar.length);
  if (!filled.length) reader.fail('There are no notes here', start);
  return filled;
}

/**
 * Reads up to the closing bracket. Comments become spaces, so that every
 * character keeps its place.
 *
 * @param {Reader} reader
 */
function readBraces(reader) {
  reader.expect('{', 'to start the notes');
  const { source, position: start } = reader;
  let text = '';
  while (reader.position < source.length && source[reader.position] !== '}') {
    if (source.startsWith('//', reader.position)) {
      while (reader.position < source.length && source[reader.position] !== '\n') {
        text += ' ';
        reader.position++;
      }
    } else {
      text += source[reader.position++];
    }
  }
  if (source[reader.position] !== '}') reader.fail('These notes are never closed with “}”', start - 1);
  reader.position++;
  return { text, start };
}

/**
 * Adds a step to the bar or group it is in, as often as its * says. After a
 * group, a token such as ?*2 changes that group instead.
 *
 * @param {Step[]} steps
 * @param {string} token
 * @param {Reader} reader
 * @param {number} position
 */
function addSteps(steps, token, reader, position) {
  const before = steps.at(-1);
  if (before && 'group' in before && /^\??(\*\d+)?$/.test(token)) {
    if (token.startsWith('?')) before.maybe = true;
    const times = Math.min(MOST_REPEATS, Number(token.split('*')[1] || 1));
    for (let count = 1; count < times; count++) steps.push(before);
    return;
  }
  const [, text, repeats] = /** @type {RegExpExecArray} */ (/^(.*?)(?:\*(\d+))?$/.exec(token));
  const step = parseStep(text, reader, position);
  for (let count = Math.min(MOST_REPEATS, Number(repeats || 1)); count > 0; count--) steps.push(step);
}

/**
 * @param {string} text Such as 1pm! or 1+5 or 1/3?
 * @param {Reader} reader
 * @param {number} position
 * @returns {Step}
 */
function parseStep(text, reader, position) {
  if (text === '.') return { rest: true };
  if (text === '~') return { tie: true };
  const [, pitches, chord, accent, maybe] = /^(.+?)([pcm]*)(!?)(\??)$/.exec(text) ?? ['', text, '', '', ''];
  return {
    choices: pitches
      .split('/')
      .map((choice) =>
        choice.split('+').map((pitch) => parsePitch(pitch) ?? reader.fail(`I can't read the note “${text}”`, position)),
      ),
    line: reader.lineAt(position),
    power: chord.includes('p'),
    chord: chord.includes('c'),
    palm: chord.includes('m'),
    accent: !!accent,
    maybe: !!maybe,
  };
}

/** @type {Record<string, number>} */
const ACCIDENTALS = { '#': 1, b: -1, '': 0 };

/**
 * @param {string} text
 * @returns {Pitch | null}
 */
function parsePitch(text) {
  const inScale = /^([#b]?)([1-9])([',]*)$/.exec(text);
  if (inScale) {
    const [, accidental, degree, marks] = inScale;
    return {
      degree: Number(degree),
      accidental: ACCIDENTALS[accidental],
      octaves: [...marks].reduce((sum, mark) => sum + (mark === "'" ? 1 : -1), 0),
    };
  }
  const exact = /^([A-G])([#b]?)([0-8])$/.exec(text);
  if (exact) {
    const [, letter, accidental, octave] = exact;
    return { midi: PITCH_CLASSES[letter] + ACCIDENTALS[accidental] + 12 * (Number(octave) + 1) };
  }
  return Object.hasOwn(DRUMS, text) ? { drum: text } : null;
}
