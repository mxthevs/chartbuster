// @ts-check
// The built-in songs and the player's own as one list. A song is compiled when it is first needed.
import { Strum } from '../../strum-lang/src/strum.js';
import { rollSong } from './random-song.js';
import { SETLIST } from './setlist.js';

/** @import {SavedData} from '../types.js' */
/** @import {Song} from '../../strum-lang/src/types.js' */

/**
 * @typedef {object} LibrarySong
 * @property {string} id
 * @property {string} src Its source, in Strum.
 * @property {number} [art] Which poster it has. See screens/menu/poster.js.
 * @property {boolean} [boss]
 * @property {string} [compiledFrom] The source that `song` and `error` are for.
 * @property {Song | null} [song] Null if the source has a mistake.
 * @property {InstanceType<typeof Strum.StrumError> | null} [error] That
 *   mistake.
 */

/** What a song has that does not say so itself. */
const DEFAULTS = { title: 'Untitled', artist: 'You', color: '#7a1f5c' };

export class Library {
  /** @param {Pick<SavedData, 'songs' | 'at'>} data */
  constructor(data) {
    this.data = data;
  }

  /**
   * The built-in songs come first.
   *
   * @returns {LibrarySong[]}
   */
  get songs() {
    return [...SETLIST, ...this.data.songs];
  }

  /**
   * Whether the player may change or delete a song.
   *
   * @param {LibrarySong} entry
   */
  owns(entry) {
    return this.data.songs.includes(entry);
  }

  /**
   * Adds a song of the player's own and chooses it.
   *
   * @param {string} src
   * @param {number} [art]
   * @returns {LibrarySong}
   */
  add(src, art) {
    const entry = { id: newId(), src, art };
    this.data.songs.push(entry);
    this.data.at = this.songs.length - 1;
    return entry;
  }

  /** Writes a random song and adds it. */
  roll() {
    return this.add(rollSong(1 + Math.floor(Math.random() * 99999)));
  }

  /** @param {LibrarySong} entry */
  remove(entry) {
    this.data.songs = this.data.songs.filter((own) => own !== entry);
  }
}

const newId = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/**
 * Compiles a song, unless that was done since its source last changed.
 *
 * @template {LibrarySong} T
 * @param {T} entry
 * @returns {T} The same one, with `song` or `error` up to date.
 */
export function compile(entry) {
  if (entry.compiledFrom === entry.src) return entry;
  entry.compiledFrom = entry.src;
  entry.song = null;
  entry.error = null;
  try {
    entry.song = Strum.compile(entry.src);
  } catch (error) {
    entry.error = /** @type {InstanceType<typeof Strum.StrumError>} */ (error);
  }
  return entry;
}

/**
 * What a song says about itself. One with a mistake is searched for it, so that
 * it still has its name.
 *
 * @param {LibrarySong} entry
 * @param {keyof typeof DEFAULTS} name
 */
function read(entry, name) {
  const written = new RegExp(`^[ \\t]*${name}\\s+"([^"]*)"`, 'm').exec(entry.src)?.[1];
  return entry.song?.[name] ?? written ?? DEFAULTS[name];
}

/** @param {LibrarySong} entry */
export const titleOf = (entry) => read(entry, 'title');

/** @param {LibrarySong} entry */
export const artistOf = (entry) => read(entry, 'artist');

/**
 * Always a real colour, whatever the song says.
 *
 * @param {LibrarySong} entry
 */
export function colorOf(entry) {
  const color = read(entry, 'color');
  return /^#[0-9a-f]{6}$/i.test(color) ? color : DEFAULTS.color;
}
