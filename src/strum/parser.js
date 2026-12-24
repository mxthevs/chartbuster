// @ts-check
// Source text -> a list of statements. The interpreter runs them.
import { StrumError } from './error.js';
import { parseExpression, parseList, parseOption, parseOptions, parseValue } from './expressions.js';
import { VERSION } from './limits.js';
import { KINDS, PITCH_CLASSES, SCALES } from './music.js';
import { parseNotation } from './notation.js';
import { Reader } from './reader.js';
import { INSTRUMENT_OPTIONS, MELODY_OPTIONS, PLAY_OPTIONS } from './words.js';

/** @import {Expression} from './expressions.js' */
/** @import {Bar} from './notation.js' */

/**
 * One riff in a play statement, with what changes it.
 *
 * @typedef {object} PlayPart
 * @property {string} name
 * @property {number} line
 * @property {Expression} [times]
 * @property {boolean} [reversed]
 * @property {[option: string, value: Expression][]} changes In the order they
 *   are written.
 */

/**
 * What each statement holds, by its first word. "call" is a definition being
 * used.
 *
 * @typedef {object} StatementFields
 * @property {{ text: string }} title
 * @property {{ text: string }} artist
 * @property {{ text: string }} color
 * @property {{ value: Expression }} bpm
 * @property {{ value: Expression }} seed
 * @property {{ value: Expression }} beats
 * @property {{ value: Expression }} swing
 * @property {{ pitchClass: number; scale: string; label: string }} key
 * @property {{
 *   name: string;
 *   kind: string;
 *   options: Record<string, Expression>;
 * }} inst
 * @property {{ name: string; instrument: string; bars: Bar[] }} riff
 * @property {{
 *   name: string;
 *   instrument: string;
 *   options: Record<string, Expression>;
 * }} gen
 * @property {{
 *   name: string;
 *   times?: Expression;
 *   bars?: Expression;
 *   to?: Expression;
 *   body: Statement[];
 * }} section
 * @property {{ parts: PlayPart[] }} play
 * @property {{ bars: Bar[] } | { bars?: undefined; from: string; density?: Expression }} chart
 * @property {{ side: 'in' | 'out'; value: Expression }} ease
 * @property {{ first?: Expression; last?: Expression }} star
 * @property {{ name: string; value: Expression }} let
 * @property {{ value: Expression; body: Statement[] }} repeat
 * @property {{
 *   name: string;
 *   from: Expression;
 *   to: Expression;
 *   body: Statement[];
 * }} for
 * @property {{
 *   condition: Expression;
 *   body: Statement[];
 *   otherwise: Statement[] | null;
 * }} if
 * @property {{ name: string; parameters: string[]; body: Statement[] }} def
 * @property {{ name: string; args: Expression[] }} call
 */

/** @typedef {keyof StatementFields} StatementType */

/**
 * @template {StatementType} Type
 * @typedef {{ type: Type; line: number } & StatementFields[Type]} StatementOf
 */

/** @typedef {{ [Type in StatementType]: StatementOf<Type> }[StatementType]} Statement */

/**
 * @param {string} source
 * @returns {Statement[]}
 */
export function parse(source) {
  const reader = new Reader(source);
  checkVersion(reader);
  const statements = [];
  while (!reader.atEnd()) statements.push(parseStatement(reader));
  return statements;
}

/**
 * Reads the version, which may be the first command. It is checked before the
 * rest is read, which may be written in ways this version does not know.
 *
 * @param {Reader} reader
 */
function checkVersion(reader) {
  reader.skipSpace();
  const start = reader.position;
  if (!reader.takeWord('strum')) return;
  if (reader.isAt('(')) {
    reader.position = start; // a definition may have this name
    return;
  }
  const version = reader.peek(/[\w.]+/y) ?? '';
  if (!/^0*[1-9]\d*$/.test(version)) reader.fail('The language version is a whole number, like “strum 1”', start);
  reader.skip(version);
  if (Number(version) > VERSION) {
    throw new StrumError(`This song needs a newer version of the game (Strum ${version})`, reader.lineAt(start), {
      newer: true,
    });
  }
}

