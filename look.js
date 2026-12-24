// Config files: how the game looks, plus keys and play options. FIELDS is the whole spec:
// the settings page, the checker, the written spec and the JSON Schema are all made from it.
const Look = (() => {
  const VERSION = 1,
    HEX = /^#[0-9a-f]{6}$/i;
  // ui: page it is edited on, p: place in the file, n: name, t: type, d: default
  const FIELDS = [
    {
      ui: 'lanes',
      p: 'lanes.three',
      n: 'Easy and Medium',
      t: 'colors',
      len: 3,
      d: ['#23b551', '#f03a3f', '#ffc91f'],
      why: 'Left to right.',
    },
    {
      ui: 'lanes',
      p: 'lanes.five',
      n: 'Hard and Expert',
      t: 'colors',
      len: 5,
      d: ['#23b551', '#f03a3f', '#ffc91f', '#2f78ff', '#ff8a1f'],
      why: 'Left to right.',
    },
    {
      ui: 'lanes',
      p: 'lanes.tint',
      n: 'Lane tint',
      t: 'num',
      min: 0,
      max: 0.5,
      step: 0.05,
      d: 0,
      why: 'Washes each lane in its colour all the time, so lanes are easier to tell apart.',
    },
    {
      ui: 'lanes',
      p: 'lanes.flash',
      n: 'Lane light on press',
      t: 'num',
      min: 0,
      max: 0.8,
      step: 0.02,
      d: 0.28,
      why: 'How brightly a lane lights up when you press it. 0 turns it off.',
    },
    {
      ui: 'notes',
      p: 'notes.shape',
      n: 'Note shape',
      t: 'pick',
      of: { disc: 'Disc', bar: 'Bar', diamond: 'Diamond' },
      d: 'disc',
      why: 'Discs are in the Guitar Hero style, bars in the Rock Band style. The pads match.',
    },
    {
      ui: 'notes',
      p: 'notes.size',
      n: 'Note size',
      t: 'num',
      min: 0.6,
      max: 1.25,
      step: 0.05,
      d: 1,
      why: 'Only changes the drawing. The timing window stays the same.',
    },
    {
      ui: 'notes',
      p: 'notes.trail',
      n: 'Hold trail width',
      t: 'num',
      min: 0.5,
      max: 2.5,
      step: 0.1,
      d: 1,
      why: 'The tail behind a long note.',
    },
    { ui: 'notes', p: 'notes.rim', n: 'Rim', t: 'color', d: '#8b8b90', why: 'The metal edge under each note.' },
    { ui: 'notes', p: 'notes.cap', n: 'Cap', t: 'color', d: '#ffffff', why: 'The button in the middle of each note.' },
    {
      ui: 'notes',
      p: 'power.notes',
      n: 'Star power notes',
      t: 'pick',
      of: { star: 'Star shape', same: 'Same shape, star on the cap' },
      d: 'star',
      why: 'How notes in a star phrase stand out.',
    },
    {
      ui: 'notes',
      p: 'power.color',
      n: 'Star power colour',
      t: 'color',
      d: '#4fd8ff',
      why: 'Colours the neck and the notes while star power is on.',
    },
    { ui: 'neck', p: 'neck.color', n: 'Neck', t: 'color', d: '#3a2519', why: 'Fades darker towards you.' },
    { ui: 'neck', p: 'neck.edge', n: 'Edges', t: 'color', d: '#efe6d2', why: 'The two rails.' },
    { ui: 'neck', p: 'neck.strings', n: 'Strings', t: 'color', d: '#c9c2b8', why: 'One line down each lane.' },
    {
      ui: 'neck',
      p: 'neck.frets',
      n: 'Frets',
      t: 'color',
      d: '#d9d2c4',
      why: 'The beat lines. The first beat of a bar is thicker.',
    },
    {
      ui: 'neck',
      p: 'neck.opacity',
      n: 'Solidity',
      t: 'num',
      min: 0.2,
      max: 1,
      step: 0.05,
      d: 1,
      why: 'Lower lets the background show through.',
    },
    {
      ui: 'neck',
      p: 'neck.depth',
      n: 'Perspective',
      t: 'num',
      min: 0.6,
      max: 4,
      step: 0.1,
      d: 2.4,
      why: 'Low is nearly flat, like a scrolling chart. High leans far back.',
    },
    {
      ui: 'background',
      p: 'background.scene',
      n: 'Scene',
      t: 'pick',
      of: { stage: 'Concert stage', gradient: 'Gradient', plain: 'Plain colour' },
      d: 'stage',
      why: 'Plain is the least distracting.',
    },
    {
      ui: 'background',
      p: 'background.color',
      n: 'Colour',
      t: 'color',
      song: true,
      d: 'song',
      why: "Either one colour for every song, or each song's own.",
    },
    {
      ui: 'background',
      p: 'background.dim',
      n: 'Dim',
      t: 'num',
      min: 0,
      max: 0.9,
      step: 0.05,
      d: 0,
      why: 'Darkens everything behind the neck.',
    },
    {
      ui: 'labels',
      p: 'labels.pads',
      n: 'Key names on the pads',
      t: 'pick',
      of: { auto: 'When using a keyboard', always: 'Always', never: 'Never' },
      d: 'auto',
      why: 'The key to press for each lane.',
    },
    {
      ui: 'labels',
      p: 'labels.notes',
      n: 'Marks on the notes',
      t: 'pick',
      of: { none: 'None', key: 'Key to press', number: 'Lane number', shape: 'A symbol per lane' },
      d: 'none',
      why: 'Tells lanes apart without relying on colour. On a touch screen, keys show as lane numbers.',
    },
    {
      ui: 'labels',
      p: 'labels.timing',
      n: 'Early, Late and No note messages',
      t: 'bool',
      d: true,
      why: 'Shown above the pad you pressed.',
    },
    {
      ui: 'labels',
      p: 'labels.sections',
      n: 'Section names',
      t: 'bool',
      d: true,
      why: 'Shown as each part of the song begins.',
    },
    {
      ui: 'labels',
      p: 'effects.sparks',
      n: 'Sparks',
      t: 'bool',
      d: true,
      why: 'Fly off the pads when you hit a note.',
    },
  ];
  const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o),
    put = (o, p, v) => {
      const k = p.split('.'),
        last = k.pop();
      k.reduce((a, x) => (a[x] ||= {}), o)[last] = v;
      return o;
    };
  const copy = (v) => (Array.isArray(v) ? [...v] : v),
    fresh = (over = {}) => FIELDS.reduce((o, f) => put(o, f.p, copy(over[f.p] ?? f.d)), {});
  const hexes = (s) => s.split(' ').map((x) => '#' + x);

  const PRESETS = [
    { name: 'Classic', why: 'The original look.', look: fresh() },
    {
      name: 'Bars',
      why: 'Flat blocks on a black neck, in the Rock Band style.',
      look: fresh({
        'lanes.three': hexes('e8413c f4c430 3d8bff'),
        'lanes.five': hexes('e8413c f4c430 3d8bff 36b35c ff8a1f'),
        'notes.shape': 'bar',
        'notes.rim': '#5c5c66',
        'neck.color': '#1c1c22',
        'neck.edge': '#a9a9b4',
        'neck.strings': '#55555f',
        'neck.frets': '#8c8c98',
        'power.color': '#f2d64b',
        'power.notes': 'same',
        'lanes.tint': 0.05,
      }),
    },
    {
      name: 'Easy to read',
      why: 'Colours chosen for colour blindness, a symbol on every note, and nothing moving behind.',
      look: fresh({
        'lanes.three': hexes('009e73 e69f00 56b4e9'),
        'lanes.five': hexes('009e73 e69f00 f0e442 56b4e9 cc79a7'),
        'labels.notes': 'shape',
        'lanes.tint': 0.15,
        'notes.trail': 1.5,
        'neck.color': '#15151a',
        'neck.strings': '#6d6d78',
        'neck.edge': '#ffffff',
        'background.scene': 'plain',
        'background.color': '#24242c',
        'power.color': '#ffffff',
        'power.notes': 'same',
        'effects.sparks': false,
      }),
    },
    {
      name: 'Chart',
      why: 'Nearly flat, with lane numbers. Good for learning a hard part.',
      look: fresh({
        'notes.shape': 'bar',
        'labels.notes': 'number',
        'neck.depth': 0.6,
        'neck.color': '#2b3340',
        'neck.strings': '#4c5868',
        'neck.frets': '#93a1b5',
        'neck.edge': '#93a1b5',
        'background.scene': 'plain',
        'background.color': '#161b23',
        'effects.sparks': false,
        'lanes.tint': 0.1,
      }),
    },
    {
      name: 'Glass',
      why: 'A see-through neck over the stage, with diamond notes.',
      look: fresh({
        'lanes.three': hexes('ff4f8b ffd166 4cc9f0'),
        'lanes.five': hexes('ff4f8b ff9f5a ffd166 4be3a5 4cc9f0'),
        'notes.shape': 'diamond',
        'notes.rim': '#e8dff0',
        'neck.color': '#2a1838',
        'neck.opacity': 0.55,
        'neck.depth': 3,
        'neck.edge': '#f3e9ff',
        'neck.strings': '#b9a6cc',
        'neck.frets': '#d9c9ea',
        'background.scene': 'stage',
        'power.color': '#b8ff5a',
      }),
    },
  ];

  // ----- reading a file: JSON, plus // comments and trailing commas. Every value remembers its line, so mistakes can be pointed at. -----
  class LookError extends Error {
    constructor(msg, line) {
      super(msg);
      this.line = line;
    }
  }
  function read(src) {
    let i = 0,
      line = 1;
    const lines = {},
      fail = (m, l = line) => {
        throw new LookError(m, l);
      };
    if (src.length > 20000) fail('This file is too long to be a config', 1);
    const ws = () => {
      for (;;) {
        const c = src[i];
        if (c === '\n') {
          line++;
          i++;
        } else if (/\s|\uFEFF/.test(c || '')) i++;
        else if (c === '/' && src[i + 1] === '/') while (i < src.length && src[i] !== '\n') i++;
        else return;
      }
    };
    const string = () => {
      const m = /"(?:[^"\\\n]|\\.)*"/y;
      m.lastIndex = i;
      const r = m.exec(src);
      if (!r) fail('This text is missing its closing quote');
      i = m.lastIndex;
      try {
        return JSON.parse(r[0]);
      } catch {
        fail('This text has a character that is not allowed');
      }
    };
    const value = (path, deep) => {
      ws();
      lines[path] = line;
      const c = src[i];
      if (deep > 6) fail('Too many brackets inside each other');
      if (c === '"') return string();
      if (c === '{') {
        i++;
        const o = Object.create(null);
        for (;;) {
          ws();
          if (src[i] === '}') {
            i++;
            return o;
          }
          if (src[i] !== '"')
            fail(i >= src.length ? 'A “{” is never closed with “}”' : 'Expected a name in double quotes, or “}”');
          const at = line,
            k = string(),
            p = path ? path + '.' + k : k;
          ws();
          if (src[i] !== ':') fail(`Expected “:” after "${k}"`);
          if (k in o) fail(`"${k}" is here twice`, at);
          i++;
          o[k] = value(p, deep + 1);
          lines[p] = at;
          const l = line;
          ws();
          if (src[i] === ',') i++;
          else if (src[i] !== '}')
            fail(i >= src.length ? 'A “{” is never closed with “}”' : `Expected a comma after "${k}"`, l);
        }
      }
      if (c === '[') {
        i++;
        const a = [];
        for (;;) {
          ws();
          if (src[i] === ']') {
            i++;
            return a;
          }
          if (i >= src.length) fail('A “[” is never closed with “]”');
          a.push(value(path + '.' + a.length, deep + 1));
          const l = line;
          ws();
          if (src[i] === ',') i++;
          else if (src[i] !== ']') fail('Expected a comma or “]” in this list', l);
        }
      }
      const m = /-?\d+(?:\.\d+)?(?![\w.])|true\b|false\b|null\b/y;
      m.lastIndex = i;
      const r = m.exec(src);
      if (!r)
        fail(
          i >= src.length
            ? 'The file ends too early'
            : 'Expected a value here: text in double quotes, a number, true or false',
        );
      i = m.lastIndex;
      return JSON.parse(r[0]);
    };
    const v = value('', 0);
    ws();
    if (i < src.length) fail('There is something after the end of the file');
    return { v, lines };
  }

  const say = (v) =>
      typeof v === 'string' ? `"${v.slice(0, 24)}"` : v && typeof v === 'object' ? 'a list or group' : String(v),
    list = (a) => a.slice(0, -1).join(', ') + ' or ' + a.at(-1);
  function wrong(f, v) {
    // why a value cannot be used, or nothing
    const hex = (x) => typeof x === 'string' && HEX.test(x);
    if (f.t === 'color')
      return hex(v) || (f.song && v === 'song')
        ? ''
        : `must be a colour like "#23b551"${f.song ? ' or "song"' : ''}, not ${say(v)}`;
    if (f.t === 'colors')
      return Array.isArray(v) && v.length === f.len && v.every(hex)
        ? ''
        : `must be a list of ${f.len} colours like "#23b551"`;
    if (f.t === 'num')
      return typeof v === 'number' && v >= f.min && v <= f.max
        ? ''
        : `must be a number from ${f.min} to ${f.max}, not ${say(v)}`;
    if (f.t === 'bool') return typeof v === 'boolean' ? '' : `must be true or false, not ${say(v)}`;
    return typeof v === 'string' && Object.hasOwn(f.of, v)
      ? ''
      : `must be ${list(Object.keys(f.of).map((k) => `"${k}"`))}, not ${say(v)}`;
  }
  const PLAY = [
    { p: 'noteSpeed', to: 'speed', n: 'Note speed', t: 'num', min: 0.6, max: 2.2, d: 1, why: 'How fast notes travel.' },
    { p: 'booing', to: 'fail', n: 'Booing', t: 'bool', d: false, why: 'The crowd can end a bad run.' },
    { p: 'vibrate', to: 'buzz', n: 'Vibrate', t: 'bool', d: true, why: 'Vibrate on hits (Android).' },
  ];
  const KEYS = [
    ['three', 3],
    ['five', 5],
  ];

  // Returns { name, by, look, play, keys, unknown }. look, play and keys are null when the file leaves them out.
  function parse(src) {
    const { v, lines } = read(src),
      bad = (p, m) => {
        throw new LookError(m, lines[p] || 1);
      },
      group = (o, p) => {
        if (o !== undefined && (!o || typeof o !== 'object' || Array.isArray(o)))
          bad(p, `"${p || 'config'}" must be a group in { }`);
        return o;
      };
    if (!v || typeof v !== 'object' || Array.isArray(v)) bad('', 'A config starts with “{”');
    const tag = ['chartbuster', 'powerchord', 'threefret'].find((k) => v[k] !== undefined) || 'chartbuster',
      format = v[tag]; // the game's earlier names still open
    if (format === undefined) bad('', 'This is not a Chartbuster config. It needs "chartbuster": 1 at the top');
    if (typeof format !== 'number' || format < 1 || format % 1)
      bad(tag, `"${tag}" must be 1, the version of the format`);
    if (format > VERSION) bad(tag, `This config needs a newer version of the game (format ${format})`);
    const unknown = [],
      known = (o, p, ok) => {
        for (const k in o) if (!ok.includes(k)) unknown.push(p + k);
      },
      text = (k) => {
        if (v[k] !== undefined && (typeof v[k] !== 'string' || v[k].length > 60))
          bad(k, `"${k}" must be text of up to 60 letters`);
        return (v[k] || '').trim();
      };
    const out = { name: text('name'), by: text('by'), look: null, play: null, keys: null, unknown };
    known(v, '', ['$schema', tag, 'name', 'by', 'look', 'play', 'keys']);
    if (group(v.look, 'look')) {
      out.look = fresh();
      const groups = [...new Set(FIELDS.map((f) => f.p.split('.')[0]))];
      known(v.look, 'look.', groups);
      for (const g of groups) {
        group(v.look[g], 'look.' + g);
        known(
          v.look[g],
          `look.${g}.`,
          FIELDS.filter((f) => f.p.startsWith(g + '.')).map((f) => f.p.split('.')[1]),
        );
      }
      for (const f of FIELDS) {
        const x = get(v.look, f.p);
        if (x === undefined) continue;
        const w = wrong(f, x);
        if (w) bad('look.' + f.p, `"${f.p.split('.')[1]}" ${w}`);
        put(out.look, f.p, f.t === 'colors' ? x.map((c) => c.toLowerCase()) : f.t === 'color' ? x.toLowerCase() : x);
      }
    }
    if (group(v.play, 'play')) {
      out.play = {};
      known(
        v.play,
        'play.',
        PLAY.map((f) => f.p),
      );
      for (const f of PLAY) {
        const x = v.play[f.p];
        if (x === undefined) continue;
        const w = wrong(f, x);
        if (w) bad('play.' + f.p, `"${f.p}" ${w}`);
        out.play[f.to] = x;
      }
    }
    if (group(v.keys, 'keys')) {
      known(v.keys, 'keys.', ['three', 'five', 'star']);
      out.keys = {};
      const ok = (k) =>
        typeof k === 'string' && (/^[a-z0-9]$/.test(k) || /^[A-Z][A-Za-z]+\d?$/.test(k)) && Keys.allowed(k);
      for (const [g, n] of KEYS) {
        const a = v.keys[g];
        if (!Array.isArray(a) || a.length !== n)
          bad(a === undefined ? 'keys' : 'keys.' + g, `"${g}" must be a list of ${n} keys`);
        a.forEach((k, i) => {
          if (!ok(k))
            bad(`keys.${g}.${i}`, `${say(k)} is not a key the game can use. Write "a", "7", "Space" or "ArrowLeft"`);
          if (a.indexOf(k) !== i) bad(`keys.${g}.${i}`, `${say(k)} is used for two lanes`);
        });
        out.keys[n] = [...a];
      }
      const s = v.keys.star;
      if (!ok(s)) bad(s === undefined ? 'keys' : 'keys.star', '"star" must be a key, such as "Space"');
      if (out.keys[3].includes(s) || out.keys[5].includes(s)) bad('keys.star', `${say(s)} is already a lane key`);
      out.keys.star = s;
    }
    return out;
  }
  const nice = (v, pad = '') =>
    Array.isArray(v)
      ? `[${v.map((x) => JSON.stringify(x)).join(', ')}]`
      : v && typeof v === 'object'
        ? `{\n${Object.entries(v)
            .map(([k, x]) => `${pad}  ${JSON.stringify(k)}: ${nice(x, pad + '  ')}`)
            .join(',\n')}\n${pad}}`
        : JSON.stringify(v);
  function write(look, { name = '', by = '', set } = {}) {
    const o = { chartbuster: VERSION, name, by, look };
    if (set) {
      o.play = Object.fromEntries(PLAY.map((f) => [f.p, set[f.to]]));
      o.keys = { three: set.keys[3], five: set.keys[5], star: set.keys.star };
    }
    return nice(o) + '\n';
  }
  const clean = (v) => {
    const o = fresh();
    if (v && typeof v === 'object')
      for (const f of FIELDS) {
        const x = get(v, f.p);
        if (x !== undefined && !wrong(f, x)) put(o, f.p, copy(x));
      }
    return o;
  }; // for what was saved in the browser

  // ----- the spec, written out -----
  const kind = (f) =>
    ({
      color: 'colour' + (f.song ? ' or "song"' : ''),
      colors: `${f.len} colours`,
      num: `${f.min} to ${f.max}`,
      bool: 'true or false',
      pick:
        f.of &&
        Object.keys(f.of)
          .map((k) => `"${k}"`)
          .join(', '),
    })[f.t];
  const RULES_ = [
    'A config is a JSON file. Comments that start with // and trailing commas are fine.',
    'Only "chartbuster": 1, the format version, is required.',
    'Leave out "look", "play" or "keys" and the player\'s own stay as they are.',
    'Anything left out inside "look" takes its default.',
    'Colours are "#" and six hex digits.',
    'Names the game does not know are skipped, and the game lists them.',
    'Timing, autoplay, song speed, songs and scores are never in a config.',
  ];
  const ROWS = [
    ['name', 'text', '""', 'Shown when someone opens the file.'],
    ['by', 'text', '""', 'Who made it.'],
    ...FIELDS.map((f) => ['look.' + f.p, kind(f), nice(f.d), f.n + '. ' + f.why]),
    ...PLAY.map((f) => ['play.' + f.p, kind(f), nice(f.d), f.why]),
    [
      'keys.three',
      '3 keys',
      '["a", "s", "j"]',
      'Easy and Medium, left to right. Letters and digits as printed, others by code: "Space", "ArrowLeft", "Semicolon", "ShiftLeft".',
    ],
    ['keys.five', '5 keys', '["a", "s", "d", "j", "k"]', 'Hard and Expert, left to right.'],
    ['keys.star', 'key', '"Space"', 'Star power. Cannot also be a lane.'],
  ];
  const spec = () =>
    `# Chartbuster config format, version ${VERSION}\n\n${RULES_.map((r) => '- ' + r).join('\n')}\n\n| Name | Value | Default | What it does |\n|---|---|---|---|\n${ROWS.map((r) => `| ${r[0]} | ${r[1]} | \`${r[2]}\` | ${r[3]} |`).join('\n')}\n\n## Example\n\n\`\`\`json\n${write(PRESETS[2].look, { name: PRESETS[2].name, by: 'Chartbuster' })}\`\`\`\n`;
  function schema() {
    const color = { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
      one = (f) => ({
        description: f.n + '. ' + f.why,
        default: f.d,
        ...(f.t === 'color'
          ? f.song
            ? { anyOf: [{ const: 'song' }, color] }
            : color
          : f.t === 'colors'
            ? { type: 'array', items: color, minItems: f.len, maxItems: f.len }
            : f.t === 'num'
              ? { type: 'number', minimum: f.min, maximum: f.max }
              : f.t === 'bool'
                ? { type: 'boolean' }
                : { enum: Object.keys(f.of) }),
      });
    const look = { type: 'object', properties: {} };
    for (const f of FIELDS) {
      const [g, k] = f.p.split('.');
      (look.properties[g] ||= { type: 'object', properties: {} }).properties[k] = one(f);
    }
    const keys = (n) => ({ type: 'array', items: { type: 'string' }, minItems: n, maxItems: n, uniqueItems: true });
    return (
      JSON.stringify(
        {
          $schema: 'https://json-schema.org/draft/2020-12/schema',
          title: 'Chartbuster config',
          type: 'object',
          required: ['chartbuster'],
          properties: {
            chartbuster: { const: VERSION },
            name: { type: 'string', maxLength: 60 },
            by: { type: 'string', maxLength: 60 },
            look,
            play: { type: 'object', properties: Object.fromEntries(PLAY.map((f) => [f.p, one(f)])) },
            keys: {
              type: 'object',
              required: ['three', 'five', 'star'],
              properties: { three: keys(3), five: keys(5), star: { type: 'string' } },
            },
          },
        },
        null,
        2,
      ) + '\n'
    );
  }
  return { FIELDS, PRESETS, RULES: RULES_, ROWS, fresh, get, put, parse, write, clean, spec, schema };
})();
if (typeof module !== 'undefined') module.exports = Look;
