// @ts-check
// Colours the code in the editor.
import { safeText } from '../../ui/safe-text.js';

const TOKENS = /(\/\/.*)|("[^"]*"?)|([A-Za-z_]\w*)|(\d+(?:\.\d+)?)|([|~.]+)|[&<>]/g;
/**
 * The class for each group in TOKENS: comments, text, words, numbers, and what
 * separates notes.
 */
const CLASSES = ['cm', 'st', 'kw', 'nu', 'dim'];
const WORD = CLASSES.indexOf('kw');
const KEYWORDS = new Set(
  (
    'strum title artist color bpm beats swing key seed inst riff gen on section bars play chart star let for in ' +
    'repeat if else def up oct vol fast slow rev density steps low high leap hold pan drive tone verb none from ' +
    'ease out to'
  ).split(' '),
);

/**
 * @param {string} source
 * @param {number} badLine The line with a mistake, from 1, or 0.
 * @returns {string} HTML
 */
export function highlight(source, badLine) {
  const lines = source.split('\n').map((line, index) => {
    const html = line.replace(TOKENS, paintToken);
    return index + 1 === badLine ? `<span class="bad">${html || ' '}</span>` : html;
  });
  return lines.join('\n') + '\n';
}

/**
 * @param {string} token
 * @param {(string | undefined)[]} groups
 */
function paintToken(token, ...groups) {
  const kind = groups.slice(0, CLASSES.length).findIndex(Boolean);
  if (kind < 0 || (kind === WORD && !KEYWORDS.has(token))) return safeText(token);
  return `<span class="${CLASSES[kind]}">${safeText(token)}</span>`;
}
