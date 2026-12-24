// @ts-check
// The sounds of the game itself: the beat of the calibrator and the count-in, wrong notes and star power.
import { hiss, thump } from './noises.js';

/** @import {Studio} from './context.js' */

/** How many points draw the fading of thunder. */
const ROLL_POINTS = 48;

/**
 * @param {Studio} studio
 * @param {AudioNode} output
 * @param {number} at
 * @param {boolean} first Of the bar.
 */
export function playTick(studio, output, at, first) {
  const volume = first ? 0.5 : 0.3;
  const frequency = first ? 3200 : 2300;
  hiss(studio, output, { at, length: 0.05, volume, filter: 'bandpass', frequency, q: 5 });
}

/**
 * A wood block for countdowns, deeper than the tick so that nobody mistakes it
 * for the beat.
 *
 * @param {Studio} studio
 * @param {AudioNode} output
 * @param {number} at
 */
export function playWoodBlock(studio, output, at) {
  thump(studio, output, { at, length: 0.09, volume: 0.8, wave: 'triangle', from: 620, to: 430, slide: 0.03 });
  hiss(studio, output, { at, length: 0.012, volume: 0.25, filter: 'bandpass', frequency: 1500, q: 1 });
}

/**
 * The dull scratch of a wrong note.
 *
 * @param {Studio} studio
 * @param {AudioNode} output
 */
export function playScratch(studio, output) {
  const at = studio.context.currentTime;
  const frequency = 500 + Math.random() * 500;
  hiss(studio, output, { at, length: 0.06, volume: 0.14, filter: 'bandpass', frequency, q: 6 });
}

/**
 * Something rises when star power begins.
 *
 * @param {Studio} studio
 * @param {AudioNode} output
 */
export function playRise(studio, output) {
  const at = studio.context.currentTime;
  hiss(studio, output, { at, length: 1.1, volume: 0.18, filter: 'bandpass', frequency: 1800, q: 0.5 });
  thump(studio, output, { at, length: 0.5, volume: 0.14, wave: 'triangle', from: 220, to: 880, slide: 0.3 });
}

/**
 * A crack, then a roll that darkens as it moves away.
 *
 * @param {Studio} studio
 * @param {AudioNode} output
 * @param {AudioNode} reverb
 * @param {boolean} big The long one, for star power itself.
 */
export function playThunder(studio, output, reverb, big) {
  const now = studio.context.currentTime;
  const volume = big ? 1 : 0.85;
  for (let crack = 0; crack < (big ? 5 : 3); crack++) {
    hiss(studio, output, {
      at: now + crack * 0.04 + Math.random() * 0.02,
      length: 0.1,
      volume: volume * (0.55 - crack * 0.08),
      filter: 'highpass',
      frequency: 1400 + Math.random() * 1800,
      q: 0.5,
    });
  }
  playRoll(studio, [output, reverb], now, big ? 2.8 : 1.3, volume);
}

/**
 * @param {Studio} studio
 * @param {AudioNode[]} outputs
 * @param {number} at
 * @param {number} length
 * @param {number} volume
 */
function playRoll({ context, noise }, outputs, at, length, volume) {
  const roll = context.createBufferSource();
  const lowpass = context.createBiquadFilter();
  const gain = context.createGain();
  roll.buffer = noise;
  roll.loop = true;
  roll.playbackRate.value = 0.7;
  lowpass.type = 'lowpass';
  lowpass.Q.value = 0.8;
  lowpass.frequency.setValueAtTime(1500, at);
  lowpass.frequency.exponentialRampToValueAtTime(170, at + length * 0.6);
  gain.gain.value = 0;
  gain.gain.setValueCurveAtTime(rollShape(volume), at, length);
  roll.connect(lowpass).connect(gain);
  for (const output of outputs) gain.connect(output);
  roll.start(at, Math.random() * 0.5);
  roll.stop(at + length);
  roll.onended = () => gain.disconnect();
}

/**
 * A loudness that rises at once, then wobbles while it fades.
 *
 * @param {number} volume
 */
function rollShape(volume) {
  let wobble = 1;
  return Float32Array.from({ length: ROLL_POINTS }, (_, point) => {
    wobble += (0.45 + Math.random() * 0.55 - wobble) * 0.5;
    return volume * 1.5 * Math.min(1, point / 2) * wobble * (1 - point / (ROLL_POINTS - 1)) ** 1.6;
  });
}
