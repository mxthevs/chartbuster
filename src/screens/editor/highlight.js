// @ts-check
// Turns the code of a song into coloured HTML. The colours are in ui/code.css.
import { Strum } from '../../../strum-lang/src/strum.js';
import { safeText } from '../../ui/safe-text.js';

/** The class for each kind of code. */
const CLASSES = {
  comment: 'cm',
  text: 'st',
  command: 'kw',
  control: 'kw',
  option: 'op',
  constant: 'co',
  name: 'fn',
  variable: 'va',
  function: 'co',
  number: 'nu',
  mark: 'mk',
  operator: 'dim',
};

/**
 * @param {string} source
 * @param {{ notes?: boolean }} [options] As for Strum.highlight.
 * @returns {string[]} The HTML of each line.
 */
function paintLines(source, options) {
  return Strum.highlight(source, options).map((pieces) =>
    pieces
      .map(({ text, kind }) => (kind ? `<span class="${CLASSES[kind]}">${safeText(text)}</span>` : safeText(text)))
      .join(''),
  );
}

/**
 * @param {string} source
 * @param {number} badLine The line with a mistake, from 1, or 0.
 * @returns {string} HTML
 */
export function highlight(source, badLine = 0) {
  const lines = paintLines(source).map((html, index) =>
    index + 1 === badLine ? `<span class="bad">${html || ' '}</span>` : html,
  );
  return lines.join('\n') + '\n';
}

/**
 * A piece of code from an explanation. A statement starts with a letter, so
 * anything else is from inside a riff.
 *
 * @param {string} code
 * @returns {string} HTML
 */
export const highlightPiece = (code) => paintLines(code, { notes: !/^[a-z]/.test(code) }).join('\n');
