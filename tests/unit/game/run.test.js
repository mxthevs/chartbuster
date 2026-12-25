// The rules of play, without a browser: what taps and time do to the score, the streak, the crowd and star power.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Run } from '../../../src/game/run.js';
import { fullScore, multiplier, summarize } from '../../../src/game/scoring.js';

/**
 * Starts a play of these notes: [time, lane, length, star phrase]. It writes
 * down what sound and effects are told.
 */
function play(notes, options = {}) {
  const told = [];
  const recorder = (names) => Object.fromEntries(names.map((name) => [name, (...args) => told.push([name, ...args])]));
  const section = (name, t) => ({ name, t, spb: 0.5, lead: 'guitar' });
  const run = new Run({
    song: { length: 60, beats: [], sections: [section('A', 0), section('B', 30)] },
    notes: notes.map(([t, lane = 0, len = 0, star = -1]) => ({ t, lane, len, star, b: 0, beats: len * 2, sec: 0 })),
    options: { bot: false, fail: false, ...options },
    sound: recorder(['duck', 'clank', 'swell', 'thunder', 'stop']),
    effects: recorder(['hit', 'stray', 'phrase', 'power']),
  });
  const heard = (name) => told.filter(([what]) => what === name).map(([, ...args]) => args);
  return { run, heard };
}
const every = (count, gap = 1) => Array.from({ length: count }, (_, i) => [1 + i * gap]);
const tapAll = (run) => {
  for (const { t, lane } of run.notes) {
    run.advance(t, 0);
    run.tap(lane, t);
  }
};

test('a tap hits within a tenth of a second, and says if it was early or late', () => {
  const { run, heard } = play([[1], [2], [3], [4], [5]]);
  run.tap(0, 1.03);
  run.tap(0, 1.95);
  run.tap(0, 3.09);
  assert.deepEqual([run.hits, run.sharp], [3, 1]);
  assert.deepEqual(
    heard('hit').map(([, kind]) => kind),
    ['sharp', 'early', 'late'],
  );
  run.tap(0, 4.11);
  run.tap(1, 5);
  assert.equal(run.hits, 3, 'too late, and the wrong lane');
  assert.deepEqual(run.strays, { early: 0, late: 1, none: 1 });
});

test('the multiplier grows with every ten notes, up to 4, and star power doubles it', () => {
  assert.deepEqual(
    [0, 9, 10, 29, 30, 500].map((streak) => multiplier(streak)),
    [1, 1, 2, 3, 4, 4],
  );
  assert.equal(multiplier(30, true), 8);
});

test('hitting everything scores what fullScore() says', () => {
  const { run } = play(every(45));
  tapAll(run);
  assert.equal(run.score, fullScore(run.notes));
  const { stars, hits, total, best } = summarize(run, 1);
  assert.deepEqual([stars, hits, total, best], [5, 45, 45, 45]);
});

test('a missed note breaks the streak, mutes the lead and loses its star phrase', () => {
  const { run, heard } = play([[1], [2, 0, 0, 0], [3, 0, 0, 0]]);
  run.tap(0, 1);
  run.advance(2.05, 0);
  assert.equal(run.streak, 1, 'it can still be hit');
  run.advance(2.2, 0);
  assert.deepEqual([run.streak, run.notes[1].result], [0, 'missed']);
  assert.deepEqual(heard('duck').at(-1), ['guitar', true]);
  run.tap(0, 3);
  assert.deepEqual([run.star, heard('phrase').length], [0, 0]);
  assert.deepEqual(heard('duck').at(-1), [null, false], 'the next hit brings the lead back');
});

test('a hold scores while it lasts, and can be picked up again', () => {
  const { run } = play([[1, 0, 4]]);
  run.tap(0, 1);
  run.advance(2, 0);
  assert.equal(run.score, 50 + 2 * 25, 'two beats');
  run.release(0, 2);
  run.advance(3, 0);
  assert.equal(run.score, 100, 'nothing while it is dropped');
  run.tap(0, 3);
  run.advance(6, 0);
  assert.equal(run.score, 100 + 4 * 25, 'four more beats');
  assert.deepEqual([run.hits, run.holds[0]], [1, null]);
});

test('letting go just before the end of a hold is fine', () => {
  const { run } = play([[1, 0, 2]]);
  run.tap(0, 1);
  run.release(0, 2.9);
  run.advance(3, 0);
  assert.equal(run.score, 50 + 4 * 25);
});

test('two star phrases are enough for star power, and it runs out after a while', () => {
  const { run, heard } = play([[1, 0, 0, 0], [2, 0, 0, 1], [3]]);
  run.tap(0, 1);
  run.startPower();
  assert.equal(run.powered, false, 'one is not');
  run.tap(0, 2);
  assert.deepEqual(heard('phrase'), [[false], [true]]);
  run.startPower();
  assert.deepEqual([run.powered, run.multiplier], [true, 2]);
  run.advance(9.9, 7.9);
  assert.equal(run.powered, true);
  run.advance(10.1, 0.2);
  assert.deepEqual([run.powered, run.star], [false, 0], 'half of it lasts 16 beats');
});

test('the crowd ends a bad run only if the player wants that', () => {
  for (const fail of [true, false]) {
    const { run, heard } = play(every(40, 0.5), { fail });
    for (let t = 0; t < 25 && !run.failed; t += 0.1) run.advance(t, 0.1);
    assert.equal(run.crowd, 0);
    assert.deepEqual([run.failed, heard('stop').length], [fail, fail ? 1 : 0]);
    if (fail) assert.equal(summarize(run, 0.3).stars, 0);
  }
});

test('autoplay hits every note and uses star power', () => {
  const { run, heard } = play([[1, 0, 0, 0], [2, 1, 0, 1], [3], [4]], { bot: true, fail: true });
  for (let t = 0; t < 5; t += 0.016) run.advance(t, 0.016);
  assert.deepEqual([run.hits, run.bestStreak, heard('power').length], [4, 4, 1]);
  assert.equal(summarize(run, 1).bot, true);
});
