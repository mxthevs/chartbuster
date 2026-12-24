// Opens the real game in Chromium. window.__t exposes the page's own objects, for tests only.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { serve } from '../../scripts/serve.js';
const root = path.join(import.meta.dirname, '..', '..');
const END = /}\s*$/; // of the block that all of app.js is in

let browser, site;
async function open({ saved, savedAs = 'chartbuster', ...context } = {}) {
  browser ||= await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  site ||= await serve(0);
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, ...context });
  await ctx.route('**/app.js', (route) => {
    const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
    if (!END.test(source)) throw new Error('tests/browser/open.js can no longer find its place in app.js');
    return route.fulfill({
      contentType: 'text/javascript',
      body: source.replace(END, '  window.__t = { stage, DB, settings, calib, results };\n}'),
    });
  });
  // the names that the tests use inside the page. A module that is imported twice is the same one both times
  await ctx.addInitScript(() => {
    addEventListener('DOMContentLoaded', async () => {
      const files = ['strum', 'songs', 'audio', 'look', 'calib'];
      for (const module of await Promise.all(files.map((file) => import(`/${file}.js`)))) Object.assign(window, module);
      window.__ready = true;
    });
  });
  const outside = []; // the game must work without other websites: anything it asks for is refused, and listed here
  await ctx.route(/^https?:/, (route) => {
    if (route.request().url().startsWith(site.url)) return route.fallback();
    outside.push(route.request().url());
    return route.abort();
  });
  const page = await ctx.newPage();
  page.errors = [];
  page.outside = outside;
  page.on('pageerror', (e) => page.errors.push(e.message));
  await page.goto(site.url);
  await page.waitForFunction(() => window.__t && window.__ready);
  if (saved) {
    // a second visit. Not an init script: touching storage that early can hide what a reload should find
    await page.evaluate(
      ([key, value]) => {
        localStorage.clear();
        localStorage[key] = value;
      },
      [savedAs, JSON.stringify(saved)],
    );
    await page.reload();
    await page.waitForFunction(() => window.__t && window.__ready);
  }
  return page;
}
const close = async () => {
  await browser?.close();
  site?.server.close();
};
export { open, close };
