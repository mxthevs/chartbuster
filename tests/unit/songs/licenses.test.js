// Every built-in song needs a credit, because its license asks others to give one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SETLIST } from '../../../src/songs/setlist.js';
import { Strum } from '../../../strum-lang/src/strum.js';

test('every built-in song is credited in SONGS.md', () => {
  const credits = fs.readFileSync(path.join(import.meta.dirname, '..', '..', '..', 'SONGS.md'), 'utf8');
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

test('every song file says who to credit, and its license', () => {
  const root = path.join(import.meta.dirname, '..', '..', '..');
  const credits = fs.readFileSync(path.join(root, 'SONGS.md'), 'utf8');
  for (const { id } of SETLIST) {
    const [head] = fs.readFileSync(path.join(root, 'songs', `${id}.strum`), 'utf8').split('\nstrum 1\n');
    const [, title, artist] = /^\/\/ "(.+)" by (.+)$/m.exec(head) ?? [];
    assert.ok(credits.includes(`| ${title} | ${artist} |`), id);
    assert.match(head, /^\/\/ Copyright \(c\) \d{4} \S/m, id);
    assert.match(head, /^\/\/ SPDX-License-Identifier: CC-BY-4\.0$/m, id);
  }
});
