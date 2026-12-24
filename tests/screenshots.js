// Compares how two versions of the game look, on this computer: every screen, on a phone and on a desktop.
//   pnpm screenshots            the files as they are now, against the last commit
//   pnpm screenshots HEAD~3     the same, against an older commit
//   pnpm screenshots HEAD menu  only the scenes with "menu" in their name
// It writes the scenes that differ to screenshots/, with the changed pixels in red, and then exits with an error.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scenes } from './scenes.js';

const [ref = 'HEAD', only = ''] = process.argv.slice(2);
const root = path.join(import.meta.dirname, '..');
const out = path.join(root, 'screenshots');
const ORIGIN = 'http://localhost';
const SIZES = {
  phone: { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true },
  desktop: { viewport: { width: 1180, height: 820 } },
};
const PAGES = Math.max(1, Math.min(8, os.availableParallelism() >> 1)); // open at the same time

/**
 * Runs in the page before the game does. Time stands still until __advance()
 * moves it, sound follows the same clock, and "random" numbers depend only on
 * the time, so both versions draw the same even if they ask in another order.
 */
function freeze() {
  const real = { raf: window.requestAnimationFrame.bind(window), timeout: window.setTimeout.bind(window) };
  let now = 1000;
  let last = 0;
  let frames = new Map();
  const timers = new Map();
  const later =
    (every) =>
    (run, ms = 0, ...args) => {
      timers.set(++last, { at: now + ms, every: every && Math.max(1, ms), run: () => run(...args) });
      return last;
    };
  const forget = (id) => timers.delete(id);
  const replace = (object, name, get) => Object.defineProperty(object, name, { configurable: true, get });

  performance.now = () => now;
  Date.now = () => 1.7e12 + now;
  Math.random = () => (now * 0.6180339887) % 1;
  Object.assign(window, {
    setTimeout: later(false),
    setInterval: later(true),
    clearTimeout: forget,
    clearInterval: forget,
  });
  window.requestAnimationFrame = (run) => {
    frames.set(++last, run);
    return last;
  };
  window.cancelAnimationFrame = (id) => frames.delete(id);
  replace(Event.prototype, 'timeStamp', () => now);
  replace(BaseAudioContext.prototype, 'currentTime', () => now / 1000);
  replace(BaseAudioContext.prototype, 'state', () => 'running');
  for (const name of ['outputLatency', 'baseLatency']) replace(AudioContext.prototype, name, () => 0);
  for (const name of ['resume', 'suspend']) AudioContext.prototype[name] = () => Promise.resolve();

  window.__advance = (ms, step) => {
    for (const end = now + ms; now < end;) {
      now = Math.min(end, now + step);
      for (const [id, timer] of [...timers]) {
        if (timer.at <= now && timers.has(id)) {
          if (timer.every) timer.at += timer.every;
          else timers.delete(id);
          timer.run();
        }
      }
      const due = frames;
      frames = new Map();
      for (const run of due.values()) run(now);
    }
  };
  // fonts, sizes and promises still take real time
  window.__settle = async () => {
    await document.fonts.ready;
    for (let i = 0; i < 3; i++) await new Promise((done) => real.raf(done));
    await new Promise((done) => real.timeout(done, 20));
  };
}

/**
 * Takes every picture of one scene, in one version of the game: a list of
 * [name, png].
 */
async function shoot(browser, folder, { name, saved, run }, size) {
  const context = await browser.newContext({ ...SIZES[size], reducedMotion: 'no-preference' });
  try {
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      const file = path.join(folder, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname));
      return url.origin === ORIGIN && fs.existsSync(file) ? route.fulfill({ path: file }) : route.abort();
    });
    await context.addInitScript(freeze);
    if (saved) {
      await context.addInitScript((data) => {
        localStorage.chartbuster ||= data;
      }, JSON.stringify(saved));
    }
    const page = await context.newPage();
    const errors = [];
    const shots = [];
    page.setDefaultTimeout(10000);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(ORIGIN);
    const settle = () => page.evaluate(() => window.__settle());
    const game = {
      page,
      size,
      settle,
      /**
       * Moves the game's clock. Long waits take bigger steps, the largest the
       * game accepts.
       */
      async advance(ms) {
        await settle();
        await page.evaluate(([a, b]) => window.__advance(a, b), [ms, ms > 1000 ? 50 : 10]);
      },
      async click(selector) {
        await page.click(selector);
        await settle();
      },
      async shot(moment) {
        await game.advance(50);
        await settle();
        shots.push([
          [name, moment, size].filter(Boolean).join(', '),
          await page.screenshot({ animations: 'disabled', caret: 'hide' }),
        ]);
      },
    };
    await settle();
    await run(game);
    if (errors.length) throw new Error(errors.join('; '));
    return shots;
  } catch (e) {
    throw new Error(`${name}, ${size}: ${e.message}`, { cause: e });
  } finally {
    await context.close();
  }
}

