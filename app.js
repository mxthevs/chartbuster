// Screens: setlist, stage, results, editor, settings.
{
  const $ = (id) => document.getElementById(id),
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // ----- saved in this browser -----
  const DB = {
    songs: [],
    looks: [],
    look: null,
    card: { name: '', by: '' },
    best: {},
    level: 1,
    at: 0,
    set: { speed: 1, rate: 100, offset: 0, video: 0, fail: false, bot: false, buzz: true },
  };
  // the game was called Threefret, then Power Chord: data saved under those names is read once, and left where it is
  try {
    const s = JSON.parse(
      ['chartbuster', 'power-chord', 'threefret'].map((k) => localStorage.getItem(k)).find(Boolean) || '{}',
    );
    Object.assign(DB, s, { set: { ...DB.set, ...s.set } });
  } catch {}
  DB.set.keys = Keys.clean(DB.set.keys);
  DB.look = Look.clean(DB.look);
  DB.looks = (Array.isArray(DB.looks) ? DB.looks : [])
    .filter((l) => typeof l?.name === 'string')
    .map((l) => ({ name: l.name, look: Look.clean(l.look) }));
  const slot = () => (Strum.LEVELS[DB.level].lanes === 5 ? DB.level + 'x5' : DB.level); // five-lane scores start fresh
  let kept = true;
  const save = () => {
    try {
      localStorage.setItem(
        'chartbuster',
        JSON.stringify({ ...DB, songs: DB.songs.map(({ id, src }) => ({ id, src })) }),
      );
    } catch {
      kept = false;
    }
  };
  const all = () => [...SETLIST, ...DB.songs];
  const uid = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const meta = (s) => {
    if (s.for !== s.src) {
      s.for = s.src;
      try {
        s.song = Strum.compile(s.src);
        s.err = null;
      } catch (e) {
        s.err = e;
        s.song = null;
      }
    }
    return s;
  };
  const field = (s, k) =>
    s.song?.[k] ??
    new RegExp(`^[ \\t]*${k}\\s+"([^"]*)"`, 'm').exec(s.src)?.[1] ??
    { title: 'Untitled', artist: 'You', color: '#7a1f5c' }[k];
  const color = (s) => (/^#[0-9a-f]{6}$/i.test(field(s, 'color')) ? field(s, 'color') : '#7a1f5c');

  let screen = 'menu',
    cur = null,
    stage,
    from = 'menu',
    listen = null,
    settings = null;
  function show(id) {
    for (const s of ['menu', 'play', 'result', 'edit', 'calib', 'settings']) $(s).hidden = s !== id;
    screen = id;
    if (id !== 'edit') hush();
    if (id !== 'settings') settings?.close();
  }

  // ----- posters -----
  const BODIES = [
    // flying V, offset, single cut
    'M150 196 C132 196 126 214 121 232 L58 402 C52 420 66 430 84 424 L112 414 C124 410 130 400 134 388 L150 338 L166 388 C170 400 176 410 188 414 L216 424 C234 430 248 420 242 402 L179 232 C174 214 168 196 150 196Z',
    'M132 226 C122 204 104 172 88 180 C70 190 76 226 82 252 C88 278 60 306 58 346 C56 398 104 430 156 426 C214 422 246 388 240 338 C236 306 208 288 210 262 C212 240 226 222 214 210 C200 198 180 214 168 230Z',
    'M134 218 C108 196 76 212 78 246 C80 274 92 284 84 304 C70 324 52 336 54 368 C58 414 102 432 150 432 C198 432 242 414 246 368 C248 336 230 324 216 304 C208 288 222 272 226 254 C228 240 212 236 200 246 C186 258 172 252 166 226Z',
  ];
  const FLAMES = [
    [
      '#f0640f',
      'M8 560C-14 440 40 380 26 292C70 326 78 368 84 392C86 300 122 250 98 164C160 206 178 268 184 302C198 222 244 190 234 104C292 166 304 250 292 312C314 282 326 250 318 214C364 268 384 350 372 412C390 392 394 370 392 346C424 430 404 520 396 560Z',
    ],
    [
      '#ff9d1c',
      'M48 560C24 470 84 430 74 344C110 378 118 410 122 434C126 350 162 320 144 232C192 286 208 332 208 374C224 310 260 280 250 200C296 266 304 340 290 394C312 372 324 350 322 314C356 388 354 480 338 560Z',
    ],
    [
      '#ffd943',
      'M100 560C74 490 122 450 116 390C144 424 150 450 154 474C158 410 190 380 178 300C216 346 228 400 228 446C240 400 266 370 260 306C292 374 302 440 284 486C302 472 308 450 308 424C326 490 312 540 300 560Z',
    ],
  ];
  function oud(c, id, fire) {
    // front view: pear body, three rosettes, fretless neck, bent-back pegbox
    const body =
        'M133 168 C130 212 54 244 48 330 C44 396 94 438 150 438 C206 438 256 396 252 330 C246 244 170 212 167 168Z',
      neck = 'M137 40H163L168 196Q150 222 132 196Z',
      box = 'M134 44L136 24Q142 14 156 18L246 48Q254 53 249 60Q245 65 237 63L164 44Z',
      ink = '#1a0d0f';
    const rose = (x, y, r, n) =>
      `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#f0d9a8" stroke="${ink}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/><g fill="none" stroke="#e2b873" stroke-width="${r > 20 ? 2 : 1.4}">${Array.from(
        { length: n },
        (_, i) => {
          const a = (i * 2 * Math.PI) / n,
            p = (k, q) => `${(x + Math.cos(a + q) * r * k).toFixed(1)} ${(y + Math.sin(a + q) * r * k).toFixed(1)}`;
          return `<path d="M${p(0.94, 0)}L${p(0.94, (2 * Math.PI * 3) / 8)}M${p(0.4, 0)}L${p(0.4, (2 * Math.PI) / n)}"/>`;
        },
      ).join('')}</g>`;
    const pegs = [0, 1, 2, 3, 4]
      .map((i) => {
        const x = 168 + i * 17,
          y = 25 + i * 5.6;
        return `<path d="M${x} ${y}l4.500-13M${x - 4} ${y + 20}l-4.500 13" stroke="${ink}" stroke-width="4"/><ellipse cx="${x + 5.5}" cy="${y - 17}" rx="4" ry="7" transform="rotate(18 ${x + 5.5} ${y - 17})" fill="#5a2e1a" stroke="${ink}" stroke-width="2"/><ellipse cx="${x - 9.5}" cy="${y + 37}" rx="4" ry="7" transform="rotate(18 ${x - 9.5} ${y + 37})" fill="#5a2e1a" stroke="${ink}" stroke-width="2"/>`;
      })
      .join('');
    const strings = [-2, -1, 0, 1, 2]
      .map((i) => [-1, 1].map((k) => `M${150 + i * 4.4 + k * 0.8} 42L${150 + i * 10 + k * 1.5} 388`).join(''))
      .join('');
    const sparks = [
      [46, 250, 4],
      [78, 196, 3],
      [128, 120, 4],
      [206, 92, 3],
      [330, 176, 4],
      [362, 238, 3],
      [300, 120, 3],
      [62, 148, 2.5],
      [176, 150, 2.5],
      [350, 130, 2.5],
      [24, 330, 3],
      [262, 84, 2.5],
    ]
      .map(
        ([x, y, r]) => `<path d="M${x} ${y - r * 2}L${x + r} ${y}L${x} ${y + r * 2}L${x - r} ${y}Z" fill="#ffd943"/>`,
      )
      .join('');
    const back = fire
      ? FLAMES.map(([f, d]) => `<path d="${d}" fill="${f}"/>`).join('') + sparks
      : '<path d="M230 161A172 172 0 0 0 38 389A250 250 0 0 1 230 161Z" fill="#f7e6bf"/>';
    return `${back}<g transform="translate(188 314) rotate(24) scale(.8) translate(-150 -330)">
      <g transform="translate(-8 20)" fill="#0006"><path d="${body}"/><path d="${neck}"/><path d="${box}"/></g>
      ${pegs}<path d="${box}" fill="#6b3820" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M160 30L240 56" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
      <path d="${body}" fill="url(#o${id})"/><g clip-path="url(#b${id})"><path d="M150 150H270V450H150Q196 330 150 150Z" fill="#6b2a12" opacity=".2"/><path d="M96 160V440M123 160V440M177 160V440M204 160V440" stroke="#8a4a1c" stroke-width="1.500" opacity=".35"/><path d="${body}" fill="none" stroke="${ink}" stroke-width="22"/><path d="${body}" fill="none" stroke="#f0d9a8" stroke-width="16"/><path d="${body}" fill="none" stroke="#5a2e1a" stroke-width="11"/></g><path d="${body}" fill="none" stroke="${ink}" stroke-width="5"/>
      ${rose(150, 282, 29, 8)}${rose(104, 338, 12, 8)}${rose(196, 338, 12, 8)}
      <path d="M150 324C166 336 174 352 168 366Q150 378 132 366C126 352 134 336 150 324Z" fill="#4a2012" stroke="${ink}" stroke-width="2"/>
      <path d="M106 392Q98 380 90 388Q96 402 112 401H188Q204 402 210 388Q202 380 194 392L184 385H116Z" fill="#5a2e1a" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="${neck}" fill="#2b1512" stroke="${ink}" stroke-width="4"/><path d="M152 42H161L166 194Q160 206 152 210Z" fill="#fff" opacity=".09"/><path d="M135 40H165V46H135Z" fill="#f3ead8" stroke="${ink}" stroke-width="2"/>
      <path d="${strings}" stroke="#fff6e2" stroke-width="1.100" fill="none"/></g>`;
  }
  function poster(c, kind, id) {
    const fire = kind === 4,
      isOud = kind >= 3;
    if (isOud) kind = 2;
    const b = BODIES[kind],
      rays = Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6,
          p = (x) => `${200 + Math.cos(x) * 900} ${330 + Math.sin(x) * 900}`;
        return `M200 330L${p(a)}L${p(a + Math.PI / 12)}Z`;
      }).join('');
    const frets = Array.from(
      { length: 15 },
      (_, i) => `<path d="M134 ${206 - i * 21}h32" stroke="#d8cdb8" stroke-width="2"/>`,
    ).join('');
    return `<svg${isOud ? ' class="oud"' : ''} viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${isOud ? `<radialGradient id="o${id}" cx=".4" cy=".55" r=".65"><stop stop-color="${fire ? '#a34a22' : '#f2b766'}"/><stop offset="1" stop-color="${fire ? '#3d120c' : '#c9762f'}"/></radialGradient><clipPath id="b${id}"><path d="M133 168 C130 212 54 244 48 330 C44 396 94 438 150 438 C206 438 256 396 252 330 C246 244 170 212 167 168Z"/></clipPath>` : ''}<linearGradient id="g${id}" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fffdf6"/><stop offset="1" stop-color="#e9dcc4"/></linearGradient><linearGradient id="f${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="${fire ? 0.4 : 0.45}" stop-color="${c}" stop-opacity="0"/>${fire ? `<stop offset=".68" stop-color="${shade(c, -0.72)}" stop-opacity=".78"/>` : ''}<stop offset="1" stop-color="${shade(c, -0.7)}"/></linearGradient><clipPath id="c${id}"><path d="${b}"/></clipPath></defs>
      <rect width="400" height="560" fill="${c}"/><path d="${rays}" fill="${shade(c, 0.13)}"/><circle cx="200" cy="330" r="172" fill="${shade(c, -0.38)}"/>
      ${
        isOud
          ? oud(c, id, fire)
          : `<g transform="translate(64 -52) rotate(17 150 330) scale(1.05)"><g transform="translate(-16 16)" fill="#0005"><path d="${b}"/><path d="M134-140h32v400h-32z"/></g>
      <path d="${b}" fill="url(#g${id})"/><g clip-path="url(#c${id})"><path d="M150 100H320V460H120Z" fill="${c}" opacity=".2"/><path d="M40 410Q150 370 260 410V460H40Z" fill="${c}" opacity=".28"/></g><path d="${b}" fill="none" stroke="#1a0d0f" stroke-width="5"/><path d="${b}" fill="none" stroke="#fff" stroke-width="2" opacity=".8" clip-path="url(#c${id})"/>
      <path d="M131-140h38v392h-38z" fill="#1a0d0f"/><path d="M134-140h32v389h-32z" fill="#5a3522"/><path d="M155-140h11v389h-11z" fill="#3f2316"/>${frets}
      ${[164, 122, 80, 38].map((y) => `<circle cx="150" cy="${y - 5}" r="4" fill="#f3ead8"/>`).join('')}
      <rect x="124" y="268" width="52" height="19" rx="4" fill="#1a0d0f"/><rect x="124" y="300" width="52" height="19" rx="4" fill="#1a0d0f"/>${LANES.slice(
        0,
        3,
      )
        .map(
          (x, i) =>
            `<circle cx="${138 + i * 12}" cy="277" r="3.4" fill="${x}"/><circle cx="${138 + i * 12}" cy="309" r="3.4" fill="${x}"/>`,
        )
        .join('')}
      <rect x="126" y="332" width="48" height="11" rx="3" fill="#c8c8cf" stroke="#1a0d0f" stroke-width="3"/>${[138, 150, 162].map((x) => `<path d="M${x}-140V336" stroke="#f7f3ea" stroke-width="1.6"/>`).join('')}</g>`
      }
      <rect width="400" height="560" fill="url(#f${id})"/></svg>`;
  }
  const tempo = (m) => {
    const b = m.sections.flatMap((s) => [Math.round(60 / s.spb0), Math.round(60 / s.spb1)]),
      lo = Math.min(...b),
      hi = Math.max(...b);
    return lo === hi ? lo : `${lo} to ${hi}`;
  };
  function deck(i = DB.at) {
    const list = all();
    DB.at = i = Math.max(0, Math.min(list.length - 1, i));
    $('deck').innerHTML = list
      .map((s, n) => {
        meta(s);
        const m = s.song;
        return `<article class="poster">${poster(color(s), s.art ?? n % 3, n)}<div class="col"><h2>${esc(field(s, 'title'))}</h2><p>${esc(field(s, 'artist'))}</p><p>${s.boss ? 'Final boss. ' : ''}${m ? `${tempo(m)} bpm, ${esc(m.key)}, ${Math.floor(m.length / 60)}:${String(Math.round(m.length % 60)).padStart(2, '0')}` : s.err.newer ? 'This song needs a newer version of the game' : 'This song has a mistake in its code'}</p></div></article>`;
      })
      .join('');
    $('deck').scrollLeft = i * $('deck').clientWidth;
    pickSong(i);
  }
  function pickSong(i) {
    DB.at = i;
    cur = meta(all()[i]);
    document.body.style.setProperty('--c', color(cur));
    const b = DB.best[cur.id]?.[slot()];
    $('best').textContent =
      `${i + 1} of ${all().length}. ` +
      (b ? `Best ${b.score.toLocaleString()}, ${b.stars} of 5 stars` : 'Not played yet');
    $('go').disabled = !cur.song;
    $('prev').disabled = !i;
    $('next').disabled = i === all().length - 1;
    hint();
  }
  const slide = (d) => {
    const D = $('deck'),
      i = Math.max(0, Math.min(all().length - 1, DB.at + d));
    D.scrollTo({ left: i * D.clientWidth, behavior: 'smooth' });
  };
  $('deck').addEventListener(
    'scroll',
    () => {
      const D = $('deck'),
        i = Math.round(D.scrollLeft / (D.clientWidth || 1));
      if (screen === 'menu' && i !== DB.at && i < all().length) {
        pickSong(i);
        save();
      }
    },
    { passive: true },
  );
  new ResizeObserver(() => {
    if (screen === 'menu') $('deck').scrollLeft = DB.at * $('deck').clientWidth;
  }).observe($('deck'));
  $('prev').onclick = () => slide(-1);
  $('next').onclick = () => slide(1);
  $('level').innerHTML = Strum.LEVELS.map(
    (l, i) => `<button data-i="${i}">${l.name}<small>${l.lanes} lanes</small></button>`,
  ).join('');
  const levels = () =>
    $('level')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', +b.dataset.i === DB.level)); // hint() is refreshed by pickSong
  $('level').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    DB.level = +b.dataset.i;
    levels();
    pickSong(DB.at);
    save();
  };

  // ----- playing -----
  stage = new Stage($('stage'), {
    section: (name) => {
      if (!DB.look.labels.sections) return;
      const b = $('banner');
      b.textContent = name;
      b.classList.remove('on');
      void b.offsetWidth;
      b.classList.add('on');
    },
    hud: (s, p) => {
      const n = Math.round(s.score);
      if (s.shown.n !== n) $('score').textContent = (s.shown.n = n).toLocaleString();
      const k = s.power_
        ? 'Star power on'
        : s.star >= 0.5
          ? s.kb
            ? `Press ${Keys.label(s.opt.keys.star)} for star power`
            : 'Tap up here for star power'
          : s.streak >= 5
            ? s.streak + ' in a row'
            : '';
      if (s.shown.k !== k) $('streak').textContent = s.shown.k = k;
      $('prog').firstChild.style.transform = `scaleX(${p})`;
    },
    finish: (r) => results(r),
  });
  function perform(s, back) {
    hush();
    from = back;
    cur = meta(s);
    if (!cur.song) return;
    Sound.unlock();
    const set = DB.set;
    $('paused').hidden = true;
    $('count').textContent = '';
    $('streak').textContent = '';
    $('banner').classList.remove('on');
    document.body.style.setProperty('--c', color(cur));
    show('play');
    stage.look = DB.look;
    stage.start(Strum.compile(cur.src, { rate: set.rate / 100 }), DB.level, set);
  }
  const pause = () => {
    if (screen === 'play' && !counting && stage.pause()) $('paused').hidden = false;
  };
  let counting = false;
  const leaveStage = () => {
    stage.stop();
    Sound.ctx.resume();
    if (from === 'edit') openEdit(cur);
    else {
      show('menu');
      deck();
    }
  };
  $('go').onclick = () => perform(cur, 'menu');
  $('pause').onclick = pause;
  $('quit').onclick = leaveStage;
  $('restart').onclick = () => {
    stage.stop();
    perform(cur, from);
  };
  $('resume').onclick = async () => {
    if (counting) return;
    counting = true;
    $('paused').hidden = true;
    for (const n of [3, 2, 1]) {
      $('count').textContent = n;
      await wait(550);
    }
    $('count').textContent = '';
    counting = false;
    if (document.hidden) $('paused').hidden = false;
    else stage.resume();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause();
      hush();
      calib.interrupt();
    }
  });
  addEventListener('blur', () => {
    if (stage.kb) pause();
  }); // keys stop arriving once the page loses focus
  addEventListener('keydown', (e) => {
    if (e.repeat && e.code === 'Enter') return e.preventDefault();
    if (e.repeat || document.querySelector('dialog[open]')) return;
    const free = !document.activeElement?.closest('button') || !document.activeElement.offsetParent,
      k = e.code,
      go = (f) => {
        e.preventDefault();
        f();
      };
    if (screen === 'play') {
      const p = !$('paused').hidden;
      if (k === 'Escape') go(() => (p ? $('resume').click() : pause()));
      else if (p && k === 'Enter' && free) go(() => $('resume').click());
    } else if (screen === 'menu') {
      if (k === 'ArrowLeft') go(() => slide(-1));
      if (k === 'ArrowRight') go(() => slide(1));
      if (k === 'ArrowUp' || k === 'ArrowDown')
        go(() => {
          DB.level = Math.max(0, Math.min(3, DB.level + (k === 'ArrowUp' ? 1 : -1)));
          levels();
          pickSong(DB.at);
          save();
        });
      if (k === 'Enter' && free && cur.song) go(() => perform(cur, 'menu'));
    } else if (screen === 'settings') {
      if (k === 'Escape') go(() => settings.back());
    } else if (screen === 'result') {
      if (k === 'Enter' && free) go(() => $('again').click());
      if (k === 'Escape') go(() => $('back').click());
    }
  });
  function hint() {
    const b = DB.set.keys,
      n = b[Strum.LEVELS[DB.level].lanes].map(Keys.label);
    $('hint').textContent =
      `Play with ${n.slice(0, -1).join(', ')} and ${n.at(-1)}. ${Keys.label(b.star)} for star power, Esc to pause.`;
  }

  function results(r) {
    show('result');
    $('result').scrollTop = 0;
    $('rtitle').textContent = r.failed ? 'The crowd walked out' : field(cur, 'title');
    $('rsub').textContent = r.failed
      ? `You made it ${Math.round(r.end * 100)}% of the way through ${field(cur, 'title')}.`
      : `${field(cur, 'artist')}, ${Strum.LEVELS[DB.level].name}`;
    $('stars').innerHTML = [0, 1, 2, 3, 4]
      .map(
        (i) =>
          `<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.900l-6.400 3.500 1.400-7.100-5.300-5 7.200-.9z" fill="${i < r.stars ? '#ffd42e' : '#0005'}"/></svg>`,
      )
      .join('');
    $('stars').setAttribute('aria-label', r.stars + ' of 5 stars');
    $('points').textContent = r.score.toLocaleString();
    $('rstats').innerHTML = [
      ['Notes hit', r.total ? Math.floor((r.hits / r.total) * 100) + '%' : '0%'],
      ['Best streak', r.best],
      ['On the beat', r.hits ? Math.round((r.sharp / r.hits) * 100) + '%' : '0%'],
    ]
      .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
      .join('');
    const x = r.extra,
      xs = [
        [x.early, 'too early'],
        [x.late, 'too late'],
        [x.none, 'with no note nearby'],
      ].filter((a) => a[0]),
      xn = x.early + x.late + x.none;
    $('rextra').textContent = r.bot
      ? ''
      : !xn
        ? 'No extra taps.'
        : `${xn} extra tap${xn > 1 ? 's' : ''}: ${xs.map((a) => a.join(' ')).join(', ')}.`;
    $('rextra').hidden = r.bot;
    $('rbars').innerHTML = r.by
      .map((s) => {
        const p = Math.floor((s.hit / s.n) * 100);
        return `<div><span>${esc(s.name)}</span><i><b style="width:${p}%"></b></i><span>${p}%</span></div>`;
      })
      .join('');
    const slow = DB.set.rate < 100,
      m = Math.round(r.median),
      old = DB.best[cur.id]?.[slot()]?.score || 0;
    $('rtip').textContent = r.bot
      ? 'Autoplay was on, so this score is not saved.'
      : slow && !r.failed
        ? 'Slowed-down runs are not saved as best scores.'
        : r.hits > 20 && Math.abs(m) > 25
          ? `Your taps land about ${Math.abs(m)} ms ${m < 0 ? 'early' : 'late'}. Calibrating the timing can fix that.`
          : r.score > old && !r.failed
            ? 'New best score.'
            : '';
    $('recal').hidden = r.bot || r.hits <= 20 || Math.abs(m) <= 25;
    if (!r.bot && !slow && !r.failed && r.score > old && all().includes(cur)) {
      (DB.best[cur.id] ||= {})[slot()] = { score: r.score, stars: r.stars };
      save();
    }
  }
  $('again').onclick = () => perform(cur, from);
  $('back').onclick = leaveStage;

  // ----- editor -----
  const T = $('src'),
    pre = $('code').querySelector('pre');
  let song = null,
    timer,
    gems = [],
    errLine = 0;
  const KW =
    /^(strum|title|artist|color|bpm|beats|swing|key|seed|inst|riff|gen|on|section|bars|play|chart|star|let|for|in|repeat|if|else|def|up|oct|vol|fast|slow|rev|density|steps|low|high|leap|hold|pan|drive|tone|verb|none|from|ease|out|to)$/;
  function paint() {
    pre.innerHTML =
      T.value
        .split('\n')
        .map((ln, n) => {
          const h = ln.replace(
            /(\/\/.*)|("[^"]*"?)|([A-Za-z_]\w*)|(\d+(?:\.\d+)?)|([|~.]+)|[&<>]/g,
            (m, c, s, w, d, r) =>
              c
                ? `<span class="cm">${esc(m)}</span>`
                : s
                  ? `<span class="st">${esc(m)}</span>`
                  : w
                    ? KW.test(w)
                      ? `<span class="kw">${w}</span>`
                      : w
                    : d
                      ? `<span class="nu">${d}</span>`
                      : r
                        ? `<span class="dim">${r}</span>`
                        : esc(m),
          );
          return n + 1 === errLine ? `<span class="bad">${h || ' '}</span>` : h;
        })
        .join('\n') + '\n';
    sync();
  }
  const sync = () => (pre.style.transform = `translate(${-T.scrollLeft}px,${-T.scrollTop}px)`);
  function check() {
    meta(cur);
    if (cur.song) {
      song = cur.song;
      gems = Strum.chart(song, DB.level);
      errLine = 0;
      $('msg').className = 'col';
      $('msg').textContent =
        `${gems.length} notes on ${Strum.LEVELS[DB.level].name}, ${song.sections.length} sections, ${Math.round(song.length)} seconds.` +
        (kept ? '' : ' This browser is not saving songs, so copy the code to keep it.');
    } else {
      errLine = cur.err.line || 0;
      $('msg').className = 'col err';
      $('msg').textContent = (errLine ? `Line ${errLine}. ` : '') + cur.err.message;
    }
    $('msg').style.paddingInline = 0;
    $('try').disabled = $('listen').disabled = !cur.song;
    $('etitle').textContent = field(cur, 'title');
    document.body.style.setProperty('--c', color(cur));
    paint();
    map();
  }
  function openEdit(s) {
    cur = s;
    T.value = s.src;
    $('del').hidden = !DB.songs.includes(s);
    show('edit');
    T.scrollTop = T.scrollLeft = 0;
    check();
  }
  T.addEventListener('scroll', sync, { passive: true });
  T.addEventListener('input', () => {
    hush();
    if (!DB.songs.includes(cur)) {
      cur = { id: uid(), src: T.value, art: cur.art };
      DB.songs.push(cur);
      DB.at = all().length - 1;
      $('del').hidden = false;
    }
    cur.src = T.value;
    errLine = 0;
    paint();
    clearTimeout(timer);
    timer = setTimeout(() => {
      check();
      save();
    }, 300);
  });
  const flush = () => {
    clearTimeout(timer);
    check();
    save();
  };
  T.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      put('  ');
    }
  });
  function put(s) {
    T.focus();
    T.setRangeText(s, T.selectionStart, T.selectionEnd, 'end');
    T.dispatchEvent(new Event('input'));
  }
  $('keys').innerHTML = [' | ', ' . ', ' ~ ', '{ ', ' }', 'p', 'm', '!', "'", ',', '[', ']', '+', '*', '/', '"']
    .map((k) => `<button data-k="${esc(k)}">${esc(k.trim())}</button>`)
    .join('');
  $('keys').addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') e.preventDefault();
  });
  $('keys').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) put(b.dataset.k);
  };

  // the whole song's chart in one strip; tap it to listen from there
  function map(t) {
    const c = $('map'),
      w = c.clientWidth,
      h = c.clientHeight,
      d = Math.min(2, devicePixelRatio || 1);
    if (!w || !song) return;
    if (c.width !== Math.round(w * d)) {
      c.width = Math.round(w * d);
      c.height = h * d;
    }
    const g = c.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    const X = (v) => (v / song.length) * w;
    g.globalAlpha = cur.song ? 1 : 0.4;
    g.font = '600 13px Barlow,sans-serif';
    song.sections.forEach((s, i) => {
      g.fillStyle = i % 2 ? '#ffffff12' : '#ffffff24';
      g.fillRect(X(s.t), 20, X(s.end) - X(s.t), h - 24);
      g.save();
      g.beginPath();
      g.rect(X(s.t), 0, X(s.end) - X(s.t) - 4, 20);
      g.clip();
      g.fillStyle = '#fffc';
      if (X(s.end) - X(s.t) > 34) g.fillText(s.name, X(s.t), 14);
      g.restore();
    });
    const n5 = Strum.LEVELS[DB.level].lanes,
      gap = 28 / n5,
      ink = n5 === 5 ? DB.look.lanes.five : DB.look.lanes.three;
    for (const n of gems) {
      g.fillStyle = ink[n.lane];
      g.fillRect(X(n.t), 24 + n.lane * gap, Math.max(1.6, X(n.len)), gap * 0.7);
    }
    if (t != null) {
      g.fillStyle = '#fff';
      g.fillRect(X(t) - 1, 18, 2.5, h - 20);
    }
    g.globalAlpha = 1;
  }
  new ResizeObserver(() => {
    if (screen === 'edit') map(listen?.t);
  }).observe($('map'));
  function hush() {
    if (!listen) return;
    cancelAnimationFrame(listen.raf);
    listen.band.stop();
    listen = null;
    $('listen').textContent = 'Listen';
    if (screen === 'edit') map();
  }
  function hear(at) {
    hush();
    Sound.unlock();
    const L = (listen = { band: new Sound.Band(song), t: at });
    L.band.start(at);
    $('listen').textContent = 'Stop';
    const go = () => {
      L.t = Sound.clock() - L.band.zero - Sound.lag() - (DB.set.offset - DB.set.video) / 1000;
      if (L.t > song.length + 1) return hush();
      map(Math.max(at, L.t));
      L.raf = requestAnimationFrame(go);
    };
    go();
  }
  $('listen').onclick = () => {
    if (listen) return hush();
    flush();
    if (!cur.song) return;
    const ln = T.value.slice(0, T.selectionStart).split('\n').length,
      s = song.sections.filter((x) => x.line <= ln).pop();
    hear(
      s && T.selectionStart && T.selectionStart < T.value.length ? song.sections.find((x) => x.line === s.line).t : 0,
    );
  };
  $('map').onclick = (e) => {
    if (cur.song) hear(Math.max(0, (e.offsetX / $('map').clientWidth) * song.length));
  };
  $('try').onclick = () => {
    flush();
    if (cur.song) perform(cur, 'edit');
  };
  $('msg').onclick = () => {
    if (!errLine) return;
    const L = T.value.split('\n'),
      a = L.slice(0, errLine - 1).join('\n').length + (errLine > 1 ? 1 : 0);
    T.focus();
    T.setSelectionRange(a, a + L[errLine - 1].length);
    T.scrollTop = Math.max(0, errLine * 24 - 120);
  };
  $('leave').onclick = () => {
    flush();
    show('menu');
    deck(all().indexOf(cur));
  };
  $('toedit').onclick = () => openEdit(cur);
  const add = (src) => {
      const s = { id: uid(), src };
      DB.songs.push(s);
      DB.at = all().length - 1;
      save();
      return s;
    },
    roll = () => add(rollSong(1 + Math.floor(Math.random() * 99999)));
  $('roll').onclick = () => {
    roll();
    deck(DB.at);
  };
  $('menu2').onclick = () => {
    hush();
    $('del').textContent = 'Delete';
    $('dsong').showModal();
  };
  $('newsong').onclick = () => {
    flush();
    $('dsong').close();
    openEdit(add(BLANK));
  };
  $('rollin').onclick = () => {
    flush();
    $('dsong').close();
    openEdit(roll());
  };
  $('dup').onclick = () => {
    flush();
    $('dsong').close();
    openEdit(add(cur.src));
  };
  $('del').onclick = () => {
    if ($('del').textContent === 'Delete') return ($('del').textContent = 'Tap again to delete for good');
    clearTimeout(timer);
    DB.songs = DB.songs.filter((s) => s !== cur);
    delete DB.best[cur.id];
    save();
    $('dsong').close();
    show('menu');
    deck();
  };
  const copy = async (b, text) => {
    const was = b.textContent;
    try {
      await navigator.clipboard.writeText(text);
      b.textContent = 'Copied';
    } catch {
      b.textContent = 'Copying is blocked here';
    }
    await wait(1400);
    b.textContent = was;
  };
  $('copysrc').onclick = (e) => copy(e.currentTarget, T.value);
  $('copyguide').onclick = (e) => copy(e.currentTarget, Strum.guideText(SETLIST[0].src));
  $('guide').onclick = () => $('dguide').showModal();
  $('ref').innerHTML = Strum.GUIDE.map(
    ([h, r]) =>
      `<h3>${esc(h)}</h3>` +
      r.map(([c, d]) => `<div class="ref"><code>${esc(c)}</code><span>${esc(d)}</span></div>`).join(''),
  ).join('');

  // ----- settings and timing -----
  const openSettings = (p) => {
    show('settings');
    settings.open(p);
  };
  settings = new Settings($('settings'), {
    DB,
    save,
    color: () => (cur ? color(cur) : '#a3122f'),
    calibrate: () => calibrate('settings'),
    leave: () => {
      show('menu');
      deck();
      $('openset').focus();
    },
  });
  $('openset').onclick = () => openSettings();
  for (const [b, d] of [
    ['cguide', 'dguide'],
    ['csong', 'dsong'],
  ])
    $(b).onclick = () => $(d).close();
  let calFrom = 'settings';
  const calib = new Calibrator($('calib'), (saved) => {
    if (saved) save();
    if (calFrom === 'result') show('result');
    else {
      openSettings('timing');
      if (saved) settings.tell('Timing saved.');
    }
    if (saved)
      (($('rtip').textContent = 'Timing saved. Play again to feel the difference.'), ($('recal').hidden = true));
  });
  const calibrate = (back) => {
    calFrom = back;
    hush();
    show('calib');
    stage.skin(DB.look, 3);
    calib.art = stage.gems[0];
    calib.col = DB.look.lanes.three[0];
    calib.open(DB.set);
  };
  $('recal').onclick = () => calibrate('result');

  // keep the place across a republish
  window.claude?.hot?.snapshot(() => ({
    edit: screen === 'edit' ? { id: cur.id, src: T.value } : null,
    set: screen === 'settings' ? { page: settings.page, draft: settings.draft } : null,
  }));
  const boot = (d) => {
    levels();
    hint();
    if (d?.edit) {
      let s = all().find((x) => x.id === d.edit.id);
      if (!s) DB.songs.push((s = { id: d.edit.id, src: d.edit.src }));
      s.src = d.edit.src;
      openEdit(s);
    } else {
      deck();
      if (d?.set) {
        settings.draft = d.set.draft;
        openSettings(d.set.page);
      }
    }
  };
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
