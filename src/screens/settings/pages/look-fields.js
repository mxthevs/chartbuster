// @ts-check
// The pages that are made from LOOK_FIELDS: a control for each field, chosen by its type.
import { LOOK_FIELDS } from '../../../config/fields.js';
import { getValue, newLook, setValue } from '../../../config/look.js';
import { $ } from '../../../ui/element.js';
import { safeText } from '../../../ui/safe-text.js';
import { ColorPicker } from '../color-picker.js';
import { showValue } from './options.js';

/**
 * @import {
 *   ChoiceKind,
 *   ColorKind,
 *   ColorsKind,
 *   LookField,
 *   NumberKind,
 *   SwitchKind
 * } from '../../../config/fields.js'
 */
/** @import {LookData} from '../../../types.js' */
/**
 * @import {
 *   Page,
 *   PageHost
 * } from '../settings.js'
 */

/** The colour after "Use each song's colour" is turned off. */
const OWN_COLOR = '#24242c';
const MOST_SWATCHES = 18;

/** @implements {Page} */
export class LookFieldsPage {
  /**
   * The button whose colour is being picked.
   *
   * @type {HTMLButtonElement | null}
   */
  picking = null;

  /**
   * @param {PageHost} host
   * @param {string} name As in LookField.page.
   */
  constructor(host, name) {
    this.host = host;
    this.fields = LOOK_FIELDS.filter(({ page }) => page === name);
  }

  html() {
    const controls = this.fields.map((field) => fieldHtml(field, getValue(this.host.data.look, field.path)));
    return controls.join('') + '<button class="reset" data-do="reset">Reset this page</button>';
  }

  /** @param {HTMLInputElement} input */
  changed(input) {
    const field = this.fieldOf(input);
    if (!field) return;
    if (input.dataset.song) return this.choose(field.path, input.checked ? 'song' : OWN_COLOR, input.id);
    if (field.type === 'number') {
      this.set(field.path, Number(input.value));
      showValue(input, formatNumber(field, Number(input.value)));
    } else if (field.type === 'switch') {
      this.set(field.path, input.checked);
    }
    this.host.keepLook();
  }

  /** @param {HTMLButtonElement} button */
  clicked(button) {
    const { f: path = '', v: choice } = button.dataset;
    if (button.closest('.picker')) return; // it handles its own
    if (button.classList.contains('ink')) this.togglePicker(button);
    else if (choice) this.choose(path, choice, button.id);
    else if (button.dataset.do === 'reset') this.reset();
  }

  /** @param {HTMLElement} control */
  fieldOf(control) {
    return this.fields.find(({ path }) => path === control.dataset.f);
  }

  /**
   * @param {string} path
   * @param {unknown} value
   */
  set(path, value) {
    setValue(this.host.data.look, path, value);
  }

  /**
   * Sets a value that changes which controls there are.
   *
   * @param {string} path
   * @param {string} value
   * @param {string} id Of the control, to focus again.
   */
  choose(path, value, id) {
    this.set(path, value);
    this.host.keepLook();
    this.host.render();
    $(id).focus();
  }

  reset() {
    const before = this.host.snapshot();
    const standard = newLook();
    for (const { path } of this.fields) this.set(path, getValue(standard, path));
    this.host.keepLook();
    this.host.render();
    this.host.tell('This page is back to the defaults.', before);
  }

  /**
   * Opens the picker below a colour, or closes it if it is there already.
   *
   * @param {HTMLButtonElement} button
   */
  togglePicker(button) {
    const open = this.picking?.isConnected ? this.picking : null;
    open?.setAttribute('aria-expanded', 'false');
    if (open) this.host.root.querySelector('.picker')?.remove();
    this.picking = null;
    if (open !== button) this.openPicker(button);
  }

  /** @param {HTMLButtonElement} button */
  openPicker(button) {
    const field = this.fieldOf(button);
    if (!field) return;
    const { look } = this.host.data;
    const { x: lane = '' } = button.dataset; // empty if the field is a single colour
    const value = getValue(look, field.path);
    const place = document.createElement('div');
    this.picking = button;
    button.setAttribute('aria-expanded', 'true');
    (button.closest('.inks') ?? button).after(place);
    if (field.type === 'colors' && field.count !== this.host.lanes) {
      this.host.showLanes(/** @type {3 | 5} */ (field.count));
    }
    new ColorPicker(place, {
      value: lane ? value[Number(lane)] : value,
      swatches: colorsIn(look),
      change: (color) => {
        const colors = getValue(this.host.data.look, field.path);
        this.set(field.path, lane ? colors.with(Number(lane), color) : color);
        showColor(button, color);
        this.host.keepLook();
      },
      close: () => {
        this.togglePicker(button);
        button.focus();
      },
    });
  }
}

