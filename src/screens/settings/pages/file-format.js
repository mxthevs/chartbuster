// @ts-check
// The specification of the config file.
import { ROWS, RULES, writeSchema, writeSpec } from '../../../config/spec.js';
import { copyText } from '../../../ui/copy.js';
import { safeText } from '../../../ui/safe-text.js';

/** @import {Page} from '../settings.js' */

const INTRODUCTION =
  '<p>Write a config by hand, or give this to an AI and describe the look you want. A code editor can use the JSON ' +
  'Schema to complete and check the file as you type.</p><div class="acts"><button data-do="copyspec">Copy the spec' +
  '</button><button data-do="copyschema">Copy the JSON Schema</button></div>';

/** @implements {Page} */
export class FileFormatPage {
  html() {
    const rules = RULES.map((rule) => `<li>${safeText(rule)}</li>`);
    return `${INTRODUCTION}<ul>${rules.join('')}</ul>${ROWS.map(rowHtml).join('')}`;
  }

  /** @param {HTMLButtonElement} button */
  clicked(button) {
    if (button.dataset.do === 'copyspec') copyText(button, writeSpec());
    else if (button.dataset.do === 'copyschema') copyText(button, writeSchema());
  }
}

/** @param {(typeof ROWS)[number]} row */
function rowHtml({ name, values, standard, purpose }) {
  return [
    `<div class="ref"><code>${safeText(name)}</code><span>${safeText(purpose)}</span>`,
    `<span class="vals">${safeText(values)}. Default <code>${safeText(standard)}</code></span></div>`,
  ].join('');
}
