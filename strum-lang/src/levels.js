// @ts-check

/**
 * The levels, from 0. Every number here shapes the charts of existing songs.
 *
 * - Gap: the shortest time between two notes, in seconds.
 * - Weight: the same in beats.
 * - Chord: how many beats a chord must last to become two notes. An accented one
 *   may be shorter, except where this is Infinity.
 */
export const LEVELS = [
  { name: 'Easy', lanes: 3, gap: 0.62, weight: 1, chord: Infinity },
  { name: 'Medium', lanes: 3, gap: 0.29, weight: 0.5, chord: Infinity },
  { name: 'Hard', lanes: 5, gap: 0.17, weight: 0, chord: 1 },
  { name: 'Expert', lanes: 5, gap: 0.085, weight: 0, chord: 0.7 },
];
