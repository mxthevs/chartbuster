// The first song a newcomer tries is the one in the README, so it has to work.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Strum } from '../../strum-lang/src/strum.js';

test('the song in the README compiles and has notes on every level', () => {
  const readme = fs.readFileSync(path.join(import.meta.dirname, '..', '..', 'README.md'), 'utf8');
  const source = /```\n(strum 1\n[\s\S]*?)```/.exec(readme)[1];
  const song = Strum.compile(source);
  Strum.LEVELS.forEach((level, i) => assert.ok(Strum.chart(song, i).length > 10, level.name));
});
