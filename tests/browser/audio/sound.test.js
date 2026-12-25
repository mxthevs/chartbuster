// Sound, rendered without speakers. This checks pitch and level; it cannot tell whether a song sounds good.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { OLD_SONGS } from '../../old-songs.js';
import { open, close } from '../open.js';
after(close);

// Adds window.__render(songId, sectionName, seconds, instrument?) to the page.
async function studio() {
  const page = await open();
  await page.evaluate((oldSongs) => {
    window.__songs = [...SETLIST, ...oldSongs];
    window.__render = async (id, name, seconds, only) => {
      const RATE = 44100;
      const song = Strum.compile(window.__songs.find((s) => s.id === id).src);
      const start = song.sections.find((s) => s.name === name).t;
      const events = song.events
        .filter((e) => e.t >= start && e.t < start + seconds && (!only || e.inst === only))
        .map((e) => ({ ...e, t: e.t - start }));
      const offline = new OfflineAudioContext(2, RATE * (seconds + 1), RATE);
      const insts = only ? { [only]: { ...song.insts[only], verb: 0 } } : song.insts;
      const band = new Band({ ...song, insts, events }, createStudio(offline));
      for (const e of events) band.play(e, e.t + 0.02);
      return { events, data: (await offline.startRendering()).getChannelData(0), RATE };
    };
  }, OLD_SONGS);
  return page;
}

test('long lead notes stay in tune from the first moment', async () => {
  const page = await studio();
  const off = await page.evaluate(async () => {
    const { events, data, RATE } = await __render('ember-and-crown', 'The Oath', 10, 'lead');
    const cents = (t, f) => {
      // pitch by autocorrelation around the expected note
      const i = Math.floor(t * RATE);
      const W = 900;
      let best = -1;
      let lag = 0;
      // stops short of twice the period, where any steady note also matches itself and would read as an octave down
      for (let L = Math.floor(RATE / f / 2.2); L < (RATE / f) * 1.8; L++) {
        let ab = 0;
        let aa = 0;
        let bb = 0;
        for (let k = 0; k < W; k++) {
          const u = data[i + k];
          const v = data[i + k + L];
          ab += u * v;
          aa += u * u;
          bb += v * v;
        }
        const r = ab / Math.sqrt(aa * bb + 1e-9);
        if (r > best + 0.02) {
          best = r;
          lag = L;
        }
      }
      return 1200 * Math.log2(RATE / lag / f);
    };
    return events
      .filter((e) => e.dur > 0.45 && e.notes.length === 1)
      .map((e) =>
        Math.max(
          ...[0.04, 0.08, 0.12, 0.16, 0.25, 0.35].map((s) =>
            Math.abs(cents(e.t + 0.02 + s, 440 * 2 ** ((e.notes[0] - 69) / 12))),
          ),
        ),
      );
  });
  assert.ok(off.length > 0);
  assert.ok(Math.max(...off) <= 60, `cents off: ${off.map(Math.round)}`);
});

for (const [id, section] of [
  ['ember-and-crown', 'The Oath'],
  ['ember-and-crown', 'Duel: Dragonfire'],
  ['layali-al-qamar', 'Moonfire Solo'],
  ['gravel-crown', 'Burn'],
  ['ode-to-joy', 'Everybody Sing'],
  ['mountain-king', 'They Have You'],
  ['canon-in-d', 'The Famous Part'],
  ['the-entertainer', 'Everybody Knows It'],
  ['rondo-alla-turca', 'Up and Down the Hill'],
  ['symphony-no-5', 'The Storm Breaks'],
  ['summer-presto', 'Cloudburst'],
  ['toccata-and-fugue', 'The Hammers'],
]) {
  test(`${id}, ${section}: audible and not clipping`, async () => {
    const page = await studio();
    const peak = await page.evaluate(
      async ([a, b]) => {
        const { data } = await __render(a, b, 6);
        let m = 0;
        for (const x of data) m = Math.max(m, Math.abs(x));
        return m;
      },
      [id, section],
    );
    assert.ok(peak > 0.1 && peak < 1, `peak ${peak}`);
  });
}

test('thunder is heard over the loudest music, without clipping', async () => {
  const page = await studio();
  const r = await page.evaluate(async () => {
    const RATE = 44100;
    const song = Strum.compile(window.__songs.find((s) => s.id === 'mountain-king').src);
    const start = song.sections.find((s) => s.name === 'They Have You').t;
    const events = song.events.filter((e) => e.t >= start && e.t < start + 3).map((e) => ({ ...e, t: e.t - start }));
    const render = async (music, big) => {
      const offline = new OfflineAudioContext(2, RATE * 3, RATE);
      const band = new Band({ ...song, events: music ? events : [] }, createStudio(offline));
      if (music) for (const e of events) band.play(e, e.t + 0.02);
      if (big !== undefined) band.thunder(big);
      const d = (await offline.startRendering()).getChannelData(0);
      const level = (a, b) => {
        let q = 0;
        for (let i = (a * RATE) | 0; i < b * RATE; i++) q += d[i] * d[i];
        return 10 * Math.log10(q / ((b - a) * RATE) + 1e-9);
      };
      let peak = 0;
      for (const x of d) peak = Math.max(peak, Math.abs(x));
      return { peak, start: level(0, 0.3), middle: level(0.5, 1), end: level(2.9, 3) };
    };
    return {
      music: await render(true),
      small: await render(false, false),
      big: await render(false, true),
      bigMix: await render(true, true),
      smallMix: await render(true, false),
    };
  });
  for (const k of ['small', 'big', 'bigMix', 'smallMix']) assert.ok(r[k].peak < 1, `${k} peak ${r[k].peak}`);
  assert.ok(r.big.start > r.music.start - 8, JSON.stringify(r));
  assert.ok(r.big.middle > r.small.middle + 3, 'star power rolls for longer');
  assert.ok(r.big.end < -45, 'and then it is over');
  if (process.env.SHOW) console.log(JSON.stringify(r, (k, v) => (typeof v === 'number' ? +v.toFixed(2) : v), 1));
});

test('star power over a loud solo never clips', async () => {
  const page = await studio();
  const peaks = await page.evaluate(async () => {
    const RATE = 44100;
    const song = Strum.compile(window.__songs.find((s) => s.id === 'iron-weather').src);
    const start = song.sections.find((s) => s.name === 'Solo').t;
    const events = song.events.filter((e) => e.t >= start && e.t < start + 1).map((e) => ({ ...e, t: e.t - start }));
    const peaks = [];
    // thunder is a little different each time
    for (let i = 0; i < 12; i++) {
      const offline = new OfflineAudioContext(2, RATE, RATE);
      const band = new Band({ ...song, events }, createStudio(offline));
      for (const e of events) band.play(e, e.t + 0.02);
      band.thunder(true);
      const sound = await offline.startRendering();
      for (const channel of [0, 1]) {
        peaks.push(sound.getChannelData(channel).reduce((peak, x) => Math.max(peak, Math.abs(x)), 0));
      }
    }
    return peaks;
  });
  assert.ok(Math.max(...peaks) < 1, `peaks ${peaks}`);
  assert.ok(Math.min(...peaks) > 0.5, `peaks ${peaks}`);
});
