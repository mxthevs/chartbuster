// Key bindings: how keys are named, shown, swapped and repaired.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bindKey, defaultKeys, isBindable, keyLabel, keyName, repairKeys } from '../../../src/config/keys.js';

test('a key that is already in use swaps places', () => {
  const keys = defaultKeys();
  bindKey(keys, 3, 0, 's');
  assert.deepEqual(keys[3], ['s', 'a', 'j']);
  assert.match(bindKey(keys, 3, 0, 'Space'), /star power/);
});

test('keys saved by the first version still load', () => {
  assert.deepEqual(repairKeys(['q', 'w', 'e', 'Space']), {
    3: ['q', 'w', 'e'],
    5: ['a', 's', 'd', 'j', 'k'],
    star: 'Space',
  });
});

test('a new star power key swaps with the lane that had it', () => {
  const keys = defaultKeys();
  assert.equal(bindKey(keys, 'star', 0, 'a'), '');
  assert.deepEqual(keys, { 3: ['Space', 's', 'j'], 5: ['Space', 's', 'd', 'j', 'k'], star: 'a' });
});

test('an upgrade frees the lane that star power already used', () => {
  assert.deepEqual(repairKeys(['q', 'w', 'e', 'd']), {
    3: ['q', 'w', 'e'],
    5: ['a', 's', 'Space', 'j', 'k'],
    star: 'd',
  });
});

test('damaged bindings become the defaults', () => {
  const fine = defaultKeys();
  for (const damaged of [
    null,
    'abcd',
    {},
    { ...fine, 3: ['a', 'a', 'j'] },
    { ...fine, 5: ['a'] },
    { ...fine, star: 'a' },
    { ...fine, star: 'Escape' },
  ]) {
    assert.deepEqual(repairKeys(damaged), defaultKeys(), JSON.stringify(damaged));
  }
});

test('a key keeps its name with Shift and on other layouts', () => {
  assert.equal(keyName({ key: 'A', code: 'KeyA' }), 'a');
  assert.equal(keyName({ key: 'a', code: 'KeyQ' }), 'a', 'AZERTY');
  assert.equal(keyName({ key: 'ф', code: 'KeyA' }), 'a', 'Cyrillic');
  assert.equal(keyName({ key: '&', code: 'Digit1' }), '1');
  assert.equal(keyName({ key: ' ', code: 'Space' }), 'Space');
});

test('keys are shown the way people know them', () => {
  assert.deepEqual(['a', 'ArrowLeft', 'Semicolon', 'Numpad7', 'ShiftLeft', 'PageUp'].map(keyLabel), [
    'A',
    '←',
    ';',
    'Num 7',
    'Left Shift',
    'Page Up',
  ]);
});

test('keys that the page or the system needs cannot be bound', () => {
  for (const key of ['Escape', 'Tab', 'Enter', 'F5', 'MetaLeft', '']) assert.equal(isBindable(key), false, key);
  assert.equal(isBindable('Space'), true);
});
