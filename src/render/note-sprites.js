// @ts-check
// Notes are painted once for each look, then copied onto every frame.
import { keyLabel } from '../config/keys.js';
import { isLight, shade } from './color.js';
import { drawSymbol, outline, starOutline } from './shapes.js';

/**
 * @import {
 *   KeyBindings,
 *   LookData
 * } from '../types.js'
 */

/**
 * @typedef {object} NoteStyle
 * @property {LookData} look
 * @property {3 | 5} lanes
 * @property {KeyBindings} keys
 * @property {boolean} keyboard Whether the player uses one. Only then a note
 *   can show its key.
 */

/**
 * One picture for each lane, for notes as they are, in a star phrase, and both
 * while star power is on.
 *
 * @typedef {Record<
 *   'plain' | 'star' | 'powered' | 'poweredStar',
 *   HTMLCanvasElement[]
 * >} NoteSprites
 */

const WIDTH = 240;
const HEIGHT = 150;
const CENTER = 120;
/** The height of the cap, which is the button in the middle. */
const CAP_Y = 58;

/** @param {LookData} look */
export const laneColors = (look, lanes = 5) => (lanes === 5 ? look.lanes.five : look.lanes.three);

/**
 * @param {NoteStyle} style
 * @returns {NoteSprites}
 */
export function paintNotes(style) {
  const { look, lanes } = style;
  const colors = laneColors(look, lanes);
  return {
    plain: colors.map((color, lane) => paintNote(style, color, lane, false)),
    star: colors.map((color, lane) => paintNote(style, color, lane, true)),
    powered: colors.map((_, lane) => paintNote(style, look.power.color, lane, false)),
    poweredStar: colors.map((_, lane) => paintNote(style, look.power.color, lane, true)),
  };
}

/**
 * @param {NoteStyle} style
 * @param {string} color
 * @param {number} lane
 * @param {boolean} star
 */
function paintNote(style, color, lane, star) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  const { notes, power, labels } = style.look;
  const starShaped = star && power.notes === 'star';
  const starOnCap = star && !starShaped;
  const marked = labels.notes !== 'none' || starOnCap;
  paintBody(g, notes.shape, starShaped, color, starOnCap ? '#ffffff' : notes.rim);
  paintCap(g, starShaped ? 'disc' : notes.shape, marked, notes.cap);
  if (notes.shape === 'disc' && !starShaped) paintGleam(g);
  if (marked) paintMark(g, style, lane, notes.shape === 'bar' && !starShaped);
  return canvas;
}

/**
 * The shadow, the metal rim and the coloured top.
 *
 * @param {CanvasRenderingContext2D} g
 * @param {LookData['notes']['shape']} shape
 * @param {boolean} starShaped
 * @param {string} color
 * @param {string} rim
 */
function paintBody(g, shape, starShaped, color, rim) {
  /**
   * @type {(
   *   y: number,
   *   size: number,
   *   fill: string | CanvasGradient,
   * ) => void}
   */
  const layer = (y, size, fill) => {
    g.fillStyle = fill;
    if (starShaped) starOutline(g, CENTER, y, 108 * size, 58 * size);
    else outline(g, shape, CENTER, y, (shape === 'bar' ? 116 : 108) * size, 52 * size);
    g.fill();
  };
  g.lineJoin = 'round';
  layer(90, 1.02, '#0007');
  const metal = g.createLinearGradient(0, 40, 0, 140);
  metal.addColorStop(0, shade(rim, 0.9));
  metal.addColorStop(0.6, rim);
  metal.addColorStop(1, shade(rim, -0.57));
  layer(82, 1, metal);
  layer(78, 0.92, shade(color, -0.55));
  const top = g.createLinearGradient(20, 20, 200, 130);
  top.addColorStop(0, shade(color, 0.35));
  top.addColorStop(0.5, color);
  top.addColorStop(1, shade(color, -0.35));
  layer(68, 0.86, top);
}

/**
 * @param {CanvasRenderingContext2D} g
 * @param {LookData['notes']['shape']} shape
 * @param {boolean} wide Leaves room for a mark.
 * @param {string} color
 */
function paintCap(g, shape, wide, color) {
  const round = shape === 'diamond' ? 'disc' : shape;
  const rx = wide ? 78 : 46;
  const ry = wide ? 40 : 22;
  const light = g.createLinearGradient(0, CAP_Y - ry, 0, CAP_Y + ry);
  light.addColorStop(0, color);
  light.addColorStop(1, shade(color, -0.18));
  g.fillStyle = '#1a1a1e';
  outline(g, round, CENTER, 64, rx, ry);
  g.fill();
  g.fillStyle = light;
  outline(g, round, CENTER, CAP_Y, rx - 6, ry - 4);
  g.fill();
}

/**
 * Light on the edge of a disc.
 *
 * @param {CanvasRenderingContext2D} g
 */
function paintGleam(g) {
  g.strokeStyle = '#fff9';
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(CENTER, 68, 84, 38, 0, Math.PI * 1.1, Math.PI * 1.55);
  g.stroke();
}

/**
 * What the look puts on the cap: a symbol, the key, the number of the lane or a
 * star.
 *
 * @param {CanvasRenderingContext2D} g
 * @param {NoteStyle} style
 * @param {number} lane
 * @param {boolean} flat Squeezes it onto the cap of a bar.
 */
function paintMark(g, { look, lanes, keys, keyboard }, lane, flat) {
  const mark = look.labels.notes;
  g.fillStyle = g.strokeStyle = isLight(look.notes.cap) ? '#17090c' : '#ffffff';
  g.translate(CENTER, CAP_Y);
  g.scale(flat ? 1.15 : 1.25, flat ? 0.7 : 0.88);
  if (mark === 'none') {
    starOutline(g, 0, 2, 31, 31);
    g.fill();
    return;
  }
  if (mark === 'shape') return drawSymbol(g, lanes === 5 ? lane : lane * 2);
  const text = mark === 'key' && keyboard ? keyLabel(keys[lanes][lane]) : String(lane + 1);
  g.font = `700 ${text.length === 1 ? 70 : Math.min(54, 200 / text.length)}px Barlow,sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 5);
}
