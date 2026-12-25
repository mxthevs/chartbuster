// @ts-check
// The keys. Press the button of a key, then the new key. A key that is in use already swaps places.
import { bindKey, defaultKeys, isBindable, keyLabel, keyName, LANE_NAMES } from '../../../config/keys.js';
import { $ } from '../../../ui/element.js';
import { safeText } from '../../../ui/safe-text.js';

/**
 * @import {
 *   Page,
 *   PageHost
 * } from '../settings.js'
 */

/** @type {{ lanes: 3 | 5; title: string }[]} */
const GROUPS = [
  { lanes: 3, title: 'Easy and Medium' },
  { lanes: 5, title: 'Hard and Expert' },
];

/** @implements {Page} */
export class KeyboardPage {
  /**
   * The button that waits for its new key.
   *
   * @type {string | null}
   */
  waiting = null;
  /** Whether the key that is down was meant for this page. */
  swallowed = false;

  /** @param {PageHost} host */
  constructor(host) {
    this.host = host;
    // before the buttons and the rest of the game hear them
    host.root.addEventListener('keydown', (event) => this.pressKey(event), true);
    host.root.addEventListener('keyup', (event) => this.releaseKey(event), true);
  }

  html() {
    const { keys } = this.host.data.set;
    const groups = GROUPS.map(({ lanes, title }) => {
      const rows = LANE_NAMES[lanes].map((name, lane) => this.row(`k-${lanes}-${lane}`, name, keys[lanes][lane]));
      return `<h3>${title}</h3>${rows.join('')}`;
    });
    const reset = '<button class="reset" id="kreset">Reset all keys</button>';
    return this.row('k-star-0', 'Star power', keys.star) + groups.join('') + reset;
  }

  /**
   * @param {string} id Has the group and the lane for bindKey() in it.
   * @param {string} name
   * @param {string} key
   */
  row(id, name, key) {
    const text = this.waiting === id ? 'Press a key' : safeText(keyLabel(key));
    const button = `<button id="${id}" aria-describedby="n${id}">${text}</button>`;
    return `<div class="set"><span id="n${id}">${name}</span>${button}</div>`;
  }

  /** @param {HTMLButtonElement} button */
  clicked({ id }) {
    if (id === 'kreset') {
      this.host.data.set.keys = defaultKeys();
      this.host.save();
      this.wait(null, 'Keys are back to the defaults.');
    } else if (id.startsWith('k-')) {
      this.wait(this.waiting === id ? null : id);
      $(id).focus();
    }
  }

  leave() {
    if (this.waiting) this.wait(null);
  }

  /**
   * @param {string | null} id Of the button that waits from now on.
   * @param {string} [message]
   */
  wait(id, message = id ? 'Press the new key, or Esc to cancel.' : '') {
    this.waiting = id;
    this.host.note = message;
    this.host.render();
  }

  /** @param {KeyboardEvent} event */
  pressKey(event) {
    const id = this.waiting;
    if (!id) return;
    if (event.code === 'Tab') return this.wait(null);
    event.preventDefault();
    event.stopPropagation();
    this.swallowed = true;
    if (event.repeat) return;
    const key = keyName(event);
    if (event.code === 'Escape') {
      this.wait(null);
    } else if (isBindable(key)) {
      const [, group, lane] = id.split('-');
      const message = bindKey(this.host.data.set.keys, /** @type {any} */ (group), Number(lane), key);
      this.host.save();
      this.wait(null, message);
    } else {
      return this.host.tell('That key is reserved. Try another.');
    }
    $(id).focus();
  }

  /** @param {KeyboardEvent} event */
  releaseKey(event) {
    // Space presses the focused button when it is let go
    if (event.code === 'Space' && this.swallowed) event.preventDefault();
    this.swallowed = false;
  }
}
