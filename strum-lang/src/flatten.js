// @ts-check
import { fail } from './error.js';

/**
 * @import {
 *   Bar,
 *   NoteStep,
 *   Pitch,
 *   Step
 * } from './notation.js'
 */

/**
 * A step with its place in time, both in beats from the start of the riff.
 *
 * @typedef {object} FlatNote
 * @property {number} beat
 * @property {number} length
 * @property {NoteStep} step
 * @property {Pitch[]} pitches The choice that was picked.
 */

/**
 * Turns bars of nested steps into a flat list of notes. Random choices are made
 * here, so a riff may come out different each time.
 *
 * @param {{ random: () => number; cellsLeft: number }} run
 * @param {Bar[]} bars
 * @param {number} beatsPerBar
 * @param {number} line Where to report too many notes.
 */
export function flatten(run, bars, beatsPerBar, line) {
  /** @type {FlatNote[]} */
  const notes = [];
  /** @type {FlatNote | null} */
  let held = null; // what a ~ makes longer

  /** @type {(step: Step, beat: number, length: number) => void} */
  const place = (step, beat, length) => {
    if (--run.cellsLeft < 0) fail('This song has too many notes and rests', line);
    if ('tie' in step) {
      if (held) held.length += length;
      return;
    }
    if ('rest' in step || (step.maybe && run.random() < 0.5)) {
      held = null;
      return;
    }
    if ('group' in step) return spread(step.group, beat, length);
    const pitches = step.choices[Math.floor(run.random() * step.choices.length)];
    held = { beat, length, step, pitches };
    notes.push(held);
    run.cellsLeft -= pitches.length;
  };
  /** @type {(steps: Step[], beat: number, length: number) => void} */
  const spread = (steps, beat, length) => {
    const each = length / steps.length;
    steps.forEach((step, index) => place(step, beat + index * each, each));
  };

  bars.forEach((bar, index) => spread(bar, index * beatsPerBar, beatsPerBar));
  return notes;
}
