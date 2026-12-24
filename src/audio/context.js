// @ts-check
// The studio: the browser's sound, and what every instrument in it shares.

/** @import {PluckedString} from './strings.js' */

/**
 * @typedef {object} Studio
 * @property {BaseAudioContext} context
 * @property {AudioBuffer} noise One second of white noise.
 * @property {AudioBuffer} hall The echo of a hall, for the reverb.
 * @property {Map<string, PluckedString>} strings Those that were rendered so
 *   far.
 */

/** @type {AudioContext | null} */
let context = null;
/** @type {Studio | null} */
let studio = null;

/**
 * Turns sound on, or back on. Browsers allow it only inside a tap or a key
 * press.
 */
export function startAudio() {
  if (!context) {
    playWhenMuted();
    const Context = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
    context = /** @type {AudioContext} */ (new Context({ latencyHint: 'interactive' }));
    studio = createStudio(context);
  }
  if (context.state !== 'running') context.resume().catch(() => {});
}

/** Lets an iPhone play sound when its mute switch is on, as it does for music. */
function playWhenMuted() {
  try {
    const { audioSession } = /** @type {any} */ (navigator);
    if (audioSession) audioSession.type = 'playback';
  } catch {
    // the game is still playable without it
  }
}

/** @returns {AudioContext} */
export function audioContext() {
  if (!context) throw new Error('startAudio() comes first');
  return context;
}

/** @returns {Studio} */
export function currentStudio() {
  if (!studio) throw new Error('startAudio() comes first');
  return studio;
}

/**
 * @param {BaseAudioContext} context
 * @returns {Studio}
 */
export function createStudio(context) {
  return { context, noise: createNoise(context), hall: createHall(context), strings: new Map() };
}

/** @param {BaseAudioContext} context */
function createNoise(context) {
  const { sampleRate } = context;
  const buffer = context.createBuffer(1, sampleRate, sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return buffer;
}

/**
 * Noise that fades and gets darker, a different one for each ear.
 *
 * @param {BaseAudioContext} context
 */
function createHall(context) {
  const { sampleRate } = context;
  const buffer = context.createBuffer(2, Math.floor(sampleRate * 1.6), sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel);
    let smooth = 0;
    for (let i = 0; i < samples.length; i++) {
      const progress = i / samples.length;
      smooth += (Math.random() * 2 - 1 - smooth) * (0.7 - 0.5 * progress);
      samples[i] = smooth * (1 - progress) ** 3;
    }
  }
  return buffer;
}
