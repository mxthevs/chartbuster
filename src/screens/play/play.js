// Stage: draws the highway and runs the rules of play. No menus in here.
import { Band } from '../../audio/band.js';
import { audioTime, outputDelay } from '../../audio/clock.js';
import { audioContext } from '../../audio/context.js';
import { defaultKeys, keyLabel, keyName } from '../../config/keys.js';
import { newLook } from '../../config/look.js';
import { Strum } from '../../strum/strum.js';

export const LANES = ['#23b551', '#f03a3f', '#ffc91f', '#2f78ff', '#ff8a1f'];
export const RULES = {
  window: 0.1,
  sharp: 0.04,
  look: 2.1,
  tail: 2.4,
  note: 50,
  hold: 25,
  starBeats: 32,
  bounce: 0.05,
  near: 0.2,
};
export const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16),
    f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

// one outline for notes, pads and rings, so they always match
const outline = (g, kind, x, y, rx, ry) => {
  g.beginPath();
  if (kind === 'bar') {
    const h = ry * 0.78,
      r = h * 0.45;
    g.roundRect ? g.roundRect(x - rx, y - h, rx * 2, h * 2, r) : g.rect(x - rx, y - h, rx * 2, h * 2);
  } else if (kind === 'diamond') {
    g.moveTo(x - rx, y);
    g.lineTo(x - rx * 0.42, y - ry);
    g.lineTo(x + rx * 0.42, y - ry);
    g.lineTo(x + rx, y);
    g.lineTo(x + rx * 0.42, y + ry);
    g.lineTo(x - rx * 0.42, y + ry);
    g.closePath();
  } else {
    g.ellipse(x, y, rx, ry, 0, 0, 7);
  }
};
const starPath = (g, x, y, rx, ry) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.6 : 1.08;
    g.lineTo(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r);
  }
  g.closePath();
};

