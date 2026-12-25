// How the calibrator works out a delay from taps, without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  distanceToBeat,
  isShaky,
  limitDelay,
  measureDelay,
  TapTest,
} from '../../../../src/screens/calibrator/measure.js';

const BEAT = 0.6;
/** Taps on these beats, `delay` ms late. */
const tapped = (beats, delay) => {
  const test = new TapTest();
  return { test, counted: beats.map((beat) => test.add(beat * BEAT + delay / 1000)) };
};
const beats = (from, to) => Array.from({ length: to - from }, (_, index) => from + index);

test('a steady player gets their delay back, early or late', () => {
  for (const delay of [-150, 0, 85, 350]) {
    const { ok, delay: measured, spread } = tapped(beats(4, 20), delay).test.measure();
    assert.deepEqual([ok, measured, spread], [true, delay, 0]);
  }
});

test('only the first tap on each of the sixteen beats after the warm-up counts', () => {
  const { test, counted } = tapped([3, 4, 4, 19, 20], 50);
  assert.deepEqual(counted, [false, true, false, true, false]);
  assert.equal(test.measure().errors.length, 2);
});

test('it needs eight taps that agree', () => {
  assert.equal(tapped(beats(4, 11), 50).test.measure().ok, false, 'seven');
  assert.equal(tapped(beats(4, 12), 50).test.measure().ok, true, 'eight');
  assert.equal(measureDelay([]).ok, false);
  assert.equal(measureDelay([0, 200, -90, 150, 300, -100, 80, 240, 20, 350]).ok, false, 'all over the place');
});

test('a stray tap does not move the result', () => {
  const { delay, errors } = measureDelay([40, 42, 39, 41, 300, 40, 38, 44, 41, 40]);
  assert.deepEqual([delay, errors.length], [40, 10]);
});

test('an uneven test is called shaky', () => {
  const even = measureDelay([50, 52, 48, 50, 51, 49, 50, 50]);
  const uneven = measureDelay([20, 80, 20, 80, 20, 80, 20, 80]);
  assert.equal(uneven.ok, true);
  assert.deepEqual([isShaky([even, even]), isShaky([even, uneven])], [false, true]);
  assert.deepEqual([isShaky([{ ...even, spread: 22 }]), isShaky([{ ...even, spread: 23 }])], [false, true]);
});

test('the try-out measures from the nearest beat, and never from one before the first', () => {
  assert.equal(distanceToBeat(2 * BEAT + 0.02), 20);
  assert.equal(distanceToBeat(2 * BEAT - 0.02), -20);
  assert.equal(distanceToBeat(-0.4), -400);
});

test('delays stay within what can be saved', () => {
  assert.deepEqual([limitDelay('audio', 999), limitDelay('video', 999)], [350, 300]);
  assert.deepEqual([limitDelay('audio', -999), limitDelay('video', -999), limitDelay('audio', 40)], [-150, -150, 40]);
});
