// @ts-check
// Reads JSON that a person may have written: comments that start with // and trailing commas are fine, and every value
// remembers its line, so that mistakes can be pointed at.

/** A mistake in a config file. */
export class ConfigError extends Error {
  /**
   * @param {string} message
   * @param {number} line
   */
  constructor(message, line) {
    super(message);
    this.line = line;
  }
}

/** The most brackets inside each other. */
const DEPTH = 6;
const UNCLOSED = 'A “{” is never closed with “}”';
const SPACE = /\s+|\/\/[^\n]*/y;
const STRING = /"(?:[^"\\\n]|\\.)*"/y;
const PLAIN_VALUE = /-?\d+(?:\.\d+)?(?![\w.])|true\b|false\b|null\b/y;

/**
 * @param {string} source
 * @returns {{ value: any; lines: Map<string, number> }} Lines: where each value
 *   is, by its path, as in "keys.three.0". Groups have no prototype, so any
 *   name in them is just a name.
 */
export function readJson(source) {
  const reader = new JsonReader(source);
  const value = reader.readValue('', 0);
  reader.skipSpace();
  if (!reader.atEnd()) reader.fail('There is something after the end of the file');
  return { value, lines: reader.lines };
}

class JsonReader {
  position = 0;
  line = 1;
  /** @type {Map<string, number>} */
  lines = new Map();

  /** @param {string} source */
  constructor(source) {
    this.source = source;
  }

  /**
   * @param {string} message
   * @returns {never}
   */
  fail(message, line = this.line) {
    throw new ConfigError(message, line);
  }

  atEnd() {
    return this.position >= this.source.length;
  }

  /** The next character, or undefined at the end. */
  next() {
    return this.source[this.position];
  }

  /**
   * Moves past a character, if it comes next.
   *
   * @param {string} character
   */
  take(character) {
    if (this.next() !== character) return false;
    this.position++;
    return true;
  }

  /**
   * Moves past what a sticky pattern matches here.
   *
   * @param {RegExp} pattern
   * @returns {string | undefined}
   */
  takeMatch(pattern) {
    pattern.lastIndex = this.position;
    const text = pattern.exec(this.source)?.[0];
    if (text) this.position += text.length;
    return text;
  }

  /** Moves past spaces, new lines and comments. */
  skipSpace() {
    for (;;) {
      const space = this.takeMatch(SPACE);
      if (!space) return;
      this.line += space.split('\n').length - 1;
    }
  }

  /**
   * @param {string} path
   * @param {number} depth
   * @returns {any}
   */
  readValue(path, depth) {
    this.skipSpace();
    this.lines.set(path, this.line);
    if (depth > DEPTH) this.fail('Too many brackets inside each other');
    if (this.next() === '"') return this.readString();
    if (this.take('{')) return this.readGroup(path, depth);
    if (this.take('[')) return this.readList(path, depth);
    const text = this.takeMatch(PLAIN_VALUE);
    if (text) return JSON.parse(text);
    if (this.atEnd()) this.fail('The file ends too early');
    return this.fail('Expected a value here: text in double quotes, a number, true or false');
  }

  /** @returns {string} */
  readString() {
    const text = this.takeMatch(STRING) ?? this.fail('This text is missing its closing quote');
    try {
      return JSON.parse(text);
    } catch {
      return this.fail('This text has a character that is not allowed');
    }
  }

  /**
   * Reads the rest of a group, after its {.
   *
   * @param {string} path
   * @param {number} depth
   */
  readGroup(path, depth) {
    const group = Object.create(null);
    for (;;) {
      this.skipSpace();
      if (this.take('}')) return group;
      const nameLine = this.line;
      const name = this.readName();
      const inner = path ? `${path}.${name}` : name;
      this.skipSpace();
      if (!this.take(':')) this.fail(`Expected “:” after "${name}"`);
      if (name in group) this.fail(`"${name}" is here twice`, nameLine);
      group[name] = this.readValue(inner, depth + 1);
      this.lines.set(inner, nameLine);
      const valueLine = this.line;
      this.skipSpace();
      if (!this.take(',') && this.next() !== '}') {
        this.fail(this.atEnd() ? UNCLOSED : `Expected a comma after "${name}"`, valueLine);
      }
    }
  }

  readName() {
    if (this.next() !== '"') this.fail(this.atEnd() ? UNCLOSED : 'Expected a name in double quotes, or “}”');
    return this.readString();
  }

  /**
   * Reads the rest of a list, after its [.
   *
   * @param {string} path
   * @param {number} depth
   */
  readList(path, depth) {
    /** @type {any[]} */
    const list = [];
    for (;;) {
      this.skipSpace();
      if (this.take(']')) return list;
      if (this.atEnd()) this.fail('A “[” is never closed with “]”');
      list.push(this.readValue(`${path}.${list.length}`, depth + 1));
      const valueLine = this.line;
      this.skipSpace();
      if (!this.take(',') && this.next() !== ']') this.fail('Expected a comma or “]” in this list', valueLine);
    }
  }
}
