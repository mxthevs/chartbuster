// @ts-check
import { RULES } from './rules.js';

/** @import {Gem} from '../../strum-lang/src/types.js' */
/** @import {Run} from './run.js' */

/** What part of the best possible score each star takes. */
const STARS = [0.12, 0.3, 0.5, 0.7, 0.9];

/**
 * Grows with every ten notes in a row, up to 4. Star power doubles it.
 *
 * @param {number} streak
 * @param {boolean} [powered]
 */
export function multiplier(streak, powered = false) {
  return Math.min(4, 1 + Math.floor(streak / 10)) * (powered ? 2 : 1);
}

/**
 * The score for hitting and holding every note, without star power.
 *
 * @param {Gem[]} notes
 */
export function fullScore(notes) {
  /** @type {(note: Gem) => number} */
  const points = ({ beats }) => RULES.notePoints + beats * RULES.holdPoints;
  return notes.reduce((sum, note, index) => sum + points(note) * multiplier(index + 1), 0) || 1;
}

/**
 * What the results screen shows.
 *
 * @param {Run} run
 * @param {number} end How far the play got, from 0 to 1.
 */
export function summarize(run, end) {
  const { song, notes, errors, failed } = run;
  const share = run.score / run.fullScore;
  const sorted = [...errors].sort((a, b) => a - b);
  return {
    score: Math.round(run.score),
    hits: run.hits,
    total: notes.length,
    best: run.bestStreak,
    sharp: run.sharp,
    median: sorted.length ? sorted[sorted.length >> 1] * 1000 : 0,
    stars: failed ? 0 : STARS.filter((star) => share >= star).length,
    failed,
    end,
    by: song.sections
      .map(({ name }, index) => {
        const own = notes.filter((note) => note.sec === index);
        return { name, n: own.length, hit: own.filter((note) => note.result === 'hit').length };
      })
      .filter(({ n }) => n),
    extra: run.strays,
    bot: run.options.bot,
  };
}
