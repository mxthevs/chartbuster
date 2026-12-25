// @ts-check
// Pages of play options: a switch or a slider for each.

/** @import {PlaySettings} from '../../../types.js' */
/**
 * @import {
 *   Page,
 *   PageHost
 * } from '../settings.js'
 */

/**
 * @typedef {object} Switch
 * @property {'fail' | 'bot' | 'buzz'} name In PlaySettings.
 * @property {string} label
 */
/**
 * @typedef {object} Slider
 * @property {'speed' | 'rate' | 'offset' | 'video'} name In PlaySettings.
 * @property {string} label
 * @property {number} min
 * @property {number} max
 * @property {number} step
 * @property {(value: number) => string} format
 * @property {string} why
 */
/** @typedef {Switch | Slider} Option */

/** @param {number} value */
const milliseconds = (value) => `${value} ms`;

/** @type {Option[]} */
export const PLAYING = [
  {
    name: 'speed',
    label: 'Note speed',
    min: 0.6,
    max: 2.2,
    step: 0.1,
    format: (value) => `${Number(value).toFixed(1)}×`,
    why: 'Faster notes are spread further apart.',
  },
  {
    name: 'rate',
    label: 'Song speed',
    min: 50,
    max: 130,
    step: 5,
    format: (value) => `${value}%`,
    why: 'Slow a song down to practise it. The pitch stays the same.',
  },
  { name: 'fail', label: 'The crowd can boo you off' },
  { name: 'bot', label: 'Autoplay' },
  { name: 'buzz', label: 'Vibrate on hits (Android)' },
];

/** @type {Option[]} */
export const TIMING = [
  {
    name: 'offset',
    label: 'Sound',
    min: -150,
    max: 350,
    step: 1,
    format: milliseconds,
    why: 'Higher suits late sound, such as Bluetooth headphones.',
  },
  {
    name: 'video',
    label: 'Picture',
    min: -150,
    max: 300,
    step: 1,
    format: milliseconds,
    why: 'Higher suits a slow screen, such as a TV.',
  },
];

const CALIBRATE =
  '<button class="main" id="cal">Calibrate the timing</button>' +
  '<p class="under">Two short tap tests, about 40 seconds. Do it once for each device or pair of headphones.</p>' +
  '<h3>Adjust by hand</h3>';

/** @implements {Page} */
export class OptionsPage {
  /**
   * @param {PageHost} host
   * @param {Option[]} options
   */
  constructor(host, options) {
    this.host = host;
    this.options = options;
  }

  html() {
    return this.options.map((option) => optionHtml(option, this.host.data.set)).join('');
  }

  /** @param {HTMLInputElement} input */
  changed(input) {
    const { set } = this.host.data;
    const option = this.options.find(({ name }) => input.id === `s-${name}`);
    if (!option) return;
    if ('format' in option) {
      set[option.name] = Number(input.value);
      showValue(input, option.format(set[option.name]));
    } else {
      set[option.name] = input.checked;
    }
    this.host.keep();
  }
}

/**
 * The delays, which can be measured too.
 *
 * @implements {Page}
 */
export class TimingPage extends OptionsPage {
  /**
   * @param {PageHost} host
   * @param {() => void} calibrate
   */
  constructor(host, calibrate) {
    super(host, TIMING);
    this.calibrate = calibrate;
  }

  html() {
    return CALIBRATE + super.html();
  }

  /** @param {HTMLButtonElement} button */
  clicked(button) {
    if (button.id === 'cal') this.calibrate();
  }
}

/**
 * Writes the value of a slider beside it.
 *
 * @param {HTMLInputElement} slider
 * @param {string} text
 */
export function showValue(slider, text) {
  const output = slider.parentElement?.querySelector('output');
  if (output) output.textContent = text;
}

/**
 * @param {Option} option
 * @param {PlaySettings} settings
 */
function optionHtml(option, settings) {
  const { name, label } = option;
  const id = `s-${name}`;
  if (!('format' in option)) {
    const checked = settings[option.name] ? 'checked' : '';
    return `<label class="set" for="${id}"><span>${label}</span><input type="checkbox" id="${id}" ${checked}></label>`;
  }
  const { min, max, step, why } = option;
  const value = settings[option.name];
  return [
    `<label class="set" for="${id}"><span>${label}</span><output>${option.format(value)}</output>`,
    `<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">`,
    `<small>${why}</small></label>`,
  ].join('');
}
