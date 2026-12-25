// @ts-check
// The chart of the whole song in one strip, with the names of its sections.

/**
 * @import {
 *   Gem,
 *   Song
 * } from '../../../strum-lang/src/types.js'
 */

/**
 * @typedef {object} MapView
 * @property {Song} song
 * @property {Gem[]} notes
 * @property {string[]} colors Of the lanes.
 * @property {boolean} faded The song on the map is older than the code.
 * @property {number} [time] Where the song is playing.
 */

/** Where the lanes begin, and how high they are together. */
const LANES_TOP = 24;
const LANES_HEIGHT = 28;
/** The height of the names. */
const NAMES = 20;
/** A narrower section than this has no name. */
const NARROW = 34;

/**
 * @param {HTMLCanvasElement} canvas
 * @param {MapView} view
 */
export function drawSongMap(canvas, { song, notes, colors, faded, time }) {
  const { clientWidth: width, clientHeight: height } = canvas;
  if (!width) return;
  const g = fitCanvas(canvas, width, height);
  /** @type {(t: number) => number} */
  const x = (t) => (t / song.length) * width;
  g.globalAlpha = faded ? 0.4 : 1;
  g.font = '600 13px Barlow,sans-serif';
  song.sections.forEach(({ name, t, end }, index) => {
    const space = x(end) - x(t);
    g.fillStyle = index % 2 ? '#ffffff12' : '#ffffff24';
    g.fillRect(x(t), NAMES, space, height - 24);
    if (space > NARROW) drawName(g, name, x(t), space - 4);
  });
  const lane = LANES_HEIGHT / colors.length;
  for (const note of notes) {
    g.fillStyle = colors[note.lane];
    g.fillRect(x(note.t), LANES_TOP + note.lane * lane, Math.max(1.6, x(note.len)), lane * 0.7);
  }
  if (time != null) {
    g.fillStyle = '#fff';
    g.fillRect(x(time) - 1, 18, 2.5, height - 20);
  }
  g.globalAlpha = 1;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {number} width
 * @param {number} height
 */
function fitCanvas(canvas, width, height) {
  const pixelRatio = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(width * pixelRatio)) {
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = height * pixelRatio;
  }
  const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  g.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  g.clearRect(0, 0, width, height);
  return g;
}

/**
 * Cuts the name off where the next one begins.
 *
 * @param {CanvasRenderingContext2D} g
 * @param {string} name
 * @param {number} x
 * @param {number} space
 */
function drawName(g, name, x, space) {
  g.save();
  g.beginPath();
  g.rect(x, 0, space, NAMES);
  g.clip();
  g.fillStyle = '#fffc';
  g.fillText(name, x, 14);
  g.restore();
}
