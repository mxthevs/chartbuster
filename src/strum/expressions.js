// @ts-check
import { EXAMPLES, RESERVED } from './words.js';

/** @import {Reader} from './reader.js' */

/**
 * @typedef {{ type: 'number'; value: number }
 *   | { type: 'variable'; name: string; line: number }
 *   | { type: 'function'; name: string; args: Expression[]; line: number }
 *   | { type: 'not'; operand: Expression }
 *   | {
 *       type: 'operation';
 *       operator: string;
 *       left: Expression;
 *       right: Expression;
 *     }} Expression
 */

/**
 * From the loosest to the tightest. In a row, the longer of two that start
 * alike comes first.
 */
const OPERATORS = [['||'], ['&&'], ['==', '!=', '<=', '>=', '<', '>'], ['+', '-'], ['*', '/', '%']];
const NUMBER = /\d+(\.\d+)?|\.\d+/y;

/**
 * @param {Reader} reader
 * @param {number} [tightness] The row of OPERATORS to start from.
 * @returns {Expression}
 */
export function parseExpression(reader, tightness = 0) {
  if (tightness === OPERATORS.length) return reader.nested(() => parseOperand(reader));
  let left = parseExpression(reader, tightness + 1);
  for (;;) {
    const operator = OPERATORS[tightness].find((text) => reader.take(text));
    if (!operator) return left;
    left = { type: 'operation', operator, left, right: parseExpression(reader, tightness + 1) };
  }
}

/**
 * @param {Reader} reader
 * @returns {Expression}
 */
function parseOperand(reader) {
  const operand = () => reader.nested(() => parseOperand(reader));
  if (reader.take('-')) {
    return { type: 'operation', operator: '-', left: { type: 'number', value: 0 }, right: operand() };
  }
  if (reader.isAt('!') && !reader.isAt('!=')) {
    reader.take('!');
    return { type: 'not', operand: operand() };
  }
  if (reader.take('(')) {
    const inner = parseExpression(reader);
    reader.expect(')', 'to close the bracket');
    return inner;
  }
  const digits = reader.peek(NUMBER);
  if (digits) {
    reader.skip(digits);
    return { type: 'number', value: Number(digits) };
  }
  const name = reader.expectWord('a number or a variable');
  const line = reader.lineAt(reader.position - name.length);
  if (!reader.take('(')) return { type: 'variable', name, line };
  return { type: 'function', name, args: parseList(reader, () => parseExpression(reader)), line };
}

/**
 * Reads the rest of a list in round brackets, after the first bracket.
 *
 * @template T
 * @param {Reader} reader
 * @param {() => T} readItem
 */
export function parseList(reader, readItem) {
  /** @type {T[]} */
  const items = [];
  if (reader.take(')')) return items;
  do items.push(readItem());
  while (reader.take(','));
  reader.expect(')', 'after the arguments');
  return items;
}

/**
 * Reads the number that must follow a word. When the next thing starts a new
 * command instead, as in "slow play a", the number was forgotten.
 *
 * @param {Reader} reader
 * @param {string} word
 * @param {number} position Where the word is.
 */
export function parseValue(reader, word, position) {
  const next = reader.peekWord();
  const forgotten = next && RESERVED.has(next) && !reader.variables.has(next);
  if (forgotten || !reader.peek(/[\w.(!-]/y) || reader.peek(/\.\./y)) {
    reader.fail(`“${word}” needs a number, like “${word} ${EXAMPLES[word] ?? 2}”`, position);
  }
  return parseExpression(reader);
}

/**
 * The value after a word, if the word comes next.
 *
 * @param {Reader} reader
 * @param {string} word
 */
export function parseOption(reader, word) {
  if (!reader.takeWord(word)) return undefined;
  return parseValue(reader, word, reader.position - word.length);
}

/**
 * Reads options such as "vol 0.5 pan 1", in any order.
 *
 * @param {Reader} reader
 * @param {string[]} allowed
 */
export function parseOptions(reader, allowed) {
  /** @type {Record<string, Expression>} */
  const options = {};
  for (;;) {
    const word = reader.peekWord();
    const value = word && allowed.includes(word) && parseOption(reader, word);
    if (!value) return options;
    options[word] = value;
  }
}
