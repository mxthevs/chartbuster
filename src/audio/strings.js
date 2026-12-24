// @ts-check
// A plucked string, after Karplus and Strong: a short burst of noise goes round and round, and each time it gets a
// little softer and darker. One round is one period of the note.

/** @import {Studio} from './context.js' */

/**
 * @typedef {object} PluckedString
 * @property {AudioBuffer} buffer
 * @property {number} rate How fast to play it. A round is a whole number of
 *   samples, so the buffer alone is a little out of tune.
 */

const SECONDS = 3;

/** @param {number} midi */
export const frequencyOf = (midi) => 440 * 2 ** ((midi - 69) / 12);

/**
 * The sound of one pitch. It is rendered the first time only, which takes a
 * moment.
 *
 * @param {Studio} studio
 * @param {number} midi
 * @param {boolean} bright A guitar string, not a bass string.
 * @returns {PluckedString}
 */
export function pluckedString({ context, strings }, midi, bright) {
  const key = `${midi} ${bright}`;
  const known = strings.get(key);
  if (known) return known;
  const { sampleRate } = context;
  const frequency = frequencyOf(midi);
  const period = Math.max(2, Math.floor(sampleRate / frequency));
  const buffer = context.createBuffer(1, Math.floor(sampleRate * SECONDS), sampleRate);
  const samples = buffer.getChannelData(0);
  samples.set(pluck(period, bright));
  ring(samples, period, 0.001 ** (1 / (frequency * (bright ? 5.5 : 3.5))));
  normalize(samples, period * 4);
  const string = { buffer, rate: (frequency * (period + 0.5)) / sampleRate };
  strings.set(key, string);
  return string;
}

/**
 * The burst of noise that starts the string.
 *
 * @param {number} period In samples.
 * @param {boolean} bright
 */
function pluck(period, bright) {
  const burst = new Float32Array(period);
  let smooth = 0;
  let mean = 0;
  for (let i = 0; i < period; i++) {
    smooth += (Math.random() * 2 - 1 - smooth) * (bright ? 0.75 : 0.3);
    burst[i] = smooth;
  }
  for (const sample of burst) mean += sample / period;
  for (let i = 0; i < period; i++) burst[i] -= mean;
  // the pick hits the string near one end, which weakens some overtones
  const pick = Math.floor(period * 0.18);
  return burst.map((sample, i) => sample - 0.7 * burst[(i - pick + period) % period]);
}

/**
 * @param {Float32Array} samples Starts with the burst.
 * @param {number} period
 * @param {number} loss What is left after each round.
 */
function ring(samples, period, loss) {
  for (let i = period; i < samples.length; i++) {
    samples[i] = loss * 0.5 * (samples[i - period] + (i > period ? samples[i - period - 1] : 0));
  }
}

/**
 * Gives every string the same loudness.
 *
 * @param {Float32Array} samples
 * @param {number} start How many samples to look for the peak in.
 */
function normalize(samples, start) {
  let peak = 0;
  for (let i = 0; i < start; i++) peak = Math.max(peak, Math.abs(samples[i]));
  for (let i = 0; i < samples.length; i++) samples[i] *= 0.8 / peak;
}
