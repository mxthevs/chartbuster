// The website that scripts/gather-site.js puts together, which is not laid out like the repository.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { gatherSite } from '../../scripts/gather-site.js';
import { serve } from '../../scripts/serve.js';
import { SETLIST } from '../../src/songs/setlist.js';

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
