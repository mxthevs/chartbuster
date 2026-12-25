// @ts-check
// Writes the riffs of "gen": a motif, its repeat, and an answer that comes home to degree 1.
// The order of the random draws is part of how existing songs sound.
import { inRange } from './limits.js';
import { rng } from './random.js';

/**
 * @import {
 *   Bar,
 *   NoteStep,
 *   Step
 * } from './notation.js'
 */

/**
 * @typedef {object} Style
 * @property {number} steps In each bar.
 * @property {number} density
 * @property {number} low The lowest degree.
 * @property {number} high
 * @property {number} leap The biggest jump, in degrees.
 * @property {number} hold How likely a note is to last, instead of being
 *   followed by a rest.
 * @property {number} line
 * @property {() => number} random
 */

/** The notes of the chord on degree 1, where a strong beat likes to land. */
const CHORD_DEGREES = [1, 3, 5, 8, 10, 12];

/**
 * @param {Record<string, number>} options As the song gives them.
 * @param {string} kind Of the instrument.
 * @param {number} line
 * @param {() => number} random Used unless the options have a seed.
 */
export function writeRiff(options, kind, line, random) {
  const count = Math.floor(inRange(options.bars ?? 4, 1, 32, 'bars', line));
  const style = readStyle(options, line, random);
  const writeBar = kind === 'drums' ? () => drumBar(style) : melodyWriter(style);
  const motif = writeBar(false);
  const reply = writeBar(false);
  /** @type {Bar[]} */
  const bars = [];
  for (let index = 0; index < count; index++) {
    if (index === count - 1 && count > 1) bars.push(writeBar(true));
    else if (index % 4 === 3) bars.push(writeBar(false));
    else bars.push(index % 2 ? reply : motif);
  }
  return bars;
}

/**
 * @param {Record<string, number>} options
 * @param {number} line
 * @param {() => number} random
 * @returns {Style}
 */
function readStyle(options, line, random) {
  const steps = Math.floor(inRange(options.steps ?? 8, 1, 32, 'steps', line));
  const density = inRange(options.density ?? 0.65, 0, 1, 'density', line);
  const low = Math.floor(inRange(options.low ?? 1, -14, 30, 'low', line));
  const high = Math.max(low, Math.floor(inRange(options.high ?? 8, -14, 30, 'high', line)));
  return {
    steps,
    density,
    low,
    high,
    leap: Math.max(1, Math.floor(options.leap ?? 2)),
    hold: options.hold ?? 0.4,
    line,
    random: options.seed != null ? rng(options.seed) : random,
  };
}

/**
 * How strong the beat of a step is, from 0 to 1.
 *
 * @param {number} step
 * @param {number} steps
 */
function strength(step, steps) {
  if (step === 0) return 1;
  if ((step * 2) % steps === 0) return 0.8;
  if ((step * 4) % steps === 0) return 0.55;
  return (step * 8) % steps === 0 ? 0.2 : 0;
}

/**
 * @param {Style} style
 * @returns {Bar}
 */
function drumBar({ steps, density, line, random }) {
  return Array.from({ length: steps }, (_, step) => {
    const quarter = Math.floor((step * 4) / steps);
    const onQuarter = (step * 4) % steps === 0;
    const hits = [];
    if (onQuarter && quarter % 2) hits.push('s');
    else if (step === 0 || (onQuarter && random() < 0.5) || random() < density * 0.3) hits.push('k');
    if (random() < density + strength(step, steps) * 0.5) hits.push('h');
    return hits.length ? { choices: [hits.map((drum) => ({ drum }))], line } : { rest: true };
  });
}

/**
 * Makes the function that writes a bar of melody. Each bar goes on from where
 * the last one ended.
 *
 * @param {Style} style
 * @returns {(home: boolean) => Bar} Home: the bar ends on degree 1.
 */
function melodyWriter(style) {
  const { steps, density, low, high, leap, hold, line, random } = style;
  let degree = Math.min(high, Math.max(low, 1));

  /** @type {(degree: number, accent?: boolean) => NoteStep} */
  const note = (degree, accent) => ({ choices: [[{ degree, accidental: 0, octaves: 0 }]], line, accent });
  const move = () => {
    degree += Math.round((random() * 2 - 1) * leap);
    if (degree > high) degree = high - 1;
    if (degree < low) degree = low + 1;
    degree = Math.max(low, Math.min(high, degree));
  };
  const landOnChord = () => {
    const [nearest] = CHORD_DEGREES.filter((chord) => chord >= low && chord <= high).sort(
      (a, b) => Math.abs(a - degree) - Math.abs(b - degree),
    );
    if (nearest != null) degree = nearest;
  };

  /** @type {(strong: number, before: Step | undefined) => Step} */
  const next = (strong, before) => {
    if (random() < density * (0.65 + strong * 0.6)) {
      move();
      if (strong > 0.7 && random() < 0.6) landOnChord();
      return note(degree, strong > 0.7);
    }
    return before && !('rest' in before) && random() < hold ? { tie: true } : { rest: true };
  };

  return (home) => {
    const ending = home ? Math.ceil(steps * 0.75) : steps;
    /** @type {Step[]} */
    const bar = [];
    for (let step = 0; step < ending; step++) bar.push(next(strength(step, steps), bar.at(-1)));
    for (let step = ending; step < steps; step++) {
      bar.push(step === ending ? note(low <= 1 && high >= 1 ? 1 : degree) : { tie: true });
    }
    return bar;
  };
}
