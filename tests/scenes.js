// The scenes that screenshots.js takes pictures of. They use the game only as a player would, through the page,
// so they work on any version of it, however its code is arranged.
// Each scene: name, saved (what the browser remembers from earlier visits) and run, which takes the pictures.
import { SETLIST } from '../src/songs/setlist.js';

const HEAD = 'title "Test"\nartist "Nobody"\ncolor "#0f5c8a"\ninst g = guitar\n';
const SHORT = `${HEAD}bpm 150\nriff a on g { 1 2 3 4 | 5 ~ ~ . }\nsection "First" { play a }\nsection "Second <b>" { play a up 1 }`;
const withSong = (src, more) => ({ songs: [{ id: 'test', src }], at: SETLIST.length, ...more });
const playing = (at, level, set) => ({ at, level, set: { bot: true, ...set } });

const start = async ({ click, advance }, ms) => {
  await click('#go');
  await advance(ms);
};
const openSettings = async ({ click }, page) => {
  await click('#openset');
  await click(`[data-p=${page}]`);
};
const leaveSettings = async ({ page, click }) => {
  while (await page.isVisible('#settings')) await click('#setback');
};

const menu = [
  ...Array.from({ length: SETLIST.length }, (_, at) => ({
    name: `menu, song ${at + 1}`,
    saved: { at, level: at % 4, best: at ? {} : { [SETLIST[0].id]: { 0: { score: 12345, stars: 3 } } } },
    run: (g) => g.shot(),
  })),
  { name: 'menu, song with a mistake', saved: withSong(HEAD + 'riff a on g { 1 q }'), run: (g) => g.shot() },
  { name: 'menu, song from the future', saved: withSong('strum 99\ntitle "Future"'), run: (g) => g.shot() },
];

const play = [
  {
    name: 'play, three lanes',
    saved: playing(0, 1),
    async run(g) {
      await start(g, 9000);
      await g.shot('early');
      await g.advance(20000);
      await g.shot('later');
    },
  },
  {
    name: 'play, five lanes',
    saved: playing(2, 3),
    async run(g) {
      await start(g, 12000);
      await g.shot('early');
      await g.advance(12000);
      await g.shot('later');
    },
  },
  {
    name: 'play, star power',
    saved: playing(3, 3), // the song that gets it first
    async run(g) {
      const on = async () => (await g.page.textContent('#streak')) === 'Star power on';
      await start(g, 5000);
      for (let i = 0; i < 100 && !(await on()); i++) await g.advance(500);
      if (!(await on())) throw new Error('star power never came on');
      await g.shot('just on');
      await g.advance(3000);
      await g.shot('later');
    },
  },
  {
    name: 'play, missing notes',
    saved: { at: 0, level: 2 },
    async run(g) {
      await start(g, 6000);
      await g.page.keyboard.down('a');
      await g.page.keyboard.down('k');
      await g.shot('two keys held');
      await g.page.keyboard.up('a');
      await g.page.keyboard.up('k');
      await g.advance(3000);
      await g.shot('later');
    },
  },
  {
    name: 'play, booed off',
    saved: { at: 0, level: 3, set: { fail: true } },
    async run(g) {
      await start(g, 40000);
      await g.shot();
    },
  },
  {
    name: 'play, paused',
    saved: playing(1, 0),
    async run(g) {
      await start(g, 8000);
      await g.click('#pause');
      await g.shot();
      await g.click('#resume');
      await g.advance(700);
      await g.shot('counting down');
    },
  },
  {
    name: 'results',
    saved: withSong(SHORT, { level: 3 }),
    async run(g) {
      await start(g, 14000);
      await g.shot();
    },
  },
  {
    name: 'results, autoplay',
    saved: withSong(SHORT, { level: 3, set: { bot: true } }),
    async run(g) {
      await start(g, 14000);
      await g.shot();
    },
  },
];