/**
 * @param {Reader} reader
 * @returns {Statement}
 */
function parseStatement(reader) {
  reader.skipSpace();
  const start = reader.position;
  const line = reader.lineAt(start);
  const word = reader.peekWord();
  if (!word) return reader.fail(`I didn't expect “${reader.source[start]}” here`);
  reader.skip(word);
  if (Object.hasOwn(FIELDS, word)) {
    const type = /** @type {keyof typeof FIELDS} */ (word);
    return /** @type {Statement} */ ({ type, line, ...FIELDS[type](reader, start) });
  }
  if (word === 'strum' && !reader.isAt('(')) {
    reader.fail('The language version goes at the very top of the song', start);
  }
  if (!reader.take('(')) reader.fail(`Unknown command “${word}”`, start);
  return { type: 'call', line, name: word, args: parseList(reader, () => parseExpression(reader)) };
}

/**
 * Reads the statements in curly brackets.
 *
 * @param {Reader} reader
 * @param {string} why What the brackets are for, to complete an error.
 */
function parseBlock(reader, why) {
  reader.expect('{', why);
  /** @type {Statement[]} */
  const statements = [];
  while (!reader.take('}')) {
    if (reader.atEnd()) reader.fail('A “{” is never closed');
    statements.push(reader.nested(() => parseStatement(reader)));
  }
  return statements;
}

/**
 * Makes the reader of a statement that is a word and a number.
 *
 * @param {string} word
 * @returns {(reader: Reader, start: number) => { value: Expression }}
 */
const number = (word) => (reader, start) => ({ value: parseValue(reader, word, start) });

/**
 * Reads what follows the first word of each statement. `start` is where that
 * word is.
 *
 * @type {{
 *   [Type in Exclude<StatementType, 'call'>]: (
 *     reader: Reader,
 *     start: number,
 *   ) => StatementFields[Type];
 * }}
 */
