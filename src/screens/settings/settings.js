// @ts-check
// The settings: a list of pages on the left, the chosen page beside it, and a moving preview of the stage.
import { $, clickedButton } from '../../ui/element.js';
import { safeText } from '../../ui/safe-text.js';
import { ConfigFilePage } from './pages/config-file.js';
import { FileFormatPage } from './pages/file-format.js';
import { KeyboardPage } from './pages/keyboard.js';
import { LookFieldsPage } from './pages/look-fields.js';
import { OptionsPage, PLAYING, TimingPage } from './pages/options.js';
import { ReadyMadePage } from './pages/ready-made.js';
import { Preview } from './preview.js';

/** @import {SavedData} from '../../types.js' */

/**
 * What every page can do. Only html() is required.
 *
 * @typedef {object} Page
 * @property {() => string} html
 * @property {() => void} [shown] Its HTML is on the page now.
 * @property {() => void} [leave] The player goes somewhere else.
 * @property {(input: HTMLInputElement) => void} [changed]
 * @property {(button: HTMLButtonElement, event: Event) => void} [clicked]
 */

/**
 * What a page can ask of the settings.
 *
 * @typedef {object} PageHost
 * @property {HTMLElement} root
 * @property {SavedData} data A page changes it, then calls save(), keep() or
 *   keepLook().
 * @property {string} note Shown above the page.
 * @property {string | null} undo What snapshot() gave before the last big
 *   change.
 * @property {(page: Page) => boolean} isShown
 * @property {() => void} save
 * @property {() => void} keep Saves, and updates the preview.
 * @property {() => void} keepLook The same after a change of the look.
 * @property {() => void} render Shows the page again.
 * @property {() => string} snapshot
 * @property {(note: string, undo?: string) => void} tell
 * @property {3 | 5} lanes In the preview.
 * @property {(lanes: 3 | 5) => void} showLanes Changes them.
 */

/**
 * @typedef {object} PageEntry
 * @property {string} id
 * @property {string} group
 * @property {string} title
 * @property {Page} page
 * @property {boolean} [plain] Has no preview.
 */

const FRAME = `
  <header><div class="wide"><button id="setback">Back</button><h2>Settings</h2></div></header>
  <div class="setgrid wide">
    <nav id="setnav" aria-label="Settings pages"></nav>
    <aside id="setview">
      <canvas aria-label="Preview of the stage"></canvas>
      <div class="seg"><button data-n="3">3 lanes</button><button data-n="5">5 lanes</button></div>
    </aside>
    <div id="panel">
      <h2 id="ptitle" tabindex="-1"></h2>
      <div id="pstat" role="status"></div>
      <div id="pbody"></div>
    </div>
  </div>`;
/** Below this width, the list and the page take turns. */
const NARROW = '(max-width:699px)';

/** @implements {PageHost} */
export class Settings {
  note = '';
  /** @type {string | null} */
  undo = null;
  /** @type {3 | 5} */
  lanes = 5;
  /** Whether a page is open, on a narrow screen. */
  opened = false;

  /**
   * @param {HTMLElement} root
   * @param {{
   *   data: SavedData;
   *   save: () => void;
   *   songColor: () => string;
   *   calibrate: () => void;
   *   leave: () => void;
   * }} parts
   */
  constructor(root, { data, save, songColor, calibrate, leave }) {
    this.root = root;
    this.data = data;
    this.save = save;
    this.songColor = songColor;
    this.leave = leave;
    this.configFile = new ConfigFilePage(this);
    this.pages = this.createPages(calibrate);
    this.current = this.pages[0];
    root.innerHTML = FRAME;
    this.preview = new Preview(/** @type {HTMLCanvasElement} */ (root.querySelector('canvas')));
    this.laneButtons = /** @type {HTMLElement} */ (root.querySelector('#setview .seg'));
    this.listen();
  }

  /**
   * @param {() => void} calibrate
   * @returns {PageEntry[]}
   */
  createPages(calibrate) {
    /** @type {(id: string, title: string) => PageEntry} */
    const look = (id, title) => ({ id, group: 'Look', title, page: new LookFieldsPage(this, id) });
    return [
      { id: 'play', group: 'Game', title: 'Playing', page: new OptionsPage(this, PLAYING) },
      { id: 'timing', group: 'Game', title: 'Timing', page: new TimingPage(this, calibrate), plain: true },
      { id: 'keys', group: 'Game', title: 'Keyboard', page: new KeyboardPage(this), plain: true },
      { id: 'ready', group: 'Look', title: 'Ready-made looks', page: new ReadyMadePage(this) },
      look('lanes', 'Lane colours'),
      look('notes', 'Notes and pads'),
      look('neck', 'Neck'),
      look('background', 'Background'),
      look('labels', 'Labels and effects'),
      { id: 'file', group: 'Share', title: 'Config file', page: this.configFile },
      { id: 'spec', group: 'Share', title: 'File format', page: new FileFormatPage(), plain: true },
    ];
  }

