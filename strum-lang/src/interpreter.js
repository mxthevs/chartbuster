// @ts-check
// Runs the statements of a song, and so turns them into a list of timed events.
import { fail } from './error.js';
import { evaluate, findScope, newScope } from './evaluate.js';
import { inRange, LIMITS, usableLevel } from './limits.js';
import { writeRiff } from './melody.js';
import { parse } from './parser.js';
import { rng } from './random.js';
import { addSection } from './section.js';

/** @import {Song} from '../../src/types.js' */
/**
 * @import {
 *   Calculator,
 *   Scope
 * } from './evaluate.js'
 */
/** @import {Expression} from './expressions.js' */
/** @import {Bar} from './notation.js' */
/**
 * @import {
 *   PlayPart,
 *   Statement,
 *   StatementOf,
 *   StatementType
 * } from './parser.js'
 */

/** @typedef {{ instrument: string; bars: Bar[] }} Riff */

/**
 * A riff as one play statement uses it.
 *
 * @typedef {object} Part
 * @property {Riff} riff
 * @property {number} line
 * @property {number} up Degrees.
 * @property {number} octaves
 * @property {number} volume
 * @property {number} speed
 * @property {boolean} reversed
 * @property {number} times
 */

/**
 * What the statements inside a section have asked for.
 *
 * @typedef {object} SectionPlan
 * @property {Part[][]} layers One for each play statement. They sound together.
 * @property {[first: number, last: number][]} stars In bars, from 1.
 * @property {string | null} from The instrument that the chart follows.
 * @property {number} density
 * @property {{ in: number; out: number }} ease In beats.
 * @property {{ bars: Bar[]; line: number } | null} hand A chart written by
 *   hand.
 */

/**
 * Everything that changes while a song runs.
 *
 * @typedef {Calculator & {
 *   song: Song;
 *   rate: number;
 *   globals: Scope;
 *   riffs: Record<string, Riff>;
 *   definitions: Record<string, StatementOf<'def'>>;
 *   section: SectionPlan | null;
 *   bpm: number;
 *   bpmGiven: boolean;
 *   pitchClass: number;
 *   scale: string;
 *   beatsPerBar: number;
 *   swing: number;
 *   time: number;
 *   starsGiven: boolean;
 *   stepsLeft: number;
 *   cellsLeft: number;
 *   blockDepth: number;
 *   callDepth: number;
 * }} Run
 */

/**
 * Turns the source of a song into a song.
 *
 * @param {string} source
 * @param {{ rate?: number }} [options] Rate: how fast to play it, where 1 is
 *   normal. The pitch stays the same.
 * @returns {Song}
 */
export function compile(source, { rate = 1 } = {}) {
  const statements = parse(source);
  const run = newRun(rate);
  const { song } = run;
  runBlock(run, statements, run.globals);
  if (!song.sections.length) fail('Add at least one section, so there is something to play', 1);
  song.length = run.time;
  song.events.sort((a, b) => a.t - b.t);
  song.hand.sort((a, b) => a.t - b.t);
  if (!run.starsGiven) addStars(song);
  return song;
}

/**
 * @param {number} rate
 * @returns {Run}
 */
function newRun(rate) {
  return {
    song: {
      title: 'Untitled',
      artist: 'You',
      color: '#a3122f',
      key: 'E minor',
      bpm: 120,
      events: [],
      sections: [],
      beats: [],
      insts: Object.create(null), // no prototype here and below: any name is free to use
      hand: [],
      stars: [],
      length: 0,
    },
    rate,
    globals: newScope(null),
    riffs: Object.create(null),
    definitions: Object.create(null),
    section: null,
    bpm: 120,
    bpmGiven: false,
    pitchClass: 4,
    scale: 'minor',
    beatsPerBar: 4,
    swing: 0,
    time: 0,
    starsGiven: false,
    random: rng(1),
    line: 1,
    stepsLeft: LIMITS.steps,
    cellsLeft: LIMITS.cells,
    mathLeft: LIMITS.math,
    mathDepth: 0,
    blockDepth: 0,
    callDepth: 0,
  };
}

/**
 * Gives a song without star phrases one in every eight bars, two bars long.
 *
 * @param {Song} song
 */
function addStars(song) {
  const bars = song.beats.filter((beat) => beat.bar);
  for (let bar = 4; bar + 2 < bars.length; bar += 8) song.stars.push([bars[bar].t - 0.01, bars[bar + 2].t - 0.01]);
}

