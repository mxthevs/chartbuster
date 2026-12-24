// Songs people wrote or rolled must keep playing as they do now, whatever part of the language they use.
// If one of these fails, existing songs have changed. See docs/strum-versions.md before you touch the snapshot.
const test = require('node:test');
const assert = require('node:assert/strict');
const { rolled, language } = require('../fingerprint.js');
const saved = require('./fingerprint.snapshot.json');

test('1,500 rolled songs are written, play and chart exactly as before', () =>
  assert.deepEqual(rolled(), saved.rolled));

test('songs that use the rest of the language play and chart exactly as before', () =>
  assert.deepEqual(language(), saved.language));