/**
 * How many pixels differ, and a picture of where: the old one, faded, with the
 * changes in red.
 */
function differ(page, before, after) {
  return page.evaluate(
    async (sources) => {
      const [a, b] = await Promise.all(
        sources.map(async (source) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${source}`)).blob());
          const context = new OffscreenCanvas(image.width, image.height).getContext('2d');
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height);
        }),
      );
      if (a.width !== b.width || a.height !== b.height) return { pixels: Infinity };
      let pixels = 0;
      for (let i = 0; i < a.data.length; i += 4) {
        const changed = [0, 1, 2].some((k) => a.data[i + k] !== b.data[i + k]);
        if (changed) pixels++;
        for (let k = 0; k < 3; k++) a.data[i + k] = changed ? (k ? 0 : 255) : 200 + a.data[i + k] * 0.2;
      }
      const canvas = document.createElement('canvas');
      canvas.width = a.width;
      canvas.height = a.height;
      canvas.getContext('2d').putImageData(a, 0, 0);
      return { pixels, picture: canvas.toDataURL().split(',')[1] };
    },
    [before, after].map((png) => png.toString('base64')),
  );
}

async function main() {
  const commit = execFileSync('git', ['rev-parse', '--short', `${ref}^{commit}`], {
    cwd: root,
    encoding: 'utf8',
  }).trim();
  const old = fs.mkdtempSync(path.join(os.tmpdir(), 'chartbuster-'));
  let browser;
  try {
    execFileSync('tar', ['-x', '-C', old], {
      input: execFileSync('git', ['archive', commit], { cwd: root, maxBuffer: 1e9 }),
    });
    fs.rmSync(out, { recursive: true, force: true });
    browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
    const canvas = await browser.newPage();
    const changed = [];
    const broken = [];
    const jobs = Object.keys(SIZES)
      .flatMap((size) => scenes.map((scene) => ({ scene, size })))
      .filter((job) => job.scene.name.includes(only));
    let count = 0;

    const compare = async ({ scene, size }) => {
      const before = await shoot(browser, old, scene, size);
      const after = await shoot(browser, root, scene, size);
      for (const [i, [name, was]] of before.entries()) {
        const is = after[i][1];
        count++;
        if (was.equals(is)) continue;
        const { pixels, picture } = await differ(canvas, was, is);
        if (!pixels) continue;
        changed.push(`${name}: ${pixels} pixels`);
        fs.mkdirSync(out, { recursive: true });
        const save = (kind, data) => fs.writeFileSync(path.join(out, `${name} - ${kind}.png`), data);
        save('1 before', was);
        save('2 after', is);
        if (picture) save('3 changes', Buffer.from(picture, 'base64'));
      }
    };
    const worker = async () => {
      for (let job; (job = jobs.shift());) await compare(job).catch((e) => broken.push(e.message));
    };
    await Promise.all(Array.from({ length: PAGES }, worker));

    console.log(
      `${count} pictures compared with ${commit}: ${changed.length ? `${changed.length} differ, see ${out}` : 'no difference'}`,
    );
    for (const line of [...changed.sort(), ...broken.map((e) => `FAILED ${e}`)]) console.log('  ' + line);
    if (changed.length || broken.length || !count) process.exitCode = 1;
  } finally {
    await browser?.close();
    fs.rmSync(old, { recursive: true, force: true });
  }
}
main();