/** @type {Set<StatementType>} */
const OUTSIDE_SECTIONS = new Set([
  'section',
  'title',
  'artist',
  'color',
  'bpm',
  'key',
  'beats',
  'swing',
  'inst',
  'riff',
  'gen',
  'def',
]);
/** @type {Set<StatementType>} */
const INSIDE_SECTIONS = new Set(['play', 'chart', 'star', 'ease']);

/**
 * @param {Run} run
 * @param {Statement[]} statements
 * @param {Scope} scope
 */
function runBlock(run, statements, scope) {
  if (++run.blockDepth > LIMITS.depth) fail('Too many things are nested inside each other here', run.line);
  for (const statement of statements) {
    const { type, line } = statement;
    run.line = line;
    if (--run.stepsLeft < 0) fail('This song runs too many steps. Is a loop too long?', line);
    if (run.section && OUTSIDE_SECTIONS.has(type)) fail(`“${type}” belongs outside a section`, line);
    if (!run.section && INSIDE_SECTIONS.has(type)) fail(`“${type}” belongs inside a section`, line);
    const perform = /** @type {(run: Run, statement: Statement, scope: Scope) => void} */ (STATEMENTS[type]);
    perform(run, statement, scope);
  }
  run.blockDepth--;
}

/**
 * What each statement does.
 *
 * @type {{
 *   [Type in StatementType]: (
 *     run: Run,
 *     statement: StatementOf<Type>,
 *     scope: Scope,
 *   ) => void;
 * }}
 */