const FIELDS = {
  title: (reader) => ({ text: reader.expectText('the title') }),
  artist: (reader) => ({ text: reader.expectText('the artist') }),
  color: (reader) => ({ text: reader.expectText('the color') }),
  bpm: number('bpm'),
  seed: number('seed'),
  beats: number('beats'),
  swing: number('swing'),
  key: parseKey,

  inst(reader) {
    const name = reader.expectWord('a name');
    reader.expect('=', 'after the instrument name');
    const kind = reader.expectWord('an instrument');
    if (!Object.hasOwn(KINDS, kind)) reader.fail(`Unknown instrument “${kind}”. Try ${Object.keys(KINDS).join(', ')}`);
    return { name, kind, options: parseOptions(reader, INSTRUMENT_OPTIONS) };
  },

  riff: (reader) => ({ ...parseTarget(reader), bars: parseNotation(reader) }),
  gen: (reader) => ({ ...parseTarget(reader), options: parseOptions(reader, MELODY_OPTIONS) }),
  section: parseSection,

  play(reader) {
    const parts = [];
    do parts.push(parsePlayPart(reader));
    while (reader.take(','));
    return { parts };
  },

  chart(reader) {
    if (reader.isAt('{')) return { bars: parseNotation(reader) };
    return {
      from: reader.expectWord('an instrument name, “none”, or “{”'),
      density: parseOption(reader, 'density'),
    };
  },

  ease(reader, start) {
    const side = reader.takeWord('in')
      ? 'in'
      : reader.takeWord('out')
        ? 'out'
        : reader.fail('Expected “in” or “out”, as in: ease in 2');
    return { side, value: parseValue(reader, `ease ${side}`, start) };
  },

  star(reader) {
    if (!reader.peek(/[\d(]/y)) return {};
    const first = parseExpression(reader);
    return { first, last: reader.take('..') ? parseExpression(reader) : first };
  },

  let(reader) {
    const name = reader.expectWord('a variable name');
    reader.expect('=', 'after the variable name');
    reader.variables.add(name);
    return { name, value: parseExpression(reader) };
  },

  repeat: (reader, start) => ({
    value: parseValue(reader, 'repeat', start),
    body: parseBlock(reader, 'after repeat'),
  }),

  for(reader) {
    const name = reader.expectWord('a variable name');
    reader.variables.add(name);
    if (!reader.takeWord('in')) reader.fail('Expected “in”, as in: for i in 1..4');
    const from = parseExpression(reader);
    reader.expect('..', 'between the two ends');
    return { name, from, to: parseExpression(reader), body: parseBlock(reader, 'after for') };
  },

  if(reader) {
    const condition = parseExpression(reader);
    const body = parseBlock(reader, 'after if');
    if (!reader.takeWord('else')) return { condition, body, otherwise: null };
    const otherwise =
      reader.peekWord() === 'if' ? [reader.nested(() => parseStatement(reader))] : parseBlock(reader, 'after else');
    return { condition, body, otherwise };
  },

  def(reader) {
    const name = reader.expectWord('a name');
    reader.expect('(', 'after the name');
    const parameters = parseList(reader, () => {
      const parameter = reader.expectWord('a parameter name');
      reader.variables.add(parameter);
      return parameter;
    });
    return { name, parameters, body: parseBlock(reader, 'to start the definition') };
  },
};

/** @param {Reader} reader */
function parseKey(reader) {
  const tonic = reader.peek(/[A-G][#b]?/y) ?? reader.fail('Expected a key such as E or F#');
  reader.skip(tonic);
  let scale = reader.expectWord('a scale such as minor');
  // some names are two words, such as: melodic minor
  const second = reader.peekWord();
  if (second && Object.hasOwn(SCALES, `${scale} ${second}`)) {
    reader.skip(second);
    scale += ` ${second}`;
  }
  if (!Object.hasOwn(SCALES, scale)) reader.fail(`Unknown scale “${scale}”. Try ${Object.keys(SCALES).join(', ')}`);
  const shift = tonic[1] === '#' ? 1 : tonic[1] ? 11 : 0;
  return { pitchClass: (PITCH_CLASSES[tonic[0]] + shift) % 12, scale, label: `${tonic} ${scale}` };
}

/**
 * Reads the name of a new riff and its instrument, as in: main on gtr. @param
 * {Reader} reader
 */
function parseTarget(reader) {
  const name = reader.expectWord('a name');
  if (!reader.takeWord('on')) reader.fail('Expected “on” and an instrument name');
  return { name, instrument: reader.expectWord('an instrument name') };
}

/** @param {Reader} reader */
function parseSection(reader) {
  const name = reader.expectText('the section name');
  /** @type {{ times?: Expression; bars?: Expression; to?: Expression }} */
  const size = {};
  for (;;) {
    const times = parseTimes(reader);
    const bars = !times && parseOption(reader, 'bars');
    const to = !times && !bars && parseOption(reader, 'to');
    if (times) size.times = times;
    else if (bars) size.bars = bars;
    else if (to) size.to = to;
    else break;
  }
  return { name, ...size, body: parseBlock(reader, 'to start the section') };
}

/** @param {Reader} reader */
function parsePlayPart(reader) {
  reader.skipSpace();
  const line = reader.lineAt(reader.position);
  /** @type {PlayPart} */
  const part = { name: reader.expectWord('a riff name'), line, changes: [] };
  for (;;) {
    const times = parseTimes(reader);
    if (times) {
      part.times = times;
      continue;
    }
    if (reader.takeWord('rev')) {
      part.reversed = true;
      continue;
    }
    const option = reader.peekWord();
    const value = option && PLAY_OPTIONS.includes(option) && parseOption(reader, option);
    if (!value) return part;
    part.changes.push([option, value]);
  }
}

/**
 * Reads how often to play something, if that comes next: x2, or x and any
 * expression.
 *
 * @param {Reader} reader
 * @returns {Expression | undefined}
 */
function parseTimes(reader) {
  const short = reader.peek(/x\d+\b/y);
  if (!short) return parseOption(reader, 'x');
  reader.skip(short);
  return { type: 'number', value: Number(short.slice(1)) };
}
