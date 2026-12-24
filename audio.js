// Everything you hear is synthesised here from the events Strum.compile() returns.
export const Sound = (() => {
  let ctx = null,
    noise = null,
    hall = null;
  const strings = new Map();
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);

  function unlock() {
    // must run inside a tap
    if (!ctx) {
      try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
      } catch {}
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      const sr = ctx.sampleRate;
      noise = ctx.createBuffer(1, sr, sr);
      const d = noise.getChannelData(0);
      for (let i = 0; i < sr; i++) d[i] = Math.random() * 2 - 1;
      hall = ctx.createBuffer(2, (sr * 1.6) | 0, sr);
      for (let c = 0; c < 2; c++) {
        const h = hall.getChannelData(c);
        let lp = 0;
        for (let i = 0; i < h.length; i++) {
          const t = i / h.length;
          lp += (Math.random() * 2 - 1 - lp) * (0.7 - 0.5 * t);
          h[i] = lp * (1 - t) ** 3;
        }
      }
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }

  // Karplus-Strong plucked string, rendered once per pitch
  function string(midi, bright) {
    const key = midi + (bright ? 'b' : 'd');
    let s = strings.get(key);
    if (s) return s;
    const sr = ctx.sampleRate,
      f = hz(midi),
      N = Math.max(2, Math.floor(sr / f)),
      len = (sr * 3) | 0;
    const buf = ctx.createBuffer(1, len, sr),
      o = buf.getChannelData(0);
    let lp = 0,
      dc = 0;
    for (let i = 0; i < N; i++) {
      lp += (Math.random() * 2 - 1 - lp) * (bright ? 0.75 : 0.3);
      o[i] = lp;
    }
    for (let i = 0; i < N; i++) dc += o[i] / N;
    for (let i = 0; i < N; i++) o[i] -= dc;
    const pick = (N * 0.18) | 0,
      raw = o.slice(0, N);
    for (let i = 0; i < N; i++) o[i] = raw[i] - 0.7 * raw[(i - pick + N) % N];
    const loss = Math.pow(0.001, 1 / (f * (bright ? 5.5 : 3.5)));
    for (let i = N; i < len; i++) o[i] = loss * 0.5 * (o[i - N] + (i - N ? o[i - N - 1] : 0));
    let pk = 0;
    for (let i = 0; i < N * 4; i++) pk = Math.max(pk, Math.abs(o[i]));
    for (let i = 0; i < len; i++) o[i] *= 0.8 / pk;
    s = { buf, rate: (f * (N + 0.5)) / sr };
    strings.set(key, s);
    return s;
  }

  const curve = (k) => {
    const c = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = i / 511.5 - 1;
      c[i] = Math.tanh(x * k + 0.08) - Math.tanh(0.08);
    }
    return c;
  };

  class Band {
    constructor(song) {
      this.song = song;
      this.next = 0;
      this.chain = Object.create(null);
      this.ducked = null;
      this.done = false;
      const m = (this.master = ctx.createGain()),
        comp = ctx.createDynamicsCompressor();
      m.gain.value = 0.6;
      comp.threshold.value = -14;
      comp.ratio.value = 5;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;
      m.connect(comp);
      comp.connect(ctx.destination);
      this.comp = comp;
      this.verb = ctx.createConvolver();
      this.verb.buffer = hall;
      const vg = ctx.createGain();
      vg.gain.value = 0.9;
      this.verb.connect(vg);
      vg.connect(m);
      for (const [n, i] of Object.entries(song.insts)) this.chain[n] = this.build(i);
      const seen = new Set();
      for (const e of song.events)
        if (e.notes) {
          const k = song.insts[e.inst].kind;
          if (k === 'guitar' || k === 'clean' || k === 'bass')
            for (const x of e.notes) seen.add(x + (k === 'bass' ? 'd' : 'b'));
        }
      for (const k of seen) string(parseInt(k), k.endsWith('b')); // render before the song starts
    }
    build(i) {
      const input = ctx.createGain(),
        out = ctx.createGain(),
        duck = ctx.createGain(),
        pan = ctx.createStereoPanner?.() || ctx.createGain(),
        send = ctx.createGain();
      const f = (type, freq, q = 0.7, gain = 0) => {
        const b = ctx.createBiquadFilter();
        b.type = type;
        b.frequency.value = freq;
        b.Q.value = q;
        b.gain.value = gain;
        return b;
      };
      const link = (...n) => n.reduce((a, b) => (a.connect(b), b)),
        tone = i.tone ?? 0.55,
        drive = Math.max(0, Math.min(1, i.drive ?? (i.kind === 'guitar' ? 0.7 : i.kind === 'clean' ? 0.15 : 0.1)));
      const base = {
        guitar: 0.3,
        clean: 0.5,
        bass: 0.62,
        saw: 0.5,
        square: 0.42,
        pad: 0.42,
        organ: 0.42,
        bell: 0.45,
        drums: 0.95,
      }[i.kind];
      if (i.kind === 'guitar' || i.kind === 'clean' || i.kind === 'bass') {
        const sh = ctx.createWaveShaper();
        sh.curve = curve(1 + drive * drive * 34);
        if (i.kind === 'guitar') sh.oversample = '2x';
        if (i.kind === 'bass') link(input, sh, f('lowpass', 500 + tone * 1600), out);
        else
          link(
            input,
            f('highpass', 90),
            sh,
            f('highpass', 80),
            f('peaking', 750, 0.8, i.kind === 'guitar' ? 3 : 0),
            f('lowpass', 2200 + tone * 4200, 0.9),
            f('lowpass', 6500),
            out,
          );
      } else if (i.kind === 'drums') link(input, out);
      else link(input, f('lowpass', 900 + tone * 7000), out);
      out.gain.value =
        base *
        (i.vol ?? 1) *
        (i.kind === 'guitar' ? 1.1 - drive * 0.4 : i.kind === 'bass' ? 1.1 - drive * 1.2 * (1 - drive * 0.5) : 1);
      if (pan.pan) pan.pan.value = Math.max(-1, Math.min(1, i.pan ?? 0));
      send.gain.value = i.verb ?? (i.kind === 'drums' ? 0.1 : i.kind === 'bass' ? 0 : 0.18);
      link(out, duck, pan, this.master);
      duck.connect(send);
      send.connect(this.verb);
      return { input, duck, kind: i.kind };
    }
    env(g, t, dur, vel, a, rel) {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vel, t + a);
      g.gain.setValueAtTime(vel, Math.max(t + a, t + dur));
      g.gain.setTargetAtTime(0, Math.max(t + a, t + dur), rel);
    }
    play(e, t) {
      const c = this.chain[e.inst];
      if (e.drums) {
        for (const d of e.drums) this.drum(d, t, e.vel, c.input);
        return;
      }
      const v = e.vel / Math.sqrt(e.notes.length);
      e.notes.forEach((m, n) => {
        const g = ctx.createGain();
        g.connect(c.input);
        if (c.kind === 'guitar' || c.kind === 'clean' || c.kind === 'bass') {
          const s = string(m, c.kind !== 'bass'),
            src = ctx.createBufferSource();
          src.buffer = s.buf;
          src.playbackRate.value = s.rate;
          src.connect(g);
          const at = t + (e.palm ? 0 : n * 0.004),
            dur = Math.min(2.8, e.palm ? Math.min(e.dur, 0.09) : e.dur * 0.97);
          this.env(g, at, dur, v * (e.palm ? 1.1 : 1), 0.001, e.palm ? 0.025 : 0.02);
          if (e.notes.length === 1 && e.dur > 0.45 && c.kind === 'guitar') {
            const l = ctx.createOscillator(),
              lg = ctx.createGain();
            l.frequency.value = 5.6;
            lg.gain.value = 0;
            lg.gain.setValueAtTime(0, at + 0.2);
            lg.gain.linearRampToValueAtTime(s.rate * 0.007, at + 0.5);
            l.connect(lg);
            lg.connect(src.playbackRate);
            l.start(at);
            l.stop(at + dur + 0.2);
          }
          src.start(at);
          src.stop(at + dur + 0.2);
          src.onended = () => g.disconnect();
        } else {
          const f = hz(m),
            K = {
              saw: [
                ['sawtooth', 1, 0.6],
                ['sawtooth', 1.006, 0.5],
              ],
              square: [
                ['square', 1, 0.6],
                ['square', 1.004, 0.4],
              ],
              pad: [
                ['sawtooth', 0.997, 0.4],
                ['sawtooth', 1.004, 0.4],
                ['triangle', 0.5, 0.5],
              ],
              organ: [
                ['sine', 0.5, 0.4],
                ['sine', 1, 0.6],
                ['sine', 2, 0.35],
                ['sine', 3, 0.2],
              ],
              bell: [
                ['sine', 1, 0.7],
                ['sine', 2.76, 0.25],
                ['sine', 5.4, 0.1],
              ],
            }[c.kind];
          if (c.kind === 'bell') {
            g.gain.setValueAtTime(v, t);
            g.gain.setTargetAtTime(0, t, 0.35);
          } else this.env(g, t, e.dur * 0.95, v, c.kind === 'pad' ? 0.12 : 0.008, c.kind === 'pad' ? 0.2 : 0.04);
          const end = t + (c.kind === 'bell' ? 1.8 : e.dur + (c.kind === 'pad' ? 1 : 0.3));
          let last;
          for (const [type, mul, amp] of K) {
            const o = ctx.createOscillator(),
              og = ctx.createGain();
            o.type = type;
            o.frequency.value = f * mul;
            og.gain.value = amp;
            o.connect(og);
            og.connect(g);
            o.start(t);
            o.stop(end);
            last = o;
          }
          last.onended = () => g.disconnect();
        }
      });
    }
    hiss(t, len, vel, type, freq, q, out) {
      const s = ctx.createBufferSource(),
        b = ctx.createBiquadFilter(),
        g = ctx.createGain();
      s.buffer = noise;
      s.loop = true;
      b.type = type;
      b.frequency.value = freq;
      b.Q.value = q;
      g.gain.setValueAtTime(vel, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      s.connect(b);
      b.connect(g);
      g.connect(out);
      s.start(t, Math.random() * 0.5);
      s.stop(t + len);
      s.onended = () => g.disconnect();
    }
    thump(t, f0, f1, sweep, len, vel, type, out) {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + sweep);
      g.gain.setValueAtTime(vel, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g);
      g.connect(out);
      o.start(t);
      o.stop(t + len);
      o.onended = () => g.disconnect();
    }
    drum(d, t, v, out) {
      if (d === 'k') {
        this.thump(t, 170, 46, 0.07, 0.32, v, 'sine', out);
        this.hiss(t, 0.012, v * 0.5, 'highpass', 2000, 0.5, out);
      }
      if (d === 's') {
        this.thump(t, 260, 170, 0.04, 0.13, v * 0.55, 'triangle', out);
        this.hiss(t, 0.19, v * 0.55, 'highpass', 1400, 0.5, out);
      }
      if (d === 'h') this.hiss(t, 0.045, v * 0.22, 'highpass', 8000, 0.8, out);
      if (d === 'o') this.hiss(t, 0.26, v * 0.2, 'highpass', 7000, 0.8, out);
      if (d === 'x') {
        this.hiss(t, 1.3, v * 0.3, 'highpass', 4500, 0.4, out);
        this.hiss(t, 0.25, v * 0.2, 'bandpass', 3000, 0.6, out);
      }
      if (d === 'r') {
        this.hiss(t, 0.3, v * 0.13, 'bandpass', 6500, 2, out);
        this.thump(t, 3100, 3000, 0.1, 0.12, v * 0.03, 'square', out);
      }
      if (d === 't') this.thump(t, 210, 120, 0.12, 0.28, v * 0.8, 'sine', out);
      if (d === 'f') this.thump(t, 130, 68, 0.14, 0.38, v * 0.9, 'sine', out);
    }
    // song time 0 happens at audio time `zero`
    start(from = 0, lead = 0) {
      this.zero = ctx.currentTime + 0.12 + lead - from;
      this.from = from;
      this.next = this.song.events.findIndex((e) => e.t >= from - 0.001);
      if (this.next < 0) this.next = this.song.events.length;
      this.pump();
      this.timer = setInterval(() => this.pump(), 40);
    }
    pump() {
      const to = ctx.currentTime + 0.3,
        E = this.song.events;
      while (this.next < E.length && E[this.next].t + this.zero < to) {
        const e = E[this.next++];
        this.play(e, Math.max(ctx.currentTime, e.t + this.zero));
      }
    }
    tick(t, hi) {
      this.hiss(this.zero + t, 0.05, hi ? 0.5 : 0.3, 'bandpass', hi ? 3200 : 2300, 5, this.master);
    }
    tok(t) {
      // a wood block for countdowns, deeper than the tick so nobody mistakes it for the beat
      const at = Math.max(ctx.currentTime, this.zero + t);
      this.thump(at, 620, 430, 0.03, 0.09, 0.8, 'triangle', this.master);
      this.hiss(at, 0.012, 0.25, 'bandpass', 1500, 1, this.master);
    }
    duck(inst, on) {
      if (this.ducked && (this.ducked !== inst || !on)) {
        this.chain[this.ducked]?.duck.gain.setTargetAtTime(1, ctx.currentTime, 0.006);
        this.ducked = null;
      }
      if (on && inst && this.chain[inst]) {
        this.chain[inst].duck.gain.setTargetAtTime(0.06, ctx.currentTime, 0.012);
        this.ducked = inst;
      }
    }
    clank() {
      const t = ctx.currentTime;
      this.hiss(t, 0.06, 0.14, 'bandpass', 500 + Math.random() * 500, 6, this.master);
    }
    swell() {
      const t = ctx.currentTime;
      this.hiss(t, 1.1, 0.18, 'bandpass', 1800, 0.5, this.verb);
      this.thump(t, 220, 880, 0.3, 0.5, 0.14, 'triangle', this.verb);
    }
    // a crack, then a roll that darkens as it moves away. `big` is the long one, for star power itself
    thunder(big) {
      const t = ctx.currentTime,
        len = big ? 2.8 : 1.3,
        v = big ? 1 : 0.85;
      for (let i = 0; i < (big ? 5 : 3); i++)
        this.hiss(
          t + i * 0.04 + Math.random() * 0.02,
          0.1,
          v * (0.55 - i * 0.08),
          'highpass',
          1400 + Math.random() * 1800,
          0.5,
          this.master,
        );
      const roll = ctx.createBufferSource(),
        low = ctx.createBiquadFilter(),
        g = ctx.createGain(),
        shape = new Float32Array(48);
      let wobble = 1;
      for (let i = 0; i < 48; i++) {
        const x = i / 47;
        wobble += (0.45 + Math.random() * 0.55 - wobble) * 0.5;
        shape[i] = v * 1.5 * Math.min(1, i / 2) * wobble * (1 - x) ** 1.6;
      }
      roll.buffer = noise;
      roll.loop = true;
      roll.playbackRate.value = 0.7;
      low.type = 'lowpass';
      low.Q.value = 0.8;
      low.frequency.setValueAtTime(1500, t);
      low.frequency.exponentialRampToValueAtTime(170, t + len * 0.6);
      g.gain.value = 0;
      g.gain.setValueCurveAtTime(shape, t, len);
      roll.connect(low);
      low.connect(g);
      g.connect(this.master);
      g.connect(this.verb);
      roll.start(t, Math.random() * 0.5);
      roll.stop(t + len);
      roll.onended = () => g.disconnect();
    }
    stop(fade = 0.05, cut) {
      if (this.done) return;
      this.done = true;
      clearInterval(this.timer);
      if (cut || ctx.state !== 'running') return this.comp.disconnect(); // paused: a fade would only be heard on resuming
      this.master.gain.setTargetAtTime(0, ctx.currentTime, fade);
      const c = this.comp;
      setTimeout(() => c.disconnect(), fade * 6000 + 100);
    }
  }
  // steady clock: audio time, smoothed against performance.now() so motion is even
  let off = null;
  function clock(perf = performance.now()) {
    const now = performance.now(),
      o = ctx.currentTime - now / 1000;
    if (off == null || Math.abs(o - off) > 0.06 || ctx.state !== 'running') off = o;
    else off += (o - off) * 0.06;
    return perf / 1000 + off;
  }
  const lag = () => Math.min(0.3, ctx.outputLatency || ctx.baseLatency || 0);
  return {
    unlock,
    Band,
    clock,
    lag,
    get ctx() {
      return ctx;
    },
  };
})();