const looks = [0, 1, 2, 3, 4].map((look) => ({
  name: `ready-made look ${look + 1}`,
  saved: playing(4, 1),
  async run(g) {
    await openSettings(g, 'ready');
    await g.click(`[data-do=use][data-i="${look}"]`);
    await g.shot('settings');
    await leaveSettings(g);
    await start(g, 26000);
    await g.shot('three lanes');
    await g.click('#pause');
    await g.click('#quit');
    await g.click('#level [data-i="3"]');
    await start(g, 26000);
    await g.shot('five lanes');
  },
}));

const settings = [
  {
    name: 'settings',
    async run(g) {
      await g.click('#openset');
      await g.shot();
    },
  },
  ...['play', 'timing', 'keys', 'ready', 'lanes', 'notes', 'neck', 'background', 'labels', 'file', 'spec'].map(
    (name) => ({
      name: `settings, ${name}`,
      async run(g) {
        await openSettings(g, name);
        await g.shot();
        const scrolled = await g.page.evaluate(() => {
          const p = document.querySelector('#panel');
          p.scrollTop = 1e6;
          return p.scrollTop > 0;
        });
        if (scrolled) await g.shot('scrolled down');
      },
    }),
  ),
  {
    name: 'settings, colour picker',
    async run(g) {
      await openSettings(g, 'lanes');
      await g.click('.ink >> nth=1');
      await g.shot();
    },
  },
  {
    name: 'settings, waiting for a key',
    async run(g) {
      await openSettings(g, 'keys');
      await g.click('#k-5-2');
      await g.shot();
      await g.page.keyboard.press('a');
      await g.shot('after a swap');
    },
  },
  {
    name: 'settings, config with a mistake',
    async run(g) {
      await openSettings(g, 'file');
      await g.page.fill('#ftext', '{\n"chartbuster": 1,\n"look": { "notes": { "size": 9 } }\n}');
      await g.shot();
    },
  },
];

const editor = [
  {
    name: 'editor',
    saved: { at: 4, level: 3 },
    async run(g) {
      await g.click('#toedit');
      await g.shot();
      await g.click('#guide');
      await g.shot('guide');
      await g.click('#cguide');
      await g.click('#menu2');
      await g.shot('song menu');
      await g.click('#csong');
      await g.click('#listen');
      await g.advance(3000);
      await g.shot('listening');
    },
  },
  {
    name: 'editor, mistake',
    saved: withSong(SHORT.replace('5 ~', 'q ~')),
    async run(g) {
      await g.click('#toedit');
      await g.shot();
    },
  },
];

/**
 * Taps along with one of the two tests, `late` ms after each beat, or stays
 * quiet.
 */
const tapAlong = async (g, late) => {
  await g.advance(3120 + 2400 + late); // the countdown, then four beats to listen to
  for (let i = 0; i < 16; i++) {
    if (late != null) await g.page.keyboard.press('x');
    await g.advance(600);
  }
  await g.advance(900);
};
const calibrator = [
  {
    name: 'calibrator',
    async run(g) {
      await openSettings(g, 'timing');
      await g.click('#cal');
      await g.shot('by ear');
      await g.click('[data-a=runSound]');
      await g.advance(1500);
      await g.shot('counting down');
      await g.advance(5000);
      await g.page.keyboard.press('x');
      await g.shot('a tap');
      await g.advance(12000);
      await g.shot('not enough taps');
      await g.click('[data-a=runSound]');
      await tapAlong(g, 40);
      await g.shot('by eye');
      await g.click('[data-a=runPicture]');
      await g.advance(5000);
      await g.shot('notes');
      await g.advance(12000);
      await g.click('[data-a=runPicture]');
      await tapAlong(g, 60);
      await g.shot('result');
      await g.click('[data-a=runCheck]');
      await g.advance(4000);
      await g.page.keyboard.press('x');
      await g.shot('trying it out');
    },
  },
];

export const scenes = [...menu, ...play, ...looks, ...settings, ...editor, ...calibrator];
