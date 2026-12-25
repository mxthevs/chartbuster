// @ts-check
// The data that the parts of the game hand to each other. Only descriptions: nothing here runs.
// Songs and charts are described with the language, in strum-lang/src/types.js.

/** @import {Level} from '../strum-lang/src/types.js' */

/**
 * How the stage looks. LOOK_FIELDS in config/fields.js has the default, the
 * limits and the purpose of each value. Colours are written as #23b551.
 *
 * @typedef {object} LookData
 * @property {{
 *   three: string[];
 *   five: string[];
 *   tint: number;
 *   flash: number;
 * }} lanes
 * @property {{
 *   shape: 'disc' | 'bar' | 'diamond';
 *   size: number;
 *   trail: number;
 *   rim: string;
 *   cap: string;
 * }} notes
 * @property {{ notes: 'star' | 'same'; color: string }} power
 * @property {{
 *   color: string;
 *   edge: string;
 *   strings: string;
 *   frets: string;
 *   opacity: number;
 *   depth: number;
 * }} neck
 * @property {{
 *   scene: 'stage' | 'gradient' | 'plain';
 *   color: string;
 *   dim: number;
 * }} background
 *   Its colour may also be "song".
 * @property {{
 *   pads: 'auto' | 'always' | 'never';
 *   notes: 'none' | 'key' | 'number' | 'shape';
 *   timing: boolean;
 *   sections: boolean;
 * }} labels
 * @property {{ sparks: boolean }} effects
 */

/**
 * The key for each lane, with three lanes and with five, and for star power.
 * See keyName() for how a key is written.
 *
 * @typedef {{ 3: string[]; 5: string[]; star: string }} KeyBindings
 */

/**
 * The play options.
 *
 * @typedef {object} PlaySettings
 * @property {number} speed Of the notes on their way to the player.
 * @property {number} rate Of the song, in percent.
 * @property {number} offset How late sound arrives, in milliseconds.
 * @property {number} video How late the picture arrives, in milliseconds.
 * @property {boolean} fail Whether the crowd can end a run.
 * @property {boolean} bot Autoplay.
 * @property {boolean} buzz Vibrate on hits.
 * @property {KeyBindings} keys
 */

/**
 * What the browser keeps, as JSON, in localStorage under "chartbuster". Players
 * have data in this form already, so every change must still read the old one.
 *
 * @typedef {object} SavedData
 * @property {{ id: string; src: string }[]} songs The player's own.
 * @property {number} at The chosen song, counting the built-in ones first.
 * @property {Level} level
 * @property {Record<string, Record<string, { score: number; stars: number }>>} best
 *   By song, then by level: "0" to "3", or "2x5" and "3x5" with five lanes.
 * @property {LookData} look
 * @property {{ name: string; look: LookData }[]} looks Saved by the player.
 * @property {{ name: string; by: string }} card What the config file says about
 *   the look in use.
 * @property {PlaySettings} set
 */

export {};
