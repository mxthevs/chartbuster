// @ts-check
// The screen where a song is played: the stage, what is written over it, and the pause.
import { audioContext, startAudio } from '../../audio/context.js';
import { colorOf } from '../../songs/library.js';
import { Strum } from '../../../strum-lang/src/strum.js';
import { $ } from '../../ui/element.js';
import { tintPage } from '../../ui/tint.js';
import { Hud } from './hud.js';
import { Pause } from './pause.js';
import { Stage } from './stage.js';

/** @import {LibrarySong} from '../../songs/library.js' */
/** @import {SavedData} from '../../types.js' */
/** @import {StageHooks} from './stage.js' */

export class PlayScreen {
  hud = new Hud();
  /** @type {LibrarySong | null} */
  entry = null;

  /**
   * @param {{
   *   data: SavedData;
   *   finish: StageHooks['finish'];
   *   leave: () => void;
   * }} parts
   */
  constructor({ data, finish, leave }) {
    this.data = data;
    this.stage = new Stage($('stage', HTMLCanvasElement), {
      section: (name) => {
        if (data.look.labels.sections) this.hud.showSection(name);
      },
      hud: (run, progress) => this.hud.update(run, progress, this.stage.keyboard ? data.set.keys.star : null),
      finish,
    });
    this.pauseSheet = new Pause(this.stage);
    $('quit').onclick = leave;
    $('restart').onclick = () => {
      this.stage.stop();
      if (this.entry) this.start(this.entry);
    };
  }

  /**
   * The screen has to be visible already, because the stage fits itself to it.
   *
   * @param {LibrarySong} entry
   */
  start(entry) {
    const { level, look, set } = this.data;
    this.entry = entry;
    startAudio();
    this.pauseSheet.clear();
    this.hud.clear();
    tintPage(colorOf(entry));
    this.stage.start(Strum.compile(entry.src, { rate: set.rate / 100 }), level, set, look);
  }

  close() {
    this.stage.stop();
    audioContext().resume(); // a paused stage leaves it off
  }

  pause() {
    this.pauseSheet.pause();
  }

  /**
   * @param {string} code
   * @param {boolean} free Whether Enter is not for a button.
   * @returns {boolean} Whether the key did something.
   */
  pressKey(code, free) {
    const paused = !this.pauseSheet.sheet.hidden;
    if (paused && (code === 'Escape' || (code === 'Enter' && free))) this.pauseSheet.resume();
    else if (code === 'Escape') this.pause();
    else return false;
    return true;
  }
}
