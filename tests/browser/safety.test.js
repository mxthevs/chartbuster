// Songs and configs come from strangers. Whatever they contain must show up as text, never as part of the page.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { open, close } from './open.js';
import { SETLIST } from '../../src/songs/setlist.js';
after(close);

// Closes an attribute and a text box, then adds an element. No spaces, so it is also one single "note".
const BAD = `'></textarea><i/class=hostile>`;
const BAD_JSON = `'"></textarea><i/class=hostile>`; // a song's text cannot hold a double quote, a config's can

const watched = async (options) => {
  const page = await open(options);
  await page.evaluate(() => {
    // remembers hostile elements even if they are only there for a moment
    window.__hostile = document.querySelectorAll('.hostile').length;
    new MutationObserver((list) => {
      for (const m of list) {
        for (const n of m.addedNodes) if (n.matches?.('.hostile') || n.querySelector?.('.hostile')) window.__hostile++;
      }
    }).observe(document, { childList: true, subtree: true });
  });
  return page;
};
const assertClean = async (page, where) => {
  assert.equal(
    await page.evaluate(() => window.__hostile + document.querySelectorAll('.hostile').length),
    0,
    `${where}: text became an element`,
  );
  assert.deepEqual(page.errors, [], where);
};
const text = (page, id) => page.evaluate((i) => document.getElementById(i).textContent, id);
const type = async (page, source) => {
  // into the song editor, and wait until it has been checked
  await page.fill('#src', source);
  await page.waitForTimeout(350);
};
const lastPoster = (page) => page.evaluate(() => document.querySelector('#deck article:last-child .col').textContent);

test('text in a song that works stays text on every screen', async () => {
  const src = `title "T${BAD}"\nartist "A${BAD}" // ${BAD}\ncolor "#123456"\ninst g = guitar\nriff a on g { 1 2 3 4 }\nsection "S${BAD}" { play a }`;
  const page = await watched({ saved: { songs: [{ id: 'bad', src }], at: SETLIST.length } });
  const poster = await lastPoster(page);
  assert.ok(poster.includes('T' + BAD) && poster.includes('A' + BAD), poster);
  await assertClean(page, 'setlist');

  await page.click('#toedit');
  assert.equal(await text(page, 'etitle'), 'T' + BAD);
  assert.equal((await page.textContent('#code pre')).trim(), src);
  await assertClean(page, 'editor');

  await page.click('#try');
  await page.waitForFunction((bad) => document.getElementById('banner').textContent === bad, 'S' + BAD);
  await assertClean(page, 'stage');

  await page.evaluate(() => {
    const s = __t.stage;
    s.stop();
    s.hooks.finish(summarize(s.run, 1));
  });
  assert.equal(await text(page, 'rtitle'), 'T' + BAD);
  assert.ok((await text(page, 'rsub')).includes('A' + BAD));
  assert.ok((await text(page, 'rbars')).includes('S' + BAD));
  await assertClean(page, 'results');
});

test('text in a song with a mistake stays text, in the error and on the poster', async () => {
  const head = `title "T${BAD}"\nartist "A${BAD}"\ninst g = guitar\n`;
  const end = '\nriff a on g { 1 }\nsection "s" { play a }';
  const mistakes = {
    note: `riff b on g { ${BAD} }`,
    drum: `inst k = drums\nriff b on k { ${BAD} }`,
    command: BAD,
    color: `color "${BAD}"`,
    'color that starts well': `color "#123456${BAD}"`,
    value: `let z = ${BAD}`,
    scale: `key E ${BAD}`,
    unclosed: `title "${BAD}`,
    'section name': `section "S${BAD}" { }`,
  };
  const page = await watched({ saved: { songs: [{ id: 'bad', src: head + end }], at: SETLIST.length } });
  for (const [name, line] of Object.entries(mistakes)) {
    await page.click('#toedit');
    await type(page, head + line + end);
    assert.match(await text(page, 'msg'), /^Line \d+\. /, name);
    if (['note', 'drum', 'section name'].includes(name)) {
      assert.ok((await text(page, 'msg')).includes(BAD), `${name}: the error quotes the text`);
    }
    await page.click('#leave');
    assert.ok((await lastPoster(page)).includes('T' + BAD), name);
    assert.match(await page.evaluate(() => document.body.style.getPropertyValue('--c')), /^#[0-9a-f]{6}$/i, name);
    await assertClean(page, name);
  }
});

test('text in a config stays text, wherever it is put', async () => {
  const page = await watched();
  await page.click('#openset');
  await page.click('[data-p=file]');
  const config = (more) => JSON.stringify({ chartbuster: 1, ...more });
  const fill = async (source, where) => {
    await page.fill('#ftext', source);
    await assertClean(page, where);
    return text(page, 'fmsg');
  };

  // names the game does not know are listed, not refused
  const listed = await fill(
    config({ name: BAD_JSON, by: BAD_JSON, [BAD_JSON]: 1, look: { [BAD_JSON]: 1, notes: { [BAD_JSON]: 1 } } }),
    'unknown names',
  );
  assert.match(listed, /^Applied: look\./);
  assert.ok(listed.includes(BAD_JSON));

  // the file page writes the name and author back into its text box
  await page.click('[data-p=ready]');
  await page.click('[data-p=file]');
  const shown = JSON.parse(await page.inputValue('#ftext'));
  assert.deepEqual([shown.name, shown.by], [BAD_JSON, BAD_JSON]);
  await assertClean(page, 'config text box');

  // every setting refuses it, also after a colour that starts well
  const fields = await page.evaluate(() => LOOK_FIELDS.map((f) => ({ path: f.path.split('.'), len: f.count })));
  for (const {
    path: [group, name],
    len,
  } of fields) {
    for (const value of [BAD_JSON, '#123456' + BAD_JSON]) {
      const message = await fill(
        config({ look: { [group]: { [name]: len ? Array(len).fill(value) : value } } }),
        `${group}.${name}`,
      );
      assert.match(message, /^Line \d+ .* must be /, `${group}.${name}`);
    }
  }
  for (const [name, more] of Object.entries({
    play: { play: { noteSpeed: BAD_JSON } },
    key: { keys: { three: [BAD_JSON, 'a', 's'], five: ['a', 's', 'd', 'j', 'k'], star: 'Space' } },
    star: { keys: { three: ['a', 's', 'j'], five: ['a', 's', 'd', 'j', 'k'], star: BAD_JSON } },
    version: { chartbuster: BAD_JSON },
  })) {
    assert.match(await fill(config(more), name), /^Line \d+ /, name);
  }
  assert.match(
    await fill(`{"chartbuster":1, ${JSON.stringify(BAD_JSON)}: 1, ${JSON.stringify(BAD_JSON)}: 2}`, 'repeated name'),
    /is here twice/,
  );
});

test('the name of a saved look stays text', async () => {
  const page = await watched({
    saved: { looks: [{ name: BAD_JSON, look: { neck: { color: '#123456' + BAD_JSON } } }] },
  });
  await page.click('#openset');
  await page.click('[data-p=ready]');
  assert.equal(await page.textContent('[data-own="1"] b'), BAD_JSON);
  assert.equal(await page.getAttribute('.bin', 'aria-label'), 'Delete ' + BAD_JSON);
  await page.click('[data-do=use][data-own="1"]');
  assert.ok((await text(page, 'pstat')).includes(BAD_JSON));
  await page.fill('#lookname', '2' + BAD_JSON);
  await page.click('#saver button');
  assert.ok((await text(page, 'pstat')).includes('2' + BAD_JSON));
  await assertClean(page, 'ready-made looks');
});
