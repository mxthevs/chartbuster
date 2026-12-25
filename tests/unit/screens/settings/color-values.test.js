// The arithmetic behind the colour picker.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hexToHsv, hsvToHex, parseHex } from '../../../../src/screens/settings/color-values.js';

const BLACK = { hue: 0, strength: 0, brightness: 0 };

test('typed colours', () => {
  assert.equal(parseHex(' FF00AA '), '#ff00aa');
  assert.equal(parseHex('#0af'), '#00aaff');
  for (const text of ['', '#', '12', '#1234', 'zebra', '#1234567']) assert.equal(parseHex(text), null, text);
});

test('a colour survives the way there and back', () => {
  for (let value = 0; value < 2 ** 24; value += 4099) {
    const hex = '#' + value.toString(16).padStart(6, '0');
    assert.equal(hsvToHex(hexToHsv(hex, BLACK)), hex);
  }
  assert.deepEqual(hexToHsv('#00ff00', BLACK), { hue: 120, strength: 1, brightness: 1 });
});

test('greys keep the hue, and black the strength too', () => {
  const before = { hue: 200, strength: 0.4, brightness: 1 };
  assert.deepEqual(hexToHsv('#ffffff', before), { hue: 200, strength: 0, brightness: 1 });
  assert.deepEqual(hexToHsv('#000000', before), { hue: 200, strength: 0.4, brightness: 0 });
});
