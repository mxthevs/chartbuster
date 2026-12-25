// @ts-check
// Whole looks: the ones that come with the game, and the player's own.
import { repairLook } from '../../../config/look.js';
import { READY_MADE } from '../../../config/ready-made.js';
import { $ } from '../../../ui/element.js';
import { safeText } from '../../../ui/safe-text.js';

/** @import {LookData} from '../../../types.js' */
/**
 * @import {
 *   Page,
 *   PageHost
 * } from '../settings.js'
 */

/** @typedef {{ name: string; why?: string; look: LookData }} NamedLook */

/** The small picture of each note shape, as a border-radius. */
const CORNERS = { disc: '50%', bar: '3px', diamond: '50% 4px' };
const NONE_SAVED = '<p class="under">Change anything on the pages below, then save it here to keep it.</p>';
const SAVE_FORM =
  '<form id="saver"><input id="lookname" maxlength="60" aria-label="Name for this look" ' +
  'placeholder="Name this look" autocomplete="off"><button>Save the current look</button></form>';

/** @implements {Page} */
export class ReadyMadePage {
  /** @param {PageHost} host */
  constructor(host) {
    this.host = host;
  }

  html() {
    const { look, looks } = this.host.data;
    /** @type {(list: NamedLook[], own: boolean) => string} */
    const cards = (list, own) => list.map((item, index) => card(item, { own, index, current: look })).join('');
    return `${cards(READY_MADE, false)}<h3>Your looks</h3>${cards(looks, true) || NONE_SAVED}${SAVE_FORM}`;
  }

  /**
   * @param {HTMLButtonElement} button
   * @param {Event} event
   */
  clicked(button, event) {
    if (button.closest('#saver')) {
      event.preventDefault();
      this.saveLook();
    } else if (button.dataset.do === 'use') {
      this.useLook(button.dataset.own ?? '', Number(button.dataset.i));
    } else if (button.dataset.do === 'bin') {
      this.deleteLook(button);
    }
  }

  /** Under the name that was typed. A look with the same name is replaced. */
  saveLook() {
    const { data } = this.host;
    const name = $('lookname', HTMLInputElement).value.trim() || `Look ${data.looks.length + 1}`;
    const index = data.looks.findIndex((saved) => saved.name === name);
    const saved = { name, look: repairLook(data.look) };
    if (index < 0) data.looks.push(saved);
    else data.looks[index] = saved;
    this.host.save();
    this.host.render();
    this.host.tell(index < 0 ? `Saved “${name}”.` : `Replaced “${name}”.`);
  }

  /**
   * @param {string} own Not empty for a look of the player's.
   * @param {number} index
   */
  useLook(own, index) {
    const { host } = this;
    const before = host.snapshot();
    const { name, look } = (own ? host.data.looks : READY_MADE)[index];
    host.data.look = repairLook(look);
    host.data.card = { name, by: '' };
    host.keepLook();
    host.render();
    /** @type {HTMLElement | null} */
    const button = host.root.querySelector(`[data-do=use][data-own="${own}"][data-i="${index}"]`);
    button?.focus();
    host.tell(`Using “${name}”.`, before);
  }

  /**
   * Takes a second tap.
   *
   * @param {HTMLButtonElement} button
   */
  deleteLook(button) {
    if (button.textContent === 'Delete') {
      button.textContent = 'Tap again';
      return;
    }
    this.host.data.looks.splice(Number(button.dataset.i), 1);
    this.host.save();
    this.host.render();
  }
}

/**
 * @param {NamedLook} saved
 * @param {{ own: boolean; index: number; current: LookData }} options
 */
function card({ name, why, look }, { own, index, current }) {
  const { neck, notes, lanes } = look;
  const pressed = JSON.stringify(look) === JSON.stringify(current);
  const dots = lanes.five.map((color) => `<i style="background:${color};border-radius:${CORNERS[notes.shape]}"></i>`);
  const about = why ? `<small>${safeText(why)}</small>` : '';
  const binName = `Delete ${safeText(name)}`;
  const bin = `<button class="bin" data-do="bin" data-i="${index}" aria-label="${binName}">Delete</button>`;
  return [
    `<div class="look"><button data-do="use" data-own="${own ? 1 : ''}" data-i="${index}" aria-pressed="${pressed}">`,
    `<span class="chip" style="background:${neck.color};border-color:${neck.edge}">${dots.join('')}</span>`,
    `<span><b>${safeText(name)}</b>${about}</span></button>${own ? bin : ''}</div>`,
  ].join('');
}
