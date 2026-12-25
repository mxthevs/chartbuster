// @ts-check
import { $ } from '../../ui/element.js';

/** @import {Stage} from './stage.js' */

/** How long each number of the countdown stays, in milliseconds. */
const COUNT = 550;

/** Pauses the stage, and counts back in. */
export class Pause {
  sheet = $('paused');
  count = $('count');
  counting = false;

  /** @param {Stage} stage */
  constructor(stage) {
    this.stage = stage;
    $('pause').onclick = () => this.pause();
    $('resume').onclick = () => this.resume();
  }

  clear() {
    this.sheet.hidden = true;
    this.count.textContent = '';
  }

  pause() {
    if (!this.counting && this.stage.pause()) this.sheet.hidden = false;
  }

  async resume() {
    if (this.counting) return;
    this.counting = true;
    this.sheet.hidden = true;
    for (const number of [3, 2, 1]) {
      this.count.textContent = String(number);
      await new Promise((done) => setTimeout(done, COUNT));
    }
    this.count.textContent = '';
    this.counting = false;
    if (document.hidden) this.sheet.hidden = false;
    else this.stage.resume();
  }
}
