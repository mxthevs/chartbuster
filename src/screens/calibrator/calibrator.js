// Timing calibrator. Two tap tests, as in Rock Band and Clone Hero: one by ear, one by eye, then a try-out.
//   by ear: taps land at  sound delay + input delay    -> audio
//   by eye: taps land at  picture delay + input delay  -> video
// The stage judges taps `audio` ms late, and draws `audio - video` ms late, so notes land when you hear them.
import { Band } from '../../audio/band.js';
import { audioTime, outputDelay } from '../../audio/clock.js';
import { startAudio } from '../../audio/context.js';
import { LANES, RULES, shade } from '../play/play.js';

export class Calibrator {
  constructor(root, done) {
    Object.assign(this, { root, done, art: null, col: LANES[0], phase: 'off', BEAT: 0.6, WARM: 4, TAPS: 16, COUNT: 3 });
    root.innerHTML = `<header class="col"><h2>Timing</h2><button id="calx">Cancel</button></header>
      <div class="cstage"><canvas aria-hidden="true"></canvas><div class="cnum" aria-live="assertive"></div></div>
      <footer><div class="col"><h3 id="calh" tabindex="-1"></h3><p id="calp"></p><div id="calview"></div><div id="calbtn"></div></div></footer>`;
    this.cv = root.querySelector('canvas');
    this.g = this.cv.getContext('2d');
    this.num = root.querySelector('.cnum');
    this.$ = (id) => root.querySelector('#' + id);
    this.$('calx').onclick = () => this.close();
    this.$('calbtn').onclick = (e) => {
      const a = e.target.closest('button')?.dataset.a;
      if (a && performance.now() > this.guard) this[a]();
    };
    this.guard = 0; // ignores a tap meant for the test that just ended
    this.$('calview').onclick = (e) => {
      const b = e.target.closest('button');
      if (b) this.nudge(b.dataset.k, +b.dataset.d);
    };
    root.addEventListener('pointerdown', (e) => {
      if (!this.testing() || e.target.closest('button')) return;
      e.preventDefault();
      this.tap(e.timeStamp);
    });
    root.addEventListener(
      'touchstart',
      (e) => {
        if (this.testing() && !e.target.closest('button')) e.preventDefault();
      },
      { passive: false },
    );
    addEventListener('keydown', (e) => {
      if (this.phase === 'off') return;
      if (e.code === 'Escape') {
        e.preventDefault();
        return this.close();
      }
      if (!this.testing()) {
        if (e.code === 'Enter' && !e.repeat && !document.activeElement?.closest('#calib button')) {
          e.preventDefault();
          this.$('calbtn').querySelector('.main')?.click();
        }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.code === 'Tab') return;
      if (
        this.phase === 'check' &&
        document.activeElement?.closest('#calib button') &&
        /^(Space|Enter)$/.test(e.code)
      ) {
        return;
      }
      e.preventDefault();
      if (!e.repeat) this.tap(e.timeStamp);
    });
  }
  testing() {
    return ['sound', 'picture', 'check'].includes(this.phase);
  }

  open(set) {
    this.set = set;
    this.audio = this.video = null;
    this.data = {};
    this.root.hidden = false;
    this.askSound();
  }
  close(saved) {
    this.halt();
    this.phase = 'off';
    this.done(saved);
  }
  halt() {
    cancelAnimationFrame(this.raf);
    this.band?.stop();
    this.band = null;
    this.num.textContent = '';
  }
  interrupt() {
    if (this.phase === 'sound') this.askSound();
    else if (this.phase === 'picture') this.askPicture();
    else if (this.phase === 'check') this.result();
  } // the page was hidden mid-test

