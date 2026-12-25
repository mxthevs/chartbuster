// @ts-check
// What the parts of a song are, for colouring its code. highlight.js follows these rules, and so does VS Code: a script
// turns them into the grammar of its extension. Both read one line at a time.
import { DRUMS, KINDS, SCALES } from './music.js';
import { INSTRUMENT_OPTIONS, MELODY_OPTIONS, PLAY_OPTIONS } from './words.js';

/**
 * @typedef {'comment'
 *   | 'text'
 *   | 'command'
 *   | 'control'
 *   | 'option'
 *   | 'constant'
 *   | 'name'
 *   | 'variable'
 *   | 'function'
 *   | 'number'
 *   | 'mark'
 *   | 'operator'} CodeKind
 */

/**
 * Something to look for. It has one kind, or one for each group in the pattern.
 *
 * @typedef {object} ColorRule
 * @property {string} match A regular expression.
 * @property {CodeKind} [kind]
 * @property {CodeKind[]} [groups]
 * @property {string} [opens] The part of a song that starts after it.
 */

/**
 * A part of a song with rules of its own. The first rule that fits counts.
 *
 * @typedef {object} ColorPart
 * @property {string} [end] Where the part ends. It is tried before the rules.
 * @property {ColorRule[]} rules
 */

const NAME = '[A-Za-z_]\\w*';
const SETTINGS = ['strum', 'title', 'artist', 'color', 'bpm', 'seed', 'beats', 'swing', 'key'];
const COMMANDS = [...SETTINGS, 'inst', 'riff', 'gen', 'on', 'section', 'play', 'chart', 'star', 'ease'];
const CONTROL = ['let', 'repeat', 'for', 'in', 'if', 'else', 'def'];
const OPTIONS = new Set([...INSTRUMENT_OPTIONS, ...MELODY_OPTIONS, ...PLAY_OPTIONS, 'rev', 'to', 'out', 'x']);
const FUNCTIONS = ['rand', 'pick', 'min', 'max', 'abs', 'floor'];

/** @param {Iterable<string>} words */
const oneOf = (words) => `\\b(?:${[...words].join('|')})\\b`;
// the longest first, or "minor pentatonic" would be "minor"
const scales = Object.keys(SCALES).sort((a, b) => b.length - a.length);

/** @type {ColorRule} */
const COMMENT = { match: '//.*', kind: 'comment' };
/** @type {ColorRule} */
const NOTES = { match: '\\{', groups: [], opens: 'notes' };

/** @type {Record<string, ColorPart>} */
export const PARTS = {
  song: {
    rules: [
      COMMENT,
      { match: '"[^"]*"?', kind: 'text' },
      { match: `\\b(riff)\\b(?:\\s+(${NAME}))?`, groups: ['command', 'name'], opens: 'riff' },
      { match: '\\bchart\\b', kind: 'command', opens: 'chart' },
      { match: `\\b(inst)\\s+(${NAME})`, groups: ['command', 'variable'] },
      { match: `\\b(gen)\\s+(${NAME})\\s+(on)\\s+(${NAME})`, groups: ['command', 'name', 'command', 'variable'] },
      { match: `\\b(def)\\s+(${NAME})`, groups: ['control', 'name'] },
      { match: `\\b(let|for)\\s+(${NAME})`, groups: ['control', 'variable'] },
      {
        match: `\\b(key)\\s+([A-G][#b]?)\\s*(${scales.join('|').replaceAll(' ', '\\s+')})\\b`,
        groups: ['command', 'number', 'constant'],
      },
      { match: oneOf(CONTROL), kind: 'control' },
      { match: oneOf(COMMANDS), kind: 'command' },
      { match: oneOf(OPTIONS), kind: 'option' },
      { match: '\\b(x)(\\d+)\\b', groups: ['option', 'number'] },
      { match: oneOf([...Object.keys(KINDS), 'none']), kind: 'constant' },
      { match: `${oneOf(FUNCTIONS)}(?=\\s*\\()`, kind: 'function' },
      { match: `\\b${NAME}(?=\\s*\\()`, kind: 'name' },
      { match: `\\b${NAME}`, groups: [] },
      { match: '\\d+(?:\\.\\d+)?|\\.\\d+', kind: 'number' },
      { match: '\\.\\.|\\|\\||&&|[=!<>]=|[-+*/%<>!=]', kind: 'operator' },
    ],
  },
  riff: {
    end: '(?<=\\})',
    rules: [COMMENT, NOTES, { match: `\\b(on)\\b(?:\\s+(${NAME}))?`, groups: ['command', 'variable'] }],
  },
  // only a chart written by hand has notes
  chart: { end: '(?<=\\})|(?=[^\\s{/])', rules: [COMMENT, NOTES] },
  notes: {
    end: '\\}',
    rules: [
      COMMENT,
      { match: '(\\*)(\\d+)', groups: ['operator', 'number'] },
      { match: "[A-G][#b]?[0-8]|[#b]?[1-9][',]*", kind: 'number' },
      { match: `[${Object.keys(DRUMS).join('')}]`, kind: 'constant' },
      { match: '[pcm!?]', kind: 'mark' },
      { match: '[+/|.~]', kind: 'operator' },
    ],
  },
};
