// The song editor.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { open, close } from '../../open.js';
import { SETLIST } from '../../../../src/songs/setlist.js';
after(close);

test('a tap on the strip plays the song as it is now, also right after typing', async () => {
  const song = (notes) => `inst g = guitar\nriff a on g { ${notes} }\nsection "s" { play a }`;
  const page = await open({ saved: { songs: [{ id: 'mine', src: song('1 2 3 4') }], at: SETLIST.length, level: 3 } });
  await page.click('#toedit');
  assert.match(await page.textContent('#msg'), /^4 notes/);
  // both at once, before the pause after which the editor checks by itself
  const heard = await page.evaluate((src) => {
    const code = document.getElementById('src');
    code.value = src;
    code.dispatchEvent(new Event('input'));
    document.getElementById('map').click();
    return [document.getElementById('msg').textContent, document.getElementById('listen').textContent];
  }, song('1 2'));
  assert.match(heard[0], /^2 notes/);
  assert.equal(heard[1], 'Stop');
  assert.deepEqual(page.errors, []);
});
