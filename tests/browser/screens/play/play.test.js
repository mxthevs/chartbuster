// Playing: taps, scoring rules, and leaving the stage.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { SETLIST } from '../../../../src/songs/setlist.js';
import { open, close } from '../../open.js';
after(close);

test('taps on a phone-sized screen hit every note', async () => {
  const page = await open({
    viewport: { width: 390, height: 780 },
    hasTouch: true,
    isMobile: true,
    saved: { at: SETLIST.findIndex((s) => s.id === 'symphony-no-5'), level: 3 },
  });
  await page.tap('#go');
  const result = await page.evaluate(
    () =>
      new Promise((done) => {
        const s = __t.stage;
        const { notes } = s.run;
        const { height } = s.highway.view;
        const seen = new Set();
        let id = 10;
        const frame = () => {
          const t = s.time();
          notes.forEach((n, i) => {
            if (seen.has(i) || n.t > t + 0.008) return;
            seen.add(i);
            const at = {
              pointerId: id++,
              pointerType: 'touch',
              clientX: laneX(s.highway.view, n.lane),
              clientY: height * 0.9,
              bubbles: true,
              cancelable: true,
            };
            s.canvas.dispatchEvent(new PointerEvent('pointerdown', at));
            setTimeout(() => s.canvas.dispatchEvent(new PointerEvent('pointerup', at)), Math.max(50, n.len * 1000));
          });
          if (t < 12) return requestAnimationFrame(frame);
          done({
            due: notes.filter((n) => n.t < s.time() - 0.11).length,
            missed: notes.filter((n) => n.result === 'missed').length,
          });
        };
        frame();
      }),
  );
  assert.ok(result.due > 20, `only ${result.due} notes were due`);
  assert.equal(result.missed, 0);
  assert.deepEqual(page.errors, []);
});

/**
 * Starts a song and stops its clock. From then on, `__stage.tap(time, lane)`
 * moves the time and taps, on the notes given to `__stage.play(notes)`.
 */
const takeOver = (page) =>
  page.evaluate(() => {
    const s = __t.stage;
    let now = 0;
    document.getElementById('go').click();
    cancelAnimationFrame(s.frame);
    s.time = () => now;
    window.__stage = {
      play: (notes) =>
        s.run.rewind(notes.map((note) => ({ b: 0, lane: 0, len: 0, beats: 0, sec: 0, star: -1, ...note }))),
      moveTo: (time) => (now = time),
      tap(time, lane) {
        now = time;
        s.run.advance(time, 0);
        s.tap(lane, 0);
      },
    };
  });

test('the rules for early, late, stray and double taps', async () => {
  const page = await open();
  await takeOver(page);
  const r = await page.evaluate(() => {
    const s = __t.stage;
    const { play, tap, moveTo } = __stage;
    const { run, highway } = s;
    const out = {};
    let scratches = 0;
    s.band.clank = () => scratches++;
    const state = () => ({
      hits: run.hits,
      extra: { ...run.strays },
      scratches,
      says: highway.effects.words.at(-1)?.text,
    });
    play([{ t: 2 }, { t: 4, lane: 1 }, { t: 6, lane: 2, len: 1.5 }, { t: 9 }, { t: 9.176 }]);
    tap(1.85, 0);
    out.early = state();
    tap(2, 0);
    tap(2.035, 0);
    out.doublePress = state();
    tap(4.15, 1);
    out.late = state();
    tap(5, 2);
    out.none = state();
    for (let i = 1; i < 6; i++) tap(5 + i * 0.1, 2);
    out.flurry = state();
    tap(6, 2);
    moveTo(6.02);
    s.release(2);
    tap(6.035, 2);
    out.holdKept = !run.holds[2].dropped;
    const before = run.hits;
    tap(9, 0);
    tap(9.176, 0);
    out.fastRepeat = run.hits - before;
    return out;
  });
  assert.match(r.early.says, /early/i);
  assert.deepEqual([r.early.hits, r.early.extra.early], [0, 1]);
  assert.deepEqual(
    [r.doublePress.hits, r.doublePress.scratches],
    [1, r.early.scratches],
    'a double press costs nothing',
  );
  assert.match(r.late.says, /late/i);
  assert.match(r.none.says, /no note/i);
  assert.equal(r.flurry.extra.none, 6);
  assert.equal(r.flurry.scratches, r.none.scratches, 'a flurry scratches once');
  assert.ok(r.holdKept);
  assert.equal(r.fastRepeat, 2);
});

test('leaving from pause is silent at once', async () => {
  const page = await open();
  await page.evaluate(() => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (to, ...rest) {
      if (to === this.context.destination) {
        window.__ear ||= this.context.createAnalyser();
        connect.call(this, window.__ear);
      }
      return connect.call(this, to, ...rest);
    };
    window.__loud = () => {
      const d = new Float32Array(__ear.fftSize);
      __ear.getFloatTimeDomainData(d);
      return Math.max(...d.map(Math.abs));
    };
  });
  await page.click('#go');
  await page.waitForFunction(() => window.__ear && __loud() > 0.02, null, { timeout: 15000 });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.click('#quit');
  await page.waitForTimeout(100);
  const loudest = await page.evaluate(async () => {
    let m = 0;
    for (let i = 0; i < 25; i++) {
      m = Math.max(m, __loud());
      await new Promise((r) => setTimeout(r, 15));
    }
    return m;
  });
  assert.ok(loudest < 0.001, `peak ${loudest}`);
});

test('thunder: a crack for a finished star phrase, a long roll for star power', async () => {
  const page = await open();
  await takeOver(page);
  const r = await page.evaluate(() => {
    const s = __t.stage;
    const { play, tap } = __stage;
    const heard = [];
    const { thunder } = s.band;
    s.band.thunder = function (big) {
      heard.push(big);
      return thunder.call(this, big);
    };
    play([2, 3, 4, 5].map((t, i) => ({ t, star: i >> 1 })));
    for (const t of [2, 3, 4, 5]) tap(t, 0);
    const phrases = heard.splice(0);
    s.startPower();
    s.startPower();
    return { phrases, power: heard };
  });
  assert.deepEqual(r, { phrases: [false, false], power: [true] });
  assert.deepEqual(page.errors, []);
});
