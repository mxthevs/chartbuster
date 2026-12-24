// The first song a newcomer tries is the one in the README, so it has to work.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Strum } = require('../game.js');

test('the song in the README compiles and has notes on every level', () => {
  const readme = fs.readFileSync(path.join(__dirname, '..', '..', 'README.md'), 'utf8');
  const source = /```\n(strum 1\n[\s\S]*?)```/.exec(readme)[1];
  const song = Strum.compile(source);
  Strum.LEVELS.forEach((level, i) => assert.ok(Strum.chart(song, i).length > 10, level.name));
});
