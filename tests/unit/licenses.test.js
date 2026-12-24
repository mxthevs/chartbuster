// Every built-in song needs a credit, because its license asks others to give one.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Strum, SETLIST } = require('../game.js');

test('every built-in song is credited in SONGS.md', () => {
  const credits = fs.readFileSync(path.join(__dirname, '..', '..', 'SONGS.md'), 'utf8');
  const rows = [...credits.matchAll(/^\| (.+?) \| (.+?) \|$/gm)]
    .slice(1)
    .map((m) => [m[1], m[2].replace(', arranged for Chartbuster', '')]);
  assert.deepEqual(
    rows,
    SETLIST.map((s) => {
      const { title, artist } = Strum.compile(s.src);
      return [title, artist];
    }),
  );
});
