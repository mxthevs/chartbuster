// The built-in songs are written in songs/, and the game loads them from a file that a script makes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { quote, songIn, writeSetlist } from '../../../scripts/write-setlist.js';
import { SETLIST } from '../../../src/songs/setlist.js';

const ROOT = path.join(import.meta.dirname, '..', '..', '..');

test('setlist.js is up to date with songs/', async () => {
  const saved = fs.readFileSync(path.join(ROOT, 'src', 'songs', 'setlist.js'), 'utf8');
  assert.ok(saved === (await writeSetlist()), 'Run "pnpm generate", and commit src/songs/setlist.js');
});

test('every song file is in the list', () => {
  const files = fs.readdirSync(path.join(ROOT, 'songs')).filter((name) => name.endsWith('.strum'));
  assert.deepEqual(files.sort(), SETLIST.map(({ id }) => `${id}.strum`).sort());
});

test('the comment above a song is left out, and nothing else', () => {
  const song = 'strum 1\n// mine\ntitle "strum 1"  \n\n';
  assert.equal(songIn(`// strum 1 is the version\n\n${song}`, 'a.strum'), song);
  assert.equal(songIn(song, 'a.strum'), song);
  assert.equal(songIn(`// Windows\n${song}`.replaceAll('\n', '\r\n'), 'a.strum'), song);
  assert.throws(() => songIn('title "No version"\n', 'a.strum'), /a\.strum needs a line with the version/);
});

test('any text survives being written as code', async () => {
  const text = 'a ` b \\ c \\n ${d} $ {e} \\` \\${f} “é”\n';
  const { default: back } = await import(`data:text/javascript,${encodeURIComponent(`export default ${quote(text)}`)}`);
  assert.equal(back, text);
});