  say(h, p, buttons, view = '') {
    this.$('calh').textContent = h;
    this.$('calp').textContent = p;
    this.$('calview').innerHTML = view;
    this.$('calbtn').innerHTML = buttons
      .map(([a, t], i) => `<button data-a="${a}" class="${i ? '' : 'main'}">${t}</button>`)
      .join('');
  }
  card(phase, ...say) {
    this.halt();
    if (this.testing() && this.phase !== 'check') this.guard = performance.now() + 700;
    this.phase = phase;
    this.say(...say);
    this.$('calh').focus({ preventScroll: true });
    this.idle();
  }
  askSound() {
    this.card(
      'askSound',
      'Test 1 of 2: by ear',
      'After a countdown you will hear a steady click. Join in and tap on every click, anywhere on the screen or with any key. Use the speaker or headphones you play with, and check that the volume is up.',
      [['runSound', 'Start']],
    );
  }
  askPicture() {
    this.card(
      'askPicture',
      'Test 2 of 2: by eye',
      'Now with no sound. After a countdown, notes slide down the neck. Tap as each one lands on the pad.',
      [
        ['runPicture', 'Start'],
        ['askSound', 'Redo test 1'],
      ],
    );
  }

  // ----- running a test -----
  begin(phase) {
    this.halt();
    startAudio();
    this.phase = phase;
    this.taps = new Map();
    this.flash = 0;
    this.last = null;
    document.activeElement?.blur();
    this.band = new Band({ events: [], insts: {} });
    this.band.start(0, this.COUNT);
    this.zero = performance.now() / 1000 + this.COUNT + 0.12; // the picture test needs no audio clock
    const beats = phase === 'sound' ? this.WARM + this.TAPS : phase === 'check' ? 200 : 0;
    for (let i = 0; i < beats; i++) this.band.tick(i * this.BEAT, i % 4 === 0);
    const early = phase === 'picture' ? outputDelay() : 0;
    for (let s = this.COUNT; s > 0; s--) this.band.tok(-s - early); // one for each number, and none on the first beat
    this.prev = performance.now();
    this.loop();
  }
  runSound() {
    this.begin('sound');
    this.say('Get ready', 'Listen first, then tap along.', [], this.dots());
  }
  runPicture() {
    this.begin('picture');
    this.say('Get ready', 'Watch first, then tap as each note lands.', [], this.dots());
  }
  runCheck() {
    this.begin('check');
    this.say(
      'Try it out',
      'Tap along. The note should land exactly when you hear the click. Nudge the numbers if it does not.',
      [
        ['save', 'Save'],
        ['result', 'Back'],
      ],
      this.checkView(),
    );
  }
  dots() {
    return `<div class="cdots" role="img" aria-label="Taps so far">${'<i></i>'.repeat(this.TAPS)}</div>`;
  }
  // seconds since the first beat, as each test measures it
  now(perf = performance.now()) {
    return this.phase === 'picture'
      ? perf / 1000 - this.zero
      : audioTime(perf) - this.band.zero - outputDelay() - (this.phase === 'check' ? this.audio / 1000 : 0);
  }
  tap(stamp) {
    const n = performance.now(),
      t = this.now(stamp > 0 && Math.abs(n - stamp) < 250 ? stamp : n);
    if (t < -0.25) return;
    this.flash = 1;
    if (this.phase === 'check') {
      const k = Math.max(0, Math.round(t / this.BEAT)),
        e = Math.round((t - k * this.BEAT) * 1000);
      this.recent = [...(this.recent || []), e].slice(-12);
      this.last = e;
      return this.showCheck();
    }
    const k = Math.round((t - 0.1) / this.BEAT); // a tap may be up to 200 ms early or 400 ms late
    if (k < this.WARM || k >= this.WARM + this.TAPS || this.taps.has(k)) return;
    this.taps.set(k, (t - k * this.BEAT) * 1000);
    this.$('calview')
      .querySelectorAll('i')
      .forEach((d, i) => d.classList.toggle('on', i < this.taps.size));
  }
  loop() {
    this.raf = requestAnimationFrame(() => this.loop());
    const n = performance.now(),
      t = this.now(n),
      dt = Math.min(0.05, (n - this.prev) / 1000);
    this.prev = n;
    this.flash = Math.max(0, this.flash - dt * 6);
    const c = t < 0 ? String(Math.min(this.COUNT, Math.ceil(-t))) : '';
    if (this.num.textContent !== c) this.num.textContent = c;
    if (this.phase !== 'check') {
      const h =
        t < 0
          ? 'Get ready'
          : t < (this.WARM - 0.5) * this.BEAT
            ? this.phase === 'sound'
              ? 'Listen'
              : 'Watch'
            : 'Tap along';
      if (this.$('calh').textContent !== h) this.$('calh').textContent = h;
      if (t > (this.WARM + this.TAPS - 1) * this.BEAT + 0.5) return this.finish();
    }
    if (this.phase === 'sound') this.amp();
    else this.neck(this.phase === 'check' ? t + this.video / 1000 : t);
  }
  finish() {
    const r = Calibrator.measure([...this.taps.values()]),
      sound = this.phase === 'sound';
    this.halt();
    this.data[sound ? 'sound' : 'picture'] = r;
    if (!r.ok) {
      return this.card(
        'retry',
        r.n < 8 ? 'Not enough taps' : 'Those taps were too uneven',
        r.n < 8
          ? `I caught ${r.n} of ${this.TAPS}. Tap once for every ${sound ? 'click. If you heard nothing, check the volume and the mute switch' : 'note'}.`
          : 'The timing jumped around too much to measure. Relax into the beat and go again.',
        [[sound ? 'runSound' : 'runPicture', 'Try again']],
      );
    }
    if (sound) {
      this.audio = Math.max(-150, Math.min(350, r.mid));
      this.askPicture();
    } else {
      this.video = Math.max(-150, Math.min(300, r.mid));
      this.result();
    }
  }
  // median of the taps, after dropping stray ones; spread is the typical distance from it
  static measure(a) {
    const med = (v) => {
      const s = [...v].sort((x, y) => x - y),
        m = s.length >> 1;
      return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0;
    };
    const m0 = med(a),
      kept = a.filter((x) => Math.abs(x - m0) <= 100),
      mid = med(kept),
      spread = med(kept.map((x) => Math.abs(x - mid)));
    return {
      n: a.length,
      taps: a,
      mid: Math.round(mid),
      spread: Math.round(spread),
      ok: kept.length >= 8 && kept.length >= a.length * 0.6 && spread <= 45,
    };
  }
  result() {
    this.recent = [];
    const d = this.data,
      shaky = Math.max(d.sound.spread, d.picture.spread) > 22,
      gap = this.audio - this.video;
    const strip = (name, v, r) =>
      `<div class="cstrip"><span>${name}</span><b>${v} ms</b><div role="img" aria-label="${r.taps.length} taps, typically within ${r.spread} ms of each other">${r.taps.map((x) => `<i style="left:${Math.max(1, Math.min(99, 50 + (x - r.mid) / 2.4))}%"></i>`).join('')}</div></div>`;
    this.card(
      'result',
      shaky ? 'Measured, but a little shaky' : 'Your timing is measured',
      (Math.abs(gap) < 15
        ? 'Sound and picture reach you together.'
        : gap > 0
          ? `The sound reaches you ${gap} ms after the picture, so notes will be drawn later to match.`
          : `The picture reaches you ${-gap} ms after the sound, so notes will be drawn earlier to match.`) +
        (shaky ? ' Another run may give a better result.' : ''),
      [
        ['save', 'Save'],
        ['runCheck', 'Try it out'],
        ['askSound', 'Start over'],
      ],
      strip('By ear', this.audio, d.sound) +
        strip('By eye', this.video, d.picture) +
        '<p class="cnote">Each dot is one tap. The closer together, the better.</p>',
    );
  }
  save() {
    this.set.offset = this.audio;
    this.set.video = this.video;
    this.close(true);
  }
  checkView() {
    const row = (k, n) =>
      `<div class="cnudge"><span>${n}</span><button data-k="${k}" data-d="-5" aria-label="${n} 5 ms less">&minus;</button><b id="cal-${k}">${this[k]} ms</b><button data-k="${k}" data-d="5" aria-label="${n} 5 ms more">+</button></div>`;
    return (
      `<div class="cstrip check"><span id="calerr">Tap to see how close you are</span><div><em></em></div></div>` +
      row('audio', 'Sound') +
      row('video', 'Picture')
    );
  }
  nudge(k, d) {
    this[k] = Math.max(-150, Math.min(k === 'audio' ? 350 : 300, this[k] + d));
    this.recent = [];
    this.$('cal-' + k).textContent = this[k] + ' ms';
    this.showCheck();
  }
  showCheck() {
    const e = this.last,
      r = this.recent;
    if (!r) return;
    this.$('calerr').textContent = !r.length
      ? 'Tap to see how close you are'
      : Math.abs(e) <= 15
        ? 'Right on the beat'
        : `${Math.abs(e)} ms ${e < 0 ? 'early' : 'late'}`;
    this.$('calview').querySelector('.cstrip div').innerHTML =
      '<em></em>' +
      r
        .map(
          (x, i) =>
            `<i style="left:${Math.max(1, Math.min(99, 50 + x / 2.4))}%;opacity:${(0.25 + (0.75 * (i + 1)) / r.length).toFixed(2)}"></i>`,
        )
        .join('');
  }

