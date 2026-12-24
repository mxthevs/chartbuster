// @ts-check
// Outlines. Each one starts a path, which the caller then fills or strokes.

/** @import {LookData} from '../types.js' */
/** @import {View} from './perspective.js' */

/** More than a full turn, in radians. */
export const FULL_TURN = 7;

/**
 * Notes, pads and rings share these, so they always match.
 *
 * @type {Record<
 *   LookData['notes']['shape'],
 *   (
 *     g: CanvasRenderingContext2D,
 *     x: number,
 *     y: number,
 *     rx: number,
 *     ry: number,
 *   ) => void
 * >}
 */
const OUTLINES = {
  disc(g, x, y, rx, ry) {
    g.ellipse(x, y, rx, ry, 0, 0, FULL_TURN);
  },
  bar(g, x, y, rx, ry) {
    const half = ry * 0.78;
    if (g.roundRect) g.roundRect(x - rx, y - half, rx * 2, half * 2, half * 0.45);
    else g.rect(x - rx, y - half, rx * 2, half * 2);
  },
  diamond(g, x, y, rx, ry) {
    g.moveTo(x - rx, y);
    g.lineTo(x - rx * 0.42, y - ry);
    g.lineTo(x + rx * 0.42, y - ry);
    g.lineTo(x + rx, y);
    g.lineTo(x + rx * 0.42, y + ry);
    g.lineTo(x - rx * 0.42, y + ry);
    g.closePath();
  },
};

/**
 * @param {CanvasRenderingContext2D} g
 * @param {LookData['notes']['shape']} shape
 * @param {number} x
 * @param {number} y
 * @param {number} rx
 * @param {number} ry
 */
export function outline(g, shape, x, y, rx, ry) {
  g.beginPath();
  OUTLINES[shape](g, x, y, rx, ry);
}

/**
 * @param {CanvasRenderingContext2D} g
 * @param {number} x
 * @param {number} y
 * @param {number} rx
 * @param {number} ry
 */
export function starOutline(g, x, y, rx, ry) {
  g.beginPath();
  for (let point = 0; point < 10; point++) {
    const angle = -Math.PI / 2 + (point * Math.PI) / 5;
    const reach = point % 2 ? 0.6 : 1.08;
    g.lineTo(x + Math.cos(angle) * rx * reach, y + Math.sin(angle) * ry * reach);
  }
  g.closePath();
}

/**
 * Half the width of a pad. It is half as high.
 *
 * @param {View} view
 * @param {LookData['notes']['shape']} shape
 */
export function padRadius(view, shape) {
  return view.lane * (shape === 'bar' ? 0.45 : 0.435);
}

/**
 * One symbol for each lane: circle, triangle, square, cross and bar. They are
 * about 60 high around 0, 0.
 *
 * @type {((g: CanvasRenderingContext2D) => void)[]}
 */
const SYMBOLS = [
  (g) => {
    g.arc(0, 0, 23, 0, FULL_TURN);
    g.stroke();
  },
  (g) => {
    g.moveTo(0, -30);
    g.lineTo(32, 24);
    g.lineTo(-32, 24);
    g.closePath();
    g.fill();
  },
  (g) => g.fillRect(-25, -25, 50, 50),
  (g) => {
    g.moveTo(-24, -24);
    g.lineTo(24, 24);
    g.moveTo(24, -24);
    g.lineTo(-24, 24);
    g.stroke();
  },
  (g) => g.fillRect(-10, -34, 20, 68),
];

/**
 * @param {CanvasRenderingContext2D} g
 * @param {number} index
 */
export function drawSymbol(g, index) {
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.beginPath();
  SYMBOLS[index](g);
}
