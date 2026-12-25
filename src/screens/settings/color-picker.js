// @ts-check
// Colour picker, the same on every system. It opens inside the page, so the preview stays in sight.
import { hexToHsv, hsvToHex, parseHex } from './color-values.js';

/**
 * @typedef {object} PickerOptions
 * @property {string} value The colour to start from, such as #23b551.
 * @property {string[]} swatches Colours to choose from.
 * @property {(color: string) => void} change Called for every change.
 * @property {() => void} close Called when the player is done. It has to remove
 *   the picker.
 */

/** @type {Record<string, [strength: number, brightness: number]>} */
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

/** @param {number} value */
const fraction = (value) => Math.max(0, Math.min(1, value));

/** @param {number} value From 0 to 1. */
const percent = (value) => Math.round(value * 100);

export class ColorPicker {
  color = { hue: 0, strength: 0, brightness: 0 };
  /**
   * The pointer that is dragging.
   *
   * @type {number | null}
   */
  pointer = null;

  /**
   * @param {HTMLElement} host An empty element to fill.
   * @param {PickerOptions} options
   */
  constructor(host, { value, swatches, change, close }) {
    host.className = 'picker';
    host.innerHTML = pickerHtml(swatches);
    /** @type {(selector: string) => any} */
    const find = (selector) => host.querySelector(selector);
    this.host = host;
    this.before = value;
    this.value = value;
    this.change = change;
    this.close = close;
    /** @type {HTMLElement} */
    this.area = find('.sv');
    this.handle = /** @type {HTMLElement} */ (this.area.firstElementChild);
    /** @type {HTMLInputElement} */
    this.hue = find('.hue');
    /** @type {HTMLInputElement} */
    this.hex = find('.hex');
    /** @type {HTMLElement} */
    this.comparison = find('.now');
    /** @type {HTMLElement} */
    this.message = find('.pmsg');
    this.color = hexToHsv(value, this.color);
    this.listenToArea();
    this.listenToHex();
    this.listenToHost();
    this.hue.oninput = () => this.pick({ hue: Number(this.hue.value) });
    this.paint();
    // ready to type or paste. On a phone this would open the keyboard
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      this.hex.focus({ preventScroll: true });
      this.hex.select();
    }
    host.scrollIntoView({ block: 'nearest' });
  }

  /** The square with every strength and brightness of one hue. */
  listenToArea() {
    const { area } = this;
    area.addEventListener('pointerdown', (event) => {
      if (event.button) return;
      event.preventDefault();
      area.focus();
      try {
        area.setPointerCapture(event.pointerId);
      } catch {} // the pointer is gone already
      this.pointer = event.pointerId;
      this.pickAt(event);
    });
    area.addEventListener('pointermove', (event) => {
      if (this.pointer === event.pointerId) this.pickAt(event);
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      area.addEventListener(name, () => (this.pointer = null));
    }
    area.addEventListener('keydown', (event) => {
      const arrow = ARROWS[event.key];
      if (!arrow) return;
      event.preventDefault();
      const step = event.shiftKey ? 0.1 : 0.01;
      const { strength, brightness } = this.color;
      this.pick({ strength: fraction(strength + arrow[0] * step), brightness: fraction(brightness + arrow[1] * step) });
    });
  }

  listenToHex() {
    const { hex } = this;
    hex.oninput = () => {
      const color = parseHex(hex.value);
      const unfinished = /^#?[0-9a-f]{0,5}$/i.test(hex.value.trim());
      this.say(color || unfinished ? '' : 'Use 3 or 6 of the digits 0 to 9 and A to F, like #23b551.');
      if (color) this.take(color, true);
    };
    hex.onblur = () => {
      hex.value = this.value;
      this.say('');
    };
  }

  /** The buttons, and the keys that work anywhere in the picker. */
  listenToHost() {
    this.host.addEventListener('click', (event) => {
      const button = event.target instanceof Element ? event.target.closest('button') : null;
      if (!button) return;
      event.preventDefault();
      if (button.dataset.c) this.take(button.dataset.c);
      else if (button.className === 'back') this.take(this.before);
      else this.close();
    });
    this.host.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        this.take(this.before);
        this.close();
      } else if (event.key === 'Enter' && event.target === this.hex) {
        event.preventDefault();
        if (parseHex(this.hex.value)) this.close();
        else this.say('That is not a hex colour yet. It should look like #23b551.');
      }
    });
  }

  /** @param {PointerEvent} event */
  pickAt({ clientX, clientY }) {
    const { left, top, width, height } = this.area.getBoundingClientRect();
    this.pick({ strength: fraction((clientX - left) / width), brightness: 1 - fraction((clientY - top) / height) });
  }

  /**
   * Changes a part of the colour.
   *
   * @param {Partial<import('./color-values.js').Hsv>} part
   */
  pick(part) {
    Object.assign(this.color, part);
    this.value = hsvToHex(this.color);
    this.say('');
    this.paint();
    this.change(this.value);
  }

  /**
   * Changes the whole colour.
   *
   * @param {string} hex
   * @param {boolean} [typing] Leaves the text box alone.
   */
  take(hex, typing) {
    this.color = hexToHsv(hex, this.color);
    this.value = hex;
    this.paint(typing);
    this.change(hex);
  }

  /** @param {string} text */
  say(text) {
    this.message.textContent = text;
  }

  /** @param {boolean} [typing] */
  paint(typing) {
    const { area, handle, value } = this;
    const { hue, strength, brightness } = this.color;
    area.style.setProperty('--hue', `hsl(${hue} 100% 50%)`);
    handle.style.left = strength * 100 + '%';
    handle.style.top = (1 - brightness) * 100 + '%';
    handle.style.background = value;
    area.setAttribute('aria-valuenow', String(percent(brightness)));
    area.setAttribute('aria-valuetext', `Strength ${percent(strength)}%, brightness ${percent(brightness)}%`);
    this.hue.value = String(Math.min(359, Math.round(hue)));
    this.comparison.style.background = `linear-gradient(90deg, ${this.before} 50%, ${value} 50%)`;
    if (!typing) this.hex.value = value;
  }
}

/** @param {string[]} swatches */
function pickerHtml(swatches) {
  const buttons = swatches.map(
    (color) => `<button data-c="${color}" style="background:${color}" aria-label="Use ${color}"></button>`,
  );
  return `
    <div class="sv" tabindex="0" role="slider"
      aria-label="Strength and brightness. Arrow keys move, Shift moves further."
      aria-valuemin="0" aria-valuemax="100"><i></i></div>
    <input type="range" class="hue" id="pk-hue" min="0" max="359" step="1" aria-label="Hue">
    <div class="hexrow">
      <i class="now"></i>
      <label for="pk-hex">Hex</label>
      <input type="text" id="pk-hex" class="hex" maxlength="24" spellcheck="false" autocomplete="off"
        autocapitalize="off" autocorrect="off" aria-describedby="pk-msg">
      <button class="back">Put back</button>
      <button class="done">Done</button>
    </div>
    <p class="pmsg" id="pk-msg" role="status"></p>
    <div class="sws"><span>In this look</span>${buttons.join('')}</div>`;
}
