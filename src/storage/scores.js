// @ts-check
// The best score for each song and level.

/** @import {SavedData} from '../types.js' */
/** @import {Level} from '../../strum-lang/src/types.js' */

/** @typedef {{ level: Level; lanes: number }} PlayedLevel */
/** @typedef {{ score: number; stars: number }} Score */

/**
 * The name that a level has in the saved data. Hard and Expert once had three
 * lanes. The scores from then do not count for five.
 *
 * @param {PlayedLevel} played
 */
const slot = ({ level, lanes }) => (lanes === 5 ? `${level}x5` : String(level));

/**
 * @param {SavedData} data
 * @param {string} songId
 * @param {PlayedLevel} played
 * @returns {Score | undefined}
 */
export function bestScore(data, songId, played) {
  return data.best[songId]?.[slot(played)];
}

/**
 * Replaces the best score.
 *
 * @param {SavedData} data
 * @param {string} songId
 * @param {PlayedLevel} played
 * @param {Score} score
 */
export function setBestScore(data, songId, played, { score, stars }) {
  data.best[songId] ||= {};
  data.best[songId][slot(played)] = { score, stars };
}

/**
 * @param {SavedData} data
 * @param {string} songId
 */
export function forgetScores(data, songId) {
  delete data.best[songId];
}
