// Strum: a small language that describes a song AND its note chart (3 lanes on Easy and Medium, 5 on Hard and Expert).
// Strum.compile(source, {rate}) -> song.  Strum.chart(song, level) -> gems.
// Pipeline: source text -> parse() -> AST -> run() -> timed events -> chart() -> gems.
import { StrumError } from './error.js';
import { GUIDE, guideText } from './guide.js';
import { LEVELS } from './levels.js';
import { LIMITS } from './limits.js';
import { DRUMS, KINDS, SCALES } from './music.js';
import { parse } from './parser.js';
import { rng } from './random.js';

export const Strum = (() => {
  // ---------- interpreter ----------
  function compile(src, { rate = 1 } = {}) {
    const ast = parse(src);
    const song = {
      title: 'Untitled',
      artist: 'You',
      color: '#a3122f',
      key: 'E minor',
      bpm: 120,
      events: [],
      sections: [],
      beats: [],
      insts: Object.create(null),
      hand: [],
      stars: [],
      length: 0,
    };
    const S = { bpm: 120, pc: 4, mode: 'minor', beats: 4, swing: 0, t: 0, sec: null },
      pats = Object.create(null),
      defs = Object.create(null); // no prototype: any name is free to use
    let rand = rng(1),
      budget = LIMITS.steps,
      cells = LIMITS.cells,
      math = LIMITS.math,
      line = 1,
      exprDepth = 0,
      runDepth = 0,
      bpmSet = false,
      autoStar = true;
    const bad = (m, l) => {
      throw new StrumError(m, l);
    };

    const ev = (e, env) => {
      if (++exprDepth > LIMITS.depth) bad('This sum is too long. Split it with “let”', line);
      const v = work(e, env);
      exprDepth--;
      return v;
    };
    const work = (e, env) => {
      if (--math < 0) bad('This song has too much to work out. Is a loop too long?', line);
      if (!e) return undefined;
      if (e.type === 'number') return e.value;
      if (e.type === 'variable') {
        for (let s = env; s; s = s.up) if (e.name in s.vars) return s.vars[e.name];
        bad(`Unknown variable “${e.name}”`, e.line);
      }
      if (e.type === 'function') {
        const a = e.args.map((x) => ev(x, env));
        const F = {
          rand: () => {
            const lo = a.length > 1 ? a[0] : 0,
              hi = a.length > 1 ? a[1] : (a[0] ?? 1);
            return lo + Math.floor(rand() * (hi - lo + 1));
          },
          pick: () => a[Math.floor(rand() * a.length)] ?? 0,
          min: () => a.reduce((x, y) => Math.min(x, y), Infinity),
          max: () => a.reduce((x, y) => Math.max(x, y), -Infinity),
          abs: () => Math.abs(a[0]),
          floor: () => Math.floor(a[0]),
        };
        if (!Object.hasOwn(F, e.name)) bad(`Unknown function “${e.name}”. Try ${Object.keys(F).join(', ')}`, e.line);
        return F[e.name]();
      }
      if (e.type === 'not') return +!ev(e.operand, env);
      const a = ev(e.left, env);
      if (e.operator === '&&') return a ? ev(e.right, env) : a;
      if (e.operator === '||') return a || ev(e.right, env);
      const b = ev(e.right, env);
      switch (e.operator) {
        case '+':
          return a + b;
        case '-':
          return a - b;
        case '*':
          return a * b;
        case '/':
          return b ? a / b : 0;
        case '%':
          return b ? ((a % b) + b) % b : 0;
        case '==':
          return +(a === b);
        case '!=':
          return +(a !== b);
        case '<':
          return +(a < b);
        case '>':
          return +(a > b);
        case '<=':
          return +(a <= b);
        case '>=':
          return +(a >= b);
      }
    };
    const range = (v, lo, hi, what, line) => {
      if (!(v >= lo && v <= hi)) bad(`${what} must be from ${lo} to ${hi}, not ${v}`, line);
      return v;
    };
    const evalOpts = (o, env) => Object.fromEntries(Object.entries(o).map(([k, e]) => [k, ev(e, env)]));

    const usable = (v, what, line) => {
      if (!(Math.abs(v) < LIMITS.level)) bad(`“${what}” is not a number the game can use`, line);
      return v;
    };

    const degMidi = (deg, base) => {
      const sc = SCALES[S.mode],
        n = sc.length,
        d = deg - 1;
      return base + sc[((d % n) + n) % n] + 12 * Math.floor(d / n);
    };
    const baseOf = (kind) => {
      const lo = KINDS[kind];
      return lo + ((((S.pc - lo) % 12) + 12) % 12);
    };

    // steps -> flat notes in beats: {b, d, atoms, ...}
    function flatten(bars, bpb, line) {
      const out = [],
        crowded = () => bad('This song has too many notes and rests', line);
      let last = null;
      const walk = (steps, b, d) => {
        const w = d / steps.length;
        steps.forEach((s, n) => {
          const at = b + n * w;
          if (--cells < 0) crowded();
          if (s.tie) {
            if (last) last.d += w;
            return;
          }
          if (s.rest || (s.maybe && rand() < 0.5)) {
            last = null;
            return;
          }
          if (s.group) return walk(s.group, at, w);
          last = { b: at, d: w, s, atoms: s.choices[Math.floor(rand() * s.choices.length)] };
          out.push(last);
          cells -= last.atoms.length;
        });
      };
      bars.forEach((bar, n) => walk(bar, n * bpb, bpb));
      return out;
    }

    function generate(o, kind, line) {
      // a motif, its repeat, and an answer that comes home to 1
      const bars = Math.floor(range(o.bars ?? 4, 1, 32, 'bars', line)),
        n = Math.floor(range(o.steps ?? 8, 1, 32, 'steps', line));
      const dens = range(o.density ?? 0.65, 0, 1, 'density', line),
        lo = Math.floor(range(o.low ?? 1, -14, 30, 'low', line)),
        hi = Math.max(lo, Math.floor(range(o.high ?? 8, -14, 30, 'high', line)));
      const leap = Math.max(1, Math.floor(o.leap ?? 2)),
        hold = o.hold ?? 0.4,
        r = o.seed != null ? rng(o.seed) : rand;
      const note = (deg, x = {}) => ({ choices: [[{ degree: deg, accidental: 0, octaves: 0 }]], line, ...x });
      const drum = (s) => ({ choices: [s.split('+').map((d) => ({ drum: d }))], line });
      const strong = (k) =>
        k === 0 ? 1 : (k * 2) % n === 0 ? 0.8 : (k * 4) % n === 0 ? 0.55 : (k * 8) % n === 0 ? 0.2 : 0;
      let deg = Math.min(hi, Math.max(lo, 1));
      const bar = (home) => {
        const out = [];
        for (let k = 0; k < n; k++) {
          const st = strong(k);
          if (kind === 'drums') {
            const beat = Math.floor((k * 4) / n),
              on = (k * 4) % n === 0,
              hits = [];
            if (on && beat % 2) hits.push('s');
            else if (k === 0 || (on && r() < 0.5) || r() < dens * 0.3) hits.push('k');
            if (r() < dens + st * 0.5) hits.push('h');
            out.push(hits.length ? drum(hits.join('+')) : { rest: true });
            continue;
          }
          if (home && k >= n * 0.75) {
            out.push(k === Math.ceil(n * 0.75) ? note(lo <= 1 && hi >= 1 ? 1 : deg) : { tie: true });
            continue;
          }
          if (r() < dens * (0.65 + st * 0.6)) {
            deg += Math.round((r() * 2 - 1) * leap);
            if (deg > hi) deg = hi - 1;
            if (deg < lo) deg = lo + 1;
            deg = Math.max(lo, Math.min(hi, deg));
            if (st > 0.7 && r() < 0.6) {
              const c = [1, 3, 5, 8, 10, 12]
                .filter((d) => d >= lo && d <= hi)
                .sort((a, b) => Math.abs(a - deg) - Math.abs(b - deg))[0];
              if (c != null) deg = c;
            }
            out.push(note(deg, { accent: st > 0.7 }));
          } else out.push(out.length && !out[out.length - 1].rest && r() < hold ? { tie: true } : { rest: true });
        }
        return out;
      };
      const A = bar(),
        B = bar(),
        res = [];
      for (let k = 0; k < bars; k++)
        res.push(k === bars - 1 && bars > 1 ? bar(true) : k % 4 === 3 ? bar() : k % 2 ? B : A);
      return res;
    }

    function run(list, env) {
      if (++runDepth > LIMITS.depth) bad('Too many things are nested inside each other here', line);
      for (const s of list) {
        line = s.line;
        if (--budget < 0) bad('This song runs too many steps. Is a loop too long?', s.line);
        if (
          S.sec &&
          [
            'section',
            'title',
            'artist',
            'color',
            'bpm',
            'key',
            'beats',
            'swing',
            'inst',
            'riff',
            'gen',
            'def',
          ].includes(s.type)
        )
          bad(`“${s.type}” belongs outside a section`, s.line);
        if (!S.sec && ['play', 'chart', 'star', 'ease'].includes(s.type))
          bad(`“${s.type}” belongs inside a section`, s.line);
        switch (s.type) {
          case 'title':
          case 'artist':
            song[s.type] = s.text;
            break;
          case 'color':
            if (!/^#[0-9a-f]{6}$/i.test(s.text)) bad('A color looks like "#a3122f"', s.line);
            song.color = s.text;
            break;
          case 'bpm':
            S.bpm = range(ev(s.value, env), 40, 300, 'bpm', s.line);
            if (!bpmSet) {
              song.bpm = S.bpm;
              bpmSet = true;
            }
            break;
          case 'seed':
            rand = rng(ev(s.value, env));
            break;
          case 'beats':
            S.beats = Math.floor(range(ev(s.value, env), 2, 12, 'beats', s.line));
            break;
          case 'swing':
            S.swing = range(ev(s.value, env), 0, 0.5, 'swing', s.line);
            break;
          case 'key':
            S.pc = s.pitchClass;
            S.mode = s.scale;
            if (!song.sections.length) song.key = s.label;
            break;
          case 'inst': {
            const o = evalOpts(s.options, env);
            for (const k in o) usable(o[k], k, s.line);
            song.insts[s.name] = { kind: s.kind, ...o };
            break;
          }
          case 'riff':
          case 'gen': {
            const I = Object.hasOwn(song.insts, s.instrument) && song.insts[s.instrument];
            if (!I) bad(`There is no instrument called “${s.instrument}”`, s.line);
            pats[s.name] = { on: s.instrument, bars: s.bars || generate(evalOpts(s.options, env), I.kind, s.line) };
            break;
          }
          case 'let': {
            const v = ev(s.value, env);
            let t = env;
            for (let q = env; q; q = q.up)
              if (s.name in q.vars) {
                t = q;
                break;
              }
            t.vars[s.name] = v;
            break;
          }
          case 'repeat': {
            const n = range(ev(s.value, env), 0, 500, 'repeat', s.line);
            for (let k = 0; k < n; k++) run(s.body, { vars: Object.create(null), up: env });
            break;
          }
          case 'for': {
            const a = ev(s.from, env),
              b = ev(s.to, env),
              d = a <= b ? 1 : -1;
            if (Math.abs(b - a) > 500) bad('This loop is too long', s.line);
            for (let v = a; d > 0 ? v <= b : v >= b; v += d) {
              if (v + d === v) bad('The numbers of this loop are too big to count with', s.line);
              const vars = Object.create(null);
              vars[s.name] = v;
              run(s.body, { vars, up: env });
            }
            break;
          }
          case 'if':
            if (ev(s.condition, env)) run(s.body, env);
            else if (s.otherwise) run(s.otherwise, env);
            break;
          case 'def':
            defs[s.name] = s;
            break;
          case 'call': {
            const d = Object.hasOwn(defs, s.name) && defs[s.name];
            if (!d) bad(`Nothing called “${s.name}” is defined`, s.line);
            if (d.parameters.length !== s.args.length)
              bad(`“${s.name}” takes ${d.parameters.length} value(s), not ${s.args.length}`, s.line);
            const vars = Object.create(null);
            d.parameters.forEach((p, n) => (vars[p] = ev(s.args[n], env)));
            if ((S.depth = (S.depth || 0) + 1) > 40) bad(`“${s.name}” keeps calling itself`, s.line);
            run(d.body, { vars, up: root });
            S.depth--;
            break;
          }
          case 'section':
            section(s, env);
            break;
          case 'play':
            S.sec.layers.push(
              s.parts.map((g) => {
                const P = Object.hasOwn(pats, g.name) && pats[g.name];
                if (!P) {
                  if (!Object.hasOwn(song.insts, g.name)) bad(`There is no riff called “${g.name}”`, g.line);
                  const r = Object.keys(pats).find((k) => pats[k].on === g.name);
                  bad(
                    `“${g.name}” is an instrument, not a riff. ` +
                      (r ? `Try “play ${r}”` : `Write a riff on ${g.name} first`),
                    g.line,
                  );
                }
                const o = {
                  P,
                  line: g.line,
                  up: 0,
                  oct: 0,
                  vol: 1,
                  speed: 1,
                  rev: g.reversed,
                  x: Math.floor(range(g.times ? ev(g.times, env) : 1, 1, 64, 'x', g.line)),
                };
                for (const [m, e] of g.changes) {
                  const v = ev(e, env);
                  if (m === 'fast' || m === 'slow') {
                    range(v, 0.125, 8, m, g.line);
                    o.speed *= m === 'fast' ? v : 1 / v;
                  } else o[m] = m === 'vol' ? usable(v, m, g.line) : v;
                }
                return o;
              }),
            );
            break;
          case 'chart':
            if (s.bars) S.sec.hand = { bars: s.bars, line: s.line };
            else {
              if (s.from !== 'none' && !Object.hasOwn(song.insts, s.from))
                bad(
                  Object.hasOwn(pats, s.from)
                    ? `“${s.from}” is a riff, not an instrument. Try “chart ${pats[s.from].on}”`
                    : `There is no instrument called “${s.from}”`,
                  s.line,
                );
              S.sec.from = s.from;
              S.sec.density = s.density ? range(ev(s.density, env), 0, 1, 'density', s.line) : 1;
            }
            break;
          case 'ease':
            S.sec.ease[s.side] = range(ev(s.value, env), 0, 64, 'ease', s.line) * S.beats;
            break;
          case 'star':
            S.sec.stars.push(s.first ? [ev(s.first, env), ev(s.last, env)] : [1, Infinity]);
            break;
        }
      }
      runDepth--;
    }

    function section(s, env) {
      const sec = (S.sec = {
        name: s.name,
        line: s.line,
        layers: [],
        stars: [],
        from: null,
        density: 1,
        ease: { in: 0, out: 0 },
      });
      run(s.body, { vars: Object.create(null), up: env });
      S.sec = null;
      const bpb = S.beats,
        spb = 60 / S.bpm / rate,
        segLen = (g) => ((g.P.bars.length * bpb) / g.speed) * g.x;
      const natural = Math.max(
        0,
        ...sec.layers.map((l) => l.reduce((n, g) => n + segLen(g), 0)),
        sec.hand ? sec.hand.bars.length * bpb : 0,
      );
      const total =
        (s.bars ? range(ev(s.bars, env), 1, 256, 'bars', s.line) * bpb : natural) *
        Math.floor(s.times ? range(ev(s.times, env), 1, 64, 'x', s.line) : 1);
      if (!total) bad(`Section “${s.name}” has nothing to play`, s.line);
      const end = s.to ? range(ev(s.to, env), 40, 300, 'to', s.line) : S.bpm,
        r = end / S.bpm - 1; // tempo glides evenly from S.bpm to end
      const glide = (b) => (Math.abs(r) < 1e-9 ? b * spb : ((spb * total) / r) * Math.log(1 + (r * b) / total)),
        length = glide(total);
      if (S.t + length > LIMITS.seconds) bad('This song is longer than 15 minutes', s.line);
      const t0 = S.t,
        idx = song.sections.length;
      const warp = (b) => {
        const w = Math.floor(b),
          f = b - w,
          h = 0.5 + S.swing / 3;
        return w + (f < 0.5 ? f * 2 * h : h + (f - 0.5) * 2 * (1 - h));
      };
      const T = (b) => t0 + glide(warp(b));
      const counts = Object.create(null);
      for (const layer of sec.layers)
        for (let pos = 0; pos < total - 1e-6;)
          for (const g of layer) {
            const len = g.P.bars.length * bpb,
              inst = song.insts[g.P.on],
              base = baseOf(inst.kind);
            for (let k = 0; k < g.x; k++, pos += len / g.speed) {
              if (pos >= total - 1e-6) continue;
              for (const n of flatten(g.P.bars, bpb, g.line)) {
                const b = pos + (g.rev ? len - n.b - n.d : n.b) / g.speed;
                if (b >= total - 1e-6) continue;
                const d = Math.min(n.d / g.speed, total - b),
                  e = {
                    b,
                    d,
                    t: T(b),
                    dur: Math.max(0.03, T(b + d) - T(b)),
                    inst: g.P.on,
                    sec: idx,
                    vel: g.vol * (n.s.accent ? 1.2 : 1),
                    palm: n.s.palm,
                    accent: n.s.accent,
                    bpb,
                  };
                if (inst.kind === 'drums') {
                  e.drums = n.atoms.map(
                    (a) =>
                      a.drum ||
                      bad(
                        `“${a.degree ?? 'That'}” is a note, but “${g.P.on}” is a drum kit. Use ${Object.keys(DRUMS).join(' ')}`,
                        n.s.line,
                      ),
                  );
                } else {
                  const set = new Set();
                  for (const a of n.atoms) {
                    if (a.drum) bad(`“${a.drum}” is a drum hit, but “${g.P.on}” is a ${inst.kind}`, n.s.line);
                    const sh = 12 * (g.oct + (a.octaves || 0)),
                      m = (d) =>
                        a.midi != null ? a.midi + 12 * g.oct : degMidi(a.degree + g.up + d, base) + a.accidental + sh;
                    set.add(m(0));
                    if (n.s.power) {
                      set.add(m(0) + 7);
                      set.add(m(0) + 12);
                    }
                    if (n.s.chord) {
                      set.add(m(2));
                      set.add(m(4));
                    }
                  }
                  e.notes = [...set].map((x) => Math.round(x)).sort((a, b) => a - b);
                  if (e.notes.some((x) => !(x >= 12 && x <= 115)))
                    bad('This note is too high or too low to play', n.s.line);
                }
                song.events.push(e);
                counts[g.P.on] = (counts[g.P.on] || 0) + 1;
                if (song.events.length > LIMITS.events) bad('This song has too many notes', s.line);
              }
            }
          }
      if (sec.hand)
        for (let pos = 0; pos < total - 1e-6; pos += sec.hand.bars.length * bpb)
          for (const n of flatten(sec.hand.bars, bpb, sec.hand.line)) {
            const b = pos + n.b;
            if (b >= total - 1e-6) continue;
            const d = Math.min(n.d, total - b);
            const lanes = [
              ...new Set(
                n.atoms.map((a) =>
                  a.degree >= 1 && a.degree <= 5 && !a.accidental
                    ? a.degree - 1
                    : bad('A chart uses lanes 1 to 5', n.s.line),
                ),
              ),
            ];
            song.hand.push({ b, d, t: T(b), dur: T(b + d) - T(b), lanes, sec: idx, bpb });
          }
      // which instrument goes quiet when the player misses
      const rank = (n) => (song.insts[n].kind === 'drums' ? 0 : song.insts[n].kind === 'bass' ? 1000 : 1e5) + counts[n];
      const lead = sec.from || Object.keys(counts).sort((a, b) => rank(b) - rank(a))[0] || null;
      if (sec.from && sec.from !== 'none' && !counts[sec.from])
        bad(`The chart follows “${sec.from}”, but it doesn't play in “${s.name}”`, s.line);
      if (sec.stars.length) autoStar = false;
      for (const [a, b] of sec.stars)
        song.stars.push([T(Math.max(0, (a - 1) * bpb)) - 0.01, T(Math.min(total, b * bpb)) - 0.01]);
      for (let b = 0; b < total; b++) song.beats.push({ t: t0 + glide(b), bar: b % bpb === 0 });
      S.t = t0 + length;
      S.bpm = end;
      song.sections.push({
        name: s.name,
        line: s.line,
        t: t0,
        end: S.t,
        spb: length / total,
        spb0: spb,
        spb1: 60 / end / rate,
        beats: total,
        ease: sec.ease,
        bpb,
        lead,
        hand: !!sec.hand,
        density: sec.density,
      });
    }

    const root = { vars: Object.create(null), up: null };
    run(ast, root);
    if (!song.sections.length) bad('Add at least one section, so there is something to play', 1);
    song.length = S.t;
    song.events.sort((a, b) => a.t - b.t);
    song.hand.sort((a, b) => a.t - b.t);
    if (autoStar) {
      const bars = song.beats.filter((b) => b.bar);
      for (let k = 4; k + 2 < bars.length; k += 8) song.stars.push([bars[k].t - 0.01, bars[k + 2].t - 0.01]);
    }
    return song;
  }

  // ---------- chart generator ----------
  function chart(song, level) {
    const L = LEVELS[level],
      M = L.lanes,
      gems = [];
    let prev = null;
    song.sections.forEach((sec, si) => {
      if (sec.lead === 'none' && !sec.hand) return;
      let src;
      if (sec.hand) {
        src = song.hand.filter((h) => h.sec === si);
        const wide = src.some((h) => h.lanes.some((l) => l > 2)); // a five-lane chart folds into three on the easier levels
        src = src.map((h) => ({
          ...h,
          fixed: wide && M === 3 ? [...new Set(h.lanes.map((l) => [0, 0, 1, 2, 2][l]))] : h.lanes,
        }));
      } else {
        const by = new Map(); // one instrument may have several layers: merge what lands together
        for (const e of song.events)
          if (e.sec === si && e.inst === sec.lead) {
            const k = Math.round(e.b * 96),
              o = by.get(k);
            if (!o) by.set(k, { ...e, notes: e.notes && [...e.notes], drums: e.drums && [...e.drums] });
            else {
              if (e.notes) o.notes.push(...e.notes);
              if (e.drums) o.drums.push(...e.drums);
              o.d = Math.max(o.d, e.d);
              o.dur = Math.max(o.dur, e.dur);
            }
          }
        src = [...by.values()];
        if (src[0]?.drums) {
          if (level < 3) src = src.filter((e) => e.drums.some((d) => !'hor'.includes(d)));
          for (const e of src) {
            const l = [
              ...new Set(
                e.drums.map((d) =>
                  M === 5
                    ? { k: 0, s: 1, h: 2, o: 3, r: 3, t: 3, x: 4, f: 4 }[d]
                    : 'kf'.includes(d)
                      ? 0
                      : 'st'.includes(d)
                        ? 1
                        : 2,
                ),
              ),
            ].sort();
            e.fixed = l.length > 1 && level < 3 ? l.filter((x) => x !== 2).slice(0, 2) : l.slice(0, 2);
            e.dur = 0;
          }
        }
      }
      // thin out: strongest beats claim their place first
      const w = (e) => {
        const p = e.b % e.bpb;
        return (
          (p < 0.01
            ? 4
            : Math.abs(p % 1) < 0.01
              ? 3
              : Math.abs(p % 0.5) < 0.01
                ? 2
                : Math.abs(p % 0.25) < 0.01
                  ? 1
                  : 0) +
          (e.accent ? 1.5 : 0) +
          Math.min(1.5, e.d)
        );
      };
      const kept = [],
        gap = Math.max(L.gap, L.weight * sec.spb * 0.95) / Math.max(0.15, sec.density);
      const eased = (b) => {
        const { in: a, out: z } = sec.ease,
          p = Math.min(a ? b / a : 1, z ? (sec.beats - b) / z : 1);
        return p >= 0.999 ? 0 : sec.spb * (p < 0.34 ? 0.95 : 0.47);
      };
      for (const e of [...src].sort((a, b) => w(b) - w(a) || a.t - b.t)) {
        const g =
          level === 2 && Math.abs(e.b % 0.5) > 0.01 && Math.abs(e.b % 0.5) < 0.49
            ? Math.max(gap, 0.24, eased(e.b))
            : Math.max(gap, eased(e.b)); // Hard stays on the eighth notes when it is fast
        if (!kept.some((k) => Math.abs(k.t - e.t) < g - 0.004)) kept.push(e);
      }
      kept.sort((a, b) => a.t - b.t);
      while (kept.length && gems.length && kept[0].t - gems.at(-1).t < gap - 0.004) gems.pop(); // make room where two sections meet
      if (kept.length) for (const g of gems) if (g.len && g.t + g.len > kept[0].t - 0.1) ((g.len = 0), (g.beats = 0));
      // lanes: rank the pitches inside each two-bar phrase
      const phrases = new Map();
      for (const e of kept)
        if (!e.fixed) {
          const k = Math.floor(e.b / e.bpb / 2);
          (phrases.get(k) || phrases.set(k, []).get(k)).push(e);
        }
      const all = kept.filter((e) => e.notes).map((e) => e.notes.at(-1)),
        mid = all.reduce((a, b) => a + b, 0) / (all.length || 1),
        low = Math.min(...all),
        span = Math.max(...all) - low || 1;
      for (const ph of phrases.values()) {
        const u = [...new Set(ph.map((e) => e.notes.at(-1)))].sort((a, b) => a - b),
          avg = u.reduce((a, b) => a + b, 0) / u.length;
        for (const e of ph) {
          const r = u.indexOf(e.notes.at(-1));
          e.lane =
            u.length >= M
              ? Math.floor((r * M) / u.length)
              : M === 5
                ? r + Math.round(((M - u.length) * (avg - low)) / span) // few pitches: sit low or high on the neck
                : u.length === 1
                  ? 1
                  : r + (avg > mid ? 1 : 0);
        }
      }
      kept.forEach((e, n) => {
        let lanes = e.fixed;
        if (!lanes) {
          let l = e.lane;
          const dt = prev ? e.t - prev.t : 9;
          if (dt < 0.16 && prev.lanes.includes(l))
            l =
              prev.pp === e.notes.at(-1) && prev.back != null
                ? prev.back
                : l === 0
                  ? 1
                  : l === M - 1
                    ? M - 2
                    : l + (n % 2 ? -1 : 1); // no one-thumb jackhammers
          if (dt < 0.16 && prev.lanes.includes(l))
            l = [l - 1, l + 1, l - 2, l + 2].find((x) => x >= 0 && x < M && !prev.lanes.includes(x)) ?? l; // the last hit was a chord
          lanes = [l];
          if (e.notes.length > 1 && !e.palm && dt > 0.2 && (e.d >= L.chord || (e.accent && L.chord < 9))) {
            if (M === 3) lanes = l === 0 ? [0, 1] : l === 2 ? [1, 2] : [0, 2];
            else {
              const w = level === 3 && e.accent ? 2 : 1,
                a = Math.min(l, M - 1 - w);
              lanes = [a, a + w];
            }
          }
          prev = { t: e.t, lanes, back: prev && dt < 0.16 ? prev.lanes[0] : null, pp: e.notes.at(-1) };
        } else if (lanes.length > 1 && level === 0) lanes = [lanes[0]];
        const next = kept[n + 1];
        let len = e.dur;
        if (next) len = Math.min(len, next.t - e.t - 0.12);
        else len -= 0.08;
        if (len < 0.38 || e.d < 0.95) len = 0;
        for (const lane of lanes) gems.push({ t: e.t, b: e.b, lane, len, beats: len / sec.spb, sec: si, star: -1 });
      });
    });
    gems.sort((a, b) => a.t - b.t || a.lane - b.lane);
    song.stars.forEach(([a, b], k) =>
      gems.forEach((g) => {
        if (g.t >= a && g.t < b) g.star = k;
      }),
    );
    return gems;
  }

  return { compile, chart, LEVELS, GUIDE, guideText, StrumError, rng, SCALES, KINDS };
})();
