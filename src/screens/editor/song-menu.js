// @ts-check
import { copyText } from '../../ui/copy.js';
import { $ } from '../../ui/element.js';

/**
 * What the buttons do. The dialog is closed by then.
 *
 * @typedef {object} SongActions
 * @property {() => void} create
 * @property {() => void} roll
 * @property {() => void} duplicate
 * @property {() => void} remove
 */

/** The dialog with everything that can be done with a song. */
export class SongMenu {
  dialog = $('dsong', HTMLDialogElement);
  removeButton = $('del');
  /** Deleting takes a second tap. */
  sure = false;

  /**
   * @param {{ source: () => string; actions: SongActions }} parts Source: the
   *   code to copy.
   */
  constructor({ source, actions }) {
    const copyButton = $('copysrc');
    copyButton.onclick = () => copyText(copyButton, source());
    $('csong').onclick = () => this.dialog.close();
    $('newsong').onclick = () => this.choose(actions.create);
    $('rollin').onclick = () => this.choose(actions.roll);
    $('dup').onclick = () => this.choose(actions.duplicate);
    this.removeButton.onclick = () => {
      if (this.sure) return this.choose(actions.remove);
      this.sure = true;
      this.removeButton.textContent = 'Tap again to delete for good';
    };
  }

  open() {
    this.sure = false;
    this.removeButton.textContent = 'Delete';
    this.dialog.showModal();
  }

  /** @param {() => void} action */
  choose(action) {
    this.dialog.close();
    action();
  }

  /** @param {boolean} allowed A built-in song cannot be deleted. */
  allowRemoving(allowed) {
    this.removeButton.hidden = !allowed;
  }
}
