// @ts-check
// The scene behind the neck. It is painted once for each song and size, then copied onto every frame.
import { Strum } from '../../strum-lang/src/strum.js';
import { shade } from './color.js';
import { FULL_TURN } from './shapes.js';

/** @import {LookData} from '../types.js' */
/** @import {View} from './perspective.js' */

/**
 * @typedef {object} Scene
 * @property {CanvasRenderingContext2D} g
 * @property {View} view
 * @property {string} color
 * @property {number} unit The scenery is designed for a stage 390 wide. This
 *   scales it.
 * @property {number} floor Where the stage floor begins.
 */

const SIDES = [-1, 1];

/**
 * @param {HTMLCanvasElement} target The canvas that it is for.
 * @param {number} pixelRatio
 * @param {View} view
 * @param {LookData['background']} background
 * @param {string} songColor
 */
export function paintBackdrop(target, pixelRatio, view, background, songColor) {
  const canvas = document.createElement('canvas');
  canvas.width = target.width;
  canvas.height = target.height;
  const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  const { width, height } = view;
  const color = background.color === 'song' ? songColor : background.color;
  g.scale(pixelRatio, pixelRatio);
  g.fillStyle = background.scene === 'plain' ? color : createHaze(g, height, color);
  g.fillRect(0, 0, width, height);
  if (background.scene === 'stage') {
    const unit = Math.min(width, 620) / 390;
    const scene = { g, view, color, unit, floor: view.horizon + 16 * unit };
    paintSpotlights(scene);
    paintAmps(scene);
    paintDrummer(scene);
    paintFloor(scene);
    paintCrowd(scene);
  }
  g.fillStyle = `rgba(0,0,0,${background.dim})`;
  g.fillRect(0, 0, width, height);
  return canvas;
}

/**
 * @param {CanvasRenderingContext2D} g
 * @param {number} height
 * @param {string} color
 */
function createHaze(g, height, color) {
  const haze = g.createLinearGradient(0, 0, 0, height);
  haze.addColorStop(0, shade(color, -0.45));
  haze.addColorStop(0.27, shade(color, 0.12));
  haze.addColorStop(0.5, shade(color, -0.35));
  haze.addColorStop(1, shade(color, -0.72));
  return haze;
}

/** @param {Scene} scene */
function paintSpotlights({ g, view: { width, height, center } }) {
  // where each beam starts and ends, as a part of the width, and how bright it is
  for (const [from, to, light] of [
    [-0.55, -0.25, 0.13],
    [-0.2, -0.62, 0.1],
    [0.55, 0.25, 0.13],
    [0.2, 0.62, 0.1],
    [-0.1, 0.1, 0.09],
  ]) {
    const top = center + from * width * 0.6;
    const bottom = center + to * width;
    g.fillStyle = `rgba(255,240,215,${light})`;
    g.beginPath();
    g.moveTo(top - 7, -10);
    g.lineTo(top + 7, -10);
    g.lineTo(bottom + width * 0.16, height * 0.62);
    g.lineTo(bottom - width * 0.16, height * 0.62);
    g.fill();
  }
}

/** @param {Scene} scene */
function paintAmps({ g, view: { center }, color, unit, floor }) {
  const amps = SIDES.flatMap((side) =>
    [0, 1, 2].map((stack) => ({ x: center + side * (92 + stack * 62) * unit, top: floor - (92 - stack * 6) * unit })),
  );
  g.fillStyle = shade(color, -0.68);
  for (const { x, top } of amps) g.fillRect(x - 27 * unit, top, 54 * unit, 94 * unit);
  for (const { x, top } of amps) {
    for (const speaker of [0, 1]) {
      const y = top + (26 + speaker * 42) * unit;
      fillCircle(g, x, y, 17 * unit, shade(color, -0.82));
      fillCircle(g, x, y, 6 * unit, shade(color, -0.55));
    }
  }
}

/**
 * @param {CanvasRenderingContext2D} g
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {string} [color]
 */
function fillCircle(g, x, y, radius, color) {
  if (color) g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, radius, 0, FULL_TURN);
  g.fill();
}

/** @param {Scene} scene */
function paintDrummer({ g, view: { center }, color, unit, floor }) {
  /**
   * @type {(
   *   x: number,
   *   y: number,
   *   rx: number,
   *   ry: number,
   *   tilt?: number,
   * ) => void}
   */
  const oval = (x, y, rx, ry, tilt = 0) => {
    g.beginPath();
    g.ellipse(center + x * unit, floor + y * unit, rx * unit, ry * unit, tilt, 0, FULL_TURN);
    g.fill();
  };
  g.fillStyle = shade(color, -0.82);
  // head and shoulders
  oval(0, -78, 9, 11);
  g.beginPath();
  g.moveTo(center - 17 * unit, floor);
  g.quadraticCurveTo(center - 24 * unit, floor - 66 * unit, center, floor - 67 * unit);
  g.quadraticCurveTo(center + 24 * unit, floor - 66 * unit, center + 17 * unit, floor);
  g.fill();
  // cymbals and their stands
  oval(-44, -54, 20, 3.5, -0.2);
  oval(44, -58, 20, 3.5, 0.2);
  g.fillRect(center - 45 * unit, floor - 54 * unit, 2 * unit, 56 * unit);
  g.fillRect(center + 43 * unit, floor - 58 * unit, 2 * unit, 60 * unit);
  // toms
  for (const side of SIDES) oval(20 * side, -34, 13, 9);
  for (const side of SIDES) oval(34 * side, -14, 12, 14);
  // bass drum
  oval(0, -16, 23, 23);
  g.fillStyle = shade(color, -0.3);
  oval(0, -16, 18, 18);
  g.fillStyle = shade(color, 0.75);
  g.font = `400 ${13 * unit}px "Bowlby One",sans-serif`;
  g.textAlign = 'center';
  g.fillText('III', center, floor - 11 * unit);
}

/** @param {Scene} scene */
function paintFloor({ g, view: { width, height }, color, floor }) {
  const light = g.createLinearGradient(0, floor, 0, height);
  light.addColorStop(0, shade(color, -0.5));
  light.addColorStop(1, shade(color, -0.86));
  g.fillStyle = light;
  g.fillRect(0, floor, width, height);
}

/**
 * Heads and shoulders, some with an arm up. The seed makes it the same crowd
 * every time.
 *
 * @param {Scene} scene
 */
function paintCrowd({ g, view: { width, height }, color, unit }) {
  const random = Strum.rng(5);
  for (let row = 0; row < 6; row++) {
    const size = (9 + row * 2.4) * unit;
    g.fillStyle = shade(color, -0.62 - row * 0.05);
    for (let place = -10; place < width + 20; place += (24 + row * 5) * unit) {
      const x = place + random() * 14;
      const y = height * (0.4 + row * 0.1) + random() * 16;
      fillCircle(g, x, y, size);
      g.beginPath();
      g.ellipse(x, y + size * 2.6, size * 1.9, size * 1.9, 0, 0, FULL_TURN);
      g.fill();
      if (random() < 0.4) {
        g.lineWidth = size * 0.6;
        g.lineCap = 'round';
        g.strokeStyle = g.fillStyle;
        g.beginPath();
        g.moveTo(x + size * 1.3, y + size * 1.6);
        g.lineTo(x + size * 1.8, y - size * 1.9);
        g.stroke();
      }
    }
  }
}
