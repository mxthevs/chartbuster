// @ts-check
// How the play is going: the crowd on the left edge of the neck, star power on the right, and the multiplier below.
import { LANE_COLORS, shade } from './color.js';
import { fillBand } from './perspective.js';
import { FULL_TURN, padRadius } from './shapes.js';

/** @import {Frame} from './highway.js' */

const [GREEN, RED, YELLOW] = LANE_COLORS;
/** By the multiplier. */
const MULTIPLIER_COLORS = ['#fff', '#fff', YELLOW, GREEN, '#ff7a70'];

/** @param {Frame} frame */
export function drawMeters(frame) {
  const { g, view, run } = frame;
  const bottom = view.at(0.03);
  const top = view.at(0.62);
  /** @type {(value: number, left: number, right: number) => void} */
  const fillTo = (value, left, right) => {
    const scale = bottom.scale + (top.scale - bottom.scale) * value;
    const y = bottom.y + (top.y - bottom.y) * value;
    fillBand(g, view, { y, scale }, bottom, left, right);
  };
  g.fillStyle = '#0009';
  fillTo(1, -1.15, -1.07);
  fillTo(1, 1.07, 1.15);
  g.fillStyle = crowdColor(run.crowd);
  fillTo(run.crowd, -1.15, -1.07);
  if (run.star <= 0) return;
  g.fillStyle = starColor(frame);
  fillTo(run.star, 1.07, 1.15);
}

/** @param {number} crowd */
function crowdColor(crowd) {
  if (crowd < 0.25) return RED;
  return crowd < 0.6 ? YELLOW : GREEN;
}

/**
 * Star power blinks once it can be used.
 *
 * @param {Frame} frame
 */
function starColor({ run, look, effects, time }) {
  if (!run.starReady && !run.powered) return shade(look.power.color, -0.35);
  return effects.calm || Math.sin(time * 9) > -0.3 ? shade(look.power.color, 0.35) : '#fff';
}

/**
 * The multiplier, and a dot for each note towards the next one.
 *
 * @param {Frame} frame
 */
export function drawMultiplier({ g, view, look, run, powerColor }) {
  const { center, height, pads } = view;
  const text = run.multiplier + '×';
  const y = (pads + height) / 2 + padRadius(view, look.notes.shape) * 0.22;
  const lit = run.streak >= 30 ? 10 : run.streak % 10;
  g.globalAlpha = 1;
  g.textAlign = 'center';
  g.font = `400 ${Math.round(Math.min(46, height * 0.055))}px "Bowlby One","Arial Black",sans-serif`;
  g.lineWidth = 8;
  g.strokeStyle = '#0009';
  g.lineJoin = 'round';
  g.strokeText(text, center, y);
  g.fillStyle = powerColor || MULTIPLIER_COLORS[Math.min(4, run.multiplier)];
  g.fillText(text, center, y);
  for (let dot = 0; dot < 10; dot++) {
    g.fillStyle = dot < lit ? powerColor || '#fff' : '#0008';
    g.beginPath();
    g.arc(center + (dot - 4.5) * 12, y + 15, 3.6, 0, FULL_TURN);
    g.fill();
  }
}
