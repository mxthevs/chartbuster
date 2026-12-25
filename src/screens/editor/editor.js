// @ts-check
// The song editor. It compiles while the player types, and says what is wrong or how many notes there are.
import { colorOf, compile, titleOf } from '../../songs/library.js';
import { BLANK } from '../../songs/setlist.js';
import { forgetScores } from '../../storage/scores.js';
import { Strum } from '../../strum/strum.js';
import { clickedButton, $ } from '../../ui/element.js';
import { safeText } from '../../ui/safe-text.js';
import { tintPage } from '../../ui/tint.js';
import { setUpGuide } from './guide.js';
import { highlight } from './highlight.js';
import { Listener } from './listen.js';
import { drawSongMap } from './song-map.js';
import { SongMenu } from './song-menu.js';

/**
 * @import {
 *   Library,
 *   LibrarySong
 * } from '../../songs/library.js'
 */
/** @import {Store} from '../../storage/saved-data.js' */
/**
 * @import {
 *   Gem,
 *   Song
 * } from '../../types.js'
 */

/**
 * How long after the last change the song is checked and saved, in
 * milliseconds.
 */
const PAUSE = 300;
/** Buttons for what is hard to type on a phone. */
const SHORTCUTS = [' | ', ' . ', ' ~ ', '{ ', ' }', 'p', 'm', '!', "'", ',', '[', ']', '+', '*', '/', '"'];
const LINE_HEIGHT = 24;

export class Editor {
  root = $('edit');
  code = $('src', HTMLTextAreaElement);
  painted = /** @type {HTMLElement} */ ($('code').querySelector('pre'));
  message = $('msg');
  map = $('map', HTMLCanvasElement);
  listenButton = $('listen', HTMLButtonElement);
  playButton = $('try', HTMLButtonElement);
  /**
   * The song in the editor.
   *
   * @type {LibrarySong}
   */
  entry = { id: '', src: '' };
  /**
   * The last one without a mistake. The map shows it.
   *
   * @type {Song | null}
   */
  song = null;
  /** @type {Gem[]} */
  notes = [];
  /** The line with a mistake, from 1, or 0. */
  badLine = 0;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  timer = undefined;

  /**
   * @param {{
   *   store: Store;
   *   library: Library;
   *   play: (entry: LibrarySong) => void;
   *   leave: (index: number) => void;
   * }} parts
   *   Leave: goes to the menu, at this song.
   */
  constructor({ store, library, play, leave }) {
    this.store = store;
    this.library = library;
    this.leave = leave;
    this.listener = new Listener({
      delay: () => (store.data.set.offset - store.data.set.video) / 1000,
      moved: (time) => this.drawMap(time),
      stopped: () => {
        this.listenButton.textContent = 'Listen';
        this.drawMap();
      },
    });
    this.songMenu = new SongMenu({
      source: () => this.code.value,
      actions: {
        create: () => this.replace(() => library.add(BLANK)),
        roll: () => this.replace(() => library.roll()),
        duplicate: () => this.replace(() => library.add(this.entry.src)),
        remove: () => this.remove(),
      },
    });
    setUpGuide();
    this.listenToCode();
    this.addShortcuts();
    this.message.style.paddingInline = '0';
    this.message.onclick = () => this.selectBadLine();
    this.listenButton.onclick = () => this.toggleListening();
    this.map.onclick = ({ offsetX }) => {
      this.finishTyping();
      if (this.song && this.entry.song) this.listen(Math.max(0, (offsetX / this.map.clientWidth) * this.song.length));
    };
    this.playButton.onclick = () => {
      this.finishTyping();
      if (this.entry.song) play(this.entry);
    };
    $('menu2').onclick = () => {
      this.listener.stop();
      this.songMenu.open();
    };
    $('leave').onclick = () => {
      this.finishTyping();
      leave(library.songs.indexOf(this.entry));
    };
    new ResizeObserver(() => this.drawMap(this.listener.playing ? this.listener.time : undefined)).observe(this.map);
  }

  /**
   * The screen has to be visible already.
   *
   * @param {LibrarySong} entry
   */
  open(entry) {
    this.entry = entry;
    this.code.value = entry.src;
    this.songMenu.allowRemoving(this.library.owns(entry));
    this.code.scrollTop = this.code.scrollLeft = 0;
    this.check();
  }

  // ----- the code -----

