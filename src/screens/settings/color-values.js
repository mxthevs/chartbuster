// @ts-check
// The arithmetic behind the colour picker.

/**
 * A colour as the picker shows it.
 *
 * @typedef {object} Hsv
 * @property {number} hue From 0 to 360.
 * @property {number} strength From 0 to 1.
 * @property {number} brightness From 0 to 1.
 */

/**
 * Reads what someone typed.
 *
 * @param {string} text Three or six digits, with or without a #.
 * @returns {string | null} Such as #23b551, or null if it is no colour.
 */
export function parseHex(text) {
  const digits = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim())?.[1];
  if (!digits) return null;
  return '#' + (digits.length === 3 ? digits.replace(/./g, '$&$&') : digits).toLowerCase();
}

/** @param {Hsv} color */
export function hsvToHex({ hue, strength, brightness }) {
  const channels = [5, 3, 1].map((offset) => {
    const place = (offset + hue / 60) % 6;
    const taken = Math.max(0, Math.min(place, 4 - place, 1));
    return Math.round(255 * (brightness - brightness * strength * taken));
  });
  return '#' + channels.map((channel) => channel.toString(16).padStart(2, '0')).join('');
}

/**
 * Greys keep the hue from before, and black the strength, so that the handles
 * do not jump.
 *
 * @param {string} hex Such as #23b551.
 * @param {Hsv} before
 * @returns {Hsv}
 */
export function hexToHsv(hex, { hue, strength }) {
  const value = parseInt(hex.slice(1), 16);
  const [red, green, blue] = [value >> 16, (value >> 8) & 255, value & 255].map((channel) => channel / 255);
  const brightness = Math.max(red, green, blue);
  const range = brightness - Math.min(red, green, blue);
  return {
    hue: range ? 60 * hueSector(red, green, blue, range) : hue,
    strength: brightness ? range / brightness : strength,
    brightness,
  };
}

/**
 * The hue from 0 to 6, where 0 is red, 2 is green and 4 is blue.
 *
 * @param {number} red
 * @param {number} green
 * @param {number} blue
 * @param {number} range Between the strongest and the weakest.
 */
function hueSector(red, green, blue, range) {
  const brightness = Math.max(red, green, blue);
  if (brightness === red) return ((green - blue) / range + 6) % 6;
  if (brightness === green) return (blue - red) / range + 2;
  return (red - green) / range + 4;
}
