// @ts-check
// What the calibrator draws: an amplifier for the test by ear, and a neck with one lane for the test by eye.
import { shade } from '../../render/color.js';
import { fillBand, perspective } from '../../render/perspective.js';
import { FULL_TURN } from '../../render/shapes.js';

/** @typedef {{ width: number; height: number }} Size */

/**
 * @typedef {object} Lane
 * @property {number} time Seconds since the first beat.
 * @property {number} beat Seconds from one beat to the next. There is a note on
 *   each.
 * @property {number} beats How many there are.
 * @property {number} travel How long a note is on its way, in seconds.
 * @property {string} color
 * @property {HTMLCanvasElement} note
 */

/** How far the neck leans back. */
const DEPTH = 2.4;
const YELLOW = '#ffd42e';
const BLACK = '#1a0d0f';
const CREAM = '#efe6d2';

/**
 * Fits the canvas to its place on the page and wipes it.
 *
 * @param {CanvasRenderingContext2D} g
 * @returns {Size}
 */
export function clearCanvas(g) {
  const { canvas } = g;
  const { width, height } = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(2, devicePixelRatio || 1);
  const pixelWidth = Math.round(width * pixelRatio);
  const pixelHeight = Math.round(height * pixelRatio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  g.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  g.clearRect(0, 0, width, height);
  return { width, height };
}

/**
 * It moves only when the player taps. A pulse on the beat would give the test
 * away.
 *
 * @param {CanvasRenderingContext2D} g
 * @param {Size} size
 * @param {number} flash How recent the last tap is, from 1 to 0.
 */
export function drawAmplifier(g, { width, height }, flash) {
  const size = Math.min(width * 0.7, height * 0.86, 300);
  const x = width / 2 - size / 2;
  const y = height / 2 - size / 2;
  drawCabinet(g, x, y, size);
  for (let knob = 0; knob < 6; knob++) {
    drawKnob(g, x + size * (0.2 + knob * 0.12), y + 16 + size * 0.065, size, knob % 2 ? 4 : -4);
  }
  drawSpeaker(g, width / 2, y + size * 0.6, size * 0.31, flash);
}

/**
 * @param {CanvasRenderingContext2D} g
 * @param {number} x
 * @param {number} y
 * @param {number} size
 */
function drawCabinet(g, x, y, size) {
  /**
   * @type {(
   *   color: string,
   *   left: number,
   *   top: number,
   *   width: number,
   *   height: number,
   *   radius: number,
   * ) => void}
   */
  const box = (color, left, top, width, height, radius) => {
    g.fillStyle = color;
    g.beginPath();
    if (g.roundRect) g.roundRect(left, top, width, height, radius);
    else g.rect(left, top, width, height);
    g.fill();
  };
  box('#0005', x + 9, y + 11, size, size, 14);
  box(CREAM, x, y, size, size, 14);
  box(BLACK, x + 6, y + 6, size - 12, size - 12, 10);
  box('#c9a35a', x + 16, y + 16, size - 32, size * 0.13, 4);
}

/**
 * @param {CanvasRenderingContext2D} g
 * @param {number} x
 * @param {number} y
 * @param {number} size Of the amplifier.
 * @param {number} turn How far its pointer leans to the side.
 */
function drawKnob(g, x, y, size, turn) {
  fillCircle(g, BLACK, x, y, size * 0.032);
  g.strokeStyle = '#fff';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + turn, y - size * 0.027);
  g.stroke();
}

/**
 * @param {CanvasRenderingContext2D} g
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {number} flash
 */
function drawSpeaker(g, x, y, radius, flash) {
  const lit = flash > 0.02;
  const push = 1 + flash * 0.05;
  fillCircle(g, '#3a2b2c', x, y, radius);
  fillCircle(g, '#120809', x, y, radius * 0.93);
  fillCircle(g, '#4b3a3b', x, y, radius * 0.86 * push);
  fillCircle(g, '#38292a', x, y, radius * 0.6 * push);
  fillCircle(g, lit ? shade(YELLOW, flash * 0.6) : '#8d7a7b', x, y, radius * (0.26 + flash * 0.06));
  if (!lit) return;
  g.globalAlpha = flash;
  g.strokeStyle = YELLOW;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(x, y, radius * (1.04 + (1 - flash) * 0.2), 0, FULL_TURN);
  g.stroke();
  g.globalAlpha = 1;
}

/**
 * @param {CanvasRenderingContext2D} g
 * @param {string} color
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 */
function fillCircle(g, color, x, y, radius) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, radius, 0, FULL_TURN);
  g.fill();
}

/**
 * Leans and moves like the neck of the game, so that the test measures the same
 * thing.
 *
 * @param {CanvasRenderingContext2D} g
 * @param {Size} size
 * @param {number} flash How recent the last tap is, from 1 to 0.
 * @param {Lane} lane
 */
export function drawLane(g, { width, height }, flash, lane) {
  const { color, note } = lane;
  const pad = height * 0.82;
  const center = width / 2;
  const half = Math.min(width * 0.26, height * 0.24, 110);
  const { at, far, near } = perspective(height * 0.04, pad, height, DEPTH);
  /** @type {(fill: string, left: number, right: number) => void} */
  const stripe = (fill, left, right) => {
    g.fillStyle = fill;
    fillBand(g, { center, half }, far, near, left, right);
  };
  stripe('#2b1a12', -1, 1);
  if (flash > 0) {
    g.globalAlpha = flash * 0.3;
    stripe(color, -1, 1);
    g.globalAlpha = 1;
  }
  stripe('#c9c2b8', -0.012, 0.012);
  stripe(CREAM, -1.07, -1);
  stripe(CREAM, 1, 1.07);
  const notes = noteDistances(lane).map(at);
  g.globalAlpha = 0.5;
  g.fillStyle = '#d9d2c4';
  for (const { y, scale } of notes) g.fillRect(center - half * scale, y - 1.5 * scale, half * 2 * scale, 3 * scale);
  g.globalAlpha = 1;
  drawPad(g, center, pad, half * 0.8, color, flash > 0.4);
  // the near ones go on top
  for (const { y, scale } of notes.reverse()) {
    if (y >= height + 20) continue;
    const size = half * 1.75 * scale;
    g.drawImage(note, center - size / 2, y - size * 0.34, size, size * 0.625);
  }
}

/**
 * How far away the notes on the neck are, from near to far.
 *
 * @param {Lane} lane
 */
function noteDistances({ time, beat, beats, travel }) {
  const distances = [];
  for (let index = Math.max(0, Math.ceil((time - 0.3) / beat)); index < beats; index++) {
    const distance = (index * beat - time) / travel;
    if (distance > 1) break;
    distances.push(distance);
  }
  return distances;
}

/**
 * @param {CanvasRenderingContext2D} g
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {string} color
 * @param {boolean} down
 */
function drawPad(g, x, y, radius, color, down) {
  /** @type {(fill: string, offset: number, size: number) => void} */
  const layer = (fill, offset, size) => {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y + offset, radius * size, radius * size * 0.5, 0, 0, FULL_TURN);
    g.fill();
  };
  const top = down ? 2 : -5;
  layer('#0009', 6, 1.1);
  layer('#d6d6db', 0, 1.08);
  layer('#141014', 1, 0.96);
  layer(down ? shade(color, 0.55) : color, top, 0.82);
  layer(down ? '#fff' : '#1a1216', top, 0.46);
}
