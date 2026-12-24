// Strum: a small language that describes a song AND its note chart (3 lanes on Easy and Medium, 5 on Hard and Expert).
// Strum.compile(source, {rate}) -> song.  Strum.chart(song, level) -> gems.
// Pipeline: source text -> parse() -> AST -> run() -> timed events -> chart() -> gems.
const Strum = (() => {
  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    harmonic: [0, 2, 3, 5, 7, 8, 11],
    locrian: [0, 1, 3, 5, 6, 8, 10],
    melodic: [0, 2, 3, 5, 7, 9, 11], // melodic minor, the rising form in both directions
    pentatonic: [0, 3, 5, 7, 10],
    'major pentatonic': [0, 2, 4, 7, 9],
    blues: [0, 3, 5, 6, 7, 10],
  };
  // other names for the same scales
  Object.assign(SCALES, {
    aeolian: SCALES.minor,
    ionian: SCALES.major,
    'natural minor': SCALES.minor,
    'harmonic minor': SCALES.harmonic,
    'melodic minor': SCALES.melodic,
    'minor pentatonic': SCALES.pentatonic,
  });
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const KINDS = { guitar: 40, clean: 40, bass: 28, saw: 52, square: 52, pad: 52, organ: 52, bell: 64, drums: 0 }; // lowest note of degree 1
  const DRUMS = { k: 'kick', s: 'snare', h: 'hat', o: 'open hat', x: 'crash', r: 'ride', t: 'tom', f: 'floor tom' };
  const INST_OPTS = ['vol', 'pan', 'drive', 'tone', 'verb'];
  const GEN_OPTS = ['bars', 'steps', 'density', 'low', 'high', 'leap', 'hold', 'seed'];
  const PLAY_OPTS = ['up', 'oct', 'vol', 'fast', 'slow'];
  const SAMPLE = {
    bpm: 120,
    beats: 4,
    seed: 7,
    swing: 0.3,
    vol: 0.8,
    pan: -0.3,
    drive: 0.7,
    tone: 0.5,
    verb: 0.4,
    bars: 4,
    steps: 16,
    density: 0.7,
    low: 1,
    high: 8,
    hold: 0.4,
    up: 2,
    oct: 1,
    to: 170,
  };
  const RESERVED = new Set([
    'title',
    'artist',
    'color',
    'bpm',
    'seed',
    'beats',
    'swing',
    'key',
    'inst',
    'riff',
    'gen',
    'section',
    'play',
    'chart',
    'star',
    'ease',
    'to',
    'let',
    'repeat',
    'for',
    'if',
    'else',
    'def',
    'x',
    'rev',
    'on',
    'in',
    ...INST_OPTS,
    ...GEN_OPTS,
    ...PLAY_OPTS,
  ]);
  const VERSION = 1; // of the language. What may change within a version: docs/strum-versions.md
  const LIMITS = {
    steps: 20000,
    events: 20000,
    seconds: 900,
    cells: 400000, // steps read out of riffs, rests and holds included, plus the notes stacked in them
    math: 1000000, // parts of expressions worked out
    token: 1000, // characters in one step of a riff
    level: 1e30, // of a volume or another sound option: far beyond any use, and still a number the browser's sound accepts
    nest: 200, // brackets, blocks and else-ifs inside each other in the source
    depth: 500,
  }; // the same while the song runs, where definitions add up, and the terms of one long sum

  class StrumError extends Error {
    constructor(msg, line) {
      super(msg);
      this.line = line;
    }
  }
  const rng = (seed) => {
    let a = (seed * 2654435761) >>> 0 || 1;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // ---------- parser ----------
  function parse(src) {
    let i = 0,
      nest = 0;
    const breaks = [];
    for (let k = src.indexOf('\n'); k >= 0; k = src.indexOf('\n', k + 1)) breaks.push(k);
    const lineAt = (p) => {
      let lo = 0,
        hi = breaks.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (breaks[mid] < p) lo = mid + 1;
        else hi = mid;
      }
      return lo + 1;
    }; // line breaks before p, plus one
    const fail = (msg, p = i) => {
      throw new StrumError(msg, lineAt(p));
    };
    const inside = (read) => {
      if (++nest > LIMITS.nest) fail('Too many things are nested inside each other here');
      const r = read();
      nest--;
      return r;
    };
    const ws = () => {
      for (;;) {
        while (i < src.length && /\s/.test(src[i])) i++;
        if (src[i] === '/' && src[i + 1] === '/') {
          while (i < src.length && src[i] !== '\n') i++;
        } else return;
      }
    };
    const at = (re) => {
      ws();
      re.lastIndex = i;
      const m = re.exec(src);
      return m && m.index === i ? m[0] : null;
    };
    const ID = /[A-Za-z_]\w*/y;
    const peek = () => at(ID);
    const is = (s) => {
      ws();
      return src.startsWith(s, i);
    };
    const eat = (s) => {
      if (is(s)) {
        i += s.length;
        return true;
      }
      return false;
    };
    const need = (s, why) => {
      if (!eat(s)) fail(`Expected “${s}” ${why}`);
    };
    const word = (w) => {
      if (peek() === w) {
        i += w.length;
        return true;
      }
      return false;
    };
    const ident = (what) => {
      const w = peek();
      if (!w) fail(`Expected ${what}`);
      i += w.length;
      return w;
    };
    const str = (what) => {
      const s = at(/"[^"\n]*"/y);
      if (!s) fail(`Expected ${what} in double quotes`);
      i += s.length;
      return s.slice(1, -1);
    };

    const LEVELS = [['||'], ['&&'], ['==', '!=', '<=', '>=', '<', '>'], ['+', '-'], ['*', '/', '%']];
    function expr(l = 0) {
      if (l === LEVELS.length) return inside(unary);
      let a = expr(l + 1);
      for (;;) {
        ws();
        const op = LEVELS[l].find((o) => src.startsWith(o, i));
        if (!op) return a;
        i += op.length;
        a = { op, a, b: expr(l + 1) };
      }
    }
    function unary() {
      if (eat('-')) return { op: '-', a: { n: 0 }, b: inside(unary) };
      if (is('!') && !is('!=')) {
        eat('!');
        return { op: '!', a: inside(unary) };
      }
      if (eat('(')) {
        const e = expr();
        need(')', 'to close the bracket');
        return e;
      }
      const num = at(/\d+(\.\d+)?|\.\d+/y);
      if (num) {
        i += num.length;
        return { n: +num };
      }
      const p = i,
        w = peek();
      if (!w) fail('Expected a number or a variable');
      i += w.length;
      if (eat('(')) return { fn: w, args: args(expr), line: lineAt(p) };
      return { v: w, line: lineAt(p) };
    }
    function args(item) {
      const out = [];
      if (eat(')')) return out;
      do out.push(item());
      while (eat(','));
      need(')', 'after the arguments');
      return out;
    }

    // a value that must follow a word: "slow" then a new command means the number was forgotten
    const names = new Set();
    function value(word, p) {
      const w = peek(),
        start = at(/[\w.(!-]/y);
      if (!start || at(/\.\./y) || (w && RESERVED.has(w) && !names.has(w)))
        fail(`“${word}” needs a number, like “${word} ${SAMPLE[word] ?? 2}”`, p);
      return expr();
    }
    function notation() {
      // raw text up to }, then steps
      need('{', 'to start the notes');
      const start = i;
      let text = '';
      while (i < src.length && src[i] !== '}') {
        if (src[i] === '/' && src[i + 1] === '/')
          while (i < src.length && src[i] !== '\n') {
            text += ' ';
            i++;
          }
        else text += src[i++];
      }
      if (src[i] !== '}') fail('These notes are never closed with “}”', start - 1);
      i++;
      const bars = [[]],
        stack = [bars[0]];
      for (const m of text.matchAll(/\n|\||\[|\]|[^\s\[\]|]+/g)) {
        const tok = m[0],
          p = start + m.index,
          cur = stack[stack.length - 1];
        if (tok.length > LIMITS.token) fail('This note is too long', p);
        if (tok === '\n') {
          if (stack.length === 1 && cur.length) {
            bars.push([]);
            stack[0] = bars[bars.length - 1];
          }
        } else if (tok === '|') {
          if (stack.length > 1) fail('Close “]” before the bar line', p);
          bars.push([]);
          stack[0] = bars[bars.length - 1];
        } else if (tok === '[') {
          if (stack.length > LIMITS.nest) fail('Too many “[” are nested inside each other here', p);
          const g = { group: [] };
          cur.push(g);
          stack.push(g.group);
        } else if (tok === ']') {
          if (stack.length < 2) fail('This “]” has no matching “[”', p);
          if (!cur.length) fail('Empty “[ ]”', p);
          stack.pop();
        } else if (/^\??(\*\d+)?$/.test(tok) && cur.length && cur[cur.length - 1].group) {
          const g = cur[cur.length - 1];
          if (tok[0] === '?') g.maybe = true;
          const n = Math.min(64, +(tok.split('*')[1] || 1));
          for (let k = 1; k < n; k++) cur.push(g);
        } else {
          const [, body, rep] = /^(.*?)(?:\*(\d+))?$/.exec(tok),
            s = step(body, p);
          for (let k = Math.min(64, +(rep || 1)); k > 0; k--) cur.push(s);
        }
      }
      if (stack.length > 1) fail('A “[” is never closed', start);
      const full = bars.filter((b) => b.length);
      if (!full.length) fail('There are no notes here', start);
      return full;
    }
    function step(tok, p) {
      if (tok === '.') return { rest: true };
      if (tok === '~') return { tie: true };
      const m = /^(.+?)([pcm]*)(!?)(\??)$/.exec(tok),
        line = lineAt(p);
      const alts = (m ? m[1] : tok).split('/').map((a) => a.split('+').map((s) => atom(s, tok, p)));
      return {
        alts,
        line,
        power: m[2].includes('p'),
        chord: m[2].includes('c'),
        palm: m[2].includes('m'),
        accent: !!m[3],
        maybe: !!m[4],
      };
    }
    function atom(s, tok, p) {
      let m;
      if ((m = /^([#b]?)([1-9])([',]*)$/.exec(s)))
        return {
          deg: +m[2],
          acc: m[1] === '#' ? 1 : m[1] ? -1 : 0,
          oct: [...m[3]].reduce((o, c) => o + (c === "'" ? 1 : -1), 0),
        };
      if ((m = /^([A-G])([#b]?)([0-8])$/.exec(s)))
        return { midi: PC[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + 12 * (+m[3] + 1) };
      if (Object.hasOwn(DRUMS, s)) return { drum: s };
      fail(`I can't read the note “${tok}”`, p);
    }
    const opts = (allowed) => {
      const o = {};
      for (;;) {
        const w = peek();
        if (!allowed.includes(w)) return o;
        const p = i;
        i += w.length;
        o[w] = value(w, p);
      }
    };
    const block = (why) => {
      need('{', why);
      const out = [];
      while (!eat('}')) {
        ws();
        if (i >= src.length) fail('A “{” is never closed');
        out.push(inside(stmt));
      }
      return out;
    };

    function version() {
      // the first command, if it is there. Checked before the rest is read, which may be written in ways this version does not know
      ws();
      const p = i;
      if (peek() !== 'strum') return;
      i += 5;
      if (is('(')) {
        i = p;
        return;
      } // a definition may have this name
      const n = at(/[\w.]+/y);
      if (!/^0*[1-9]\d*$/.test(n || '')) fail('The language version is a whole number, like “strum 1”', p);
      i += n.length;
      if (+n > VERSION)
        throw Object.assign(new StrumError(`This song needs a newer version of the game (Strum ${n})`, lineAt(p)), {
          newer: true,
        });
    }
    function stmt() {
      ws();
      const p = i,
        w = peek(),
        line = lineAt(p);
      if (!w) fail(`I didn't expect “${src[i]}” here`);
      i += w.length;
      const N = (o) => ({ k: w, line, ...o });
      switch (w) {
        case 'title':
        case 'artist':
        case 'color':
          return N({ s: str(`the ${w}`) });
        case 'bpm':
        case 'seed':
        case 'beats':
        case 'swing':
          return N({ e: value(w, p) });
        case 'key': {
          const t = at(/[A-G][#b]?/y);
          if (!t) fail('Expected a key such as E or F#');
          i += t.length;
          let mode = ident('a scale such as minor');
          const two = mode + ' ' + peek();
          if (Object.hasOwn(SCALES, two)) {
            word(peek());
            mode = two;
          } // such as: melodic minor
          if (!Object.hasOwn(SCALES, mode)) fail(`Unknown scale “${mode}”. Try ${Object.keys(SCALES).join(', ')}`);
          return N({ pc: (PC[t[0]] + (t[1] === '#' ? 1 : t[1] ? 11 : 0)) % 12, mode, label: t + ' ' + mode });
        }
        case 'inst': {
          const name = ident('a name');
          need('=', 'after the instrument name');
          const kind = ident('an instrument');
          if (!Object.hasOwn(KINDS, kind)) fail(`Unknown instrument “${kind}”. Try ${Object.keys(KINDS).join(', ')}`);
          return N({ name, kind, o: opts(INST_OPTS) });
        }
        case 'riff': {
          const name = ident('a name');
          if (!word('on')) fail('Expected “on” and an instrument name');
          return N({ name, on: ident('an instrument name'), bars: notation() });
        }
        case 'gen': {
          const name = ident('a name');
          if (!word('on')) fail('Expected “on” and an instrument name');
          return N({ name, on: ident('an instrument name'), o: opts(GEN_OPTS) });
        }
        case 'section': {
          const name = str('the section name');
          let x, bars, to;
          for (;;) {
            const q = at(/x\d+\b/y);
            if (q) {
              i += q.length;
              x = { n: +q.slice(1) };
            } else {
              const p = i;
              if (word('x')) x = value('x', p);
              else if (word('bars')) bars = value('bars', p);
              else if (word('to')) to = value('to', p);
              else break;
            }
          }
          return N({ name, x, bars, to, body: block('to start the section') });
        }
        case 'play': {
          const segs = [];
          do {
            const ln = (ws(), lineAt(i)),
              name = ident('a riff name'),
              seg = { name, line: ln, mods: [] };
            for (;;) {
              const q = at(/x\d+\b/y),
                m = peek();
              if (q) {
                i += q.length;
                seg.x = { n: +q.slice(1) };
              } else if (word('x')) seg.x = value('x', i - 1);
              else if (word('rev')) seg.rev = true;
              else if (PLAY_OPTS.includes(m)) {
                const p = i;
                i += m.length;
                seg.mods.push([m, value(m, p)]);
              } else break;
            }
            segs.push(seg);
          } while (eat(','));
          return N({ segs });
        }
        case 'chart':
          if (is('{')) return N({ bars: notation() });
          return N({
            from: ident('an instrument name, “none”, or “{”'),
            density: word('density') ? value('density', i - 1) : null,
          });
        case 'ease': {
          const dir = word('in') ? 'in' : word('out') ? 'out' : fail('Expected “in” or “out”, as in: ease in 2');
          return N({ dir, e: value('ease ' + dir, p) });
        }
        case 'star': {
          ws();
          if (at(/[\d(]/y)) {
            const a = expr();
            return N({ a, b: eat('..') ? expr() : a });
          }
          return N({});
        }
        case 'let': {
          const name = ident('a variable name');
          need('=', 'after the variable name');
          names.add(name);
          return N({ name, e: expr() });
        }
        case 'repeat':
          return N({ e: value(w, p), body: block('after repeat') });
        case 'for': {
          const name = ident('a variable name');
          names.add(name);
          if (!word('in')) fail('Expected “in”, as in: for i in 1..4');
          const a = expr();
          need('..', 'between the two ends');
          return N({ name, a, b: expr(), body: block('after for') });
        }
        case 'if': {
          const e = expr(),
            body = block('after if');
          let other = null;
          if (word('else')) other = peek() === 'if' ? [inside(stmt)] : block('after else');
          return N({ e, body, other });
        }
        case 'def': {
          const name = ident('a name');
          need('(', 'after the name');
          return N({
            name,
            params: args(() => {
              const n = ident('a parameter name');
              names.add(n);
              return n;
            }),
            body: block('to start the definition'),
          });
        }
      }
      if (w === 'strum' && !is('(')) fail('The language version goes at the very top of the song', p);
      if (eat('(')) return { k: 'call', name: w, args: args(expr), line };
      fail(`Unknown command “${w}”`, p);
    }
    version();
    const out = [];
    for (;;) {
      ws();
      if (i >= src.length) return out;
      out.push(stmt());
    }
  }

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
      if ('n' in e) return e.n;
      if (e.v) {
        for (let s = env; s; s = s.up) if (e.v in s.vars) return s.vars[e.v];
        bad(`Unknown variable “${e.v}”`, e.line);
      }
      if (e.fn) {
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
        if (!Object.hasOwn(F, e.fn)) bad(`Unknown function “${e.fn}”. Try ${Object.keys(F).join(', ')}`, e.line);
        return F[e.fn]();
      }
      const a = ev(e.a, env);
      if (e.op === '!') return +!a;
      if (e.op === '&&') return a ? ev(e.b, env) : a;
      if (e.op === '||') return a || ev(e.b, env);
      const b = ev(e.b, env);
      switch (e.op) {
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
          last = { b: at, d: w, s, atoms: s.alts[Math.floor(rand() * s.alts.length)] };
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
      const note = (deg, x = {}) => ({ alts: [[{ deg, acc: 0, oct: 0 }]], line, ...x });
      const drum = (s) => ({ alts: [s.split('+').map((d) => ({ drum: d }))], line });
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
          ].includes(s.k)
        )
          bad(`“${s.k}” belongs outside a section`, s.line);
        if (!S.sec && ['play', 'chart', 'star', 'ease'].includes(s.k)) bad(`“${s.k}” belongs inside a section`, s.line);
        switch (s.k) {
          case 'title':
          case 'artist':
            song[s.k] = s.s;
            break;
          case 'color':
            if (!/^#[0-9a-f]{6}$/i.test(s.s)) bad('A color looks like "#a3122f"', s.line);
            song.color = s.s;
            break;
          case 'bpm':
            S.bpm = range(ev(s.e, env), 40, 300, 'bpm', s.line);
            if (!bpmSet) {
              song.bpm = S.bpm;
              bpmSet = true;
            }
            break;
          case 'seed':
            rand = rng(ev(s.e, env));
            break;
          case 'beats':
            S.beats = Math.floor(range(ev(s.e, env), 2, 12, 'beats', s.line));
            break;
          case 'swing':
            S.swing = range(ev(s.e, env), 0, 0.5, 'swing', s.line);
            break;
          case 'key':
            S.pc = s.pc;
            S.mode = s.mode;
            if (!song.sections.length) song.key = s.label;
            break;
          case 'inst': {
            const o = evalOpts(s.o, env);
            for (const k in o) usable(o[k], k, s.line);
            song.insts[s.name] = { kind: s.kind, ...o };
            break;
          }
          case 'riff':
          case 'gen': {
            const I = Object.hasOwn(song.insts, s.on) && song.insts[s.on];
            if (!I) bad(`There is no instrument called “${s.on}”`, s.line);
            pats[s.name] = { on: s.on, bars: s.bars || generate(evalOpts(s.o, env), I.kind, s.line) };
            break;
          }
          case 'let': {
            const v = ev(s.e, env);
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
            const n = range(ev(s.e, env), 0, 500, 'repeat', s.line);
            for (let k = 0; k < n; k++) run(s.body, { vars: Object.create(null), up: env });
            break;
          }
          case 'for': {
            const a = ev(s.a, env),
              b = ev(s.b, env),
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
            if (ev(s.e, env)) run(s.body, env);
            else if (s.other) run(s.other, env);
            break;
          case 'def':
            defs[s.name] = s;
            break;
          case 'call': {
            const d = Object.hasOwn(defs, s.name) && defs[s.name];
            if (!d) bad(`Nothing called “${s.name}” is defined`, s.line);
            if (d.params.length !== s.args.length)
              bad(`“${s.name}” takes ${d.params.length} value(s), not ${s.args.length}`, s.line);
            const vars = Object.create(null);
            d.params.forEach((p, n) => (vars[p] = ev(s.args[n], env)));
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
              s.segs.map((g) => {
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
                  rev: g.rev,
                  x: Math.floor(range(g.x ? ev(g.x, env) : 1, 1, 64, 'x', g.line)),
                };
                for (const [m, e] of g.mods) {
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
            S.sec.ease[s.dir] = range(ev(s.e, env), 0, 64, 'ease', s.line) * S.beats;
            break;
          case 'star':
            S.sec.stars.push(s.a ? [ev(s.a, env), ev(s.b, env)] : [1, Infinity]);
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
        Math.floor(s.x ? range(ev(s.x, env), 1, 64, 'x', s.line) : 1);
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
                        `“${a.deg ?? 'That'}” is a note, but “${g.P.on}” is a drum kit. Use ${Object.keys(DRUMS).join(' ')}`,
                        n.s.line,
                      ),
                  );
                } else {
                  const set = new Set();
                  for (const a of n.atoms) {
                    if (a.drum) bad(`“${a.drum}” is a drum hit, but “${g.P.on}” is a ${inst.kind}`, n.s.line);
                    const sh = 12 * (g.oct + (a.oct || 0)),
                      m = (d) => (a.midi != null ? a.midi + 12 * g.oct : degMidi(a.deg + g.up + d, base) + a.acc + sh);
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
                  a.deg >= 1 && a.deg <= 5 && !a.acc ? a.deg - 1 : bad('A chart uses lanes 1 to 5', n.s.line),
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
  const LEVELS = [
    { name: 'Easy', lanes: 3, gap: 0.62, weight: 1, chord: Infinity },
    { name: 'Medium', lanes: 3, gap: 0.29, weight: 0.5, chord: Infinity },
    { name: 'Hard', lanes: 5, gap: 0.17, weight: 0, chord: 1 },
    { name: 'Expert', lanes: 5, gap: 0.085, weight: 0, chord: 0.7 },
  ];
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

  const GUIDE = [
    [
      'Set up the song',
      [
        [
          'strum 1',
          'The version of the language. It comes first; only comments may stand above it. A song without it is version 1.',
        ],
        ['title "Name"   artist "You"', 'Shown on the poster.'],
        ['bpm 128   beats 4   swing 0.3', 'Speed, beats per bar, shuffle (0 to 0.5).'],
        [
          'key E minor',
          'Seven-note scales: major (or ionian), minor (natural minor, or aeolian), harmonic minor, melodic minor, dorian, phrygian, lydian, mixolydian, locrian. Shorter ones: minor pentatonic, major pentatonic (5 notes, so 6 is the next 1 up) and blues (6 notes). bpm and key can change between sections.',
        ],
        ['color "#a3122f"   seed 7', 'Poster and stage colour. The seed fixes every random choice.'],
        [
          'inst gtr = guitar drive 0.7',
          'Kinds: guitar, clean, bass, saw, square, pad, organ, bell, drums. Options: vol, pan, drive, tone, verb (0 to 1; pan -1 to 1).',
        ],
      ],
    ],
    [
      'Write riffs',
      [
        [
          'riff main on gtr { 1 . 3 4 | 5 ~ ~ . }',
          'Each bar is split evenly between its steps. A | or a new line starts the next bar, so keep a bar on one line. Numbers are notes of the key.',
        ],
        [
          '.   ~   [1 3]   1*4',
          'Rest, hold the last note, squeeze several notes into one step (played in turn, not as a chord), repeat a step.',
        ],
        ["1'   1,   #4   b7   E2", 'Octave up, octave down, sharp, flat, exact pitch.'],
        ['1p   1c   1m   1!   1+5', 'Power chord, full chord, palm mute, accent, notes together. They combine: 1pm!'],
        [
          '1+3+4   1+2+4   1+2+5',
          'Chords in short scales: 1c only makes an ordinary chord in seven-note scales. Spell it out instead: 1+3+4 in major pentatonic, 1+2+4 in minor pentatonic, 1+2+5 in blues.',
        ],
        [
          '1+5',
          'Power chords in locrian: 1p always adds a perfect fifth, which clashes with the flat fifth of the scale. 1+5 stays in the scale.',
        ],
        ['1?   1/3/5', 'Play it half of the time. Pick one at random.'],
        [
          'riff beat on kit { k h s h  k+h h s o }',
          'Drums: k kick, s snare, h hat, o open hat, x crash, r ride, t tom, f floor tom.',
        ],
        [
          'gen solo on gtr bars 4 steps 16 density 0.7 low 5 high 14',
          'Writes a riff for you. Also: leap (biggest jump), hold (0 to 1), seed.',
        ],
      ],
    ],
    [
      'Arrange',
      [
        [
          'section "Verse" x2 { play main  play beat }',
          'Everything in a section plays together. Short parts loop to fill it. Set a length with: section "Verse" bars 8',
        ],
        [
          'bpm 84   section "Rise" bars 4 to 170 { }',
          'Glides the tempo from 84 to 170 across the section, so a fast part does not start out of nowhere. The song stays at 170 after it. Works for slowing down too.',
        ],
        [
          'play main, main up 3, main x2 oct 1',
          'Commas play parts in turn. Also: vol 0.6, fast 2, slow 2, rev. Play takes riff names, not instrument names.',
        ],
      ],
    ],
    [
      'Make it playable',
      [
        [
          'chart gtr density 0.8',
          'Builds the note chart from an instrument. Leave it out to follow the lead part. "chart none" gives the player a break.',
        ],
        [
          'chart { 1 . 2 . | 1+3 ~ ~ . }',
          'Write the chart yourself. The numbers are lanes here, 1 to 5. Easy and Medium fold them into three.',
        ],
        [
          'ease in 2   ease out 2',
          'Builds the note chart up over the first 2 bars of the section, or winds it down over the last 2. The music does not change. Handy where a calm part meets a busy one.',
        ],
        ['star 3..4', 'Makes bars 3 to 4 of the section a star phrase.'],
      ],
    ],
    [
      'Program it',
      [
        ['let n = 3   repeat 4 { }   for i in 1..4 { }', 'Variables and loops.'],
        ['if i % 2 == 0 { } else { }', 'Choices. Operators: + - * / % == != < > <= >= && || !'],
        ['def drop(n) { section "Drop" { play main up n } }', 'Define a block, then run it with drop(2).'],
        ['rand(1, 5)   pick(1, 4, 5)', 'Seeded random numbers. Also: min, max, abs, floor.'],
        ['// a comment', 'Ignored.'],
      ],
    ],
  ];
  const guideText = (example) =>
    '# Strum Lang, a song language\n\nA Strum Lang file (.strum) describes a song and its rhythm game chart. Easy and Medium use three lanes, Hard and Expert use five. For a busy Expert part, use 16th notes such as [5 6] and a wide range of pitches.\n' +
    GUIDE.map(([h, rows]) => `\n## ${h}\n` + rows.map(([c, d]) => `- \`${c}\`: ${d}`).join('\n')).join('\n') +
    '\n\n## Example\n\n```\n' +
    example.trim() +
    '\n```\n';

  return { compile, chart, LEVELS, GUIDE, guideText, StrumError, rng, SCALES, KINDS };
})();
if (typeof module !== 'undefined') module.exports = Strum;