  // ----- pictures -----
  fit() {
    const r = this.cv.getBoundingClientRect(),
      d = Math.min(2, devicePixelRatio || 1),
      W = Math.round(r.width * d),
      H = Math.round(r.height * d);
    if (this.cv.width !== W || this.cv.height !== H) {
      this.cv.width = W;
      this.cv.height = H;
    }
    this.g.setTransform(d, 0, 0, d, 0, 0);
    this.g.clearRect(0, 0, r.width, r.height);
    return { w: r.width, h: r.height };
  }
  idle() {
    this.flash = 0;
    if (this.idling) this.idling.disconnect();
    this.idling = new ResizeObserver(() => {
      if (this.testing() || this.phase === 'off') return;
      /Sound$/.test(this.phase) || (this.phase === 'retry' && !this.data.picture)
        ? this.amp()
        : this.neck(-this.BEAT * 0.45);
    });
    this.idling.observe(this.cv);
  }
  amp() {
    // moves only when you tap: a pulse on the beat would give the test away
    const { w, h } = this.fit(),
      g = this.g,
      s = Math.min(w * 0.7, h * 0.86, 300),
      x = w / 2 - s / 2,
      y = h / 2 - s / 2,
      f = this.flash;
    const box = (a, b, c, d, r) => {
      g.beginPath();
      g.roundRect ? g.roundRect(a, b, c, d, r) : g.rect(a, b, c, d);
      g.fill();
    };
    g.fillStyle = '#0005';
    box(x + 9, y + 11, s, s, 14);
    g.fillStyle = '#efe6d2';
    box(x, y, s, s, 14);
    g.fillStyle = '#1a0d0f';
    box(x + 6, y + 6, s - 12, s - 12, 10);
    g.fillStyle = '#c9a35a';
    box(x + 16, y + 16, s - 32, s * 0.13, 4);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = '#1a0d0f';
      g.beginPath();
      g.arc(x + s * (0.2 + i * 0.12), y + 16 + s * 0.065, s * 0.032, 0, 7);
      g.fill();
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x + s * (0.2 + i * 0.12), y + 16 + s * 0.065);
      g.lineTo(x + s * (0.2 + i * 0.12) + (i % 2 ? 4 : -4), y + 16 + s * 0.038);
      g.stroke();
    }
    const cx = w / 2,
      cy = y + s * 0.6,
      R = s * 0.31;
    for (const [k, c] of [
      [1, '#3a2b2c'],
      [0.93, '#120809'],
      [0.86, '#4b3a3b'],
      [0.6, '#38292a'],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(cx, cy, R * k * (k < 0.9 ? 1 + f * 0.05 : 1), 0, 7);
      g.fill();
    }
    g.fillStyle = f > 0.02 ? shade('#ffd42e', f * 0.6) : '#8d7a7b';
    g.beginPath();
    g.arc(cx, cy, R * (0.26 + f * 0.06), 0, 7);
    g.fill();
    if (f > 0.02) {
      g.globalAlpha = f;
      g.strokeStyle = '#ffd42e';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(cx, cy, R * (1.04 + (1 - f) * 0.2), 0, 7);
      g.stroke();
      g.globalAlpha = 1;
    }
  }
  neck(t) {
    // one lane, drawn with the stage's own perspective and note speed
    const { w, h } = this.fit(),
      g = this.g,
      look = RULES.look / this.set.speed,
      sy = h * 0.82,
      top = h * 0.04,
      f = 1 / (1 + RULES.tail),
      vy = (top - sy * f) / (1 - f),
      hw = Math.min(w * 0.26, h * 0.24, 110),
      at = (d) => {
        const s = 1 / (1 + RULES.tail * d);
        return { s, y: vy + (sy - vy) * s };
      },
      far = at(1),
      near = { y: h, s: (h - vy) / (sy - vy) },
      cx = w / 2;
    const quad = (a, b, x0, x1) => {
      g.beginPath();
      g.moveTo(cx + x0 * hw * a.s, a.y);
      g.lineTo(cx + x1 * hw * a.s, a.y);
      g.lineTo(cx + x1 * hw * b.s, b.y);
      g.lineTo(cx + x0 * hw * b.s, b.y);
      g.fill();
    };
    g.fillStyle = '#2b1a12';
    quad(far, near, -1, 1);
    if (this.flash > 0) {
      g.globalAlpha = this.flash * 0.3;
      g.fillStyle = this.col;
      quad(far, near, -1, 1);
      g.globalAlpha = 1;
    }
    g.fillStyle = '#c9c2b8';
    quad(far, near, -0.012, 0.012);
    g.fillStyle = '#efe6d2';
    quad(far, near, -1.07, -1);
    quad(far, near, 1, 1.07);
    const last = this.phase === 'picture' ? this.WARM + this.TAPS : 1e9,
      k0 = Math.max(0, Math.ceil((t - 0.3) / this.BEAT)),
      list = [];
    for (let k = k0; k < last; k++) {
      const d = (k * this.BEAT - t) / look;
      if (d > 1) break;
      list.push(at(d));
    }
    for (const p of list) {
      g.globalAlpha = 0.5;
      g.fillStyle = '#d9d2c4';
      g.fillRect(cx - hw * p.s, p.y - 1.5 * p.s, hw * 2 * p.s, 3 * p.s);
    }
    g.globalAlpha = 1;
    const R = hw * 0.8,
      on = this.flash > 0.4,
      E = (y, k, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(cx, y, R * k, R * k * 0.5, 0, 0, 7);
        g.fill();
      };
    E(sy + 6, 1.1, '#0009');
    E(sy, 1.08, '#d6d6db');
    E(sy + 1, 0.96, '#141014');
    E(sy + (on ? 2 : -5), 0.82, on ? shade(this.col, 0.55) : this.col);
    E(sy + (on ? 2 : -5), 0.46, on ? '#fff' : '#1a1216');
    for (const p of list.reverse()) {
      if (p.y < h + 20) {
        const W = hw * 1.75 * p.s;
        g.drawImage(this.art, cx - W / 2, p.y - W * 0.34, W, W * 0.625);
      }
    }
  }
}
