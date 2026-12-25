// The settings page, config files, colour picker and saved data.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { open, close } from '../../open.js';
import { SETLIST } from '../../../../src/songs/setlist.js';
after(close);
const settings = async (tab, options) => {
  const page = await open(options);
  await page.click('#openset');
  await page.click(`[data-p=${tab}]`);
  return page;
};
const lane = (page, i) => page.evaluate((n) => __t.DB.look.lanes.five[n], i);

test('the colour picker takes typed codes and puts the old colour back', async () => {
  const page = await settings('lanes');
  const before = await lane(page, 0);
  await page.click('#f-lanes-five0');
  await page.keyboard.type('FF00AA');
  assert.equal(await lane(page, 0), '#ff00aa');
  await page.fill('#pk-hex', 'zebra');
  assert.equal(await lane(page, 0), '#ff00aa', 'a bad code keeps the last good colour');
  await page.fill('#pk-hex', '#0af');
  assert.equal(await lane(page, 0), '#00aaff');
  await page.keyboard.press('Escape');
  assert.equal(await lane(page, 0), before);
  assert.ok(await page.isVisible('#settings'));
  assert.deepEqual(page.errors, []);
});

test('a config changes the game, and a bad one does not', async () => {
  const page = await settings('file');
  await page.fill(
    '#ftext',
    '{"chartbuster":1,"look":{"lanes":{"three":["#000001","#000002","#000003"]}},' +
      '"keys":{"three":["q","w","e"],"five":["q","w","e","r","t"],"star":"ArrowUp"}}',
  );
  const now = () => page.evaluate(() => [__t.DB.look.lanes.three[0], __t.DB.set.keys[3].join('')]);
  assert.deepEqual(await now(), ['#000001', 'qwe']);
  await page.fill('#ftext', '{"chartbuster":1,"look":{"lanes":{"three":["nope"]}}}');
  assert.match(await page.textContent('#fmsg'), /list of 3 colours/);
  assert.equal(await page.textContent('.numbers b'), '1');
  assert.deepEqual(await now(), ['#000001', 'qwe']);
});

test('undo goes back to before the first of several edits', async () => {
  const page = await settings('file');
  const color = () => page.evaluate(() => __t.DB.look.lanes.three[0]);
  const before = await color();
  for (const first of ['#000001', '#000004']) {
    const three = [first, '#000002', '#000003'];
    await page.fill('#ftext', JSON.stringify({ chartbuster: 1, look: { lanes: { three } } }));
    assert.equal(await color(), first);
  }
  await page.click('#pstat button');
  assert.equal(await color(), before);
  assert.ok((await page.inputValue('#ftext')).includes(before));
});

test('keys can be changed, and everything is remembered', async () => {
  const page = await settings('keys');
  await page.click('#k-5-4');
  await page.keyboard.press('l');
  await page.reload();
  await page.waitForFunction(() => window.__t);
  assert.equal(await page.evaluate(() => __t.DB.set.keys[5].join('')), 'asdjl');
});

test('data saved by the first version still loads', async () => {
  const page = await open({
    saved: {
      set: { keys: ['q', 'w', 'e', 'Space'], offset: 40 },
      best: { 'gravel-crown': { 0: { score: 99, stars: 5 } } },
      level: 0,
    },
  });
  const [keys, offset, best] = await page.evaluate(() => [
    __t.DB.set.keys[3].join(''),
    __t.DB.set.offset,
    __t.DB.best['gravel-crown'][0].score,
  ]);
  assert.deepEqual([keys, offset, best], ['qwe', 40, 99]);
  assert.deepEqual(page.errors, []);
});

for (const oldName of ['threefret', 'power-chord']) {
  test(`everything saved under the name ${oldName} carries over`, async () => {
    const song = 'title "Mine"\ninst g = guitar\nriff a on g { 1 2 3 4 }\nsection "s" { play a }';
    const page = await open({
      savedAs: oldName,
      saved: {
        songs: [{ id: 'mine', src: song }],
        looks: [{ name: 'My look', look: { notes: { shape: 'bar' } } }],
        look: { notes: { shape: 'diamond' } },
        best: { mine: { 1: { score: 7, stars: 1 } } },
        set: { offset: -90, video: -58 },
        level: 1,
      },
    });
    const state = () =>
      page.evaluate(() => [
        __t.DB.songs[0].src,
        __t.DB.looks[0].name,
        __t.DB.look.notes.shape,
        __t.DB.best.mine[1].score,
        __t.DB.set.offset,
        __t.DB.set.video,
      ]);
    const want = [song, 'My look', 'diamond', 7, -90, -58];
    assert.deepEqual(await state(), want);
    await page.click('#openset');
    await page.click('[data-p=ready]');
    await page.click('[data-do=use][data-own=""][data-i="1"]'); // any change saves, now under the new name
    await page.reload();
    await page.waitForFunction(() => window.__t);
    want[2] = 'bar';
    assert.deepEqual(await state(), want);
    assert.ok(await page.evaluate((old) => localStorage.chartbuster && localStorage[old], oldName));
    assert.deepEqual(page.errors, []);
  });
}

test('settings fit a small phone', async () => {
  const page = await open({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  await page.tap('#openset');
  await page.tap('[data-p=lanes]');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
});

test('a song for a newer version of the game says so on its poster and in the editor', async () => {
  const page = await open({
    saved: { songs: [{ id: 'new', src: 'strum 99\ntitle "Future"\nwhatever comes next' }], at: SETLIST.length },
  });
  const poster = await page.textContent('#deck article:last-child .col');
  assert.match(poster, /Future.*needs a newer version of the game/);
  assert.ok(await page.isDisabled('#go'));
  await page.click('#toedit');
  assert.equal(await page.textContent('#msg'), 'Line 1. This song needs a newer version of the game (Strum 99)');
  assert.deepEqual(page.errors, []);
});
