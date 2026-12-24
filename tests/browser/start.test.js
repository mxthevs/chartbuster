// Ways to open the game that cannot work say so.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { open, close } from './open.js';
after(close);

test('index.html opened from disk says how to start the game', async () => {
  const page = await open();
  assert.ok(await page.isVisible('#go'));
  await page.goto(pathToFileURL(path.join(import.meta.dirname, '..', '..', 'index.html')).href);
  assert.match(await page.innerText('body'), /pnpm start/);
  assert.equal(await page.locator('button').count(), 0);
});
