// @ts-check
import { Band } from '../../audio/band.js';
import { audioTime, outputDelay } from '../../audio/clock.js';
import { startAudio } from '../../audio/context.js';

/** @import {Song} from '../../../strum-lang/src/types.js' */

/** Plays a song without the stage, from any place. */
export class Listener {
  /** @type {Band | null} */
  band = null;
  /** Where the song is, as the player hears it. */
  time = 0;
  frame = 0;

  /**
   * @param {{
   *   delay: () => number;
   *   moved: (time: number) => void;
   *   stopped: () => void;
   * }} hooks
   *   Delay: how much later sound arrives than the picture, in seconds. moved:
   *   called for every frame.
   */
  constructor({ delay, moved, stopped }) {
    this.delay = delay;
    this.moved = moved;
    this.stopped = stopped;
  }

  get playing() {
    return !!this.band;
  }

  /**
   * @param {Song} song
   * @param {number} from In seconds.
   */
  start(song, from) {
    this.stop();
    startAudio();
    const band = new Band(song);
    this.band = band;
    band.start(from);
    const loop = () => {
      this.time = audioTime() - band.zero - outputDelay() - this.delay();
      if (this.time > song.length + 1) return this.stop();
      this.moved(Math.max(from, this.time)); // the band starts a moment later
      this.frame = requestAnimationFrame(loop);
    };
    loop();
  }

  stop() {
    if (!this.band) return;
    cancelAnimationFrame(this.frame);
    this.band.stop();
    this.band = null;
    this.stopped();
  }
}