  listen() {
    $('setback').onclick = () => this.back();
    $('setnav').onclick = (event) => {
      const id = clickedButton(event)?.dataset.p;
      if (id) this.go(id, true);
    };
    this.laneButtons.onclick = (event) => {
      const lanes = clickedButton(event)?.dataset.n;
      if (lanes) this.showLanes(lanes === '3' ? 3 : 5);
    };
    $('pstat').onclick = (event) => {
      if (clickedButton(event)) this.takeBack();
    };
    $('pbody').addEventListener('input', ({ target }) => {
      this.current.page.changed?.(/** @type {HTMLInputElement} */ (target));
    });
    $('pbody').addEventListener('click', (event) => {
      const button = clickedButton(event);
      if (button) this.current.page.clicked?.(button, event);
    });
  }

  // ----- moving around -----

  /** @param {string} [id] The page. Without it, the one from last time. */
  open(id) {
    this.go(id ?? this.current.id, !!id);
    this.preview.start();
  }

  close() {
    this.preview.stop();
    this.current.page.leave?.();
  }

  /** From a page to the list, or from the settings to the menu. */
  back() {
    if (!this.opened || !matchMedia(NARROW).matches) return this.leave();
    this.opened = false;
    this.current.page.leave?.();
    this.layOut();
    /** @type {HTMLElement | null} */ (this.root.querySelector(`[data-p=${this.current.id}]`))?.focus();
  }

  /** @param {string} code */
  pressKey(code) {
    if (code !== 'Escape') return false;
    this.back();
    return true;
  }

  /**
   * @param {string} id
   * @param {boolean} opened
   */
  go(id, opened) {
    this.current.page.leave?.();
    this.current = this.pages.find((entry) => entry.id === id) ?? this.pages[0];
    this.opened = opened;
    this.undo = null;
    this.note = '';
    this.render();
    this.layOut();
    $('panel').scrollTop = 0;
    if (opened) $('ptitle').focus({ preventScroll: true });
  }

  /** @param {Page} page */
  isShown(page) {
    return this.current.page === page;
  }

  // ----- drawing -----

  /** The list, and what is visible. */
  layOut() {
    const { current, pages, root } = this;
    const hasPreview = !current.plain;
    root.classList.toggle('open', this.opened);
    root.classList.toggle('viewing', hasPreview);
    $('setview').hidden = !hasPreview;
    this.preview.visible = hasPreview;
    $('setnav').innerHTML = pages
      .map(({ id, group, title }, index) => {
        const heading = group === pages[index - 1]?.group ? '' : `<h3>${group}</h3>`;
        return `${heading}<button data-p="${id}" ${id === current.id ? 'aria-current="page"' : ''}>${title}</button>`;
      })
      .join('');
    this.updatePreview();
  }

  render() {
    const { page, title } = this.current;
    $('ptitle').textContent = title;
    $('pbody').innerHTML = page.html();
    this.showNote();
    page.shown?.();
  }

  showNote() {
    const button = this.undo ? '<button>Undo</button>' : '';
    $('pstat').innerHTML = this.note ? `<span>${safeText(this.note)}</span>${button}` : '';
  }

  updatePreview() {
    for (const button of this.laneButtons.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.n) === this.lanes));
    }
    const { look, set } = this.data;
    this.preview.show({ look, settings: set, lanes: this.lanes, songColor: this.songColor() });
  }

  /** @param {3 | 5} lanes */
  showLanes(lanes) {
    this.lanes = lanes;
    this.updatePreview();
  }

  // ----- changes -----

  keep() {
    this.save();
    this.updatePreview();
  }

  keepLook() {
    this.configFile.draft = null; // it no longer fits
    this.keep();
  }

  /**
   * @param {string} note
   * @param {string} [undo] Offers to go back to this snapshot.
   */
  tell(note, undo) {
    this.note = note;
    if (undo) this.undo = undo;
    this.showNote();
  }

  /** Everything that a config can change. */
  snapshot() {
    const { look, card, set } = this.data;
    return JSON.stringify({ look, card, set });
  }

  /** One step, to before a ready-made look, a reset or an edited file. */
  takeBack() {
    if (!this.undo) return;
    Object.assign(this.data, JSON.parse(this.undo));
    this.undo = null;
    this.note = 'Undone.';
    this.keepLook();
    this.render();
  }
}
