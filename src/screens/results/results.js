// @ts-check
import { artistOf, titleOf } from '../../songs/library.js';
import { bestScore, setBestScore } from '../../storage/scores.js';
import { Strum } from '../../../strum-lang/src/strum.js';
import { $ } from '../../ui/element.js';
import { safeText } from '../../ui/safe-text.js';

/** @import {summarize} from '../../game/scoring.js' */
/**
 * @import {
 *   Library,
 *   LibrarySong
 * } from '../../songs/library.js'
 */
/** @import {Store} from '../../storage/saved-data.js' */

/** @typedef {ReturnType<typeof summarize>} Summary */

const STARS = [1, 2, 3, 4, 5];
const STAR = 'M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z';
/**
 * With more hits than this, their timing says something about the player's
 * delay.
 */
const ENOUGH_HITS = 20;
/** Taps this far from the beat, in milliseconds, can be fixed by calibrating. */
const FAR_OFF = 25;

export class Results {
  root = $('result');
  tip = $('rtip');
  calibrateButton = $('recal');
  againButton = $('again');
  backButton = $('back');

  /**
   * @param {{
   *   store: Store;
   *   library: Library;
   *   again: () => void;
   *   back: () => void;
   *   calibrate: () => void;
   * }} parts
   */
  constructor({ store, library, again, back, calibrate }) {
    this.store = store;
    this.library = library;
    this.againButton.onclick = again;
    this.backButton.onclick = back;
    this.calibrateButton.onclick = calibrate;
  }

  /**
   * Shows how a play went, and saves its score if it is the best one.
   *
   * @param {Summary} summary
   * @param {LibrarySong} entry
   */
  show(summary, entry) {
    const { data } = this.store;
    const { name, lanes } = Strum.LEVELS[data.level];
    const played = { level: data.level, lanes };
    const isBest = summary.score > (bestScore(data, entry.id, played)?.score || 0);
    const slowed = data.set.rate < 100;
    this.root.scrollTop = 0;
    this.showHeading(summary, entry, name);
    this.showNumbers(summary);
    this.tip.textContent = describePlay(summary, slowed, isBest);
    this.calibrateButton.hidden = summary.bot || !isFarOff(summary);
    if (summary.bot || slowed || summary.failed || !isBest || !this.library.songs.includes(entry)) return;
    setBestScore(data, entry.id, played, summary);
    this.store.save();
  }

  /**
   * @param {Summary} summary
   * @param {LibrarySong} entry
   * @param {string} level
   */
  showHeading({ failed, end, stars, score }, entry, level) {
    const title = titleOf(entry);
    $('rtitle').textContent = failed ? 'The crowd walked out' : title;
    $('rsub').textContent = failed
      ? `You made it ${Math.round(end * 100)}% of the way through ${title}.`
      : `${artistOf(entry)}, ${level}`;
    const row = $('stars');
    row.setAttribute('aria-label', `${stars} of 5 stars`);
    row.innerHTML = STARS.map(
      (star) => `<svg viewBox="0 0 24 24"><path d="${STAR}" fill="${star <= stars ? '#ffd42e' : '#0005'}"/></svg>`,
    ).join('');
    $('points').textContent = score.toLocaleString();
  }

  /** @param {Summary} summary */
  showNumbers({ hits, total, best, sharp, by, extra, bot }) {
    $('rstats').innerHTML = [
      ['Notes hit', percent(hits, total, Math.floor)],
      ['Best streak', best],
      ['On the beat', percent(sharp, hits, Math.round)],
    ]
      .map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`)
      .join('');
    $('rbars').innerHTML = by
      .map((section) => {
        const share = percent(section.hit, section.n, Math.floor);
        const bar = `<i><b style="width:${share}"></b></i>`;
        return `<div><span>${safeText(section.name)}</span>${bar}<span>${share}</span></div>`;
      })
      .join('');
    $('rextra').textContent = bot ? '' : describeStrays(extra);
    $('rextra').hidden = bot;
  }

  /** The player calibrated the timing from here. */
  timingSaved() {
    this.tip.textContent = 'Timing saved. Play again to feel the difference.';
    this.calibrateButton.hidden = true;
  }

  /**
   * @param {string} code
   * @param {boolean} free Whether Enter is not for a button.
   * @returns {boolean} Whether the key did something.
   */
  pressKey(code, free) {
    if (code === 'Enter' && free) this.againButton.click();
    else if (code === 'Escape') this.backButton.click();
    else return false;
    return true;
  }
}

/**
 * @param {number} part
 * @param {number} whole
 * @param {(value: number) => number} round
 */
function percent(part, whole, round) {
  return `${whole ? round((part / whole) * 100) : 0}%`;
}

/** @param {Summary} summary */
function isFarOff({ hits, median }) {
  return hits > ENOUGH_HITS && Math.abs(Math.round(median)) > FAR_OFF;
}

/**
 * The most useful thing to say about a play.
 *
 * @param {Summary} summary
 * @param {boolean} slowed
 * @param {boolean} isBest
 */
function describePlay(summary, slowed, isBest) {
  const { bot, failed } = summary;
  const median = Math.round(summary.median);
  if (bot) return 'Autoplay was on, so this score is not saved.';
  if (slowed && !failed) return 'Slowed-down runs are not saved as best scores.';
  if (isFarOff(summary)) {
    const side = median < 0 ? 'early' : 'late';
    return `Your taps land about ${Math.abs(median)} ms ${side}. Calibrating the timing can fix that.`;
  }
  return isBest && !failed ? 'New best score.' : '';
}

/** @param {Summary['extra']} strays */
function describeStrays({ early, late, none }) {
  const count = early + late + none;
  if (!count) return 'No extra taps.';
  const kinds = [
    { taps: early, text: 'too early' },
    { taps: late, text: 'too late' },
    { taps: none, text: 'with no note nearby' },
  ]
    .filter(({ taps }) => taps)
    .map(({ taps, text }) => `${taps} ${text}`);
  return `${count} extra tap${count > 1 ? 's' : ''}: ${kinds.join(', ')}.`;
}
