// @ts-check
// Works out how late a player taps along with a steady beat. It knows nothing of the page, the sound or a clock.

/** Seconds from one beat to the next. */
export const BEAT = 0.6;
/** How many beats pass before taps count. */
export const WARM_UP = 4;
/** How many beats count. */
export const COUNTED = 16;
/** All beats of a test. */
export const BEATS = WARM_UP + COUNTED;
/**
 * When a test is over, in seconds since its first beat. A late tap on the last
 * beat still counts.
 */
export const TEST_LENGTH = (BEATS - 1) * BEAT + 0.5;
/** The fewest taps that give a result. */
export const FEWEST_TAPS = 8;

/**
 * A tap may be up to 200 ms early or 400 ms late, so the middle is this many
 * seconds after the beat.
 */
const EXPECTED_DELAY = 0.1;
/**
 * A tap that is further from the others than this, in milliseconds, is a stray
 * one.
 */
const STRAY = 100;
/** The part of the taps that must not be stray. */
const LEAST_KEPT = 0.6;
/** The largest spread that gives a result, in milliseconds. */
const WIDEST_SPREAD = 45;
/** With a larger spread than this, in milliseconds, another run may be better. */
const SHAKY_SPREAD = 22;
/** The delays that can be saved, in milliseconds. */
const LIMITS = { audio: [-150, 350], video: [-150, 300] };

/**
 * What a test found out. All times are in milliseconds.
 *
 * @typedef {object} Measurement
 * @property {number[]} errors How late each tap was.
 * @property {number} delay How late the player usually taps.
 * @property {number} spread The typical distance of a tap from that.
 * @property {boolean} ok Whether the taps were good enough to use.
 */

/** Collects the taps of one test: the first one for each beat that counts. */
export class TapTest {
  /**
   * How late each tap was, in milliseconds, by its beat.
   *
   * @type {Map<number, number>}
   */
  errors = new Map();

  /**
   * @param {number} t Seconds since the first beat.
   * @returns {boolean} Whether the tap counts.
   */
  add(t) {
    const beat = Math.round((t - EXPECTED_DELAY) / BEAT);
    if (beat < WARM_UP || beat >= BEATS || this.errors.has(beat)) return false;
    this.errors.set(beat, (t - beat * BEAT) * 1000);
    return true;
  }

  measure() {
    return measureDelay([...this.errors.values()]);
  }
}

/**
 * The middle one of the taps, after leaving out stray ones.
 *
 * @param {number[]} errors How late each tap was, in milliseconds.
 * @returns {Measurement}
 */
export function measureDelay(errors) {
  const middle = median(errors);
  const kept = errors.filter((error) => Math.abs(error - middle) <= STRAY);
  const delay = median(kept);
  const spread = median(kept.map((error) => Math.abs(error - delay)));
  return {
    errors,
    delay: Math.round(delay),
    spread: Math.round(spread),
    ok: kept.length >= FEWEST_TAPS && kept.length >= errors.length * LEAST_KEPT && spread <= WIDEST_SPREAD,
  };
}

/** @param {number[]} values */
function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const half = sorted.length >> 1;
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
}

/** @param {Measurement[]} measurements */
export function isShaky(measurements) {
  return measurements.some(({ spread }) => spread > SHAKY_SPREAD);
}

/**
 * How far a tap is from the nearest beat, in milliseconds. Early ones are below
 * 0.
 *
 * @param {number} t Seconds since the first beat.
 */
export function distanceToBeat(t) {
  const beat = Math.max(0, Math.round(t / BEAT));
  return Math.round((t - beat * BEAT) * 1000);
}

/**
 * @param {keyof typeof LIMITS} name
 * @param {number} delay In milliseconds.
 */
export function limitDelay(name, delay) {
  const [least, most] = LIMITS[name];
  return Math.max(least, Math.min(most, delay));
}
