// @ts-check
// The words that mean something in the language.

export const INSTRUMENT_OPTIONS = ['vol', 'pan', 'drive', 'tone', 'verb'];
export const MELODY_OPTIONS = ['bars', 'steps', 'density', 'low', 'high', 'leap', 'hold', 'seed'];
export const PLAY_OPTIONS = ['up', 'oct', 'vol', 'fast', 'slow'];

/**
 * A number that suits each word, to show in an error when the number is
 * missing.
 *
 * @type {Record<string, number>}
 */
export const EXAMPLES = {
  bpm: 120,
  beats: 4,
  seed: 7,
  swing: 0.3,
  vol: 0.8,
  pan: -0.3,
  drive: 0.7,
  tone: 0.5,
  verb: 0.4,
  bars: 4,
  steps: 16,
  density: 0.7,
  low: 1,
  high: 8,
  hold: 0.4,
  up: 2,
  oct: 1,
  to: 170,
};

/**
 * Words that start something new, so they cannot be the number that another
 * word is waiting for.
 */
export const RESERVED = new Set([
  'title',
  'artist',
  'color',
  'bpm',
  'seed',
  'beats',
  'swing',
  'key',
  'inst',
  'riff',
  'gen',
  'section',
  'play',
  'chart',
  'star',
  'ease',
  'to',
  'let',
  'repeat',
  'for',
  'if',
  'else',
  'def',
  'x',
  'rev',
  'on',
  'in',
  ...INSTRUMENT_OPTIONS,
  ...MELODY_OPTIONS,
  ...PLAY_OPTIONS,
]);
