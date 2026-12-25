// @ts-check

/**
 * Gives the page the colour of a song.
 *
 * @param {string} color Such as #a3122f.
 */
export function tintPage(color) {
  document.body.style.setProperty('--c', color);
}
