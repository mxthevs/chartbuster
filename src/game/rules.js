// @ts-check
// The numbers that decide how the game plays. Times are in seconds.

export const RULES = {
  /** How early or late a tap may be. */
  window: 0.1,
  /** A tap this close is "sharp", and is not called early or late. */
  sharp: 0.04,
  /** A tap that hits nothing is called early or late if a note is this close. */
  near: 0.2,
  /** A worn key may report one press twice, this far apart. */
  bounce: 0.05,
  /** A hold may be let go this long before its end. */
  letGo: 0.12,
  /** A flurry of wrong notes scratches once, unless they are this far apart. */
  scratchGap: 0.3,

  /** Points for a note, and for each beat that one is held. */
  notePoints: 50,
  holdPoints: 25,

  /**
   * How full star power must be to start it, what a star phrase adds, and how
   * many beats a full one lasts.
   */
  starReady: 0.5,
  phraseStar: 0.25,
  starBeats: 32,

  /** How the mood of the crowd changes, from 0 to 1. It starts at crowdStart. */
  crowdStart: 0.5,
  crowdHit: 0.014,
  crowdStray: 0.015,
  crowdMiss: 0.03,

  /** How long a play goes on after the last note. */
  afterSong: 1.2,
};
