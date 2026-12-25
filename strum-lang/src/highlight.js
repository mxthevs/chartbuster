// @ts-check
// Splits the code of a song into pieces to colour.
import { PARTS } from './colors.js';

/**
 * @import {
 *   CodeKind,
 *   ColorPart,
 *   ColorRule
 * } from './colors.js'
 */
/** @typedef {{ text: string; kind: CodeKind | null }} CodePiece */

/** How many groups a pattern has. @param {string} pattern */
const groupsIn = (pattern) => /** @type {RegExpExecArray} */ (new RegExp(`${pattern}|`).exec('')).length - 1;

/**
 * One pattern for a whole part, which finds whatever comes first. It has a
 * group around the end and around each rule. A choice says which group that is,
 * and which groups have a colour.
 *
 * @param {ColorPart} part
 */
function combine({ end = '(?!)', rules }) {
  /**
   * @type {{
   *   rule: ColorRule | null;
   *   group: number;
   *   colors: { group: number; kind: CodeKind }[];
   * }[]}
   */
  const choices = [{ rule: null, group: 1, colors: [] }];
  let next = 2 + groupsIn(end);
  for (const rule of rules) {
    const group = next;
    const colors = rule.kind
      ? [{ group, kind: rule.kind }]
      : (rule.groups ?? []).map((kind, index) => ({ group: group + 1 + index, kind }));
    choices.push({ rule, group, colors });
    next += 1 + groupsIn(rule.match);
  }
  const patterns = [end, ...rules.map(({ match }) => match)];
  return { choices, pattern: new RegExp(patterns.map((match) => `(${match})`).join('|'), 'dg') };
}
const COMBINED = Object.fromEntries(Object.entries(PARTS).map(([name, part]) => [name, combine(part)]));

/**
 * The pieces of each line. Together they are exactly the line, and pieces
 * without a kind have no colour. It never fails: code with mistakes has colours
 * too.
 *
 * @param {string} source
 * @param {{ notes?: boolean }} [options] Notes: the source is from inside the
 *   brackets of a riff.
 * @returns {CodePiece[][]}
 */
export function highlight(source, { notes = false } = {}) {
  const open = [notes ? 'notes' : 'song']; // the parts around this place, from the outside in
  return source.split('\n').map((line) => highlightLine(line, open));
}

/**
 * @param {string} line
 * @param {string[]} open Changes along with the line.
 */
function highlightLine(line, open) {
  /** @type {CodePiece[]} */
  const pieces = [];
  let done = 0;
  /**
   * @param {number} to
   * @param {CodeKind | null} kind
   */
  const add = (to, kind) => {
    if (to > done) pieces.push({ text: line.slice(done, to), kind });
    done = Math.max(done, to);
  };
  let place = 0;
  for (;;) {
    const found = findNext(line, place, open[open.length - 1]);
    if (!found) break;
    place = found.end;
    for (const { from, to, kind } of found.colored) {
      add(from, null);
      add(to, kind);
    }
    if (!found.rule) open.pop();
    else if (found.rule.opens) open.push(found.rule.opens);
  }
  add(line.length, null);
  return pieces;
}

/**
 * The next thing in a line that a part has a rule for. Without a rule, it is
 * the end of the part.
 *
 * @param {string} line
 * @param {number} place Where to start looking.
 * @param {string} part
 */
function findNext(line, place, part) {
  const { choices, pattern } = COMBINED[part];
  pattern.lastIndex = place;
  const found = pattern.exec(line);
  const { indices } = found ?? {};
  const choice = choices.find(({ group }) => indices?.[group]);
  if (!indices || !choice) return null;
  const colored = choice.colors.flatMap(({ group, kind }) => {
    const range = indices[group];
    return range ? [{ from: range[0], to: range[1], kind }] : [];
  });
  return { rule: choice.rule, end: pattern.lastIndex, colored };
}
