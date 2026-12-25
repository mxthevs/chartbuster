// "Written riffs: gen" in strum-lang/docs/specification.md is enough to write the same riffs. This file is written
// from that text, step by step, and not from the code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeRiff } from '../../../strum-lang/src/melody.js';
import { Strum } from '../../../strum-lang/src/strum.js';

/** @param {number} step From 0. */
function strength(step, steps) {
  if (step === 0) return 1;
  if (step / steps === 1 / 2) return 0.8;
  if (Number.isInteger((step * 4) / steps)) return 0.55;
  return Number.isInteger((step * 8) / steps) ? 0.2 : 0;
}

function melodyBars({ steps, density, low, high, leap, hold }, draw) {
  const chance = (n) => draw() < n;
  const inRange = (degree) => Math.min(high, Math.max(low, degree));
  let degree = inRange(1);
  const move = (strong) => {
    degree += Math.round((draw() * 2 - 1) * leap);
    if (degree > high) degree = high - 1;
    if (degree < low) degree = low + 1;
    degree = inRange(degree);
    if (!strong || !chance(0.6)) return;
    const near = [1, 3, 5, 8, 10, 12].filter((one) => one === inRange(one));
    const distance = Math.min(...near.map((one) => Math.abs(one - degree)));
    degree = near.find((one) => Math.abs(one - degree) === distance) ?? degree;
  };
  const write = (step, before = '.') => {
    const strong = strength(step, steps) > 0.7;
    if (chance(density * (0.65 + strength(step, steps) * 0.6))) {
      move(strong);
      return `${degree}${strong ? '!' : ''}`;
    }
    return before !== '.' && chance(hold) ? '~' : '.';
  };
  return (home) => {
    const written = home ? Math.ceil(steps * 0.75) : steps;
    const bar = [];
    while (bar.length < written) bar.push(write(bar.length, bar.at(-1)));
    if (written < steps) bar.push(`${inRange(1) === 1 ? 1 : degree}`);
    while (bar.length < steps) bar.push('~');
    return bar.join(' ');
  };
}

function drumBars({ steps, density }, draw) {
  const chance = (n) => draw() < n;
  const bassDrum = (step, quarter) => step === 0 || (quarter === 3 && chance(0.5)) || chance(density * 0.3);
  return () =>
    Array.from({ length: steps }, (_, step) => {
      const quarter = (step * 4) / steps + 1;
      let hits = '';
      if (quarter === 2 || quarter === 4) hits = 's';
      else if (bassDrum(step, quarter)) hits = 'k';
      if (chance(density + strength(step, steps) * 0.5)) hits += 'h';
      return hits || '.';
    }).join(' ');
}

function byTheDocument(options, kind, sequence) {
  const { floor, max } = Math;
  const { bars = 4, steps = 8, density = 0.65, low = 1, high = 8, leap = 2, hold = 0.4, seed } = options;
  const lowest = floor(low);
  const style = {
    steps: floor(steps),
    density,
    low: lowest,
    high: max(lowest, floor(high)),
    leap: max(1, floor(leap)),
  };
  const draw = seed === undefined ? sequence : Strum.rng(seed);
  const write = (kind === 'drums' ? drumBars : melodyBars)({ ...style, hold }, draw);
  const [a, b] = [write(false), write(false)];
  return Array.from({ length: floor(bars) }, (_, index) => {
    const number = index + 1;
    if (number === floor(bars) && number > 1) return write(true);
    if (number % 4 === 0) return write(false);
    return number % 2 ? a : b;
  });
}

/** Writes the result of the language in the same way. */
const asText = (bars) => {
  const stepText = (step) => {
    if (step.rest) return '.';
    if (step.tie) return '~';
    return step.choices[0].map(({ degree, drum }) => drum ?? degree).join('') + (step.accent ? '!' : '');
  };
  return bars.map((bar) => bar.map(stepText).join(' '));
};

test('gen writes what the document says', () => {
  const RANGES = { bars: [1, 13], steps: [1, 32], density: [0, 1], low: [-14, 30], high: [-14, 30], leap: [0, 9] };
  for (let song = 1; song <= 3000; song++) {
    const random = Strum.rng(song);
    const options = {};
    for (const [name, [from, to]] of Object.entries({ ...RANGES, hold: [0, 1], seed: [0, 99] })) {
      if (random() < 0.5) options[name] = from + random() * (to - from);
    }
    // steps that quarters fall on are the interesting ones
    if (song % 3 === 0) options.steps = 16;
    for (const kind of ['guitar', 'drums']) {
      const [ours, theirs] = [Strum.rng(song), Strum.rng(song)];
      const what = `${kind} ${JSON.stringify(options)}`;
      assert.deepEqual(asText(writeRiff(options, kind, 1, theirs)), byTheDocument(options, kind, ours), what);
      assert.equal(theirs(), ours(), `another count of random numbers: ${what}`);
    }
  }
});
