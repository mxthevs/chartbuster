// @ts-check
// The setlist: one poster for each song, the level, and the way into everything else.
import { keyLabel } from '../../config/keys.js';
import { artistOf, colorOf, compile, titleOf } from '../../songs/library.js';
import { bestScore } from '../../storage/scores.js';
import { Strum } from '../../../strum-lang/src/strum.js';
import { clickedButton, $ } from '../../ui/element.js';
import { safeText } from '../../ui/safe-text.js';
import { tintPage } from '../../ui/tint.js';
import { drawPoster } from './poster.js';

/**
 * @import {
 *   Level,
 *   Song
 * } from '../../../strum-lang/src/types.js'
 */
/**
 * @import {
 *   Library,
 *   LibrarySong
 * } from '../../songs/library.js'
 */
/** @import {Store} from '../../storage/saved-data.js' */

/** How many guitars there are for songs without art of their own. */
const GUITARS = 3;

export class Menu {
  root = $('menu');
  deck = $('deck');
  levels = $('level');
  playButton = $('go', HTMLButtonElement);
  previousButton = $('prev', HTMLButtonElement);
  nextButton = $('next', HTMLButtonElement);

  /**
   * @param {{
   *   store: Store;
   *   library: Library;
   *   play: (entry: LibrarySong) => void;
   *   edit: (entry: LibrarySong) => void;
   *   openSettings: () => void;
   * }} parts
   */
  constructor({ store, library, play, edit, openSettings }) {
    this.store = store;
    this.library = library;
    this.play = play;
    this.levels.innerHTML = Strum.LEVELS.map(
      ({ name, lanes }, index) => `<button data-i="${index}">${name}<small>${lanes} lanes</small></button>`,
    ).join('');
    this.levels.onclick = (event) => {
      const button = clickedButton(event);
      if (button) this.setLevel(Number(button.dataset.i));
    };
    this.playButton.onclick = () => play(this.current);
    this.previousButton.onclick = () => this.slide(-1);
    this.nextButton.onclick = () => this.slide(1);
    $('toedit').onclick = () => edit(this.current);
    $('roll').onclick = () => {
      library.roll();
      store.save();
      this.showSongs();
    };
    $('openset').onclick = openSettings;
    this.deck.addEventListener('scroll', () => this.followScroll(), { passive: true });
    new ResizeObserver(() => {
      if (!this.root.hidden) this.scrollToChosen();
    }).observe(this.deck);
    this.markLevel();
    this.showSongs();
  }

  /** The chosen song. */
  get current() {
    return this.library.songs[this.store.data.at];
  }

  /**
   * Shows the posters again, because songs may have changed.
   *
   * @param {number} [chosen] The index of the song to show.
   */
  showSongs(chosen = this.store.data.at) {
    const { songs } = this.library;
    this.deck.innerHTML = songs.map((entry, index) => posterCard(compile(entry), index)).join('');
    this.choose(Math.max(0, Math.min(songs.length - 1, chosen)));
    this.scrollToChosen();
  }

  scrollToChosen() {
    this.deck.scrollLeft = this.store.data.at * this.deck.clientWidth;
  }

  /** @param {number} index */
  choose(index) {
    const { data } = this.store;
    const { songs } = this.library;
    data.at = index;
    const entry = compile(songs[index]);
    const { lanes } = Strum.LEVELS[data.level];
    const best = bestScore(data, entry.id, { level: data.level, lanes });
    tintPage(colorOf(entry));
    $('best').textContent =
      `${index + 1} of ${songs.length}. ` +
      (best ? `Best ${best.score.toLocaleString()}, ${best.stars} of 5 stars` : 'Not played yet');
    this.playButton.disabled = !entry.song;
    this.previousButton.disabled = index === 0;
    this.nextButton.disabled = index === songs.length - 1;
    $('hint').textContent = describeKeys(data.set.keys, lanes);
  }

  /** @param {number} step */
  slide(step) {
    const index = Math.max(0, Math.min(this.library.songs.length - 1, this.store.data.at + step));
    this.deck.scrollTo({ left: index * this.deck.clientWidth, behavior: 'smooth' });
  }

  followScroll() {
    const index = Math.round(this.deck.scrollLeft / (this.deck.clientWidth || 1));
    if (this.root.hidden || index === this.store.data.at || index >= this.library.songs.length) return;
    this.choose(index);
    this.store.save();
  }

  /** @param {number} level */
  setLevel(level) {
    this.store.data.level = /** @type {Level} */ (level);
    this.markLevel();
    this.choose(this.store.data.at);
    this.store.save();
  }

  markLevel() {
    for (const button of this.levels.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.i) === this.store.data.level));
    }
  }

  /**
   * @param {string} code
   * @param {boolean} free Whether Enter is not for a button.
   * @returns {boolean} Whether the key did something.
   */
  pressKey(code, free) {
    const { level } = this.store.data;
    if (code === 'ArrowLeft') this.slide(-1);
    else if (code === 'ArrowRight') this.slide(1);
    else if (code === 'ArrowUp') this.setLevel(Math.min(3, level + 1));
    else if (code === 'ArrowDown') this.setLevel(Math.max(0, level - 1));
    else if (code === 'Enter' && free && this.current.song) this.play(this.current);
    else return false;
    return true;
  }
}

/**
 * @param {LibrarySong} entry
 * @param {number} index
 */
function posterCard(entry, index) {
  const lines = [
    `<h2>${safeText(titleOf(entry))}</h2>`,
    `<p>${safeText(artistOf(entry))}</p>`,
    `<p>${entry.boss ? 'Final boss. ' : ''}${safeText(describeSong(entry))}</p>`,
  ];
  const poster = drawPoster(colorOf(entry), entry.art ?? index % GUITARS, index);
  return `<article class="poster">${poster}<div class="col">${lines.join('')}</div></article>`;
}

/** @param {LibrarySong} entry */
function describeSong({ song, error }) {
  if (song) return `${describeTempo(song)} bpm, ${song.key}, ${formatLength(song.length)}`;
  return error?.newer ? 'This song needs a newer version of the game' : 'This song has a mistake in its code';
}

/** @param {number} seconds */
function formatLength(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;
}

/** @param {Song} song */
function describeTempo({ sections }) {
  const tempos = sections.flatMap(({ spb0, spb1 }) => [Math.round(60 / spb0), Math.round(60 / spb1)]);
  const slowest = Math.min(...tempos);
  const fastest = Math.max(...tempos);
  return slowest === fastest ? slowest : `${slowest} to ${fastest}`;
}

/**
 * @param {import('../../types.js').KeyBindings} keys
 * @param {number} lanes
 */
function describeKeys(keys, lanes) {
  const names = keys[/** @type {3 | 5} */ (lanes)].map(keyLabel);
  const last = names.pop();
  return `Play with ${names.join(', ')} and ${last}. ${keyLabel(keys.star)} for star power, Esc to pause.`;
}
