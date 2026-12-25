// The language: what compiles, what it means, and what the errors say.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BLANK } from '../../../src/songs/blank.js';
import { rollSong } from '../../../src/songs/random-song.js';
import { SETLIST } from '../../../src/songs/setlist.js';
import { OLD_SONGS } from '../../old-songs.js';
import { Strum } from '../../../strum-lang/src/strum.js';

const HEAD = 'inst g = guitar\ninst k = drums\n';
const song = (riff, head = HEAD, more = '') =>
  Strum.compile(`${head}riff a on g { ${riff} }\nsection "s" { play a ${more} }`);
const fails = (source, line, pattern) =>
  assert.throws(
    () => Strum.compile(source),
    (e) => {
      assert.equal(e.constructor.name, 'StrumError', `${e.name}: ${e.message}`);
      if (line) assert.equal(e.line, line, e.message);
      assert.match(e.message, pattern);
      return true;
    },
  );
const pitches = (s) =>
  s.events.map((e) =>
    e.notes
      .map((n) => n % 12)
      .sort((a, b) => a - b)
      .join('+'),
  );

test('built-in songs and the blank song compile', () => {
  for (const s of [...SETLIST, ...OLD_SONGS, { src: BLANK }]) assert.ok(Strum.compile(s.src).events.length > 0);
});

test('the same source always gives the same song', () => {
  for (const s of [...SETLIST, ...OLD_SONGS]) {
    assert.deepEqual(Strum.compile(s.src).events, Strum.compile(s.src).events);
  }
  assert.equal(rollSong(5), rollSong(5));
});

test('300 rolled songs compile and chart', () => {
  for (let seed = 1; seed <= 300; seed++) Strum.chart(Strum.compile(rollSong(seed)), 3);
});

test('a line break ends the bar, with or without a bar line', () => {
  const times = (r) => song(r).events.map((e) => e.t);
  assert.deepEqual(times('1 2 3 4\n5 6 7 1'), times('1 2 3 4 |\n5 6 7 1'));
});

test('a hold carries over a line break', () => {
  const s = song('1 . . 2\n~ ~ ~ ~');
  assert.equal(s.events.length, 2);
  assert.equal(s.events[1].d, 5);
});

