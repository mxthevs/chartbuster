// The website that scripts/gather-site.js puts together, which is not laid out like the repository.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { gatherSite } from '../../scripts/gather-site.js';
import { serve } from '../../scripts/serve.js';
import { PAGES } from '../../scripts/site-pages.js';
import { SETLIST } from '../../src/songs/setlist.js';
import { Strum } from '../../strum-lang/src/strum.js';

const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'chartbuster-'));
const folder = path.join(temporary, 'site');
await gatherSite(folder, 'abc123');
const { server, url } = await serve(0, folder);
const browser = await chromium.launch();
after(async () => {
  await browser.close();
  server.close();
  await fs.rm(temporary, { recursive: true });
});

test('the website starts, with every script and style from the folder of its version', async () => {
  const page = await browser.newPage();
  const errors = [];
  const files = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => files.push([new URL(r.url()).pathname, r.status()]));
  await page.goto(url, { waitUntil: 'networkidle' });
  const [, title] = /^title +"(.+)"/m.exec(SETLIST[0].src);
  assert.ok((await page.innerText('#menu')).toLowerCase().includes(title.toLowerCase()));
  await page.click('#go');
  await page.waitForSelector('#play', { state: 'visible' });
  assert.deepEqual(errors, []);
  assert.deepEqual(
    files.filter(([, status]) => status !== 200),
    [],
  );
  const source = files.map(([name]) => name).filter((name) => /\.(js|css)$/.test(name) && !name.startsWith('/fonts/'));
  assert.ok(source.length > 50);
  for (const name of source) assert.match(name, /^\/abc123\/(src|strum-lang\/src)\//);
});

test('the licenses are on the website, and an older version is never mixed in', async () => {
  for (const name of ['LICENSE', 'SONGS.md', 'licenses/CC-BY-4.0.txt', 'fonts/barlow/OFL.txt']) {
    assert.ok((await fs.stat(path.join(folder, name))).size > 0, name);
  }
  await assert.rejects(gatherSite(folder, 'def456'), /EEXIST/);
  await assert.rejects(gatherSite(path.join(temporary, 'other'), '../up'), /letters and digits/);
});

test('the pages of the documents open on a phone, without other websites', async () => {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('response', (r) => r.status() === 200 || problems.push(r.url()));
  page.on('request', (r) => r.url().startsWith(url) || problems.push(r.url()));
  for (const { address, name } of PAGES) {
    await page.goto(url + address, { waitUntil: 'networkidle' });
    assert.equal(await page.innerText('nav [aria-current]'), name);
    assert.equal(await page.locator('h1').count(), 1, address);
    const [width, visible] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    assert.ok(width <= visible, `${address} is ${width} pixels wide`);
  }
  assert.deepEqual(problems, []);
});

test('every link on those pages leads somewhere', async () => {
  const page = await browser.newPage();
  const links = new Set();
  const places = new Set([url, `${url}config.schema.json`]);
  for (const { address } of PAGES) {
    await page.goto(url + address);
    places.add(url + address);
    for (const id of await page.$$eval('[id]', (all) => all.map((element) => element.id))) {
      assert.ok(!places.has(`${url}${address}#${id}`), `${address} has two of #${id}`);
      places.add(`${url}${address}#${id}`);
    }
    for (const link of await page.$$eval('a', (all) => all.map((a) => a.href))) links.add(link);
  }
  const repository = 'https://github.com/mxthevs/chartbuster/blob/main/';
  for (const link of links) {
    if (link.startsWith(url)) assert.ok(places.has(link), link);
    else if (link.startsWith(repository)) await fs.access(link.slice(repository.length).split('#')[0]);
  }
  await fs.access(path.join(folder, 'config.schema.json'));
});

test('songs on those pages have colours, and their text is the same', async () => {
  const page = await browser.newPage();
  await page.goto(`${url}strum/tutorial/`);
  const document = await fs.readFile(path.join(import.meta.dirname, '../../strum-lang/docs/tutorial.md'), 'utf8');
  const songs = [...document.matchAll(/```strum\n([^]*?)```/g)].map(([, song]) => song);
  assert.deepEqual(await page.locator('code.strum').allTextContents(), songs);
  const [plain, word] = await page.$eval('code.strum .kw', (element) =>
    [element.parentElement, element].map((one) => getComputedStyle(one).color),
  );
  assert.notEqual(plain, word);
});

test('the guide on the website says what the guide in the game says', async () => {
  const page = await browser.newPage();
  await page.goto(`${url}strum/`);
  const text = await page.textContent('main');
  for (const [title, rows] of Strum.GUIDE) {
    assert.ok(text.includes(title), title);
    for (const [code, meaning] of rows) assert.ok(text.includes(`${code}: ${meaning}`), code);
  }
});
