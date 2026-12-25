// @ts-check
import { fail } from './error.js';
import { LIMITS } from './limits.js';

/** @import {Expression} from './expressions.js' */

/**
 * The variables of a block. A block also sees those of the blocks around it.
 *
 * @typedef {object} Scope
 * @property {Record<string, number>} variables
 * @property {Scope | null} outer
 */

/**
 * What working out an expression needs from the song that is being run.
 *
 * @typedef {object} Calculator
 * @property {() => number} random The one sequence that all random choices of a
 *   song draw from, in order.
 * @property {number} mathLeft
 * @property {number} mathDepth
 * @property {number} line The line that is being run.
 */

/** @type {Record<string, (args: number[], random: () => number) => number>} */
const FUNCTIONS = {
  rand(args, random) {
    const [low, high] = args.length > 1 ? args : [0, args[0] ?? 1];
    return low + Math.floor(random() * (high - low + 1));
  },
  pick: (args, random) => args[Math.floor(random() * args.length)] ?? 0,
  min: (args) => args.reduce((a, b) => Math.min(a, b), Infinity),
  max: (args) => args.reduce((a, b) => Math.max(a, b), -Infinity),
  abs: ([value]) => Math.abs(value),
  floor: ([value]) => Math.floor(value),
};

/** @type {Record<string, (a: number, b: number) => number>} */
const OPERATIONS = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => (b ? a / b : 0),
  '%': (a, b) => (b ? ((a % b) + b) % b : 0),
  '==': (a, b) => Number(a === b),
  '!=': (a, b) => Number(a !== b),
  '<': (a, b) => Number(a < b),
  '>': (a, b) => Number(a > b),
  '<=': (a, b) => Number(a <= b),
  '>=': (a, b) => Number(a >= b),
};

/**
 * A new, empty scope. It has no prototype, so any name is free to use.
 *
 * @param {Scope | null} outer
 * @returns {Scope}
 */
export function newScope(outer) {
  return { variables: Object.create(null), outer };
}

/**
 * The nearest scope that has a variable of this name.
 *
 * @param {Scope} scope
 * @param {string} name
 */
export function findScope(scope, name) {
  for (let at = /** @type {Scope | null} */ (scope); at; at = at.outer) if (name in at.variables) return at;
  return null;
}

/**
 * Works out the value of an expression.
 *
 * @param {Calculator} run
 * @param {Expression} expression
 * @param {Scope} scope
 * @returns {number}
 */
export function evaluate(run, expression, scope) {
  if (++run.mathDepth > LIMITS.depth) fail('This sum is too long. Split it with “let”', run.line);
  if (--run.mathLeft < 0) fail('This song has too much to work out. Is a loop too long?', run.line);
  const value = valueOf(run, expression, scope);
  run.mathDepth--;
  return value;
}

/**
 * @param {Calculator} run
 * @param {Expression} expression
 * @param {Scope} scope
 * @returns {number}
 */
function valueOf(run, expression, scope) {
  switch (expression.type) {
    case 'number':
      return expression.value;
    case 'variable': {
      const { name, line } = expression;
      return (findScope(scope, name) ?? fail(`Unknown variable “${name}”`, line)).variables[name];
    }
    case 'function':
      return call(run, expression, scope);
    case 'not':
      return Number(!evaluate(run, expression.operand, scope));
    case 'operation':
      return operate(run, expression, scope);
  }
}

/**
 * @param {Calculator} run
 * @param {Extract<Expression, { type: 'function' }>} expression
 * @param {Scope} scope
 */
function call(run, { name, args, line }, scope) {
  const values = args.map((arg) => evaluate(run, arg, scope));
  if (!Object.hasOwn(FUNCTIONS, name)) {
    fail(`Unknown function “${name}”. Try ${Object.keys(FUNCTIONS).join(', ')}`, line);
  }
  return FUNCTIONS[name](values, run.random);
}

/**
 * @param {Calculator} run
 * @param {Extract<Expression, { type: 'operation' }>} expression
 * @param {Scope} scope
 */
function operate(run, { operator, left, right }, scope) {
  const a = evaluate(run, left, scope);
  // these two leave out the right side when the left one decides, and any random numbers in it
  if (operator === '&&') return a ? evaluate(run, right, scope) : a;
  if (operator === '||') return a || evaluate(run, right, scope);
  return OPERATIONS[operator](a, evaluate(run, right, scope));
}