test('scales have the right notes in C', () => {
  const scales = {
    major: [0, 2, 4, 5, 7, 9, 11],
    ionian: [0, 2, 4, 5, 7, 9, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    minor: [0, 2, 3, 5, 7, 8, 10],
    aeolian: [0, 2, 3, 5, 7, 8, 10],
    'natural minor': [0, 2, 3, 5, 7, 8, 10],
    locrian: [0, 1, 3, 5, 6, 8, 10],
    harmonic: [0, 2, 3, 5, 7, 8, 11],
    'harmonic minor': [0, 2, 3, 5, 7, 8, 11],
    'melodic minor': [0, 2, 3, 5, 7, 9, 11],
    pentatonic: [0, 3, 5, 7, 10],
    'minor pentatonic': [0, 3, 5, 7, 10],
    'major pentatonic': [0, 2, 4, 7, 9],
    blues: [0, 3, 5, 6, 7, 10],
  };
  for (const [name, want] of Object.entries(scales)) {
    const s = song(want.map((_, i) => i + 1).join(' '), `key C ${name}\n${HEAD}`);
    assert.deepEqual(
      s.events.map((e) => e.notes[0] % 12),
      want,
      name,
    );
  }
});

test('the chord tips in the guide are true', () => {
  const chord = (key, c) => pitches(song(c, `key C ${key}\n${HEAD}`))[0];
  assert.equal(chord('major pentatonic', '1+3+4'), '0+4+7');
  assert.equal(chord('minor pentatonic', '1+2+4'), '0+3+7');
  assert.equal(chord('blues', '1+2+5'), '0+3+7');
  assert.equal(chord('locrian', '1+5'), '0+6');
});

test('errors name the mistake and its line', () => {
  fails('riff a on x {1}', 1, /x/);
  fails(HEAD + 'riff a on g {1}\nsection "s" { play b }', 4, /b/);
  fails(HEAD + 'riff a on g {1}\nsection "s" {\n play a slow\n play a\n}', 5, /slow.*needs a number/);
  fails(HEAD + 'riff a on g {1}\nsection "s" { play g }', 4, /is an instrument, not a riff/);
  fails(HEAD + 'riff a on g { 1 q }', 3, /q/);
  fails(HEAD + 'riff a on g { 1 2', null, /./);
  fails('', null, /./);
});

test('runaway programs are stopped with an error', () => {
  const end = 'riff a on g {1}\nsection "s" { play a }';
  fails(HEAD + 'repeat 400 { repeat 400 { let z = 1 } }\n' + end, null, /too long/);
  fails(HEAD + 'def f(x) { f(x) f(x) }\nf(1)\n' + end, null, /keeps calling itself/);
  fails(HEAD + 'riff a on g {1}\nsection "s" x99999 { play a }', 4, /from 1 to 64/);
});

test('a loop that cannot reach its end is an error, even with nothing in it', () => {
  const end = '\nriff a on g {1}\nsection "s" { play a }';
  const big = '1' + '0'.repeat(17);
  const edge = 2 ** 53;
  for (const range of [
    'min()..min()',
    'max()..max()',
    `${big}..${big}`,
    `${big}..${big} + 100`,
    `${edge - 2}..${edge + 100}`,
  ]) {
    fails(`${HEAD}for i in ${range} { }${end}`, 3, /too big to count/);
  }
  assert.equal(
    Strum.compile(`${HEAD}for i in 3..1 { }\nfor i in 0..500 { }\nfor i in 0.5..2 { }${end}`).events.length,
    1,
  );
});

test('an instrument or a volume needs a number that sound can use', () => {
  const huge = '9'.repeat(400);
  const end = '\nriff a on g {1}\nsection "s" {\nplay a\n}';
  for (const option of ['vol', 'pan', 'drive', 'tone', 'verb']) {
    for (const value of ['abs()', huge, `0 - ${huge}`, '1' + '0'.repeat(35)]) {
      fails(`inst g = guitar ${option} ${value}${end}`, 1, new RegExp(`“${option}” is not a number the game can use`));
    }
  }
  fails(`${HEAD}riff a on g {1}\nsection "s" {\nplay a vol abs()\n}`, 5, /“vol” is not a number the game can use/);
  // too much, but it has always worked
  assert.equal(Strum.compile(`inst g = guitar vol 5 pan -3 drive 40${end}`).insts.g.vol, 5);
});

test('names from JavaScript are ordinary names', () => {
  const s = Strum.compile('inst constructor = guitar\nriff toString on constructor {1}\nsection "x" { play toString }');
  assert.equal(s.events.length, 1);
});

test('a riff that is far too long is refused quickly', () => {
  const started = performance.now();
  assert.throws(() => song('1 '.repeat(40000)));
  assert.ok(performance.now() - started < 200, `took ${Math.round(performance.now() - started)} ms`);
});

test('a file with very many lines compiles quickly', () => {
  const started = performance.now();
  Strum.compile(`${HEAD}${'let z = 1\n'.repeat(15000)}riff a on g {1}\nsection "s" { play a }`);
  assert.ok(performance.now() - started < 300, `took ${Math.round(performance.now() - started)} ms`);
});

test('errors after many kinds of line still name the right one', () => {
  fails(`\n\n// note\n${HEAD}\n\nriff a on g {\n  1 2\n  3 q\n}`, 10, /q/);
  fails('wrong', 1, /wrong/);
  fails('\nwrong\n', 2, /wrong/);
});

test('nested repeats are refused before they are expanded', () => {
  const started = performance.now();
  assert.throws(() => song('[[[[1]*99]*99]*99]*9'));
  assert.ok(performance.now() - started < 100, `took ${Math.round(performance.now() - started)} ms`);
});

test('rests, holds, stacked notes and long sums count towards the limits', () => {
  const quick = (source, line, pattern) => {
    const started = performance.now();
    fails(source, line, pattern);
    assert.ok(performance.now() - started < 1000, `took ${Math.round(performance.now() - started)} ms`);
  };
  const play = 'section "s" { play a }';
  const often = (body) => `repeat 100 { repeat 100 { ${body} } }`;
  for (const cell of ['.', '~']) {
    quick(`${HEAD}riff a on g { 1 [[[[[${cell}]*64]*64]*64]*64]*64 }\n${play}`, 4, /too many notes and rests/);
  }
  quick(`${HEAD}riff a on g { 1 [[.]*64]*64 }\nsection "s" { ${often('play a')} }`, 4, /too many notes and rests/);
  quick(`${HEAD}riff a on k { [[${'k+'.repeat(400)}k]*64]*64 }\n${play}`, 4, /too many notes and rests/);
  quick(
    `${HEAD}riff a on g { 1 }\nsection "s" {\nplay a\nchart { [[[[[.]*64]*64]*64]*64]*64 } }`,
    6,
    /too many notes and rests/,
  );
  quick(`${HEAD}riff a on g { ${'1+'.repeat(1000)}1 }\n${play}`, 3, /too long/);
  quick(`${HEAD}${often(`let z = max(${'1,'.repeat(5000)}1)`)}\nriff a on g { 1 }\n${play}`, 3, /too much to work out/);
});

test('min and max take any number of values', () => {
  const up = (f) => song('1', `${HEAD}let n = ${f}\n`, 'up n').events[0].notes[0] - song('1').events[0].notes[0];
  assert.equal(up(`min(${'9,'.repeat(200000)}7)`), 12);
  assert.equal(up(`max(${'2,'.repeat(200000)}7)`), 12);
});

test('names from JavaScript are not drums or instruments', () => {
  fails(`${HEAD}riff a on k { constructor }\nsection "s" { play a }`, 3, /can't read the note/);
  fails('inst g = toString\nriff a on g { 1 }\nsection "s" { play a }', 1, /Unknown instrument/);
});

test('any name works for an instrument, a riff or a definition', () => {
  for (const name of ['constructor', '__proto__', 'hasOwnProperty']) {
    const s =
      Strum.compile(`inst ${name} = guitar\ninst b = bass\nriff ${name} on ${name} { 1 }\nriff low on b { 1 1 1 1 }
      def ${name}() { section "s" { play ${name} play low } }\n${name}()`);
    assert.equal(s.events.length, 5, name);
    assert.equal(s.sections[0].lead, name);
  }
});

test('a song may start with its language version, and means version 1 without it', () => {
  const body = `${HEAD}riff a on g { 1 2? 3/5 4 }\nsection "s" x4 { play a }`;
  const plain = Strum.compile(body);
  const same = (src) => {
    const s = Strum.compile(src);
    assert.deepEqual([s.events, Strum.chart(s, 3)], [plain.events, Strum.chart(plain, 3)], src);
  };
  same(`strum 1 ${body}`);
  same(`\n// mine\n\nstrum 1 // the version\n${body}`);
  for (const s of [...SETLIST, { src: BLANK }, { src: rollSong(3) }]) assert.match(s.src, /^strum 1\n/);
});

test('a newer language version is refused before anything else is read', () => {
  const newer = (src, line, name) =>
    assert.throws(
      () => Strum.compile(src),
      (e) => {
        assert.deepEqual([e.constructor.name, e.line, e.newer], ['StrumError', line, true], e.message);
        assert.equal(e.message, `This song needs a newer version of the game (Strum ${name})`);
        return true;
      },
    );
  newer('strum 2\n@@ {{ not something this version can read', 1, '2');
  newer('// mine\nstrum 10\n', 2, '10');
});

test('a language version that is wrong or in the wrong place is an error', () => {
  const end = `\n${HEAD}riff a on g { 1 }\nsection "s" { play a }`;
  for (const bad of ['strum', 'strum 0', 'strum 1.5', 'strum -1', 'strum 1x', 'strum one', 'strum "1"']) {
    fails(bad + end, 1, /whole number/);
  }
  fails(`title "x"\nstrum 1${end}`, 2, /very top/);
  fails(`strum 1\nstrum 1${end}`, 2, /very top/);
  fails(`strum 1${end.replace('play a', '\nstrum 1\nplay a')}`, 6, /very top/);
});

test('songs that already use “strum” as a name still work', () => {
  const s = Strum.compile(
    `def strum(n) { section "s" { play strum up n } }\ninst strum = guitar\nriff strum on strum { 1 }\nlet strum = 2\nstrum(strum)`,
  );
  assert.equal(s.events.length, 1);
  assert.throws(() => Strum.compile('strum(1)'), /strum/); // a call, not a version
});

const nested = (n) => `${HEAD}riff a on g { ${'['.repeat(n)}1${']'.repeat(n)} }\nsection "s" { play a }`;

test('very deep brackets give a StrumError, not a crash', () => {
  fails(nested(20000), null, /./);
});

test('anything nested too deeply is a StrumError on the right line', () => {
  const end = '\nriff a on g { 1 }\nsection "s" { play a }';
  const many = 20000;
  const value = (open, close) => fails(`${HEAD}let z = ${open.repeat(many)}1${close.repeat(many)}${end}`, 3, /nested/);
  value('(', ')');
  value('!', '');
  value('- ', '');
  value('abs(', ')');
  fails(`${HEAD}${'repeat 1 { '.repeat(many)}${'} '.repeat(many)}${end}`, 3, /nested/);
  fails(`${HEAD}if 0 { } ${'else if 0 { } '.repeat(many)}${end}`, 3, /nested/);
  fails(`${HEAD}let z = 1${'+1'.repeat(many)}${end}`, 3, /sum is too long/);
  fails(`${HEAD}def f(n) { ${'if 1 { '.repeat(150)}if n { f(n - 1) }${' }'.repeat(150)} }\nf(38)${end}`, 3, /nested/);
});

test('ordinary nesting is fine, and so is the most that is allowed', () => {
  assert.equal(Strum.compile(nested(199)).events.length, 1);
  const wrap = (open, body, close, n) => open.repeat(n) + body + close.repeat(n);
  const deep = `${HEAD}riff a on g { 1 }
    def f(n) { ${wrap('if 1 { ', `if n { f(n - 1) } else { let z = ${wrap('(', `1${'+1'.repeat(400)}`, ')', 40)} }`, ' }', 9)} }
    f(38)\nsection "s" { play a }`;
  assert.equal(Strum.compile(deep).events.length, 1);
});
