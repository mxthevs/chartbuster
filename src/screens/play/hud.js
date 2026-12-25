// @ts-check
// What is written over the stage: the score, a line below it, the progress and the name of a new section.
import { keyLabel } from '../../config/keys.js';
import { $ } from '../../ui/element.js';

/** @import {Run} from '../../game/run.js' */

/** The shortest streak that is worth telling. */
const SHOWN_STREAK = 5;

export class Hud {
  score = $('score');
  line = $('streak');
  banner = $('banner');
  progress = /** @type {HTMLElement} */ ($('prog').firstElementChild);
  /** The page is changed only when these do. */
  shown = { score: -1, line: '' };

  clear() {
    this.line.textContent = this.shown.line = '';
    this.banner.classList.remove('on');
  }

  /**
   * @param {Run} run
   * @param {number} progress From 0 to 1.
   * @param {string | null} starKey What starts star power, or null on a touch
   *   screen.
   */
  update(run, progress, starKey) {
    const score = Math.round(run.score);
    const line = describeRun(run, starKey);
    if (this.shown.score !== score) this.score.textContent = score.toLocaleString();
    if (this.shown.line !== line) this.line.textContent = line;
    this.shown = { score, line };
    this.progress.style.transform = `scaleX(${progress})`;
  }

  /** @param {string} name */
  showSection(name) {
    this.banner.textContent = name;
    this.banner.classList.remove('on');
    void this.banner.offsetWidth; // so that the animation starts again
    this.banner.classList.add('on');
  }
}

/**
 * @param {Run} run
 * @param {string | null} starKey
 */
function describeRun({ powered, starReady, streak }, starKey) {
  if (powered) return 'Star power on';
  if (starReady) return starKey ? `Press ${keyLabel(starKey)} for star power` : 'Tap up here for star power';
  return streak >= SHOWN_STREAK ? `${streak} in a row` : '';
}
