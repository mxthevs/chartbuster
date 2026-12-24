// The fonts come from the fonts folder, so playing needs no other website.
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { open, close } = require('./open.js');
after(close);

test('every font file loads, and nothing is fetched from the internet', async () => {
  const page = await open();
  await page.click('#toedit');
  await page.click('#leave');
  await page.click('#openset');
  const faces = await page.evaluate(async () => {
    const all = [...document.fonts];
    await Promise.allSettled(all.map((f) => f.load()));
    return all.map((f) => [f.family.replace(/["']/g, ''), f.weight, f.status]);
  });
  assert.deepEqual(
    faces.filter((f) => f[2] !== 'loaded'),
    [],
  );
  const weights = (family) => [...new Set(faces.filter((f) => f[0] === family).map((f) => f[1]))].sort();
  assert.deepEqual(
    [weights('Bowlby One'), weights('Barlow'), weights('JetBrains Mono')],
    [['400'], ['500', '600', '700'], ['400 700']],
  );
  assert.deepEqual(page.outside, []);
  assert.deepEqual(page.errors, []);
});