/**
 * Every colour in a look, once.
 *
 * @param {LookData} look
 * @returns {string[]}
 */
function colorsIn(look) {
  const colors = LOOK_FIELDS.filter(({ type }) => type === 'colors' || type === 'color')
    .flatMap(({ path }) => getValue(look, path))
    .filter((color) => color !== 'song');
  return [...new Set(colors)].slice(0, MOST_SWATCHES);
}

/**
 * @param {HTMLElement} button
 * @param {string} color
 */
function showColor(button, color) {
  const [swatch, code] = button.children;
  /** @type {HTMLElement} */ (swatch).style.background = color;
  code.textContent = color;
  button.setAttribute('aria-label', `${button.dataset.name}, ${color}`);
}

/**
 * @param {LookField} field
 * @param {number} value
 */
function formatNumber({ path }, value) {
  return path === 'neck.depth' ? value.toFixed(1) : `${Math.round(value * 100)}%`;
}

/** @param {string} path */
const idOf = (path) => 'f-' + path.replace('.', '-');

/**
 * @param {LookField} field
 * @param {any} value
 */
function fieldHtml(field, value) {
  const why = `<small>${safeText(field.why)}</small>`;
  if (field.type === 'number') return numberHtml(field, value, why);
  if (field.type === 'switch') return switchHtml(field, value, why);
  const label = `<span>${field.label}</span>`;
  const controls = {
    colors: () => colorsHtml(field, value),
    color: () => colorHtml(/** @type {LookField & ColorKind} */ (field), value),
    choice: () => choiceHtml(/** @type {LookField & ChoiceKind} */ (field), value),
  };
  return `<div class="set">${label}${controls[field.type]()}${why}</div>`;
}

/**
 * @param {LookField & NumberKind} field
 * @param {number} value
 * @param {string} why
 */
function numberHtml(field, value, why) {
  const { path, label, min, max, step } = field;
  const id = idOf(path);
  return [
    `<label class="set" for="${id}"><span>${label}</span><output>${formatNumber(field, value)}</output>`,
    `<input type="range" id="${id}" data-f="${path}" min="${min}" max="${max}" step="${step}" value="${value}">`,
    `${why}</label>`,
  ].join('');
}

/**
 * @param {LookField & SwitchKind} field
 * @param {boolean} value
 * @param {string} why
 */
function switchHtml({ path, label }, value, why) {
  const id = idOf(path);
  const input = `<input type="checkbox" id="${id}" data-f="${path}" ${value ? 'checked' : ''}>`;
  return `<label class="set" for="${id}"><span>${label}</span>${input}${why}</label>`;
}

/**
 * @param {LookField} field
 * @param {string[]} colors
 */
function colorsHtml({ path, label }, colors) {
  const buttons = colors.map((color, lane) => colorButton(path, color, `${label}, lane ${lane + 1}`, lane));
  return `<div class="inks">${buttons.join('')}</div>`;
}

/**
 * @param {LookField & ColorKind} field
 * @param {string} color
 */
function colorHtml({ path, label, allowsSong }, color) {
  const ofSong = color === 'song';
  const button = ofSong ? '<i></i>' : colorButton(path, color, label);
  if (!allowsSong) return button;
  const checked = ofSong ? 'checked' : '';
  const input = `<input type="checkbox" id="${idOf(path)}-song" data-f="${path}" data-song="1" ${checked}>`;
  return `${button}<label class="tick">${input}Use each song's colour</label>`;
}

/**
 * @param {string} path
 * @param {string} color
 * @param {string} name
 * @param {number | ''} [lane]
 */
function colorButton(path, color, name, lane = '') {
  return [
    `<button class="ink" id="${idOf(path)}${lane}" data-f="${path}" data-x="${lane}" data-name="${name}"`,
    ` aria-label="${name}, ${color}" aria-expanded="false">`,
    `<i style="background:${color}"></i><code>${color}</code></button>`,
  ].join('');
}

/**
 * @param {LookField & ChoiceKind} field
 * @param {string} value
 */
function choiceHtml({ path, label, choices }, value) {
  const buttons = Object.entries(choices).map(([choice, name]) => {
    const id = `${idOf(path)}-${choice}`;
    return `<button data-f="${path}" data-v="${choice}" id="${id}" aria-pressed="${choice === value}">${name}</button>`;
  });
  return `<div class="opts" role="group" aria-label="${label}">${buttons.join('')}</div>`;
}