const STATEMENTS = {
  title({ song }, { text }) {
    song.title = text;
  },
  artist({ song }, { text }) {
    song.artist = text;
  },
  color({ song }, { text, line }) {
    if (!/^#[0-9a-f]{6}$/i.test(text)) fail('A color looks like "#a3122f"', line);
    song.color = text;
  },
  bpm(run, { value, line }, scope) {
    run.bpm = inRange(evaluate(run, value, scope), 40, 300, 'bpm', line);
    if (!run.bpmGiven) run.song.bpm = run.bpm;
    run.bpmGiven = true;
  },
  seed(run, { value }, scope) {
    run.random = rng(evaluate(run, value, scope));
  },
  beats(run, { value, line }, scope) {
    run.beatsPerBar = Math.floor(inRange(evaluate(run, value, scope), 2, 12, 'beats', line));
  },
  swing(run, { value, line }, scope) {
    run.swing = inRange(evaluate(run, value, scope), 0, 0.5, 'swing', line);
  },
  key(run, { pitchClass, scale, label }) {
    run.pitchClass = pitchClass;
    run.scale = scale;
    if (!run.song.sections.length) run.song.key = label;
  },
  inst(run, { name, kind, options, line }, scope) {
    const values = evaluateAll(run, options, scope);
    for (const [option, value] of Object.entries(values)) usableLevel(value, option, line);
    run.song.insts[name] = { kind, ...values };
  },
  riff(run, { name, instrument, bars, line }) {
    expectInstrument(run, instrument, line);
    run.riffs[name] = { instrument, bars };
  },
  gen(run, { name, instrument, options, line }, scope) {
    const { kind } = expectInstrument(run, instrument, line);
    const bars = writeRiff(evaluateAll(run, options, scope), kind, line, run.random);
    run.riffs[name] = { instrument, bars };
  },
  let(run, { name, value }, scope) {
    const result = evaluate(run, value, scope);
    (findScope(scope, name) ?? scope).variables[name] = result;
  },
  repeat(run, { value, body, line }, scope) {
    const times = inRange(evaluate(run, value, scope), 0, LIMITS.loop, 'repeat', line);
    for (let turn = 0; turn < times; turn++) runBlock(run, body, newScope(scope));
  },
  for: runLoop,
  if(run, { condition, body, otherwise }, scope) {
    if (evaluate(run, condition, scope)) runBlock(run, body, scope);
    else if (otherwise) runBlock(run, otherwise, scope);
  },
  def(run, statement) {
    run.definitions[statement.name] = statement;
  },
  call: runDefinition,
  section(run, statement, scope) {
    /** @type {SectionPlan} */
    const plan = { layers: [], stars: [], from: null, density: 1, ease: { in: 0, out: 0 }, hand: null };
    run.section = plan;
    runBlock(run, statement.body, newScope(scope));
    run.section = null;
    addSection(run, statement, scope, plan);
  },
  play(run, { parts }, scope) {
    plan(run).layers.push(parts.map((part) => preparePart(run, part, scope)));
  },
  chart(run, statement, scope) {
    const { line } = statement;
    if (statement.bars) {
      plan(run).hand = { bars: statement.bars, line };
      return;
    }
    const { from, density } = statement;
    if (from !== 'none' && !(from in run.song.insts)) {
      fail(
        from in run.riffs
          ? `“${from}” is a riff, not an instrument. Try “chart ${run.riffs[from].instrument}”`
          : `There is no instrument called “${from}”`,
        line,
      );
    }
    plan(run).from = from;
    plan(run).density = density ? inRange(evaluate(run, density, scope), 0, 1, 'density', line) : 1;
  },
  ease(run, { side, value, line }, scope) {
    plan(run).ease[side] = inRange(evaluate(run, value, scope), 0, 64, 'ease', line) * run.beatsPerBar;
  },
  star(run, { first, last }, scope) {
    plan(run).stars.push(first && last ? [evaluate(run, first, scope), evaluate(run, last, scope)] : [1, Infinity]);
  },
};

/**
 * The section being run. runBlock() lets nothing that needs it run outside one.
 *
 * @param {Run} run
 */
const plan = (run) => /** @type {SectionPlan} */ (run.section);

/**
 * @param {Run} run
 * @param {Record<string, Expression>} options
 * @param {Scope} scope
 * @returns {Record<string, number>}
 */
function evaluateAll(run, options, scope) {
  return Object.fromEntries(Object.entries(options).map(([name, value]) => [name, evaluate(run, value, scope)]));
}

/**
 * @param {Run} run
 * @param {string} name
 * @param {number} line
 */
function expectInstrument(run, name, line) {
  return run.song.insts[name] ?? fail(`There is no instrument called “${name}”`, line);
}

/**
 * @param {Run} run
 * @param {StatementOf<'for'>} statement
 * @param {Scope} scope
 */
function runLoop(run, { name, from, to, body, line }, scope) {
  const first = evaluate(run, from, scope);
  const last = evaluate(run, to, scope);
  const change = first <= last ? 1 : -1;
  if (Math.abs(last - first) > LIMITS.loop) fail('This loop is too long', line);
  for (let value = first; change > 0 ? value <= last : value >= last; value += change) {
    if (value + change === value) fail('The numbers of this loop are too big to count with', line);
    const inner = newScope(scope);
    inner.variables[name] = value;
    runBlock(run, body, inner);
  }
}

/**
 * @param {Run} run
 * @param {StatementOf<'call'>} statement
 * @param {Scope} scope
 */
function runDefinition(run, { name, args, line }, scope) {
  const { parameters, body } = run.definitions[name] ?? fail(`Nothing called “${name}” is defined`, line);
  if (parameters.length !== args.length) {
    fail(`“${name}” takes ${parameters.length} value(s), not ${args.length}`, line);
  }
  const inner = newScope(run.globals);
  parameters.forEach((parameter, index) => {
    inner.variables[parameter] = evaluate(run, args[index], scope);
  });
  if (++run.callDepth > LIMITS.calls) fail(`“${name}” keeps calling itself`, line);
  runBlock(run, body, inner);
  run.callDepth--;
}

/**
 * @param {Run} run
 * @param {PlayPart} part
 * @param {Scope} scope
 * @returns {Part}
 */
function preparePart(run, { name, line, times, reversed = false, changes }, scope) {
  const part = {
    riff: run.riffs[name] ?? failWithoutRiff(run, name, line),
    line,
    up: 0,
    octaves: 0,
    volume: 1,
    speed: 1,
    reversed,
    times: Math.floor(inRange(times ? evaluate(run, times, scope) : 1, 1, 64, 'x', line)),
  };
  for (const [option, expression] of changes) {
    const value = evaluate(run, expression, scope);
    if (option === 'up') {
      part.up = value;
    } else if (option === 'oct') {
      part.octaves = value;
    } else if (option === 'vol') {
      part.volume = usableLevel(value, option, line);
    } else {
      const speed = inRange(value, 0.125, 8, option, line);
      part.speed *= option === 'fast' ? speed : 1 / speed;
    }
  }
  return part;
}

/**
 * @param {Run} run
 * @param {string} name
 * @param {number} line
 * @returns {never}
 */
function failWithoutRiff({ song, riffs }, name, line) {
  if (!(name in song.insts)) return fail(`There is no riff called “${name}”`, line);
  const riff = Object.keys(riffs).find((riff) => riffs[riff].instrument === name);
  const advice = riff ? `Try “play ${riff}”` : `Write a riff on ${name} first`;
  return fail(`“${name}” is an instrument, not a riff. ${advice}`, line);
}
