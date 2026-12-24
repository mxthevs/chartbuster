// @ts-check

/**
 * Green, red, yellow, blue and orange: the colours of the lanes unless the look
 * says otherwise.
 */
export const LANE_COLORS = ['#23b551', '#f03a3f', '#ffc91f', '#2f78ff', '#ff8a1f'];

/** @param {string} color Such as #23b551. */
const channels = (color) => {
  const value = parseInt(color.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
};

/**
 * @param {string} color Such as #23b551.
 * @param {number} amount From -1, black, to 1, white.
 */
export function shade(color, amount) {
  const mixed = channels(color).map((value) =>
    Math.max(0, Math.min(255, Math.round(amount < 0 ? value * (1 + amount) : value + (255 - value) * amount))),
  );
  return `rgb(${mixed.join(',')})`;
}

/**
 * Whether dark writing is easier to read on a colour than white.
 *
 * @param {string} color
 */
export function isLight(color) {
  const [red, green, blue] = channels(color);
  return red * 0.3 + green * 0.59 + blue * 0.11 > 130;
}
