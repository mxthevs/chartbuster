// Songs people wrote or rolled must keep playing as they do now, whatever part of the language they use.
// If one of these fails, existing songs have changed. See docs/strum-versions.md before you touch the snapshot.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rolled, language } from '../../fingerprint.js';
import saved from './fingerprint.snapshot.json' with { type: 'json' };

test('1,500 rolled songs are written, play and chart exactly as before', () =>
  assert.deepEqual(rolled(), saved.rolled));

test('songs that use the rest of the language play and chart exactly as before', () =>
  assert.deepEqual(language(), saved.language));
