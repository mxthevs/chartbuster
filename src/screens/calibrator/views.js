// @ts-check
// The HTML and the words of the calibrator. Only numbers from the tests go into them, never text from a song or config.
import { COUNTED, FEWEST_TAPS, isShaky } from './measure.js';

/** @import {Measurement} from './measure.js' */

/** @typedef {'sound' | 'picture'} TestName */
/** @typedef {{ sound: number; picture: number }} Delays In milliseconds. */
/** @typedef {{ sound: Measurement; picture: Measurement }} Measurements */

/** What the player reads before and during each test. */
export const TESTS = {
  sound: {
    title: 'Test 1 of 2: by ear',
    intro:
      'After a countdown you will hear a steady click. Join in and tap on every click, anywhere on the screen or ' +
      'with any key. Use the speaker or headphones you play with, and check that the volume is up.',
    start: 'Listen first, then tap along.',
    warmUp: 'Listen',
    tooFew: 'Tap once for every click. If you heard nothing, check the volume and the mute switch.',
  },
  picture: {
    title: 'Test 2 of 2: by eye',
    intro: 'Now with no sound. After a countdown, notes slide down the neck. Tap as each one lands on the pad.',
    start: 'Watch first, then tap as each note lands.',
    warmUp: 'Watch',
    tooFew: 'Tap once for every note.',
  },
};

const WORDS = '<h3 id="calh" tabindex="-1"></h3><p id="calp"></p><div id="calview"></div><div id="calbtn"></div>';
/** What is always on the screen. The rest goes into these parts. */
export const FRAME = `<header class="col"><h2>Timing</h2><button id="calx">Cancel</button></header>
      <div class="cstage"><canvas aria-hidden="true"></canvas><div class="cnum" aria-live="assertive"></div></div>
      <footer><div class="col">${WORDS}</div></footer>`;

/** One dot for each tap that counts. */
export const TAP_DOTS =
  '<div class="cdots" role="img" aria-label="Taps so far">' + '<i></i>'.repeat(COUNTED) + '</div>';

/**
 * Why a test has to be done again.
 *
 * @param {TestName} test
 * @param {Measurement} measurement
 */
export function describeFailure(test, { errors }) {
  if (errors.length >= FEWEST_TAPS) {
    return {
      title: 'Those taps were too uneven',
      text: 'The timing jumped around too much to measure. Relax into the beat and go again.',
    };
  }
  return { title: 'Not enough taps', text: `I caught ${errors.length} of ${COUNTED}. ${TESTS[test].tooFew}` };
}

/**
 * @param {Delays} delays
 * @param {Measurements} measurements
 */
export function describeResult(delays, { sound, picture }) {
  const shaky = isShaky([sound, picture]);
  return {
    title: shaky ? 'Measured, but a little shaky' : 'Your timing is measured',
    text: describeGap(delays.sound - delays.picture) + (shaky ? ' Another run may give a better result.' : ''),
    view:
      resultStrip('By ear', delays.sound, sound) +
      resultStrip('By eye', delays.picture, picture) +
      '<p class="cnote">Each dot is one tap. The closer together, the better.</p>',
  };
}

/**
 * @param {number} gap How much later the sound is than the picture, in
 *   milliseconds.
 */
function describeGap(gap) {
  if (Math.abs(gap) < 15) return 'Sound and picture reach you together.';
  return gap > 0
    ? `The sound reaches you ${gap} ms after the picture, so notes will be drawn later to match.`
    : `The picture reaches you ${-gap} ms after the sound, so notes will be drawn earlier to match.`;
}

/**
 * @param {string} name
 * @param {number} delay
 * @param {Measurement} measurement
 */
function resultStrip(name, delay, { errors, delay: middle, spread }) {
  const label = `${errors.length} taps, typically within ${spread} ms of each other`;
  const dots = errors.map((error) => `<i style="left:${stripPlace(error - middle)}%"></i>`).join('');
  return (
    `<div class="cstrip"><span>${name}</span><b>${delay} ms</b>` +
    `<div role="img" aria-label="${label}">${dots}</div></div>`
  );
}

/**
 * Where a tap is on its strip, in percent.
 *
 * @param {number} distance From the middle, in milliseconds.
 */
function stripPlace(distance) {
  return Math.max(1, Math.min(99, 50 + distance / 2.4));
}

/**
 * The try-out: how close the taps are, and buttons to change both delays.
 *
 * @param {number} audio In milliseconds.
 * @param {number} video
 */
export function checkView(audio, video) {
  return (
    `<div class="cstrip check"><span id="calerr">${describeTap(null)}</span><div><em></em></div></div>` +
    nudgeRow('audio', 'Sound', audio) +
    nudgeRow('video', 'Picture', video)
  );
}

/**
 * @param {'audio' | 'video'} key
 * @param {string} name
 * @param {number} delay
 */
function nudgeRow(key, name, delay) {
  /** @type {(step: number, label: string, sign: string) => string} */
  const button = (step, label, sign) =>
    `<button data-k="${key}" data-d="${step}" aria-label="${name} 5 ms ${label}">${sign}</button>`;
  return (
    `<div class="cnudge"><span>${name}</span>${button(-5, 'less', '&minus;')}` +
    `<b id="cal-${key}">${delay} ms</b>${button(5, 'more', '+')}</div>`
  );
}

/** @param {number | null} error How late the last tap was, in milliseconds. */
export function describeTap(error) {
  if (error == null) return 'Tap to see how close you are';
  if (Math.abs(error) <= 15) return 'Right on the beat';
  return `${Math.abs(error)} ms ${error < 0 ? 'early' : 'late'}`;
}

/**
 * The strip of the try-out. Older taps are fainter.
 *
 * @param {number[]} errors
 */
export function recentTaps(errors) {
  const dots = errors.map((error, index) => {
    const opacity = (0.25 + (0.75 * (index + 1)) / errors.length).toFixed(2);
    return `<i style="left:${stripPlace(error)}%;opacity:${opacity}"></i>`;
  });
  return '<em></em>' + dots.join('');
}
