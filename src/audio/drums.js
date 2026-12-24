// @ts-check
import { hiss, thump } from './noises.js';

/** @import {Studio} from './context.js' */

/**
 * How each drum sounds, by its letter in a song.
 *
 * @type {Record<
 *   string,
 *   (studio: Studio, output: AudioNode, at: number, volume: number) => void
 * >}
 */
export const DRUM_SOUNDS = {
  // kick
  k(studio, output, at, volume) {
    thump(studio, output, { at, length: 0.32, volume, wave: 'sine', from: 170, to: 46, slide: 0.07 });
    hiss(studio, output, { at, length: 0.012, volume: volume * 0.5, filter: 'highpass', frequency: 2000, q: 0.5 });
  },
  // snare
  s(studio, output, at, volume) {
    thump(studio, output, {
      at,
      length: 0.13,
      volume: volume * 0.55,
      wave: 'triangle',
      from: 260,
      to: 170,
      slide: 0.04,
    });
    hiss(studio, output, { at, length: 0.19, volume: volume * 0.55, filter: 'highpass', frequency: 1400, q: 0.5 });
  },
  // hat
  h(studio, output, at, volume) {
    hiss(studio, output, { at, length: 0.045, volume: volume * 0.22, filter: 'highpass', frequency: 8000, q: 0.8 });
  },
  // open hat
  o(studio, output, at, volume) {
    hiss(studio, output, { at, length: 0.26, volume: volume * 0.2, filter: 'highpass', frequency: 7000, q: 0.8 });
  },
  // crash
  x(studio, output, at, volume) {
    hiss(studio, output, { at, length: 1.3, volume: volume * 0.3, filter: 'highpass', frequency: 4500, q: 0.4 });
    hiss(studio, output, { at, length: 0.25, volume: volume * 0.2, filter: 'bandpass', frequency: 3000, q: 0.6 });
  },
  // ride
  r(studio, output, at, volume) {
    hiss(studio, output, { at, length: 0.3, volume: volume * 0.13, filter: 'bandpass', frequency: 6500, q: 2 });
    thump(studio, output, {
      at,
      length: 0.12,
      volume: volume * 0.03,
      wave: 'square',
      from: 3100,
      to: 3000,
      slide: 0.1,
    });
  },
  // tom
  t(studio, output, at, volume) {
    thump(studio, output, { at, length: 0.28, volume: volume * 0.8, wave: 'sine', from: 210, to: 120, slide: 0.12 });
  },
  // floor tom
  f(studio, output, at, volume) {
    thump(studio, output, { at, length: 0.38, volume: volume * 0.9, wave: 'sine', from: 130, to: 68, slide: 0.14 });
  },
};