  listenToCode() {
    this.code.addEventListener('scroll', () => this.followScroll(), { passive: true });
    this.code.addEventListener('input', () => this.change());
    this.code.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || event.shiftKey) return;
      event.preventDefault();
      this.insert('  ');
    });
  }

  addShortcuts() {
    const keys = $('keys');
    keys.innerHTML = SHORTCUTS.map(
      (text) => `<button data-k="${safeText(text)}">${safeText(text.trim())}</button>`,
    ).join('');
    // the code keeps the focus
    keys.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') event.preventDefault();
    });
    keys.onclick = (event) => {
      const text = clickedButton(event)?.dataset.k;
      if (text) this.insert(text);
    };
  }

  /** @param {string} text */
  insert(text) {
    const { code } = this;
    code.focus();
    code.setRangeText(text, code.selectionStart, code.selectionEnd, 'end');
    code.dispatchEvent(new Event('input'));
  }

  /**
   * The player typed. A built-in song stays as it is: the change goes to a
   * copy.
   */
  change() {
    this.listener.stop();
    if (!this.library.owns(this.entry)) {
      this.entry = this.library.add(this.code.value, this.entry.art);
      this.songMenu.allowRemoving(true);
    }
    this.entry.src = this.code.value;
    this.badLine = 0;
    this.paint();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.finishTyping(), PAUSE);
  }

  /** Checks and saves now, instead of after the pause. */
  finishTyping() {
    clearTimeout(this.timer);
    this.check();
    this.store.save();
  }

  check() {
    const { song, error } = compile(this.entry);
    if (song) {
      this.song = song;
      this.notes = Strum.chart(song, this.store.data.level);
    }
    this.badLine = error?.line || 0;
    this.message.className = song ? 'col' : 'col err';
    this.message.textContent = error ? this.describeMistake(error) : this.describeSong();
    this.playButton.disabled = this.listenButton.disabled = !song;
    $('etitle').textContent = titleOf(this.entry);
    tintPage(colorOf(this.entry));
    this.paint();
    this.drawMap();
  }

  describeSong() {
    if (!this.song) return '';
    const { name } = Strum.LEVELS[this.store.data.level];
    const { sections, length } = this.song;
    const warning = this.store.works ? '' : ' This browser is not saving songs, so copy the code to keep it.';
    const size = `${this.notes.length} notes on ${name}, ${sections.length} sections, ${Math.round(length)} seconds.`;
    return size + warning;
  }

  /** @param {Error} error */
  describeMistake({ message }) {
    return (this.badLine ? `Line ${this.badLine}. ` : '') + message;
  }

  paint() {
    this.painted.innerHTML = highlight(this.code.value, this.badLine);
    this.followScroll();
  }

  /** The coloured code lies behind the text box, and moves along with it. */
  followScroll() {
    this.painted.style.transform = `translate(${-this.code.scrollLeft}px,${-this.code.scrollTop}px)`;
  }

  selectBadLine() {
    if (!this.badLine) return;
    const lines = this.code.value.split('\n');
    const before = lines.slice(0, this.badLine - 1);
    const start = before.reduce((sum, line) => sum + line.length + 1, 0);
    this.code.focus();
    this.code.setSelectionRange(start, start + lines[this.badLine - 1].length);
    this.code.scrollTop = Math.max(0, this.badLine * LINE_HEIGHT - 120);
  }

  // ----- the song -----

  /**
   * Leaves this song for a new one.
   *
   * @param {() => LibrarySong} create
   */
  replace(create) {
    this.finishTyping();
    const entry = create();
    this.store.save();
    this.open(entry);
  }

  remove() {
    clearTimeout(this.timer);
    this.library.remove(this.entry);
    forgetScores(this.store.data, this.entry.id);
    this.store.save();
    this.leave(this.store.data.at);
  }

  // ----- listening -----

  stopListening() {
    this.listener.stop();
  }

  toggleListening() {
    if (this.listener.playing) return this.listener.stop();
    this.finishTyping();
    if (this.entry.song) this.listen(this.sectionStart());
  }

  /** @param {number} from In seconds. */
  listen(from) {
    if (!this.song) return;
    this.listener.stop();
    this.listenButton.textContent = 'Stop';
    this.listener.start(this.song, from);
  }

  /**
   * When the section with the cursor starts. A cursor at either end of the code
   * means the whole song.
   */
  sectionStart() {
    const { selectionStart, value } = this.code;
    if (!this.song || !selectionStart || selectionStart >= value.length) return 0;
    const line = value.slice(0, selectionStart).split('\n').length;
    const current = this.song.sections.filter((section) => section.line <= line).pop();
    // one that is repeated starts where it is first heard
    return this.song.sections.find((section) => section.line === current?.line)?.t ?? 0;
  }

  /** @param {number} [time] Where the song is playing. */
  drawMap(time) {
    if (this.root.hidden || !this.song) return;
    const { level, look } = this.store.data;
    const colors = Strum.LEVELS[level].lanes === 5 ? look.lanes.five : look.lanes.three;
    drawSongMap(this.map, { song: this.song, notes: this.notes, colors, faded: !this.entry.song, time });
  }
}
