// @ts-check
// The two short noises that drums and effects are made of.

/** @import {Studio} from './context.js' */

/**
 * What a sound has faded to when it stops. Not 0, which an exponential fade
 * cannot reach.
 */
const SILENCE = 0.001;

/**
 * Filtered noise that fades out, such as a hat.
 *
 * @param {Studio} studio
 * @param {AudioNode} output
 * @param {{
 *   at: number;
 *   length: number;
 *   volume: number;
 *   filter: BiquadFilterType;
 *   frequency: number;
 *   q: number;
 * }} options
 */
export function hiss({ context, noise }, output, { at, length, volume, filter: type, frequency, q }) {
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = noise;
  source.loop = true;
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(SILENCE, at + length);
  source.connect(filter).connect(gain).connect(output);
  source.start(at, Math.random() * 0.5);
  source.stop(at + length);
  source.onended = () => gain.disconnect();
}

/**
 * A tone that slides to another pitch while it fades out, such as a kick.
 *
 * @param {Studio} studio
 * @param {AudioNode} output
 * @param {{
 *   at: number;
 *   length: number;
 *   volume: number;
 *   wave: OscillatorType;
 *   from: number;
 *   to: number;
 *   slide: number;
 * }} options
 *   From and to are in Hz, and slide is how long it takes from one to the other.
 */
export function thump({ context }, output, { at, length, volume, wave, from, to, slide }) {
  const tone = context.createOscillator();
  const gain = context.createGain();
  tone.type = wave;
  tone.frequency.setValueAtTime(from, at);
  tone.frequency.exponentialRampToValueAtTime(to, at + slide);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(SILENCE, at + length);
  tone.connect(gain).connect(output);
  tone.start(at);
  tone.stop(at + length);
  tone.onended = () => gain.disconnect();
}
