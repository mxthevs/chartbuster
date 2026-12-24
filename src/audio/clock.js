// @ts-check
import { audioContext } from './context.js';

/**
 * How far audio time may drift from the smooth clock, in seconds, before it
 * jumps there.
 */
const JUMP = 0.06;

/** @type {number | null} */
let offset = null; // from the page's clock to audio time

/**
 * Audio time in seconds, smoothed against the page's clock so that motion is
 * even.
 *
 * @param {number} [at] A moment of performance.now(), such as when a key was
 *   pressed.
 */
export function audioTime(at = performance.now()) {
  const context = audioContext();
  const measured = context.currentTime - performance.now() / 1000;
  if (offset == null || Math.abs(measured - offset) > JUMP || context.state !== 'running') offset = measured;
  else offset += (measured - offset) * 0.06;
  return at / 1000 + offset;
}

/** How long sound takes to come out, in seconds, as far as the browser knows. */
export function outputDelay() {
  const { outputLatency, baseLatency } = audioContext();
  return Math.min(0.3, outputLatency || baseLatency || 0);
}
