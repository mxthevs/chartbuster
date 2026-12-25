// Opens the real game in Chromium. window.__t holds the page's own objects: what main.js exports.
import { chromium } from 'playwright';
import { serve } from '../../scripts/serve.js';

let browser;
let site;
async function open({ saved, savedAs = 'chartbuster', ...context } = {}) {
  browser ||= await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  site ||= await serve(0);
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, ...context });
  // the names that the tests use inside the page. A module that is imported twice is the same one both times
  await ctx.addInitScript(() => {
    addEventListener('DOMContentLoaded', async () => {
      const files = [
        'strum-lang/src/strum',
        'src/songs/setlist',
        'src/audio/band',
        'src/audio/context',
        'src/config/fields',
        'src/game/scoring',
        'src/render/perspective',
        'src/screens/calibrator/measure',
      ];
      for (const module of await Promise.all(files.map((file) => import(`/${file}.js`)))) {
        Object.assign(window, module);
      }
      window.__t = await import('/src/main.js');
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
  await page.waitForFunction(() => window.__t);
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
    await page.waitForFunction(() => window.__t);
  }
  return page;
}
const close = async () => {
  await browser?.close();
  site?.server.close();
};
export { open, close };