export class Stage {
  constructor(canvas, hooks) {
    this.cv = canvas;
    this.g = canvas.getContext('2d');
    this.on = hooks;
    this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.down = new Map();
    this.keys = new Map();
    this.n = 3;
    this.press = Array(5).fill(0);
    this.keyset = defaultKeys();
    this.skin(newLook());
    new ResizeObserver(() => this.size()).observe(canvas);
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (e.pointerType === 'touch') this.input(false);
      const r = canvas.getBoundingClientRect(),
        x = e.clientX - r.left,
        y = e.clientY - r.top;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {}
      if (y < this.h * 0.42) return this.power();
      const l = Math.max(0, Math.min(this.n - 1, Math.floor((x - this.cx + this.hw) / ((this.hw * 2) / this.n))));
      this.down.set(e.pointerId, l);
      this.tap(l, e.timeStamp);
    });
    const up = (e) => {
      const l = this.down.get(e.pointerId);
      if (l == null) return;
      this.down.delete(e.pointerId);
      this.lift(l);
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('lostpointercapture', up);
    canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.kb = matchMedia('(hover:hover) and (pointer:fine)').matches;
    this.skin(this.look); // show key names rather than tap hints
    addEventListener('keydown', (e) => {
      if (!this.live || this.pausing || this.over || (e.ctrlKey && !/^Control/.test(e.code)) || e.metaKey) return;
      const k = keyName(e),
        star = k === this.opt.keys.star,
        a = this.opt.keys[this.n].indexOf(k);
      if (a < 0 && !star) return;
      e.preventDefault();
      if (e.repeat) return;
      this.input(true);
      if (star) return this.power();
      this.keys.set(e.code, a);
      this.tap(a, e.timeStamp);
    });
    addEventListener('keyup', (e) => {
      const l = this.keys.get(e.code);
      if (l == null) return;
      this.keys.delete(e.code);
      this.lift(l);
    });
  }
  held(l) {
    for (const v of this.down.values()) if (v === l) return true;
    for (const v of this.keys.values()) if (v === l) return true;
    return false;
  }

  // ----- drawing assets -----
  skin(look, n = this.n) {
    // redraws the notes for a look; see config/look.js
    const old = this.look;
    this.look = look;
    this.n = n;
    this.C = n === 5 ? look.lanes.five : look.lanes.three;
    this.P = look.power.color;
    const each = (f) => this.C.map((c, l) => f(c, l));
    this.gems = each((c, l) => this.gemSprite(c, l));
    this.starGems = each((c, l) => this.gemSprite(c, l, true));
    this.hot = each((c, l) => this.gemSprite(this.P, l));
    this.hotStar = each((c, l) => this.gemSprite(this.P, l, true));
    if (this.song && this.w && old !== look) this.size();
  }
  input(kb) {
    if (this.kb === kb) return;
    this.kb = kb;
    if (this.look.labels.notes === 'key') this.skin(this.look);
  }
  gemSprite(col, l, star) {
    const c = document.createElement('canvas');
    c.width = 240;
    c.height = 150;
    const g = c.getContext('2d'),
      L = this.look,
      kind = L.notes.shape,
      asStar = star && L.power.notes === 'star',
      rim = star && !asStar ? '#ffffff' : L.notes.rim,
      cap = L.notes.cap,
      mark = L.labels.notes,
      wide = mark !== 'none' || (star && !asStar);
    const shape = (cy, k) =>
      asStar
        ? starPath(g, 120, cy, 108 * k, 58 * k)
        : outline(g, kind, 120, cy, (kind === 'bar' ? 116 : 108) * k, 52 * k);
    g.lineJoin = 'round';
    g.fillStyle = '#0007';
    shape(90, 1.02);
    g.fill();
    let q = g.createLinearGradient(0, 40, 0, 140);
    q.addColorStop(0, shade(rim, 0.9));
    q.addColorStop(0.6, rim);
    q.addColorStop(1, shade(rim, -0.57));
    g.fillStyle = q;
    shape(82, 1);
    g.fill();
    g.fillStyle = shade(col, -0.55);
    shape(78, 0.92);
    g.fill();
    q = g.createLinearGradient(20, 20, 200, 130);
    q.addColorStop(0, shade(col, 0.35));
    q.addColorStop(0.5, col);
    q.addColorStop(1, shade(col, -0.35));
    g.fillStyle = q;
    shape(68, 0.86);
    g.fill();
    const inner = asStar || kind === 'diamond' ? 'disc' : kind,
      a = wide ? 78 : 46,
      b = wide ? 40 : 22;
    g.fillStyle = '#1a1a1e';
    outline(g, inner, 120, 64, a, b);
    g.fill();
    q = g.createLinearGradient(0, 58 - b, 0, 58 + b);
    q.addColorStop(0, cap);
    q.addColorStop(1, shade(cap, -0.18));
    g.fillStyle = q;
    outline(g, inner, 120, 58, a - 6, b - 4);
    g.fill();
    if (kind === 'disc' && !asStar) {
      g.strokeStyle = '#fff9';
      g.lineWidth = 4;
      g.beginPath();
      g.ellipse(120, 68, 84, 38, 0, Math.PI * 1.1, Math.PI * 1.55);
      g.stroke();
    }
    if (wide) {
      const v = parseInt(cap.slice(1), 16);
      g.fillStyle = g.strokeStyle =
        (v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11 > 130 ? '#17090c' : '#ffffff';
      g.translate(120, 58);
      if (kind === 'bar' && !asStar) g.scale(1.15, 0.7);
      else g.scale(1.25, 0.88);
      if (mark === 'none') {
        starPath(g, 0, 2, 31, 31);
        g.fill();
      } else if (mark === 'shape') {
        this.symbol(g, this.n === 5 ? l : l * 2);
      } else {
        const s = mark === 'key' && this.kb ? keyLabel((this.opt?.keys || this.keyset)[this.n][l]) : String(l + 1);
        g.font = `700 ${s.length === 1 ? 70 : Math.min(54, 200 / s.length)}px Barlow,sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(s, 0, 5);
      }
    }
    return c;
  }
  symbol(g, i) {
    // circle, triangle, square, cross, bar
    g.lineWidth = 12;
    g.lineCap = 'round';
    g.beginPath();
    if (i === 0) {
      g.arc(0, 0, 23, 0, 7);
      g.stroke();
    }
    if (i === 1) {
      g.moveTo(0, -30);
      g.lineTo(32, 24);
      g.lineTo(-32, 24);
      g.closePath();
      g.fill();
    }
    if (i === 2) g.fillRect(-25, -25, 50, 50);
    if (i === 3) {
      g.moveTo(-24, -24);
      g.lineTo(24, 24);
      g.moveTo(24, -24);
      g.lineTo(-24, 24);
      g.stroke();
    }
    if (i === 4) g.fillRect(-10, -34, 20, 68);
  }
  size() {
    const r = this.cv.getBoundingClientRect();
    if (!r.width) return;
    const d = Math.min(2, devicePixelRatio || 1);
    this.w = r.width;
    this.h = r.height;
    this.cv.width = r.width * d;
    this.cv.height = r.height * d;
    this.d = d;
    this.cx = this.w / 2;
    this.hw = this.n === 5 ? Math.min(this.w * 0.48, this.h * 0.36) : Math.min(this.w * 0.47, this.h * 0.31);
    this.lw = (this.hw * 2) / this.n;
    this.sy = this.h * 0.8;
    this.top = this.h * 0.25;
    const f = 1 / (1 + this.look.neck.depth);
    this.vy = (this.top - this.sy * f) / (1 - f);
    if (this.song) this.backdrop();
  }
  at(d) {
    const s = 1 / (1 + this.look.neck.depth * d);
    return { s, y: this.vy + (this.sy - this.vy) * s };
  } // d: 0 at the pads, 1 at the horizon
  X(l, s) {
    return this.cx + (l - (this.n - 1) / 2) * this.lw * s;
  }
  backdrop() {
    // flat stage scene, painted once
    const b = (this.bg = document.createElement('canvas'));
    b.width = this.cv.width;
    b.height = this.cv.height;
    const g = b.getContext('2d');
    g.scale(this.d, this.d);
    const B = this.look.background,
      { w, h } = this,
      c = B.color === 'song' ? this.song.color : B.color,
      u = Math.min(w, 620) / 390;
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, shade(c, -0.45));
    q.addColorStop(0.27, shade(c, 0.12));
    q.addColorStop(0.5, shade(c, -0.35));
    q.addColorStop(1, shade(c, -0.72));
    g.fillStyle = B.scene === 'plain' ? c : q;
    g.fillRect(0, 0, w, h);
    if (B.scene === 'stage') this.scenery(g, c, u);
    g.fillStyle = `rgba(0,0,0,${B.dim})`;
    g.fillRect(0, 0, w, h);
  }
  scenery(g, c, u) {
    const { w, h, cx, top } = this;
    [
      [-0.55, -0.25, 0.13],
      [-0.2, -0.62, 0.1],
      [0.55, 0.25, 0.13],
      [0.2, 0.62, 0.1],
      [-0.1, 0.1, 0.09],
    ].forEach(([a, z, o]) => {
      g.fillStyle = `rgba(255,240,215,${o})`;
      const x = cx + a * w * 0.6,
        y = -10,
        e = cx + z * w;
      g.beginPath();
      g.moveTo(x - 7, y);
      g.lineTo(x + 7, y);
      g.lineTo(e + w * 0.16, h * 0.62);
      g.lineTo(e - w * 0.16, h * 0.62);
      g.fill();
    });
    const ink = shade(c, -0.82),
      ink2 = shade(c, -0.68),
      base = top + 16 * u;
    g.fillStyle = ink2;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const x = cx + s * (92 + k * 62) * u - 27 * u;
        g.fillRect(x, base - (92 - k * 6) * u, 54 * u, 94 * u);
      }
    } // amp stacks
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 2; j++) {
          const x = cx + s * (92 + k * 62) * u,
            y = base - (92 - k * 6) * u + (26 + j * 42) * u;
          g.fillStyle = ink;
          g.beginPath();
          g.arc(x, y, 17 * u, 0, 7);
          g.fill();
          g.fillStyle = shade(c, -0.55);
          g.beginPath();
          g.arc(x, y, 6 * u, 0, 7);
          g.fill();
        }
      }
    }
    g.fillStyle = ink; // drummer and kit
    const E = (x, y, a, r = a, t = 0) => {
      g.beginPath();
      g.ellipse(cx + x * u, base + y * u, a * u, r * u, t, 0, 7);
      g.fill();
    };
    E(0, -78, 9, 11);
    g.beginPath();
    g.moveTo(cx - 17 * u, base);
    g.quadraticCurveTo(cx - 24 * u, base - 66 * u, cx, base - 67 * u);
    g.quadraticCurveTo(cx + 24 * u, base - 66 * u, cx + 17 * u, base);
    g.fill();
    E(-44, -54, 20, 3.5, -0.2);
    E(44, -58, 20, 3.5, 0.2);
    g.fillRect(cx - 45 * u, base - 54 * u, 2 * u, 56 * u);
    g.fillRect(cx + 43 * u, base - 58 * u, 2 * u, 60 * u);
    E(-20, -34, 13, 9);
    E(20, -34, 13, 9);
    E(-34, -14, 12, 14);
    E(34, -14, 12, 14);
    E(0, -16, 23, 23);
    g.fillStyle = shade(c, -0.3);
    E(0, -16, 18, 18);
    g.fillStyle = shade(c, 0.75);
    g.font = `400 ${13 * u}px "Bowlby One",sans-serif`;
    g.textAlign = 'center';
    g.fillText('III', cx, base - 11 * u);
    const floor = g.createLinearGradient(0, base, 0, h);
    floor.addColorStop(0, shade(c, -0.5));
    floor.addColorStop(1, shade(c, -0.86));
    g.fillStyle = floor;
    g.fillRect(0, base, w, h);
    g.fillStyle = ink;
    const r = Strum.rng(5); // crowd on both sides
    for (let row = 0; row < 6; row++) {
      g.fillStyle = shade(c, -0.62 - row * 0.05);
      const y = h * (0.4 + row * 0.1);
      for (let x = -10; x < w + 20; x += (24 + row * 5) * u) {
        const e = x + r() * 14,
          z = (9 + row * 2.4) * u,
          yy = y + r() * 16;
        g.beginPath();
        g.arc(e, yy, z, 0, 7);
        g.fill();
        g.beginPath();
        g.ellipse(e, yy + z * 2.6, z * 1.9, z * 1.9, 0, 0, 7);
        g.fill();
        if (r() < 0.4) {
          g.lineWidth = z * 0.6;
          g.lineCap = 'round';
          g.strokeStyle = g.fillStyle;
          g.beginPath();
          g.moveTo(e + z * 1.3, yy + z * 1.6);
          g.lineTo(e + z * 1.8, yy - z * 1.9);
          g.stroke();
        }
      }
    }
  }

  // ----- a run -----
  start(song, level, opt) {
    this.stop();
    this.song = song;
    this.opt = opt;
    this.level = level;
    this.song = song;
    this.skin(this.look, Strum.LEVELS[level].lanes);
    this.press.fill(0);
    this.live = true;
    this.pausing = false;
    this.notes = Strum.chart(song, level);
    this.phr = song.stars.map((_, k) => {
      const n = this.notes.filter((x) => x.star === k).length;
      return { n, hit: 0, lost: !n };
    });
    Object.assign(this, {
      score: 0,
      streak: 0,
      best: 0,
      hits: 0,
      sharp: 0,
      late: 0,
      meter: 0.5,
      star: 0,
      power_: false,
      head: 0,
      sec: -1,
      fx: [],
      pops: [],
      errs: [],
      shown: {},
      over: false,
      failed: false,
      extra: { early: 0, late: 0, none: 0 },
      tapped: Array(5).fill(-9),
      strayed: -9,
      holds: Array(this.n).fill(null),
      last: null,
    });
    this.down.clear();
    this.keys.clear();
    this.size();
    this.max = this.perfect();
    this.band = new Band(song);
    const spb = song.sections[0].spb0,
      bpb = song.sections[0].bpb;
    this.lead = Math.max(2.2, spb * bpb);
    this.band.start(0, this.lead);
    for (let k = bpb; k > 0; k--) this.band.tick(-k * spb, k === bpb);
    cancelAnimationFrame(this.raf);
    this.loop();
  }
  perfect() {
    let s = 0;
    this.notes.forEach(
      (n, i) => (s += (RULES.note + n.beats * RULES.hold) * Math.min(4, 1 + Math.floor((i + 1) / 10))),
    );
    return s || 1;
  }
  time(perf) {
    return audioTime(perf) - this.band.zero - outputDelay() - this.opt.offset / 1000;
  }
  mult() {
    return Math.min(4, 1 + Math.floor(this.streak / 10)) * (this.power_ ? 2 : 1);
  }
  leadInst() {
    return this.song.sections[Math.max(0, this.sec)]?.lead;
  }
  tap(l, stamp) {
    this.press[l] = 1;
    if (!this.live || this.pausing || this.over || this.opt.bot) return;
    const now = performance.now(),
      t = this.time(stamp > 0 && Math.abs(now - stamp) < 250 ? stamp : now),
      W = RULES.window;
    let hit = null;
    const bounce = t - this.tapped[l] < RULES.bounce;
    if (!bounce) this.tapped[l] = t; // one press that a worn key reports twice
    if (!bounce) {
      for (let i = this.head; i < this.notes.length; i++) {
        const n = this.notes[i];
        if (n.t > t + W) break;
        if (n.lane === l && !n.done && Math.abs(n.t - t) <= W) {
          hit = n;
          break;
        }
      }
    }
    if (hit) return this.hit(hit, t - hit.t);
    const h = this.holds[l];
    if (h && h.idle && t < h.n.t + h.n.len) {
      h.idle = false;
      this.band.duck(null, false);
      return;
    } // caught a dropped hold
    if (bounce || t < -0.3 || t > this.song.length) return;
    let near = null;
    for (let i = Math.max(0, this.head - 16); i < this.notes.length; i++) {
      const n = this.notes[i];
      if (n.t > t + RULES.near) break;
      if (
        n.lane === l &&
        n.done !== 1 &&
        n.t >= t - RULES.near &&
        (!near || Math.abs(n.t - t) < Math.abs(near.t - t))
      ) {
        near = n;
      }
    }
    const why = !near ? 'none' : near.t > t ? 'early' : 'late';
    this.extra[why]++;
    this.streak = 0;
    this.meter -= 0.015;
    if (t - this.strayed > 0.3) this.band.clank();
    this.strayed = t; // one scratch for a flurry, not one per tap
    if (this.look.labels.timing) this.pop({ none: 'No note', early: 'Too early', late: 'Too late' }[why], l, '#fff');
  }
  hit(n, err) {
    n.done = 1;
    this.hits++;
    this.streak++;
    this.best = Math.max(this.best, this.streak);
    this.errs.push(err);
    if (Math.abs(err) <= RULES.sharp) this.sharp++;
    this.score += RULES.note * this.mult();
    this.meter = Math.min(1, this.meter + 0.014);
    this.band.duck(null, false);
    if (n.len) this.holds[n.lane] = { n, at: n.t, idle: false };
    const p = this.phr[n.star];
    if (p && ++p.hit === p.n && !p.lost) {
      this.star = Math.min(1, this.star + 0.25);
      this.band.thunder(false);
      this.pop(this.star >= 0.5 && !this.power_ ? 'Star power ready' : 'Star phrase', 1, '#8be9ff', 1.1);
    }
    if (this.streak === 50 || (this.streak && this.streak % 100 === 0)) {
      this.pop(this.streak + ' note streak', 1, '#ffd42e', 1.1);
    }
    if (!this.opt.bot && this.look.labels.timing && Math.abs(err) > RULES.sharp) {
      this.pop(err < 0 ? 'Early' : 'Late', n.lane, '#fffc', 0.4);
    }
    this.fx.push({
      l: n.lane,
      age: 0,
      bits: this.still()
        ? []
        : Array.from({ length: 9 }, () => ({
            a: -Math.PI * Math.random(),
            v: 90 + Math.random() * 190,
            r: 2 + Math.random() * 3.5,
          })),
    });
    try {
      if (this.opt.buzz && !this.opt.bot) navigator.vibrate?.(8);
    } catch {}
  }
  still() {
    return this.calm || !this.look.effects.sparks;
  }
  lift(l) {
    const h = this.holds[l];
    if (h && !this.opt.bot && !this.held(l) && this.live && !this.pausing) {
      if (this.time() < h.n.t + h.n.len - 0.12) {
        h.idle = true;
        this.band.duck(this.leadInst(), true);
      }
    }
  }
  power() {
    if (!this.live || this.power_ || this.star < 0.5 || this.pausing || this.over) return;
    this.power_ = true;
    this.band.swell();
    this.band.thunder(true);
    this.pop('Star power', 1, '#8be9ff', 1.2);
  }
  pop(text, l, col, life = 0.55) {
    this.pops = this.pops.filter((p) => p.l !== l || (p.life > 1 && life < 1));
    this.pops.push({ text, l, col, age: 0, life });
  }
  pause() {
    if (!this.live || this.pausing || this.over) return false;
    this.pausing = true;
    audioContext().suspend();
    cancelAnimationFrame(this.raf);
    this.down.clear();
    this.keys.clear();
    return true;
  }
  resume() {
    audioContext()
      .resume()
      .then(() => {
        if (!this.live) return;
        this.pausing = false;
        this.prev = null;
        this.loop();
      });
  }
  stop() {
    this.live = false;
    cancelAnimationFrame(this.raf);
    this.band?.stop(0.05, this.pausing);
  }

  loop() {
    this.raf = requestAnimationFrame(() => this.loop());
    if (!this.live || this.pausing) return;
    const now = performance.now(),
      dt = Math.min(0.05, (now - (this.prev || now)) / 1000);
    this.prev = now;
    const t = this.time(now);
    this.step(t, dt);
    if (this.live) this.draw(t + this.opt.video / 1000, dt);
  } // see calibrator.js for how the two offsets work together
  step(t, dt) {
    const N = this.notes,
      S = this.song.sections;
    let s = this.sec;
    while (s + 1 < S.length && t >= S[s + 1].t - 0.05) s++;
    if (s !== this.sec) {
      this.sec = s;
      this.band.duck(null, false);
      this.on.section(S[s].name);
    }
    const cur = S[Math.max(0, s)],
      beats = dt / cur.spb;
    if (this.opt.bot) {
      for (let i = this.head; i < N.length && N[i].t <= t; i++) {
        if (!N[i].done) {
          this.press[N[i].lane] = 1;
          this.hit(N[i], 0);
        }
      }
      if (this.star >= 0.5) this.power();
    }
    while (this.head < N.length && (N[this.head].done || N[this.head].t < t - RULES.window)) {
      const n = N[this.head++];
      if (n.done) continue;
      n.done = 2;
      this.streak = 0;
      this.meter -= 0.03;
      this.band.duck(this.leadInst(), true);
      if (this.phr[n.star]) this.phr[n.star].lost = true;
    }
    this.holds.forEach((h, l) => {
      if (!h) return;
      const end = h.n.t + h.n.len,
        to = Math.min(t, end);
      if (!h.idle && to > h.at) this.score += ((to - h.at) / cur.spb) * RULES.hold * this.mult();
      h.at = Math.max(h.at, to);
      if (t >= end) {
        this.holds[l] = null;
        if (h.idle) this.band.duck(null, false);
      }
    });
    if (this.power_ && (this.star -= beats / RULES.starBeats) <= 0) {
      this.star = 0;
      this.power_ = false;
    }
    this.meter = Math.max(0, this.meter);
    if (!this.meter && this.opt.fail && !this.over && !this.opt.bot) {
      this.failed = this.over = true;
      this.band.stop(0.25);
      this.overAt = performance.now();
    }
    if (this.failed ? performance.now() - this.overAt > 900 : t > this.song.length + 1.2) {
      const end = Math.min(1, Math.max(0, t / this.song.length));
      this.stop();
      this.on.finish(this.summary(end));
      return;
    }
    this.on.hud(this, Math.max(0, Math.min(1, t / this.song.length)));
  }
  summary(end) {
    const e = [...this.errs].sort((a, b) => a - b),
      r = this.score / this.max,
      by = this.song.sections
        .map((s, k) => {
          const n = this.notes.filter((x) => x.sec === k);
          return { name: s.name, n: n.length, hit: n.filter((x) => x.done === 1).length };
        })
        .filter((x) => x.n);
    return {
      score: Math.round(this.score),
      hits: this.hits,
      total: this.notes.length,
      best: this.best,
      sharp: this.sharp,
      median: e.length ? e[e.length >> 1] * 1000 : 0,
      stars: this.failed ? 0 : [0.12, 0.3, 0.5, 0.7, 0.9].filter((x) => r >= x).length,
      failed: this.failed,
      end,
      by,
      extra: this.extra,
      bot: this.opt.bot,
    };
  }

  draw(t, dt) {
    const g = this.g,
      { w, h, cx, hw, sy, n: N, lw } = this,
      mid = (N - 1) / 2,
      half = 1 / N,
      look = RULES.look / this.opt.speed,
      L = this.look,
      C = this.C,
      P = this.P,
      col = this.power_ ? P : null;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(this.bg, 0, 0);
    g.setTransform(this.d, 0, 0, this.d, 0, 0);
    const far = this.at(1),
      near = { y: h, s: (h - this.vy) / (sy - this.vy) };
    const quad = (a, b, x0, x1) => {
      g.beginPath();
      g.moveTo(cx + x0 * hw * a.s, a.y);
      g.lineTo(cx + x1 * hw * a.s, a.y);
      g.lineTo(cx + x1 * hw * b.s, b.y);
      g.lineTo(cx + x0 * hw * b.s, b.y);
      g.fill();
    };
    // fretboard
    g.globalAlpha = L.neck.opacity;
    g.fillStyle = '#0009';
    quad(far, near, -1.1, 1.1);
    const q = g.createLinearGradient(0, far.y, 0, h);
    q.addColorStop(0, col ? shade(P, -0.76) : L.neck.color);
    q.addColorStop(1, col ? shade(P, -0.85) : shade(L.neck.color, -0.5));
    g.fillStyle = q;
    quad(far, near, -1, 1);
    if (L.lanes.tint) {
      for (let l = 0; l < N; l++) {
        const x = ((l - mid) * 2) / N;
        g.globalAlpha = L.lanes.tint;
        g.fillStyle = col || C[l];
        quad(far, near, x - half, x + half);
      }
    }
    const B = this.song.beats;
    let lo = 0,
      hi = B.length;
    const back = t - 0.4;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      B[m].t < back ? (lo = m + 1) : (hi = m);
    }
    for (let i = lo; i < B.length; i++) {
      const d = (B[i].t - t) / look;
      if (d > 1) break;
      const p = this.at(d);
      if (p.y > h + 4) continue;
      const z = p.s;
      g.globalAlpha = Math.min(1, (1 - d) * 5);
      g.fillStyle = L.neck.frets;
      if (!B[i].bar) g.globalAlpha *= 0.55;
      const th = (B[i].bar ? 4.5 : 2) * z;
      g.fillRect(cx - hw * z, p.y - th / 2, hw * 2 * z, th);
      if (B[i].bar && B[i + 2]) {
        const m = this.at((B[i + 2].t - t) / look);
        if (m.y < h && m.y > far.y + 4) {
          g.fillStyle = L.neck.edge;
          g.globalAlpha *= 0.22;
          for (const x of [-1, 1]) {
            g.beginPath();
            g.ellipse(cx + ((x * hw) / N) * m.s, m.y, 9 * m.s, 6 * m.s, 0, 0, 7);
            g.fill();
          }
        }
      }
    }
    g.globalAlpha = 1;
    for (let l = 0; l < N; l++) {
      const x = ((l - mid) * 2) / N;
      if (this.press[l] > 0 && L.lanes.flash) {
        g.globalAlpha = L.lanes.flash * this.press[l];
        g.fillStyle = col || C[l];
        quad(far, near, x - half, x + half);
        g.globalAlpha = 1;
      }
      g.fillStyle = L.neck.strings;
      const k = 0.006 + ((N - 1 - l) * 0.006) / (N - 1);
      quad(far, near, x - k, x + k);
    }
    g.fillStyle = col || L.neck.edge;
    quad(far, near, -1.045, -1);
    quad(far, near, 1, 1.045);
    // crowd meter on the left edge, star power on the right
    const m0 = this.at(0.03),
      m1 = this.at(0.62),
      mix = (k) => {
        const s = m0.s + (m1.s - m0.s) * k;
        return { s, y: this.vy + (sy - this.vy) * s };
      };
    g.fillStyle = '#0009';
    quad(m1, m0, -1.15, -1.07);
    quad(m1, m0, 1.07, 1.15);
    g.fillStyle = this.meter < 0.25 ? LANES[1] : this.meter < 0.6 ? LANES[2] : LANES[0];
    quad(mix(this.meter), m0, -1.15, -1.07);
    g.fillStyle =
      this.star >= 0.5 || this.power_
        ? this.calm || Math.sin(t * 9) > -0.3
          ? shade(P, 0.35)
          : '#fff'
        : shade(P, -0.35);
    if (this.star > 0) quad(mix(this.star), m0, 1.07, 1.15);
    // hold tails
    const vis = [];
    for (let i = Math.max(0, this.head - 24); i < this.notes.length; i++) {
      const n = this.notes[i];
      if ((n.t - t) / look > 1) break;
      if (n.done !== 1 || this.holds[n.lane]?.n === n) if (n.t + n.len > t - 0.35) vis.push(n);
    }
    for (const n of vis) {
      if (n.len) {
        const live = this.holds[n.lane]?.n === n,
          a = Math.max(live ? 0 : -0.17, (n.t - t) / look),
          b = Math.min(1, (n.t + n.len - t) / look);
        if (b <= a) continue;
        const A = this.at(a),
          Z = this.at(b),
          x = ((n.lane - mid) * 2) / N,
          dead = n.done === 2 || (live && this.holds[n.lane].idle),
          wd = ((live && !dead ? 0.225 + 0.06 * Math.sin(t * 50) : 0.18) / N) * L.notes.trail;
        g.fillStyle = dead ? '#6b625c' : shade(col || C[n.lane], -0.35);
        quad(Z, A, x - wd, x + wd);
        g.fillStyle = dead ? '#8a807a' : live ? '#fff' : col || C[n.lane];
        quad(Z, A, x - wd * 0.5, x + wd * 0.5);
      }
    }
    // pads
    const shape = L.notes.shape,
      R = lw * (shape === 'bar' ? 0.45 : 0.435);
    for (let l = 0; l < N; l++) {
      const x = this.X(l, 1),
        p = this.press[l],
        on = this.held(l) || p > 0.5,
        c = col || C[l],
        ry = R * 0.5;
      const E = (y, k, f) => {
        g.fillStyle = f;
        outline(g, shape, x, y, R * k, ry * k);
        g.fill();
      };
      E(sy + 8, 1.12, '#0009');
      E(sy + 4, 1.08, '#77777e');
      E(sy, 1.08, '#d6d6db');
      E(sy + 1, 0.96, '#141014');
      E(sy + (on ? 4 : -4), 0.84, shade(c, on ? 0.25 : -0.35));
      E(sy + (on ? 2 : -8), 0.8, on ? shade(c, 0.55) : c);
      E(sy + (on ? 2 : -8), 0.46, on ? '#fff' : '#1a1216');
    }
    if (L.labels.pads === 'always' || (L.labels.pads === 'auto' && this.kb)) {
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let l = 0; l < N; l++) {
        const s = keyLabel(this.opt.keys[N][l]),
          on = this.held(l) || this.press[l] > 0.5;
        g.font = `700 ${Math.round(R * (s.length === 1 ? 0.42 : Math.min(0.36, 1.3 / s.length)))}px Barlow,sans-serif`;
        g.fillStyle = on ? '#1a1216' : '#fff';
        g.fillText(s, this.X(l, 1), sy + (on ? 2 : -7));
      }
      g.textBaseline = 'alphabetic';
    }
    // gems, far to near
    for (let i = vis.length - 1; i >= 0; i--) {
      const n = vis[i];
      if (n.done === 1) continue;
      const d = (n.t - t) / look,
        p = this.at(d);
      if (p.y > h + 30) continue;
      const im = (
          n.star >= 0 && !this.phr[n.star].lost
            ? this.power_
              ? this.hotStar
              : this.starGems
            : this.power_
              ? this.hot
              : this.gems
        )[n.lane],
        W = lw * 0.93 * L.notes.size * p.s;
      g.globalAlpha = Math.min(1, (1 - d) * 7) * (n.done === 2 ? 0.35 : 1);
      g.drawImage(im, this.X(n.lane, p.s) - W / 2, p.y - W * 0.34, W, W * 0.625);
    }
    g.globalAlpha = 1;
    // sparks
    this.holds.forEach((x, l) => {
      if (x && !x.idle && !this.still() && Math.random() < 0.5) {
        this.fx.push({ l, age: 0.1, bits: [{ a: -Math.PI * Math.random(), v: 80 + Math.random() * 130, r: 2.5 }] });
      }
    });
    this.fx = this.fx.filter((f) => (f.age += dt) < 0.4);
    for (const f of this.fx) {
      const k = f.age / 0.4,
        x = this.X(f.l, 1);
      g.globalAlpha = 1 - k;
      if (f.bits.length !== 1) {
        g.strokeStyle = '#fff';
        g.lineWidth = 5 * (1 - k);
        outline(g, shape, x, sy - 4, R * (1 + k * 0.7), R * 0.5 * (1 + k * 0.7));
        g.stroke();
      }
      g.fillStyle = k < 0.35 ? '#fff' : col || shade(C[f.l], 0.3);
      for (const b of f.bits) {
        g.beginPath();
        g.arc(
          x + Math.cos(b.a) * b.v * f.age * 1.4,
          sy - 6 + Math.sin(b.a) * b.v * f.age * 1.8 + 260 * f.age * f.age,
          b.r * (1 - k * 0.6),
          0,
          7,
        );
        g.fill();
      }
    }
    // multiplier badge under the pads
    g.globalAlpha = 1;
    g.textAlign = 'center';
    const mu = this.mult(),
      by = (sy + h) / 2 + R * 0.22;
    g.font = `400 ${Math.round(Math.min(46, h * 0.055))}px "Bowlby One","Arial Black",sans-serif`;
    g.lineWidth = 8;
    g.strokeStyle = '#0009';
    g.lineJoin = 'round';
    g.strokeText(mu + '×', cx, by);
    g.fillStyle = col || ['#fff', '#fff', '#ffc91f', '#23b551', '#ff7a70'][Math.min(4, mu)];
    g.fillText(mu + '×', cx, by);
    const st = this.streak >= 30 ? 10 : this.streak % 10;
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i < st ? col || '#fff' : '#0008';
      g.beginPath();
      g.arc(cx + (i - 4.5) * 12, by + 15, 3.6, 0, 7);
      g.fill();
    }
    this.pops = this.pops.filter((p) => (p.age += dt) < p.life);
    for (const p of this.pops) {
      const big = p.life > 1,
        k = p.age / p.life;
      g.globalAlpha = Math.min(1, (1 - k) * 3);
      g.font = `${big ? '400 24px "Bowlby One"' : '700 17px Barlow'},sans-serif`;
      g.lineWidth = 5;
      g.strokeStyle = '#000b';
      const x = big ? cx : this.X(p.l, 1),
        y = big ? h * 0.56 - k * 14 : sy - R * 0.75 - k * 16;
      g.strokeText(p.text, x, y);
      g.fillStyle = p.col;
      g.fillText(p.text, x, y);
    }
    g.globalAlpha = 1;
    if (this.failed) {
      g.fillStyle = '#17090c99';
      g.fillRect(0, 0, w, h);
    }
    for (let l = 0; l < N; l++) this.press[l] = this.held(l) ? 1 : Math.max(0, this.press[l] - dt * 7);
  }
}
