// The settings page: a list of pages on the left, the chosen page beside it, and a live preview of the stage.
// `app` gives it DB (what is saved), save(), calibrate() and leave().
import { bindKey, defaultKeys, isBindable, keyLabel, keyName, LANE_NAMES } from '../../config/keys.js';
import { LOOK_FIELDS } from '../../config/fields.js';
import { getValue, newLook, repairLook, setValue } from '../../config/look.js';
import { readConfig } from '../../config/read-config.js';
import { READY_MADE } from '../../config/ready-made.js';
import { ROWS, RULES, writeSchema, writeSpec } from '../../config/spec.js';
import { writeConfig } from '../../config/write-config.js';
import { Picker } from './color-picker.js';
import { Stage } from '../play/play.js';

export class Settings {
  constructor(root, app) {
    Object.assign(this, {
      root,
      app,
      page: 'play',
      open_: false,
      grab: null,
      undo: null,
      note: '',
      draft: null,
      own: false,
      lanes: 5,
    });
    const $ = (this.$ = (s) => root.querySelector(s));
    this.PAGES = {
      play: ['Game', 'Playing'],
      timing: ['Game', 'Timing'],
      keys: ['Game', 'Keyboard'],
      ready: ['Look', 'Ready-made looks'],
      lanes: ['Look', 'Lane colours'],
      notes: ['Look', 'Notes and pads'],
      neck: ['Look', 'Neck'],
      background: ['Look', 'Background'],
      labels: ['Look', 'Labels and effects'],
      file: ['Share', 'Config file'],
      spec: ['Share', 'File format'],
    };
    root.innerHTML = `<header><div class="wide"><button id="setback">Back</button><h2>Settings</h2></div></header><div class="setgrid wide"><nav id="setnav" aria-label="Settings pages"></nav>
      <aside id="setview"><canvas aria-label="Preview of the stage"></canvas><div class="seg"><button data-n="3">3 lanes</button><button data-n="5">5 lanes</button></div></aside>
      <div id="panel"><h2 id="ptitle" tabindex="-1"></h2><div id="pstat" role="status"></div><div id="pbody"></div></div></div>`;
    $('#setback').onclick = () => this.back();
    $('#setnav').onclick = (e) => {
      const p = e.target.closest('button')?.dataset.p;
      if (p) this.go(p, true);
    };
    $('#setview .seg').onclick = (e) => {
      const n = e.target.closest('button')?.dataset.n;
      if (n) {
        this.lanes = +n;
        this.demo();
      }
    };
    const body = $('#pbody');
    body.addEventListener('input', (e) => this.changed(e));
    body.addEventListener('click', (e) => this.clicked(e));
    $('#pstat').onclick = (e) => {
      if (e.target.closest('button')) this.revert();
    };
    this.binding();
    this.stage = new Stage($('canvas'), { section() {}, hud() {}, finish() {} });
    root.addEventListener('dragover', (e) => {
      if (this.page === 'file') e.preventDefault();
    });
    root.addEventListener('drop', (e) => {
      const f = e.dataTransfer?.files[0];
      if (this.page === 'file' && f) {
        e.preventDefault();
        this.load(f);
      }
    });
  }
  get db() {
    return this.app.DB;
  }
  open(page) {
    this.go(page || this.page, !!page);
    this.run();
  }
  close() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.setGrab(null);
  }
  back() {
    if (this.open_ && matchMedia('(max-width:699px)').matches) {
      this.open_ = false;
      this.setGrab(null);
      this.layout();
      this.$(`[data-p=${this.page}]`).focus();
    } else {
      this.app.leave();
    }
  }
  go(p, open) {
    if (!(p in this.PAGES)) p = 'play';
    this.page = p;
    this.open_ = open;
    this.grab = null;
    this.undo = null;
    this.note = '';
    this.render();
    this.layout();
    this.$('#panel').scrollTop = 0;
    if (open) this.$('#ptitle').focus({ preventScroll: true });
  }
  layout() {
    this.root.classList.toggle('open', this.open_);
    let last = '';
    const has = !['timing', 'keys', 'spec'].includes(this.page);
    this.$('#setview').hidden = !has;
    this.root.classList.toggle('viewing', has);
    this.$('#setnav').innerHTML = Object.entries(this.PAGES)
      .map(
        ([k, [g, n]]) =>
          (g === last ? '' : `<h3>${(last = g)}</h3>`) +
          `<button data-p="${k}" ${k === this.page ? 'aria-current="page"' : ''}>${n}</button>`,
      )
      .join('');
    this.demo();
  }
  esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  }

  // ----- undo: one step back from a preset, a reset or an edited file -----
  snap() {
    const { look, card, set } = this.db;
    return JSON.stringify({ look, card, set });
  }
  revert() {
    if (!this.undo) return;
    Object.assign(this.db, JSON.parse(this.undo));
    this.undo = null;
    this.draft = null;
    this.note = 'Undone.';
    this.keep();
    this.render();
  }
  tell(note, undo) {
    this.note = note;
    if (undo) this.undo = undo;
    this.status();
  }
  status() {
    this.$('#pstat').innerHTML = this.note
      ? `<span>${this.esc(this.note)}</span>${this.undo ? '<button>Undo</button>' : ''}`
      : '';
  }
  keep() {
    this.app.save();
    this.demo();
  }

  // ----- pages -----
  render() {
    const p = this.page,
      own = {
        play: () => this.rows(this.SETS),
        timing: () =>
          `<button class="main" id="cal">Calibrate the timing</button><p class="under">Two short tap tests, about 40 seconds. Do it once for each device or pair of headphones.</p><h3>Adjust by hand</h3>` +
          this.rows(this.TIMES),
        keys: () => this.keysPage(),
        ready: () => this.readyPage(),
        file: () => this.filePage(),
        spec: () => this.specPage(),
      }[p];
    this.$('#ptitle').textContent = this.PAGES[p][1];
    this.$('#pbody').innerHTML = own
      ? own()
      : LOOK_FIELDS.filter((f) => f.page === p)
          .map((f) => this.field(f))
          .join('') + '<button class="reset" data-do="reset">Reset this page</button>';
    this.status();
    if (p === 'file') this.check(true);
  }
  SETS = [
    ['speed', 'Note speed', 0.6, 2.2, 0.1, (v) => (+v).toFixed(1) + '×', 'Faster notes are spread further apart.'],
    ['rate', 'Song speed', 50, 130, 5, (v) => v + '%', 'Slow a song down to practise it. The pitch stays the same.'],
    ['fail', 'The crowd can boo you off'],
    ['bot', 'Autoplay'],
    ['buzz', 'Vibrate on hits (Android)'],
  ];
  TIMES = [
    ['offset', 'Sound', -150, 350, 1, (v) => v + ' ms', 'Higher suits late sound, such as Bluetooth headphones.'],
    ['video', 'Picture', -150, 300, 1, (v) => v + ' ms', 'Higher suits a slow screen, such as a TV.'],
  ];
  rows(list) {
    const S = this.db.set;
    return list
      .map(([k, n, a, b, st, f, why]) =>
        f
          ? `<label class="set" for="s-${k}"><span>${n}</span><output>${f(S[k])}</output><input type="range" id="s-${k}" min="${a}" max="${b}" step="${st}" value="${S[k]}"><small>${why}</small></label>`
          : `<label class="set" for="s-${k}"><span>${n}</span><input type="checkbox" id="s-${k}" ${S[k] ? 'checked' : ''}></label>`,
      )
      .join('');
  }
  num(f, v) {
    return f.min === 0.6 && f.max === 4 ? v.toFixed(1) : Math.round(v * 100) + '%';
  }
  field(f) {
    const { path, label } = f,
      v = getValue(this.db.look, path),
      id = 'f-' + path.replace('.', '-'),
      why = `<small>${this.esc(f.why)}</small>`,
      color = (c, x, name) =>
        `<button class="ink" id="${id}${x}" data-f="${path}" data-x="${x}" data-name="${name}" aria-label="${name}, ${c}" aria-expanded="false"><i style="background:${c}"></i><code>${c}</code></button>`;
    if (f.type === 'number') {
      return `<label class="set" for="${id}"><span>${label}</span><output>${this.num(f, v)}</output><input type="range" id="${id}" data-f="${path}" min="${f.min}" max="${f.max}" step="${f.step}" value="${v}">${why}</label>`;
    }
    if (f.type === 'switch') {
      return `<label class="set" for="${id}"><span>${label}</span><input type="checkbox" id="${id}" data-f="${path}" ${v ? 'checked' : ''}>${why}</label>`;
    }
    if (f.type === 'colors') {
      return `<div class="set"><span>${label}</span><div class="inks">${v.map((c, i) => color(c, i, `${label}, lane ${i + 1}`)).join('')}</div>${why}</div>`;
    }
    if (f.type === 'color') {
      const song = v === 'song';
      return `<div class="set"><span>${label}</span>${song ? '<i></i>' : color(v, '', label)}${f.allowsSong ? `<label class="tick"><input type="checkbox" id="${id}-song" data-f="${path}" data-song="1" ${song ? 'checked' : ''}>Use each song's colour</label>` : ''}${why}</div>`;
    }
    return `<div class="set"><span>${label}</span><div class="opts" role="group" aria-label="${label}">${Object.entries(
      f.choices,
    )
      .map(([k, n]) => `<button data-f="${path}" data-v="${k}" id="${id}-${k}" aria-pressed="${k === v}">${n}</button>`)
      .join('')}</div>${why}</div>`;
  }
  same(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }
  readyPage() {
    const card = (l, own, i) => {
      const L = l.look,
        r = { disc: '50%', bar: '3px', diamond: '50% 4px' }[L.notes.shape];
      return `<div class="look"><button data-do="use" data-own="${own}" data-i="${i}" aria-pressed="${this.same(L, this.db.look)}"><span class="chip" style="background:${L.neck.color};border-color:${L.neck.edge}">${L.lanes.five.map((c) => `<i style="background:${c};border-radius:${r}"></i>`).join('')}</span><span><b>${this.esc(l.name)}</b>${l.why ? `<small>${this.esc(l.why)}</small>` : ''}</span></button>${own ? `<button class="bin" data-do="bin" data-i="${i}" aria-label="Delete ${this.esc(l.name)}">Delete</button>` : ''}</div>`;
    };
    return (
      READY_MADE.map((l, i) => card(l, '', i)).join('') +
      `<h3>Your looks</h3>` +
      (this.db.looks.map((l, i) => card(l, '1', i)).join('') ||
        '<p class="under">Change anything on the pages below, then save it here to keep it.</p>') +
      `<form id="saver"><input id="lookname" maxlength="60" aria-label="Name for this look" placeholder="Name this look" autocomplete="off"><button>Save the current look</button></form>`
    );
  }
  specPage() {
    return (
      `<p>Write a config by hand, or give this to an AI and describe the look you want. A code editor can use the JSON Schema to complete and check the file as you type.</p><div class="acts"><button data-do="copyspec">Copy the spec</button><button data-do="copyschema">Copy the JSON Schema</button></div><ul>${RULES.map((r) => `<li>${this.esc(r)}</li>`).join('')}</ul>` +
      ROWS.map(
        ({ name, values, standard, purpose }) =>
          `<div class="ref"><code>${this.esc(name)}</code><span>${this.esc(purpose)}</span><span class="vals">${this.esc(values)}. Default <code>${this.esc(standard)}</code></span></div>`,
      ).join('')
    );
  }

  // ----- the config file: a view of the current settings that can be typed over -----
  text() {
    return writeConfig(this.db.look, { ...this.db.card, set: this.own ? this.db.set : null });
  }
  filePage() {
    return `<p>This is your current look. Edit it here and the game changes as you type. To share it, copy the text. To use someone else's, paste it over this or open their file.</p><label class="tick"><input type="checkbox" id="fown" ${this.own ? 'checked' : ''}>Include my keys and play options</label>
    <textarea id="ftext" aria-label="Config file" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off">${this.esc(this.draft ?? this.text())}</textarea><p id="fmsg" role="status"></p>
    <div class="acts"><button data-do="copyfile" class="main">Copy the config</button><label class="btn" for="fopen">Open a file<input type="file" id="fopen" accept=".json,.txt,application/json,text/plain"></label><button data-do="fresh">Start from the default</button></div>`;
  }
  check(quiet) {
    // reads what is in the box; applies it when it is right
    const T = this.$('#ftext'),
      M = this.$('#fmsg');
    this.badLine = 0;
    let r;
    try {
      r = readConfig(T.value);
    } catch (e) {
      if (!('line' in e)) throw e;
      this.draft = T.value;
      this.badLine = e.line;
      M.className = 'err';
      M.innerHTML = `<button data-do="line">Line ${e.line}</button> ${this.esc(e.message)}. The game still uses the last version that worked.`;
      return;
    }
    const got = [r.look && 'look', r.play && 'play options', r.keys && 'keys'].filter(Boolean),
      skip = r.unknown.length
        ? ` Skipped names this game does not know: ${r.unknown.slice(0, 6).join(', ').slice(0, 200)}.`
        : '';
    M.className = '';
    M.textContent =
      (quiet && this.draft == null
        ? 'This matches the game now.'
        : got.length
          ? `Applied: ${got.join(', ')}.`
          : 'This config is valid but changes nothing.') + skip;
    if (quiet) return;
    if (!this.undo) this.undo = this.snap();
    const db = this.db;
    if (r.look) db.look = r.look;
    Object.assign(db.set, r.play);
    if (r.keys) db.set.keys = r.keys;
    db.card = { name: r.name, by: r.by };
    this.draft = null;
    this.note = 'The game now uses this config.';
    this.status();
    this.keep();
  }
  async load(f) {
    if (f.size > 40000) {
      this.$('#fmsg').className = 'err';
      this.$('#fmsg').textContent = 'That file is too big to be a config.';
      return;
    }
    let s;
    try {
      s = await f.text();
    } catch {
      this.$('#fmsg').textContent = 'That file could not be read.';
      return;
    }
    const T = this.$('#ftext');
    if (!T) return;
    T.value = s;
    this.check();
  }

  // ----- changes -----
  changed(e) {
    const t = e.target,
      db = this.db;
    if (t.id === 'ftext') return this.check();
    if (t.id === 'fopen') {
      if (t.files[0]) this.load(t.files[0]);
      t.value = '';
      return;
    }
    if (t.id === 'fown') {
      this.own = t.checked;
      this.draft = null;
      return this.render();
    }
    const s = [...this.SETS, ...this.TIMES].find((x) => 's-' + x[0] === t.id);
    if (s) {
      db.set[s[0]] = s[5] ? +t.value : t.checked;
      if (s[5]) t.parentNode.querySelector('output').textContent = s[5](db.set[s[0]]);
      return this.keep();
    }
    const f = LOOK_FIELDS.find((x) => x.path === t.dataset.f);
    if (!f) return;
    this.draft = null;
    if (t.dataset.song) {
      setValue(db.look, f.path, t.checked ? 'song' : '#24242c');
      this.keep();
      this.render();
      return this.$('#' + t.id).focus();
    }
    if (f.type === 'number') {
      setValue(db.look, f.path, +t.value);
      t.parentNode.querySelector('output').textContent = this.num(f, +t.value);
    } else if (f.type === 'switch') {
      setValue(db.look, f.path, t.checked);
    }
    this.keep();
  }
  ink(b) {
    // opens the picker under a swatch, or closes it when it is that swatch's own
    const mine = this.inked === b && b.isConnected;
    if (this.inked?.isConnected) {
      this.inked.setAttribute('aria-expanded', false);
      this.$('.picker')?.remove();
    }
    this.inked = null;
    if (mine) return;
    const f = LOOK_FIELDS.find((x) => x.path === b.dataset.f),
      db = this.db,
      i = b.dataset.x,
      now = getValue(db.look, f.path),
      host = document.createElement('div');
    this.inked = b;
    b.setAttribute('aria-expanded', true);
    (b.closest('.inks') || b).after(host);
    if (f.count && f.count !== this.lanes) {
      this.lanes = f.count;
      this.demo();
    }
    const swatches = [
      ...new Set(
        LOOK_FIELDS.flatMap((x) => (x.type === 'colors' || x.type === 'color' ? getValue(db.look, x.path) : [])).filter(
          (c) => c !== 'song',
        ),
      ),
    ].slice(0, 18);
    new Picker(host, {
      value: i === '' ? now : now[i],
      swatches,
      close: (focus) => {
        this.ink(b);
        if (focus) b.focus();
      },
      change: (c) => {
        this.draft = null;
        if (i === '') {
          setValue(db.look, f.path, c);
        } else {
          const a = [...getValue(db.look, f.path)];
          a[+i] = c;
          setValue(db.look, f.path, a);
        }
        b.firstElementChild.style.background = c;
        b.lastElementChild.textContent = c;
        b.setAttribute('aria-label', `${b.dataset.name}, ${c}`);
        this.keep();
      },
    });
  }
  async clicked(e) {
    const b = e.target.closest('button'),
      db = this.db;
    if (!b || b.closest('.picker')) return;
    if (b.classList.contains('ink')) return this.ink(b);
    if (b.id === 'cal') return this.app.calibrate();
    if (b.id === 'kreset') {
      db.set.keys = defaultKeys();
      this.app.save();
      return this.setGrab(null, 'Keys are back to the defaults.');
    }
    if (/^k-/.test(b.id)) {
      this.setGrab(this.grab === b.id ? null : b.id);
      return this.$('#' + b.id).focus();
    }
    if (b.closest('#saver')) {
      e.preventDefault();
      const name = this.$('#lookname').value.trim() || `Look ${db.looks.length + 1}`,
        i = db.looks.findIndex((l) => l.name === name),
        l = { name, look: repairLook(db.look) };
      i < 0 ? db.looks.push(l) : (db.looks[i] = l);
      this.app.save();
      this.render();
      return this.tell(i < 0 ? `Saved “${name}”.` : `Replaced “${name}”.`);
    }
    if (b.dataset.v) {
      this.draft = null;
      setValue(db.look, b.dataset.f, b.dataset.v);
      this.keep();
      this.render();
      return this.$('#' + b.id).focus();
    }
    const was = this.snap(),
      i = +b.dataset.i,
      copy = async (text) => {
        const old = b.textContent;
        try {
          await navigator.clipboard.writeText(text);
          b.textContent = 'Copied';
        } catch {
          b.textContent = 'Copying is blocked here';
        }
        setTimeout(() => (b.textContent = old), 1400);
      };
    switch (b.dataset.do) {
      case 'use': {
        const own = b.dataset.own,
          l = (own ? db.looks : READY_MADE)[i];
        this.draft = null;
        db.look = repairLook(l.look);
        db.card = { name: l.name, by: '' };
        this.keep();
        this.render();
        this.$(`[data-do=use][data-own="${own}"][data-i="${i}"]`).focus();
        return this.tell(`Using “${l.name}”.`, was);
      }
      case 'bin':
        if (b.textContent === 'Delete') {
          b.textContent = 'Tap again';
          return;
        }
        db.looks.splice(i, 1);
        this.app.save();
        return this.render();
      case 'reset': {
        const d = newLook();
        this.draft = null;
        for (const f of LOOK_FIELDS) if (f.page === this.page) setValue(db.look, f.path, getValue(d, f.path));
        this.keep();
        this.render();
        return this.tell('This page is back to the defaults.', was);
      }
      case 'fresh':
        this.draft = null;
        db.look = newLook();
        db.card = { name: '', by: '' };
        this.keep();
        this.render();
        return this.tell('Back to the default look.', was);
      case 'line': {
        const T = this.$('#ftext'),
          L = T.value.split('\n'),
          n = Math.min(this.badLine, L.length),
          a = L.slice(0, n - 1).reduce((s, x) => s + x.length + 1, 0);
        T.focus();
        T.setSelectionRange(a, a + L[n - 1].length);
        T.scrollTop = Math.max(0, n * 22 - 90);
        return;
      }
      case 'copyfile':
        return copy(this.$('#ftext').value);
      case 'copyspec':
        return copy(writeSpec());
      case 'copyschema':
        return copy(writeSchema());
    }
  }

  // ----- keys: press a key's button, then the new key. A key already in use swaps places. -----
  keysPage() {
    const K = this.db.set.keys,
      row = (g, i, name) => {
        const id = `k-${g}-${i}`;
        return `<div class="set"><span id="n${id}">${name}</span><button id="${id}" aria-describedby="n${id}">${this.grab === id ? 'Press a key' : this.esc(keyLabel(g === 'star' ? K.star : K[g][i]))}</button></div>`;
      };
    return (
      row('star', 0, 'Star power') +
      [
        [3, 'Easy and Medium'],
        [5, 'Hard and Expert'],
      ]
        .map(([g, t]) => `<h3>${t}</h3>` + LANE_NAMES[g].map((n, i) => row(g, i, n)).join(''))
        .join('') +
      '<button class="reset" id="kreset">Reset all keys</button>'
    );
  }
  setGrab(id, msg) {
    if (!id && !this.grab && !msg) return;
    this.grab = id;
    if (this.page === 'keys') {
      this.note = msg ?? (id ? 'Press the new key, or Esc to cancel.' : '');
      this.undo = null;
      this.render();
    }
  }
  binding() {
    let swallow = false;
    const root = this.root;
    root.addEventListener(
      'keydown',
      (e) => {
        const id = this.grab;
        if (!id) return;
        if (e.code === 'Tab') return this.setGrab(null);
        e.preventDefault();
        e.stopPropagation();
        swallow = true;
        if (e.repeat) return;
        const k = keyName(e),
          [, g, i] = id.split('-');
        if (e.code === 'Escape') {
          this.setGrab(null);
          this.$('#' + id).focus();
          return;
        }
        if (!isBindable(k)) return this.tell('That key is reserved. Try another.');
        const msg = bindKey(this.db.set.keys, g, +i, k);
        this.app.save();
        this.setGrab(null, msg);
        this.$('#' + id).focus();
      },
      true,
    );
    root.addEventListener(
      'keyup',
      (e) => {
        if (e.code === 'Space' && swallow) e.preventDefault();
        swallow = false;
      },
      true,
    );
  }

  // ----- preview: the real stage, playing a short loop by itself -----
  demo() {
    const s = this.stage,
      n = this.lanes,
      db = this.db;
    this.$('#setview .seg')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', +b.dataset.n === n));
    if (this.$('#setview').hidden) return;
    const spb = 0.5,
      notes = (
        n === 5
          ? '0 1 2 3 4 3 2h . . . 0+2 . 1 2 3 4 . 3 1 . 4h . . . 1+3 . 2 0'
          : '0 1 2 1 0 2 1h . . . 0+2 . 1 2 0 1 . 2 1 . 0h . . . 0+1 . 2 1'
      )
        .split(' ')
        .flatMap((x, i) =>
          x === '.'
            ? []
            : x
                .replace('h', '')
                .split('+')
                .map((l) => ({
                  t: 1 + ((i * spb) / 2) * 1.5,
                  b: i,
                  lane: +l,
                  len: x.includes('h') ? spb * 1.6 : 0,
                  beats: 0,
                  sec: 0,
                  star: i > 11 && i < 20 ? 0 : -1,
                })),
        );
    if (this.made !== n) {
      this.made = n;
      this.notes = notes;
      this.len = notes.at(-1).t + 1.6;
      this.t = 0;
      s.n = n;
      s.press.fill(0);
      s.song = {
        color: '#a3122f',
        length: 1e9,
        beats: Array.from({ length: 60 }, (_, i) => ({ t: i * spb, bar: i % 4 === 0 })),
        sections: [{ t: 0, end: 1e9, spb, bpb: 4, lead: null, name: '' }],
      };
      s.band = { duck() {}, swell() {}, clank() {}, stop() {} };
      Object.assign(s, {
        score: 0,
        streak: 0,
        best: 0,
        hits: 0,
        sharp: 0,
        meter: 0.7,
        star: 0.25,
        power_: false,
        sec: 0,
        fx: [],
        pops: [],
        errs: [],
        shown: {},
        over: false,
        failed: false,
      });
      this.rewind();
    }
    s.song.color = this.app.color();
    s.opt = { ...db.set, bot: true, fail: false };
    s.look = null;
    s.skin(db.look, n);
    s.size();
    if (s.w && !this.moving()) s.draw(2.2, 0);
  }
  rewind() {
    const s = this.stage;
    this.t = 0;
    s.notes = this.notes.map((n) => ({ ...n, done: 0 }));
    s.head = 0;
    s.holds = Array(5).fill(null);
    const c = s.notes.filter((n) => n.star === 0).length;
    s.phr = [{ n: c, hit: 0, lost: false }];
  }
  moving() {
    return !this.stage.calm;
  }
  run() {
    cancelAnimationFrame(this.raf);
    let prev = performance.now(),
      hits = 0;
    const f = (now) => {
      this.raf = requestAnimationFrame(f);
      const dt = Math.min(0.05, (now - prev) / 1000),
        s = this.stage;
      prev = now;
      if (this.$('#setview').hidden || !s.w || !s.song) return;
      if (!this.moving()) {
        if (now % 500 < 20) s.draw(2.2, 0);
        return;
      }
      this.t += dt;
      if (this.t > this.len) this.rewind();
      s.step(this.t, dt);
      if (s.hits !== hits) {
        hits = s.hits;
        const l = s.notes.findLast?.((x) => x.done === 1);
        if (l && hits % 7 === 0 && s.look.labels.timing) s.pop('Early', l.lane, '#fffc', 0.4);
      }
      s.draw(this.t, dt);
    };
    this.raf = requestAnimationFrame(f);
  }
}
