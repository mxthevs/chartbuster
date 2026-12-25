// @ts-check
import { keyLabel } from '../config/keys.js';
import { shade } from './color.js';
import { fillBand, laneMiddle, laneX } from './perspective.js';
import { FULL_TURN, outline, padRadius } from './shapes.js';

/** @import {Song} from '../../strum-lang/src/types.js' */
/** @import {Frame} from './highway.js' */

/** A beat that was passed this long ago, in seconds, is off the canvas. */
const PASSED = 0.4;

/**
 * Everything of the neck that lies under the notes.
 *
 * @param {Frame} frame
 */
export function drawNeck(frame) {
  const { g, view, look, powerColor } = frame;
  const { far, near, lanes } = view;
  drawBoard(frame);
  drawFrets(frame);
  g.globalAlpha = 1;
  for (let lane = 0; lane < lanes; lane++) {
    const middle = laneMiddle(view, lane);
    const light = frame.effects.lights[lane];
    const string = 0.006 + ((lanes - 1 - lane) * 0.006) / (lanes - 1); // the low strings are thicker
    if (light > 0 && look.lanes.flash) {
      g.globalAlpha = look.lanes.flash * light;
      fillLane(frame, lane);
      g.globalAlpha = 1;
    }
    g.fillStyle = look.neck.strings;
    fillBand(g, view, far, near, middle - string, middle + string);
  }
  g.fillStyle = powerColor || look.neck.edge;
  fillBand(g, view, far, near, -1.045, -1);
  fillBand(g, view, far, near, 1, 1.045);
}

/** @param {Frame} frame */
function drawBoard(frame) {
  const { g, view, look, powerColor } = frame;
  const { far, near } = view;
  g.globalAlpha = look.neck.opacity;
  g.fillStyle = '#0009';
  fillBand(g, view, far, near, -1.1, 1.1);
  const wood = g.createLinearGradient(0, far.y, 0, view.height);
  wood.addColorStop(0, powerColor ? shade(powerColor, -0.76) : look.neck.color);
  wood.addColorStop(1, powerColor ? shade(powerColor, -0.85) : shade(look.neck.color, -0.5));
  g.fillStyle = wood;
  fillBand(g, view, far, near, -1, 1);
  if (!look.lanes.tint) return;
  g.globalAlpha = look.lanes.tint;
  for (let lane = 0; lane < view.lanes; lane++) fillLane(frame, lane);
}

/**
 * @param {Frame} frame
 * @param {number} lane
 */
function fillLane({ g, view, colors, powerColor }, lane) {
  const middle = laneMiddle(view, lane);
  const half = 1 / view.lanes;
  g.fillStyle = powerColor || colors[lane];
  fillBand(g, view, view.far, view.near, middle - half, middle + half);
}

/** @param {Frame} frame */
function drawFrets({ g, view, look, run, time, travel }) {
  const { beats } = run.song;
  const { center, half, height } = view;
  for (let i = firstBeat(beats, time - PASSED); i < beats.length; i++) {
    const distance = (beats[i].t - time) / travel;
    if (distance > 1) return;
    const { y, scale } = view.at(distance);
    const thickness = (beats[i].bar ? 4.5 : 2) * scale;
    if (y > height + 4) continue;
    g.globalAlpha = Math.min(1, (1 - distance) * 5) * (beats[i].bar ? 1 : 0.55);
    g.fillStyle = look.neck.frets;
    g.fillRect(center - half * scale, y - thickness / 2, half * 2 * scale, thickness);
    if (beats[i].bar && beats[i + 2]) {
      g.fillStyle = look.neck.edge;
      g.globalAlpha *= 0.22;
      drawInlays(g, view, view.at((beats[i + 2].t - time) / travel));
    }
  }
}

/**
 * Two dots in the middle of a bar, as on a guitar.
 *
 * @param {CanvasRenderingContext2D} g
 * @param {Frame['view']} view
 * @param {{ y: number; scale: number }} point
 */
function drawInlays(g, { center, half, lanes, height, far }, { y, scale }) {
  if (y >= height || y <= far.y + 4) return;
  for (const side of [-1, 1]) {
    g.beginPath();
    g.ellipse(center + ((side * half) / lanes) * scale, y, 9 * scale, 6 * scale, 0, 0, FULL_TURN);
    g.fill();
  }
}

/**
 * The index of the first beat from a moment on.
 *
 * @param {Song['beats']} beats In order of time.
 * @param {number} t
 */
function firstBeat(beats, t) {
  let low = 0;
  let high = beats.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (beats[middle].t < t) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** @param {Frame} frame */
export function drawPads(frame) {
  const { view, look, keyboard } = frame;
  const { pads: names } = look.labels;
  const radius = padRadius(view, look.notes.shape);
  for (let lane = 0; lane < view.lanes; lane++) drawPad(frame, lane, radius);
  if (names === 'always' || (names === 'auto' && keyboard)) drawKeyNames(frame, radius);
}

/**
 * @param {Frame} frame
 * @param {number} lane
 * @param {number} radius
 */
function drawPad(frame, lane, radius) {
  const { g, view, look, colors, powerColor } = frame;
  const x = laneX(view, lane);
  const down = isPadDown(frame, lane);
  const color = powerColor || colors[lane];
  /** @type {(y: number, size: number, fill: string) => void} */
  const layer = (y, size, fill) => {
    g.fillStyle = fill;
    outline(g, look.notes.shape, x, view.pads + y, radius * size, radius * 0.5 * size);
    g.fill();
  };
  layer(8, 1.12, '#0009');
  layer(4, 1.08, '#77777e');
  layer(0, 1.08, '#d6d6db');
  layer(1, 0.96, '#141014');
  if (down) {
    layer(4, 0.84, shade(color, 0.25));
    layer(2, 0.8, shade(color, 0.55));
    layer(2, 0.46, '#fff');
  } else {
    layer(-4, 0.84, shade(color, -0.35));
    layer(-8, 0.8, color);
    layer(-8, 0.46, '#1a1216');
  }
}

/**
 * @param {Frame} frame
 * @param {number} lane
 */
const isPadDown = ({ isHeld, effects }, lane) => isHeld(lane) || effects.lights[lane] > 0.5;

/**
 * @param {Frame} frame
 * @param {number} radius Of a pad.
 */
function drawKeyNames(frame, radius) {
  const { g, view, keys } = frame;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  keys.forEach((key, lane) => {
    const text = keyLabel(key);
    const down = isPadDown(frame, lane);
    const size = radius * (text.length === 1 ? 0.42 : Math.min(0.36, 1.3 / text.length));
    g.font = `700 ${Math.round(size)}px Barlow,sans-serif`;
    g.fillStyle = down ? '#1a1216' : '#fff';
    g.fillText(text, laneX(view, lane), view.pads + (down ? 2 : -7));
  });
  g.textBaseline = 'alphabetic';
}
