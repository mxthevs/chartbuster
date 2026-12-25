// @ts-check

/**
 * Makes text safe to put in HTML, in an element or an attribute. Everything
 * that comes from a song or a config has to go through this.
 *
 * @param {unknown} text
 */
export function safeText(text) {
  return String(text).replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}
