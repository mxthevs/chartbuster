// @ts-check

/**
 * A mistake in a song. The message is written for the person who wrote the
 * song.
 */
export class StrumError extends Error {
  /**
   * @param {string} message
   * @param {number} line Where it is in the source, from 1.
   * @param {{ newer?: boolean }} [details] Newer: the song is for a later
   *   version of the language.
   */
  constructor(message, line, { newer } = {}) {
    super(message);
    this.line = line;
    if (newer) this.newer = true;
  }
}

/**
 * @param {string} message
 * @param {number} line
 * @returns {never}
 */
export function fail(message, line) {
  throw new StrumError(message, line);
}
