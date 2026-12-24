// @ts-check
// What a song may ask for. Songs come from strangers, and none may freeze the game.
import { fail } from './error.js';

/**
 * The version of the language. What may change within a version:
 * docs/strum-versions.md
 */
export const VERSION = 1;

export const LIMITS = {
  /** Commands run. */
  steps: 20000,
  /** Notes in the finished song. */
  events: 20000,
  /** Length of the finished song. */
  seconds: 900,
  /**
   * Steps read out of riffs, rests and holds included, plus the notes stacked
   * in them.
   */
  cells: 400000,
  /** Parts of expressions worked out. */
  math: 1000000,
  /** Characters in one step of a riff. */
  token: 1000,
  /**
   * Of a volume or another sound option: far beyond any use, and still a number
   * the browser's sound accepts.
   */
  level: 1e30,
  /** Brackets, blocks and else-ifs inside each other in the source. */
  nest: 200,
  /**
   * The same while the song runs, where definitions add up, and the terms of
   * one long sum.
   */
  depth: 500,
  /** Definitions that call each other. */
  calls: 40,
  /** Turns of one loop. */
  loop: 500,
};

/**
 * Returns the value if it is in the range, and stops with an error if not.
 *
 * @param {number} value
 * @param {number} lowest
 * @param {number} highest
 * @param {string} what The word for it in the song.
 * @param {number} line
 */
export function inRange(value, lowest, highest, what, line) {
  if (value >= lowest && value <= highest) return value;
  return fail(`${what} must be from ${lowest} to ${highest}, not ${value}`, line);
}

/**
 * The same for the options of a sound, which may be too much but not
 * impossible.
 *
 * @param {number} value
 * @param {string} what
 * @param {number} line
 */
export function usableLevel(value, what, line) {
  if (Math.abs(value) < LIMITS.level) return value;
  return fail(`“${what}” is not a number the game can use`, line);
}
