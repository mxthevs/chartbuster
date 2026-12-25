// @ts-check
import { SETLIST } from '../../songs/setlist.js';
import { Strum } from '../../../strum-lang/src/strum.js';
import { copyText } from '../../ui/copy.js';
import { $ } from '../../ui/element.js';
import { safeText } from '../../ui/safe-text.js';
import { highlightPiece } from './highlight.js';

/** Fills the guide to the language, and connects its buttons. */
export function setUpGuide() {
  const dialog = $('dguide', HTMLDialogElement);
  const copyButton = $('copyguide');
  $('ref').innerHTML = Strum.GUIDE.map(
    ([title, rows]) => `<h3>${safeText(title)}</h3>${rows.map(guideRow).join('')}`,
  ).join('');
  $('guide').onclick = () => dialog.showModal();
  $('cguide').onclick = () => dialog.close();
  // with a whole song as an example, for an AI to learn from
  copyButton.onclick = () => copyText(copyButton, Strum.guideText(SETLIST[0].src));
}

/** @param {string[]} row */
function guideRow([code, meaning]) {
  return `<div class="ref"><code class="strum">${highlightPiece(code)}</code><span>${safeText(meaning)}</span></div>`;
}
