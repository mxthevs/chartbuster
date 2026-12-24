// @ts-check
// Draws a play: the neck with the notes that run towards the player, and all that is around it.
import { paintBackdrop } from './backdrop.js';
import { Effects } from './effects.js';
import { drawMeters, drawMultiplier } from './meters.js';
import { drawNeck, drawPads } from './neck.js';
import { laneColors, paintNotes } from './note-sprites.js';
import { drawNotes, drawTails, visibleNotes } from './notes.js';
import { createView, NOTE_TRAVEL } from './perspective.js';

/** @import {Run} from '../game/run.js' */
/**
 * @import {
 *   KeyBindings,
 *   LookData
 * } from '../types.js'
 */
/** @import {NoteSprites} from './note-sprites.js' */
/** @import {View} from './perspective.js' */

/**
 * What to draw.
 *
 * @typedef {object} Setup
 * @property {LookData} look
 * @property {3 | 5} lanes
 * @property {KeyBindings} keys
 * @property {string} songColor
 */

/**
 * What the files of this folder need to draw one frame.
 *
 * @typedef {object} Frame
 * @property {CanvasRenderingContext2D} g
 * @property {View} view
 * @property {LookData} look
 * @property {string[]} colors Of the lanes.
 * @property {string | null} powerColor Replaces them while star power is on.
 * @property {NoteSprites} sprites
 * @property {string[]} keys Of the lanes.
 * @property {boolean} keyboard Whether the player uses one.
 * @property {Effects} effects
 * @property {Run} run
 * @property {number} time In the song.
 * @property {number} travel How long notes are on their way, in seconds.
 * @property {(lane: number) => boolean} isHeld Whether the player holds a lane
 *   down.
 */

/** Touches above this part of the canvas start star power. */
const POWER_AREA = 0.42;

export class Highway {
  effects = new Effects();
  /** Whether the player uses a keyboard. Changed by setKeyboard(). */
  keyboard = matchMedia('(hover:hover) and (pointer:fine)').matches;
  /** @type {Setup | null} */
  setup = null;
  /** @type {NoteSprites | null} */
  sprites = null;
  /** @type {View | null} */
  view = null;
  /** @type {HTMLCanvasElement | null} */
  backdrop = null;
  pixelRatio = 1;

  /** @param {HTMLCanvasElement} canvas */
  constructor(canvas) {
    this.canvas = canvas;
    this.g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
    new ResizeObserver(() => this.resize()).observe(canvas);
  }

  /** @param {Setup} setup */
  prepare(setup) {
    this.setup = setup;
    this.effects.look = setup.look;
    this.sprites = paintNotes({ ...setup, keyboard: this.keyboard });
    this.resize();
  }

  /**
   * Notes may show the key to press, which makes no sense on a touch screen.
   *
   * @param {boolean} keyboard
   */
  setKeyboard(keyboard) {
    if (this.keyboard === keyboard) return;
    this.keyboard = keyboard;
    if (this.setup?.look.labels.notes === 'key') this.sprites = paintNotes({ ...this.setup, keyboard });
  }

  /** Fits the drawing to the canvas. Nothing happens while it is hidden. */
  resize() {
    if (!this.setup) return;
    const { look, lanes, songColor } = this.setup;
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width) return;
    this.pixelRatio = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = width * this.pixelRatio;
    this.canvas.height = height * this.pixelRatio;
    this.view = createView(width, height, lanes, look.neck.depth);
    this.backdrop = paintBackdrop(this.canvas, this.pixelRatio, this.view, look.background, songColor);
  }

  /**
   * The lane under a point of the canvas, or null in the upper part, which
   * starts star power.
   *
   * @param {number} x
   * @param {number} y
   */
  laneAt(x, y) {
    if (!this.view || y < this.view.height * POWER_AREA) return null;
    const { lanes, center, half, lane } = this.view;
    return Math.max(0, Math.min(lanes - 1, Math.floor((x - center + half) / lane)));
  }

  /**
   * @param {Run} run
   * @param {{
   *   time: number;
   *   dt: number;
   *   speed: number;
   *   isHeld: (lane: number) => boolean;
   * }} moment
   *   Dt: seconds since the last frame. speed: of the notes, where 1 is normal.
   */
  draw(run, { time, dt, speed, isHeld }) {
    const { g, setup, view, sprites, backdrop, effects, pixelRatio } = this;
    if (!setup || !view || !sprites || !backdrop) return;
    const { look, lanes, keys } = setup;
    /** @type {Frame} */
    const frame = {
      g,
      view,
      look,
      colors: laneColors(look, lanes),
      powerColor: run.powered ? look.power.color : null,
      sprites,
      keys: keys[lanes],
      keyboard: this.keyboard,
      effects,
      run,
      time,
      travel: NOTE_TRAVEL / speed,
      isHeld,
    };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(backdrop, 0, 0);
    g.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    drawNeck(frame);
    drawMeters(frame);
    const notes = visibleNotes(frame);
    drawTails(frame, notes);
    drawPads(frame);
    drawNotes(frame, notes);
    effects.drawBursts(frame, dt);
    drawMultiplier(frame);
    effects.drawWords(frame, dt);
    if (run.failed) {
      g.fillStyle = '#17090c99';
      g.fillRect(0, 0, view.width, view.height);
    }
    effects.fadeLights(isHeld, dt);
  }
}
