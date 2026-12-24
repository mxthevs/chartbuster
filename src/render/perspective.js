// @ts-check
// Where things are on the canvas. The neck leans away from the player: a distance of 0 is at the pads, where notes are
// hit, and 1 is at the far end, where they appear.

/**
 * @typedef {{ y: number; scale: number }} Point Scale: how big things look
 *   there, where 1 is at the pads.
 */

/**
 * @typedef {object} View
 * @property {number} width
 * @property {number} height
 * @property {number} lanes
 * @property {number} center The middle of the neck.
 * @property {number} half Half the width of the neck at the pads.
 * @property {number} lane The width of a lane at the pads.
 * @property {number} horizon Where the neck ends.
 * @property {number} pads Where the pads are.
 * @property {(distance: number) => Point} at
 * @property {Point} far The far end of the neck.
 * @property {Point} near Its near end, at the bottom of the canvas.
 */

/** How long a note is on its way to the player at normal speed, in seconds. */
export const NOTE_TRAVEL = 2.1;

/**
 * @param {number} horizon
 * @param {number} pads
 * @param {number} bottom
 * @param {number} depth How far the neck leans back.
 */
export function perspective(horizon, pads, bottom, depth) {
  const farScale = 1 / (1 + depth);
  const vanishing = (horizon - pads * farScale) / (1 - farScale);
  /** @param {number} distance */
  const at = (distance) => {
    const scale = 1 / (1 + depth * distance);
    return { scale, y: vanishing + (pads - vanishing) * scale };
  };
  return { at, far: at(1), near: { y: bottom, scale: (bottom - vanishing) / (pads - vanishing) } };
}

/**
 * @param {number} width
 * @param {number} height
 * @param {number} lanes
 * @param {number} depth
 * @returns {View}
 */
export function createView(width, height, lanes, depth) {
  const half = lanes === 5 ? Math.min(width * 0.48, height * 0.36) : Math.min(width * 0.47, height * 0.31);
  const horizon = height * 0.25;
  const pads = height * 0.8;
  return {
    width,
    height,
    lanes,
    center: width / 2,
    half,
    lane: (half * 2) / lanes,
    horizon,
    pads,
    ...perspective(horizon, pads, height, depth),
  };
}

/**
 * The middle of a lane.
 *
 * @param {View} view
 * @param {number} lane
 * @param {number} [scale]
 */
export function laneX(view, lane, scale = 1) {
  return view.center + (lane - (view.lanes - 1) / 2) * view.lane * scale;
}

/**
 * The same as a part of the neck, from -1 at its left edge to 1 at its right,
 * for fillBand().
 *
 * @param {View} view
 * @param {number} lane
 */
export function laneMiddle({ lanes }, lane) {
  return ((lane - (lanes - 1) / 2) * 2) / lanes;
}

/**
 * Fills a band that runs along the neck.
 *
 * @param {CanvasRenderingContext2D} g
 * @param {Pick<View, 'center' | 'half'>} view
 * @param {Point} from
 * @param {Point} to
 * @param {number} left A part of the neck, as in laneMiddle().
 * @param {number} right
 */
export function fillBand(g, { center, half }, from, to, left, right) {
  g.beginPath();
  g.moveTo(center + left * half * from.scale, from.y);
  g.lineTo(center + right * half * from.scale, from.y);
  g.lineTo(center + right * half * to.scale, to.y);
  g.lineTo(center + left * half * to.scale, to.y);
  g.fill();
}
