// @ts-check
import { shade } from './color.js';
import { fillBand, laneMiddle, laneX } from './perspective.js';

/** @import {Note} from '../game/run.js' */
/** @import {Frame} from './highway.js' */

/** How many notes before the next one may still be on the canvas. */
const LOOK_BACK = 24;
/** A note that ended this long ago, in seconds, is off the canvas. */
const PASSED = 0.35;

/**
 * The notes that are on the canvas, from near to far.
 *
 * @param {Frame} frame
 */
export function visibleNotes({ run, time, travel }) {
  /** @type {Note[]} */
  const visible = [];
  for (let i = Math.max(0, run.next - LOOK_BACK); i < run.notes.length; i++) {
    const note = run.notes[i];
    if ((note.t - time) / travel > 1) break;
    const playing = note.result !== 'hit' || run.holds[note.lane]?.note === note;
    if (playing && note.t + note.len > time - PASSED) visible.push(note);
  }
  return visible;
}

/**
 * The tails of notes to hold.
 *
 * @param {Frame} frame
 * @param {Note[]} notes
 */
export function drawTails(frame, notes) {
  for (const note of notes) if (note.len) drawTail(frame, note);
}

/**
 * @param {Frame} frame
 * @param {Note} note
 */
function drawTail({ g, view, look, colors, powerColor, run, time, travel }, note) {
  const hold = run.holds[note.lane];
  const held = hold?.note === note;
  const dead = note.result === 'missed' || (held && hold.dropped);
  const from = Math.max(held ? 0 : -0.17, (note.t - time) / travel);
  const to = Math.min(1, (note.t + note.len - time) / travel);
  if (to <= from) return;
  const width = held && !dead ? 0.225 + 0.06 * Math.sin(time * 50) : 0.18; // it trembles while it is held
  const half = (width / view.lanes) * look.notes.trail;
  const middle = laneMiddle(view, note.lane);
  const color = powerColor || colors[note.lane];
  const far = view.at(to);
  const near = view.at(from);
  g.fillStyle = dead ? '#6b625c' : shade(color, -0.35);
  fillBand(g, view, far, near, middle - half, middle + half);
  g.fillStyle = coreColor(dead, held, color);
  fillBand(g, view, far, near, middle - half * 0.5, middle + half * 0.5);
}

/**
 * @param {boolean} dead
 * @param {boolean} held
 * @param {string} color
 */
function coreColor(dead, held, color) {
  if (dead) return '#8a807a';
  return held ? '#fff' : color;
}

/**
 * @param {Frame} frame
 * @param {Note[]} notes
 */
export function drawNotes(frame, notes) {
  const { g, view, look, time, travel } = frame;
  // the near ones go on top
  for (const note of [...notes].reverse()) {
    if (note.result === 'hit') continue;
    const distance = (note.t - time) / travel;
    const { y, scale } = view.at(distance);
    const width = view.lane * 0.93 * look.notes.size * scale;
    if (y > view.height + 30) continue;
    g.globalAlpha = Math.min(1, (1 - distance) * 7) * (note.result === 'missed' ? 0.35 : 1);
    g.drawImage(
      spriteOf(frame, note),
      laneX(view, note.lane, scale) - width / 2,
      y - width * 0.34,
      width,
      width * 0.625,
    );
  }
  g.globalAlpha = 1;
}

/**
 * @param {Frame} frame
 * @param {Note} note
 */
function spriteOf({ run, sprites }, { lane, star }) {
  if (star >= 0 && !run.phrases[star].lost) return (run.powered ? sprites.poweredStar : sprites.star)[lane];
  return (run.powered ? sprites.powered : sprites.plain)[lane];
}
