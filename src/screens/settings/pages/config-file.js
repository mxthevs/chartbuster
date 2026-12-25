// @ts-check
// The config file: the current settings as text, which can be typed over.
import { ConfigError } from '../../../config/json.js';
import { newLook } from '../../../config/look.js';
import { readConfig } from '../../../config/read-config.js';
import { writeConfig } from '../../../config/write-config.js';
import { copyText } from '../../../ui/copy.js';
import { $ } from '../../../ui/element.js';
import { addLineNumbers } from '../../../ui/line-numbers.js';
import { safeText } from '../../../ui/safe-text.js';
import { selectLine } from '../../../ui/select-line.js';

/** @import {Config} from '../../../config/read-config.js' */
/**
 * @import {
 *   Page,
 *   PageHost
 * } from '../settings.js'
 */

/** In bytes. */
const BIGGEST_FILE = 40000;

/** @implements {Page} */
export class ConfigFilePage {
  /**
   * The text while it has a mistake. Otherwise it is written from the settings.
   *
   * @type {string | null}
   */
  draft = null;
  /** Whether the keys and the play options are in the text too. */
  complete = false;
  /** The line with a mistake, from 1, or 0. */
  badLine = 0;
  /** @type {ReturnType<typeof addLineNumbers>} */
  showNumbers = () => {};

  /** @param {PageHost} host */
  constructor(host) {
    this.host = host;
    host.root.addEventListener('dragover', (event) => {
      if (host.isShown(this)) event.preventDefault();
    });
    host.root.addEventListener('drop', (event) => {
      const file = event.dataTransfer?.files[0];
      if (!file || !host.isShown(this)) return;
      event.preventDefault();
      this.openFile(file);
    });
  }

  get box() {
    return $('ftext', HTMLTextAreaElement);
  }

  html() {
    const { look, card, set } = this.host.data;
    const text = this.draft ?? writeConfig(look, { ...card, set: this.complete ? set : null });
    return `<p>This is your current look. Edit it here and the game changes as you type. To share it, copy the text.
      To use someone else's, paste it over this or open their file.</p>
    <label class="tick"><input type="checkbox" id="fown" ${this.complete ? 'checked' : ''}>Include my keys and play
      options</label>
    <div class="numbered"><textarea id="ftext" aria-label="Config file" spellcheck="false" autocapitalize="off"
      autocomplete="off" autocorrect="off" wrap="off">${safeText(text)}</textarea></div>
    <p id="fmsg" role="status"></p>
    <div class="acts">
      <button data-do="copyfile" class="main">Copy the config</button>
      <label class="btn" for="fopen">Open a file<input type="file" id="fopen"
        accept=".json,.txt,application/json,text/plain"></label>
      <button data-do="fresh">Start from the default</button>
    </div>`;
  }

  /** Says whether the text is right, and changes nothing. */
  shown() {
    this.showNumbers = addLineNumbers(this.box);
    const config = this.read();
    if (!config) return;
    const state = this.draft == null ? 'This matches the game now.' : describe(config);
    this.say(state + describeUnknown(config));
  }

  /** @param {HTMLInputElement} input */
  changed(input) {
    if (input.id === 'ftext') {
      this.apply();
    } else if (input.id === 'fopen') {
      const file = input.files?.[0];
      if (file) this.openFile(file);
      input.value = '';
    } else if (input.id === 'fown') {
      this.complete = input.checked;
      this.draft = null;
      this.host.render();
    }
  }

  /** @param {HTMLButtonElement} button */
  clicked(button) {
    const action = button.dataset.do;
    if (action === 'copyfile') copyText(button, this.box.value);
    else if (action === 'line') selectLine(this.box, this.badLine, { lineHeight: 22, above: 90 });
    else if (action === 'fresh') this.startAgain();
  }

  /**
   * Reads the text. If it has a mistake, says where.
   *
   * @returns {Config | null}
   */
  read() {
    const text = this.box.value;
    try {
      const config = readConfig(text);
      this.badLine = 0;
      return config;
    } catch (error) {
      if (!(error instanceof ConfigError)) throw error;
      const { line, message } = error;
      this.draft = text;
      this.badLine = line;
      $('fmsg').className = 'err';
      $('fmsg').innerHTML =
        `<button data-do="line">Line ${line}</button> ${safeText(message)}. ` +
        'The game still uses the last version that worked.';
      return null;
    } finally {
      this.showNumbers(this.badLine);
    }
  }

  /** Gives the game what the text says, unless it has a mistake. */
  apply() {
    const config = this.read();
    if (!config) return;
    this.say(describe(config) + describeUnknown(config));
    const { host } = this;
    const { name, by, look, play, keys } = config;
    const before = host.undo ?? host.snapshot(); // one step back is to before the typing began
    if (look) host.data.look = look;
    Object.assign(host.data.set, play);
    if (keys) host.data.set.keys = keys;
    host.data.card = { name, by };
    host.tell('The game now uses this config.', before);
    host.keepLook();
  }

  startAgain() {
    const { host } = this;
    const before = host.snapshot();
    host.data.look = newLook();
    host.data.card = { name: '', by: '' };
    host.keepLook();
    host.render();
    host.tell('Back to the default look.', before);
  }

  /** @param {File} file */
  async openFile(file) {
    if (file.size > BIGGEST_FILE) return this.say('That file is too big to be a config.', 'err');
    const text = await file.text().catch(() => null);
    if (!this.host.isShown(this)) return; // the player went on while it was read
    if (text === null) {
      $('fmsg').textContent = 'That file could not be read.';
      return;
    }
    this.box.value = text;
    this.apply();
  }

  /**
   * @param {string} text
   * @param {'' | 'err'} [kind]
   */
  say(text, kind = '') {
    $('fmsg').className = kind;
    $('fmsg').textContent = text;
  }
}

/** @param {Config} config */
function describe({ look, play, keys }) {
  const parts = [look && 'look', play && 'play options', keys && 'keys'].filter(Boolean);
  return parts.length ? `Applied: ${parts.join(', ')}.` : 'This config is valid but changes nothing.';
}

/** @param {Config} config */
function describeUnknown({ unknown }) {
  if (!unknown.length) return '';
  return ` Skipped names this game does not know: ${unknown.slice(0, 6).join(', ').slice(0, 200)}.`;
}
