// The language and the sound each list the instruments and the drums, so a new one needs both.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DRUM_SOUNDS } from '../../../src/audio/drums.js';
import { INSTRUMENT_KINDS } from '../../../src/audio/instruments.js';
import { DRUMS, KINDS } from '../../../strum-lang/src/music.js';

test('every instrument of the language has a sound', () => {
  assert.deepEqual(Object.keys(INSTRUMENT_KINDS).sort(), Object.keys(KINDS).sort());
});

test('every drum of the language has a sound', () => {
  assert.deepEqual(Object.keys(DRUM_SOUNDS).sort(), Object.keys(DRUMS).sort());
});
