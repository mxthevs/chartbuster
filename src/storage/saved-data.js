// @ts-check
// What this browser remembers between visits.
import { repairKeys } from '../config/keys.js';
import { repairLook } from '../config/look.js';

/** @import {SavedData} from '../types.js' */

const NAME = 'chartbuster';
/**
 * The game was called Threefret, then Power Chord. Data saved under those names
 * is read, and left where it is.
 */
const OLD_NAMES = ['power-chord', 'threefret'];

/**
 * What a new player starts with. The look and the keys are filled in by
 * repair().
 */
const newData = () => ({
  songs: [],
  looks: [],
  look: null,
  card: { name: '', by: '' },
  best: {},
  level: 1,
  at: 0,
  set: { speed: 1, rate: 100, offset: 0, video: 0, fail: false, bot: false, buzz: true },
});

export class Store {
  /** Whether the browser really saves. It may be full, or refuse to. */
  works = true;

  /**
   * @param {() => Pick<Storage, 'getItem' | 'setItem'>} [getStorage] Even
   *   asking for it may be refused.
   */
  constructor(getStorage = () => localStorage) {
    this.getStorage = getStorage;
    /** Everything that is saved. Change it, then call save(). */
    this.data = repair(this.load());
  }

  load() {
    try {
      const saved = [NAME, ...OLD_NAMES].map((name) => this.getStorage().getItem(name)).find(Boolean);
      return JSON.parse(saved || '{}');
    } catch {
      return {};
    }
  }

  save() {
    const songs = this.data.songs.map(({ id, src }) => ({ id, src }));
    try {
      this.getStorage().setItem(NAME, JSON.stringify({ ...this.data, songs }));
    } catch {
      this.works = false;
    }
  }
}

/**
 * Fills in what is missing, and replaces what is damaged.
 *
 * @param {any} saved
 * @returns {SavedData}
 */
function repair(saved) {
  const start = newData();
  /** @type {any} */
  const data = { ...start, ...saved, set: { ...start.set, ...saved?.set } };
  data.set.keys = repairKeys(data.set.keys);
  data.look = repairLook(data.look);
  /** @type {any[]} */
  const looks = Array.isArray(data.looks) ? data.looks : [];
  data.looks = looks
    .filter((saved) => typeof saved?.name === 'string')
    .map(({ name, look }) => ({ name, look: repairLook(look) }));
  return data;
}
