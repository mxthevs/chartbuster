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

test('every line has its number beside it, and the one with a mistake is marked', async () => {
  const lines = ['inst g = guitar', ...Array(120).fill('// more'), 'riff a on g { 1 q }', 'section "s" { play a }'];
  const page = await open({ saved: { songs: [{ id: 'mine', src: lines.join('\n') }], at: SETLIST.length } });
  await page.click('#toedit');
  assert.match(await page.textContent('#msg'), /^Line 122\./);
  await page.click('#msg'); // scrolls to the mistake
  await page.waitForFunction(() => document.getElementById('src').scrollTop > 0);
  const [numbers, marked, code, scrolled] = await page.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    const [number, bad] = ['#code .numbers b', '#painted .bad'].map((name) => document.querySelector(name));
    const middle = (element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return (top + bottom) / 2;
    };
    const { top, bottom } = document.getElementById('code').getBoundingClientRect();
    const inView = middle(number) > top && middle(number) < bottom;
    return [document.querySelector('.numbers').textContent, number.textContent, middle(bad) - middle(number), inView];
  });
  assert.equal(numbers, lines.map((_, index) => index + 1).join('\n'));
  assert.equal(marked, '122');
  assert.ok(Math.abs(code) < 2, `${code} pixels apart`);
  assert.ok(scrolled);
  await page.fill('#src', 'inst g = guitar\nriff a on g { 1 }\nsection "s" { play a }');
  assert.equal(await page.textContent('.numbers'), '1\n2\n3');
  assert.equal(await page.locator('.numbers b').count(), 0);
  assert.deepEqual(page.errors, []);
});
