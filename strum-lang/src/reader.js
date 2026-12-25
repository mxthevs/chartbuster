// @ts-check
import { fail } from './error.js';
import { LIMITS } from './limits.js';

const WORD = /[A-Za-z_]\w*/y;
const TEXT = /"[^"\n]*"/y;

/**
 * Steps through the source of a song. Everything but skip() and lineAt() passes
 * over spaces and comments first.
 */
export class Reader {
  /** @param {string} source */
  constructor(source) {
    this.source = source;
    this.position = 0;
    /**
     * Names the song has given to variables so far.
     *
     * @type {Set<string>}
     */
    this.variables = new Set();
    this.nesting = 0;
    /** @type {number[]} */
    this.lineBreaks = [];
    for (let at = source.indexOf('\n'); at >= 0; at = source.indexOf('\n', at + 1)) this.lineBreaks.push(at);
  }

  /** The line of a position, from 1. @param {number} position */
  lineAt(position) {
    let low = 0;
    let high = this.lineBreaks.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (this.lineBreaks[middle] < position) low = middle + 1;
      else high = middle;
    }
    return low + 1;
  }

  /**
   * @param {string} message
   * @param {number} [position]
   * @returns {never}
   */
  fail(message, position = this.position) {
    return fail(message, this.lineAt(position));
  }

  /**
   * Reads something that may contain more of itself, but not without end.
   *
   * @template T
   * @param {() => T} read
   */
  nested(read) {
    if (++this.nesting > LIMITS.nest) this.fail('Too many things are nested inside each other here');
    const result = read();
    this.nesting--;
    return result;
  }

  atEnd() {
    this.skipSpace();
    return this.position >= this.source.length;
  }

  skipSpace() {
    const { source } = this;
    for (;;) {
      while (this.position < source.length && /\s/.test(source[this.position])) this.position++;
      if (!source.startsWith('//', this.position)) return;
      while (this.position < source.length && source[this.position] !== '\n') this.position++;
    }
  }

  /** Moves past text that was just looked at. @param {string} text */
  skip(text) {
    this.position += text.length;
  }

  /**
   * What comes next, if it matches. Does not move past it.
   *
   * @param {RegExp} pattern With the flag y.
   */
  peek(pattern) {
    this.skipSpace();
    pattern.lastIndex = this.position;
    return pattern.exec(this.source)?.[0] ?? null;
  }

  peekWord() {
    return this.peek(WORD);
  }

  /** @param {string} text */
  isAt(text) {
    this.skipSpace();
    return this.source.startsWith(text, this.position);
  }

  /**
   * Moves past the text and returns true, if it comes next. @param {string}
   * text
   */
  take(text) {
    if (!this.isAt(text)) return false;
    this.skip(text);
    return true;
  }

  /** The same for a whole word. @param {string} word */
  takeWord(word) {
    if (this.peekWord() !== word) return false;
    this.skip(word);
    return true;
  }

  /**
   * @param {string} text
   * @param {string} why Completes the error, such as: after the name.
   */
  expect(text, why) {
    if (!this.take(text)) this.fail(`Expected “${text}” ${why}`);
  }

  /** @param {string} what What the word stands for, for the error. */
  expectWord(what) {
    const word = this.peekWord() ?? this.fail(`Expected ${what}`);
    this.skip(word);
    return word;
  }

  /** Reads text in double quotes. @param {string} what */
  expectText(what) {
    const text = this.peek(TEXT) ?? this.fail(`Expected ${what} in double quotes`);
    this.skip(text);
    return text.slice(1, -1);
  }
}
