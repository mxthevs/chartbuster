// A pretend player with a known delay goes through both timing tests. Takes about 35 seconds: it runs in real time.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { open, close } from '../../open.js';
after(close);

// Taps `delay` ms after each true beat, with a little unevenness.
const player = (page, delay) =>
  page.evaluate(
    (delay) =>
      new Promise((done) => {
        const c = __t.calib;
        const phase = c.phase;
        let k = 0;
        const tick = () => {
          if (c.phase !== phase || k >= 20) return done();
          const t = c.now();
          const due = k * 0.6 + delay / 1000 + Math.sin(k * 2.4) * 0.014;
          if (t >= due) {
            k++;
            c.tap(performance.now() - (t - due) * 1000);
          }
          setTimeout(tick, 3);
        };
        tick();
      }),
    delay,
  );
const leaves = (page, phase) => page.waitForFunction((p) => __t.calib.phase !== p, phase, { timeout: 20000 });

test('it counts down, then measures sound and picture', async () => {
  const page = await open();
  await page.click('#openset');
  await page.click('[data-p=timing]');
  await page.click('#cal');
  await page.evaluate(() => {
    const tok = Band.prototype.tok;
    window.__toks = [];
    Band.prototype.tok = function (t) {
      __toks.push(t);
      return tok.call(this, t);
    };
  });
  await page.click('[data-a=runSound]');
  assert.deepEqual(await page.evaluate(() => __toks.splice(0)), [-3, -2, -1], 'one tok for each number');
  const seen = new Set();
  for (const end = Date.now() + 2700; Date.now() < end;) {
    seen.add((await page.textContent('.cnum')).trim());
    await page.waitForTimeout(40);
  }
  for (const n of ['3', '2', '1']) assert.ok(seen.has(n), `countdown showed ${[...seen]}`);
  await player(page, 85);
  await leaves(page, 'sound');
  const sound = await page.evaluate(() => __t.calib.audio);
  assert.ok(Math.abs(sound - 85) <= 12, `sound ${sound}, should be 85`);
  await page.waitForTimeout(800); // buttons ignore the last stray taps for a moment
  await page.click('[data-a=runPicture]');
  assert.equal(
    await page.evaluate(() => __toks.filter((t) => t < -0.9).length),
    3,
    'and silence once the notes arrive',
  );
  await page.waitForTimeout(500);
  await player(page, 30);
  await leaves(page, 'picture');
  const picture = await page.evaluate(() => __t.calib.video);
  assert.ok(Math.abs(picture - 30) <= 12, `picture ${picture}, should be 30`);
  await page.waitForTimeout(800);
  await page.click('[data-a=save]');
  assert.deepEqual(await page.evaluate(() => [__t.DB.set.offset, __t.DB.set.video]), [sound, picture]);
  assert.deepEqual(page.errors, []);
});

test('uneven or missing taps are refused, one stray tap is ignored', async () => {
  const page = await open();
  const r = await page.evaluate(() => [
    measureDelay([0, 200, -90, 150, 300, -100, 80, 240, 20, 350]).ok,
    measureDelay([]).ok,
    measureDelay([40, 42, 39, 41, 300, 40, 38, 44, 41, 40]).delay,
  ]);
  assert.deepEqual(r, [false, false, 40]);
});

test('a failed test by ear keeps the amplifier behind it, also after a test by eye', async () => {
  const page = await open();
  await page.click('#openset');
  await page.click('[data-p=timing]');
  await page.click('#cal');
  const middle = () =>
    page.evaluate(async () => {
      // the canvas is drawn after the page is laid out
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      const { canvas } = __t.calib.g;
      const { width, height } = canvas;
      const size = Math.min(width * 0.7, height * 0.86, 300 * Math.min(2, devicePixelRatio));
      return [...__t.calib.g.getImageData(width / 2, height / 2 + size * 0.1, 1, 1).data];
    });
  const amplifier = await middle();
  await page.evaluate(() => {
    __t.calib.measured = { picture: measureDelay([]) };
    __t.calib.runTest('sound');
    __t.calib.finish('sound');
  });
  assert.equal(await page.textContent('#calh'), 'Not enough taps');
  assert.deepEqual(await middle(), amplifier);
  assert.deepEqual(page.errors, []);
});
