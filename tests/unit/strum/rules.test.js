// The rules in strum-lang/docs/specification.md about running a song, random numbers, pitch, time and charts.
// The tests are named after its headings. Grammar, tables and limits are in specification.test.js, and gen in
// gen.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Strum } from '../../../strum-lang/src/strum.js';

const HEAD = 'inst g = guitar inst b = bass inst k = drums ';
const compile = (source) => Strum.compile(HEAD + source);
/** The events of a section that plays riff a. */
const play = (notes, options = '', before = '') =>
  compile(`${before} riff a on g { ${notes} } section "s" { play a ${options} }`).events;
const round = (value) => Math.round(value * 1e6) / 1e6;
const close = (actual, expected) => assert.deepEqual(actual.map(round), expected.map(round));
const times = (events) => events.map(({ t }) => t);
const beats = (events) => events.map(({ b }) => round(b));
/** The notes of each event, such as 40 or 40+47. */
const pitches = (events) => events.map(({ notes }) => notes.join('+')).join(' ');
/** The value of an expression, by way of the volume of an instrument. */
const value = (sum, before = '') => Strum.compile(`${before} inst v = pad vol ${sum} ${HEAD} ${ANY}`).insts.v.vol;
const ANY = 'riff any on g { 1 } section "any" { play any }';
/** The lanes at a level, from 1. Chords are such as 1+2. */
const lanes = (song, level) => {
  const moments = Map.groupBy(Strum.chart(song, level), ({ t }) => t);
  return [...moments.values()].map((gems) => gems.map(({ lane }) => lane + 1).join('+')).join(' ');
};
const chartOf = (notes, level, options = '', before = '') =>
  lanes(compile(`${before} riff a on g { ${notes} } section "s" { play a ${options} }`), level);

test('running a song: order and names', () => {
  assert.equal(
    pitches(compile(`riff a on g { 1 } section "s" { play a } riff a on g { 2 } section "t" { play a }`).events),
    '40 42',
  );
  assert.equal(compile(`riff a on g { 1 } let a = 1 def a() { section "s" { play a up a } } a()`).events.length, 1);
  assert.equal(compile(`riff a on g { 1 } def f() { play a } section "s" { f() seed 3 let x = 1 }`).events.length, 1);
  const twice = Strum.compile(`inst g = guitar vol 1 ${ANY} inst g = organ vol 2`);
  assert.deepEqual(twice.insts.g, { kind: 'organ', vol: 2 });
});

test('variables', () => {
  assert.equal(value('a', 'let a = 1 repeat 2 { let a = a + 1 }'), 3);
  assert.throws(() => value('a', 'repeat 1 { let a = 1 }'), /Unknown variable/);
  assert.equal(value('a', 'if 1 { let a = 4 }'), 4);
  assert.equal(value('n', 'let n = 0 repeat 3 { if n { } else { let own = n } let n = n + 1 }'), 3);
  assert.throws(() => value('1', 'repeat 2 { if n { } let n = 1 }'), /Unknown variable/);
});

test('repeat, for and if', () => {
  const count = (loop) => value('n', `let n = 0 ${loop} { let n = n + 1 }`);
  assert.deepEqual(
    ['repeat 0', 'repeat 2.5', 'for i in 3..1', 'for i in 0.5..2', 'for i in 1..1'].map(count),
    [0, 3, 3, 2, 1],
  );
  assert.equal(value('n', 'let n = 0 for i in 3..1 { let n = n * 10 + i }'), 321);
  assert.deepEqual(
    ['0', '0.1', '-1', '1 > 2'].map((sum) => value('n', `let n = 0 if ${sum} { let n = 1 } else { let n = 2 }`)),
    [2, 1, 1, 2],
  );
});

test('definitions', () => {
  assert.equal(value('all', 'let all = 1 def f(a, b) { let all = all + a * b } f(2, 3)'), 7);
  assert.throws(() => value('1', 'def f() { let x = own } repeat 1 { let own = 1 f() }'), /Unknown variable “own”/);
  assert.equal(value('n', 'let n = 0 def f(a) { let n = n + a if a { f(a - 1) } } f(3)'), 6);
});

test('expressions', () => {
  const sums = {
    '2 + 3 * 4 - 6 / 3': 12,
    '10 - 3 - 2': 5,
    '8 / 4 / 2': 1,
    '7 / 0 + 7 % 0': 0,
    '-7 % 3': 2,
    '7 % -3': -2,
    '-2 * -3': 6,
    '1 + 1 == 2': 1,
    '3 < 2': 0,
    '3 > 2 > 1': 0,
    '0 || 5': 5,
    '3 || 5': 3,
    '0 && 5': 0,
    '3 && 5': 5,
    '1 || 0 && 0': 1,
    '!0 + !7': 1,
    '.5 + 0.25': 0.75,
    'min(3, 1, 2) + max(3, 1, 2)': 4,
    'abs(-2.5) + floor(-2.5)': -0.5,
  };
  for (const [sum, result] of Object.entries(sums)) assert.equal(value(sum), result, sum);
});

test('random numbers: the function in the document', async () => {
  const file = path.join(import.meta.dirname, '..', '..', '..', 'strum-lang', 'docs', 'specification.md');
  const [, code] = /```js\n([^]*?)```/.exec(fs.readFileSync(file, 'utf8'));
  const { rng } = await import(`data:text/javascript,${encodeURIComponent(`export ${code}`)}`);
  for (const seed of [0, 1, 7, -3, 2.5, 1e12]) {
    const [documented, real] = [rng(seed), Strum.rng(seed)];
    for (let count = 0; count < 100; count++) assert.equal(documented(), real());
  }
});

test('random numbers: rand and pick', () => {
  const draws = (count, seed = 1) => {
    const random = Strum.rng(seed);
    return Array.from({ length: count }, random);
  };
  const [first, second] = draws(2);
  assert.equal(value('rand(2, 9)'), 2 + Math.floor(first * 8));
  assert.equal(value('rand(9)'), Math.floor(first * 10));
  assert.equal(value('rand(5, 5)'), 5);
  assert.equal(value('rand()'), Math.floor(first * 2));
  assert.equal(value('pick(5, 6, 7)'), [5, 6, 7][Math.floor(first * 3)]);
  assert.equal(value('pick() + rand(999)'), Math.floor(second * 1000));
  // the side that is left out draws nothing
  assert.equal(value('(1 || rand()) * rand(999)'), Math.floor(first * 1000));
  assert.equal(value('(0 && rand()) + rand(999)'), Math.floor(first * 1000));
  assert.equal(value('rand(999)', 'let z = rand() seed 8'), Math.floor(draws(1, 8)[0] * 1000));
});

/** How many random numbers were drawn before the end of a song. */
const drawn = (source) => {
  const next = compile(`${source} inst v = pad vol rand(999999) ${ANY}`).insts.v.vol;
  const random = Strum.rng(1);
  for (let count = 0; count < 200; count++) {
    if (Math.floor(random() * 1e6) === next) return count;
  }
  return -1;
};

test('random numbers: what a section draws', () => {
  const inSection = (notes, more = '') => drawn(`riff a on g { ${notes} } section "s" { play a } ${more}`);
  assert.equal(inSection('1 2 . ~'), 2);
  assert.equal(inSection('1/2 3+4'), 2);
  // left out, a step draws one. If not, it draws two
  const plays = play('1?*8').length;
  assert.equal(inSection('1?*8'), 8 + plays);
  const group = play('[1 2 3]?*8').length;
  assert.equal(inSection('[1 2 3]?*8'), 8 + group);
  assert.equal(drawn('riff a on g { 1*4 | 2*4 } section "s" bars 1 { play a }'), 8);
  assert.equal(drawn('riff a on g { 1*4 } section "s" bars 1 { play a x 3 }'), 4);
  assert.equal(drawn('riff a on g { 1*4 } section "s" { play a chart { 1 2 } }'), 6);
  assert.equal(drawn('gen a on g seed 4'), 0);
  assert.equal(drawn('gen a on g density 0 hold 0 bars 1'), 16);
});

test('random numbers: a step is left out below 0.5, and the order is that of the song', () => {
  const random = Strum.rng(1);
  const expected = [];
  for (let step = 0; step < 16; step++) {
    if (random() >= 0.5) expected.push([step / 4, [40, 43, 47][Math.floor(random() * 3)]]);
  }
  assert.deepEqual(
    play('1/3/5?*16').map(({ b, notes }) => [b, notes[0]]),
    expected,
  );
  // the size of a section comes before its notes, and x before the other numbers of a part
  const [x, up] = [Strum.rng(1), Strum.rng(1)].map((draw) => [draw(), draw()])[0];
  const song = compile('riff a on g { 1 } section "s" { play a up rand(6) x rand(1, 4) }');
  assert.equal(song.events.length, 1 + Math.floor(x * 4));
  assert.equal(song.events[0].notes[0], [40, 42, 43, 45, 47, 48, 50][Math.floor(up * 7)]);
});

test('song settings', () => {
  const song = compile(
    `section "one" bars 1 { } key D minor bpm 90 section "two" bars 1 { } bpm 150 beats 3.9 title "A" title "B"
    section "three" bars 1 { }`,
  );
  assert.deepEqual([song.key, song.bpm, song.title], ['E minor', 90, 'B']);
  assert.deepEqual(
    song.sections.map(({ bpb, spb }) => [bpb, round(60 / spb)]),
    [
      [4, 120],
      [4, 90],
      [3, 150],
    ],
  );
  const riff = 'riff a on g { 1 } section "s" { play a }';
  assert.equal(pitches(compile(`${riff} key D minor section "t" { play a }`).events), '40 50');
});

test('bars', () => {
  assert.deepEqual(beats(play('1 2 3 4\n5 6 |\n| | 7')), [0, 1, 2, 3, 4, 6, 8]);
  assert.deepEqual(beats(play('1 [2\n3]\n4')), [0, 2, 3, 4]);
  assert.deepEqual(beats(play('1 2 3', '', 'beats 3')), [0, 1, 2]);
  assert.deepEqual(beats(play('1 2 3')), [0, 4 / 3, 8 / 3].map(round));
});

test('steps', () => {
  assert.equal(pitches(play("1 2 3 #4 b7 1' 1, 1'' E2 F#3 C4")), '40 42 43 46 49 52 28 64 40 54 60');
  assert.equal(pitches(play('1+5 1p 1c 1pc 1+3p E2c')), '40+47 40+47+52 40+43+47 40+43+47+52 40+43+47+50+52+55 40');
  const [plain, palm, accent] = play('1 1m 1!', 'vol 0.5');
  assert.deepEqual([plain.vel, accent.vel], [0.5, 0.6]);
  assert.deepEqual([plain.palm, palm.palm, accent.accent], [false, true, true]);
  assert.equal(play('1mp!').length, 1);
  assert.throws(() => play('1!m'), /can't read/);
  assert.throws(() => play('C9'), /can't read/);
  assert.equal(play('1')[0].vel, 1);
  assert.ok(play('[1 2]?').length <= 2);
  const lengths = (notes) => play(notes).map(({ d }) => round(d));
  assert.deepEqual(lengths('1 ~ . ~ | 2 . . 3 | ~ ~ . .'), [2, 1, 3]);
  assert.deepEqual(lengths('[1 [2 3]] ~ 4 .'), [0.5, 0.25, 1.25, 1]);
  assert.equal(pitches(play('1 2*3 [3 4]*2')), '40 42 42 42 43 45 43 45');
  // + binds tighter than /, and each copy is left out on its own
  const chosen = new Set(play('1+3/5*64').map(({ notes }) => notes.join('+')));
  assert.deepEqual([...chosen].sort(), ['40+43', '47']);
  const some = play('[1 2]?*64').length;
  assert.ok(some > 0 && some < 128 && some % 2 === 0);
});

test('drums', () => {
  const drums = (notes, options = '') => compile(`riff a on k { ${notes} } section "s" { play a ${options} }`).events;
  assert.deepEqual(
    drums('k+h s h o x r t f').map((event) => event.drums.join('+')),
    ['k+h', 's', 'h', 'o', 'x', 'r', 't', 'f'],
  );
  assert.deepEqual(drums('kpc!', 'up 3 oct 9')[0].drums, ['k']);
  assert.equal(drums('k')[0].notes, undefined);
});

test('pitch', () => {
  const lowest = (kind, key) =>
    Strum.compile(`key ${key} inst i = ${kind} riff a on i { 1 } section "s" { play a }`).events[0].notes[0];
  assert.deepEqual([lowest('guitar', 'E minor'), lowest('bass', 'E minor'), lowest('guitar', 'D minor')], [40, 28, 50]);
  assert.deepEqual([lowest('bell', 'Eb major'), lowest('saw', 'Cb major')], [75, 59]);
  assert.equal(pitches(play("8 1'")), '52 52');
  assert.equal(pitches(play('6 7', '', 'key E pentatonic')), '52 55');
  assert.equal(pitches(play('#1 E2 1c', 'up 2 oct 1')), '56 52 55+59+62');
  assert.equal(pitches(play('1', 'up -1')), '38');
  assert.equal(pitches(play('1 2', 'oct 0.5')), '46 48');
  assert.throws(() => play('1', 'up 0.5'), /too high or too low/);
  assert.equal(pitches(play("C8 C0 1+1'+E2")), '108 12 40+52');
  assert.equal(pitches(play('G8')), '115');
  assert.throws(() => play('C0', 'oct -1'), /too high or too low/);
  assert.throws(() => play('G#8'), /too high or too low/);
});

test('sections: length', () => {
  const length = (section, play = 'play a') =>
    compile(`riff a on g { 1 | 2 } riff c on b { 1 | 1 | 1 } section "s" ${section} { ${play} }`).sections[0].beats;
  assert.equal(length(''), 8);
  assert.equal(length('x 2.9'), 16);
  assert.equal(length('bars 1.5'), 6);
  assert.equal(length('bars 1 x3'), 12);
  assert.equal(length('', 'play a play c'), 12);
  assert.equal(length('', 'play a, c x2'), 32);
  assert.equal(length('', 'play a fast 2'), 4);
  assert.equal(length('', 'play a chart { 1 | 1 | 1 | 1 }'), 16);
});

test('sections: play', () => {
  const song = (play, size = '') =>
    compile(`riff a on g { 1 2 } riff c on g { 5 . } section "s" ${size} { ${play} }`).events;
  assert.equal(pitches(song('play a, c x2', 'bars 7')), '40 42 47 47 40 42 47 47 40 42');
  assert.deepEqual(beats(song('play a fast 2 play c', 'bars 1')), [0, 0, 1, 2, 3]);
  assert.deepEqual(
    song('play a', 'bars 1.25 x 2').map(({ b, d }) => [b, d]),
    [
      [0, 2],
      [2, 2],
      [4, 2],
      [6, 2],
      [8, 2],
    ],
  );
  assert.deepEqual(
    song('play a', 'bars 1.25').map(({ b, d }) => [b, d]),
    [
      [0, 2],
      [2, 2],
      [4, 1],
    ],
  );
  assert.equal(pitches(song('play a up 1 up 2 x 1.9')), '43 45');
  assert.equal(song('play a vol 2 vol 0.5')[0].vel, 0.5);
  assert.deepEqual(beats(song('play a fast 3 slow 2')), [0, 1.333333]);
  const reversed = play('1 ~ 2 .', 'rev');
  assert.deepEqual(
    reversed.map(({ b, d, notes }) => [b, d, notes[0]]),
    [
      [1, 1, 42],
      [2, 2, 40],
    ],
  );
});

test('time at a steady tempo', () => {
  const events = play('1 2 3 4 | [5 6] ~ ~ .');
  close(times(events), [0, 0.5, 1, 1.5, 2, 2.25]);
  close([events.at(-1).dur], [1.25]);
  const song = compile('riff a on g { 1 } section "s" { play a } bpm 60 section "t" { play a }');
  close(times(song.events), [0, 2]);
  close([song.length], [6]);
  close([play('[1*64]*64', '', 'bpm 300')[0].dur], [0.03]);
});

test('swing', () => {
  const swung = play('[1 2]*4', '', 'swing 0.5 bpm 60');
  close(times(swung), [0, 2 / 3, 1, 5 / 3, 2, 8 / 3, 3, 11 / 3]);
  close(
    swung.slice(0, 2).map(({ dur }) => dur),
    [2 / 3, 1 / 3],
  );
  // m is 0.6 here, so the quarters of a beat move to 0.3 and 0.8
  close(times(play('[1 2 3 4] . . .', '', 'swing 0.3 bpm 60')), [0, 0.3, 0.6, 0.8]);
  close(times(play('[1*8] . . .', '', 'swing 0.3 bpm 60')), [0, 0.15, 0.3, 0.45, 0.6, 0.7, 0.8, 0.9]);
  close([compile(`swing 0.5 bpm 60 ${ANY}`).length], [4]);
});

test('a tempo that glides', () => {
  const song = compile('bpm 60 riff a on g { 1*4 } section "up" x2 to 120 { play a } section "on" { play a }');
  const at = (beat) => 8 * Math.log(1 + beat / 8);
  close(times(song.events.slice(0, 9)), [0, 1, 2, 3, 4, 5, 6, 7, 8].map(at));
  close([song.events[9].t - song.events[8].t], [0.5]);
  assert.deepEqual([song.sections[0].spb0, song.sections[0].spb1], [1, 0.5]);
});

test('rate', () => {
  const source = `${HEAD} riff a on g { 1 2 3 4 } section "s" { play a }`;
  const [normal, slow] = [Strum.compile(source), Strum.compile(source, { rate: 0.5 })];
  close(
    times(slow.events),
    times(normal.events).map((t) => t * 2),
  );
  assert.deepEqual(beats(slow.events), beats(normal.events));
  assert.equal(slow.length, normal.length * 2);
});

test('what the chart follows', () => {
  const RIFFS = 'riff a on g { 1 . . . } riff low on b { 1*4 } riff beat on k { k*8 } riff other on o { 1 . . . } ';
  const lead = (plays) => compile(`inst o = organ ${RIFFS} section "s" { ${plays} }`).sections[0].lead;
  assert.equal(lead('play low play beat play a'), 'g');
  assert.equal(lead('play beat play low'), 'b');
  assert.equal(lead('play beat'), 'k');
  assert.equal(lead('play other play a'), 'o');
  assert.equal(lead('play a play other'), 'g');
  assert.equal(lead('play a play low chart g chart b'), 'b');
  // the bass plays 8 notes, and drums need over 1,000 more
  const drums = (more) => {
    const riffs = `riff low on b { 1*4 | 1*4 } riff many on k { [k*50]*20 | k*${more} }`;
    return compile(`${riffs} section "s" { play low play many }`).sections[0].lead;
  };
  assert.deepEqual([drums(8), drums(9)], ['b', 'k']);
  assert.equal(chartOf('1 2 3 4', 3, 'chart none'), '');
  assert.equal(chartOf('1 2 3 4', 3, 'chart { 1 . 5 . } chart none'), '1 5');
});

test('what the chart follows: two riffs at once', () => {
  const song = compile('riff a on g { 5! 3 } riff c on g { 1 ~ } section "s" { play a play c }');
  // the pitch is that of the last riff, the accent that of the first, and the length the longest
  assert.equal(lanes(song, 3), '3+5 4');
  close([Strum.chart(song, 3)[0].len], [1 - 0.12]);
  const apart = (steps) => {
    const riffs = `riff a on g { ${at(0).replace('1', '1!')} } riff c on g { ${at(steps / 384)} }`;
    return compile(`${riffs} section "s" { play a play c }`);
  };
  assert.equal(lanes(apart(1), 3), '1+3');
  assert.equal(lanes(apart(2), 3), '1');
});

test('what the chart follows: drums and charts by hand', () => {
  const drums = (notes, level) => lanes(compile(`riff a on k { ${notes} } section "s" { play a }`), level);
  const slow = (notes, level) => lanes(compile(`bpm 40 riff a on k { ${notes} } section "s" { play a }`), level);
  assert.equal(slow('k s h o | r t x f', 3), '1 2 3 4 4 4 5 5');
  assert.equal(slow('k s t f', 1), '1 2 2 1');
  assert.equal(drums('h o r k', 2), '1');
  assert.equal(slow('k+h k+x s+h+x h+x', 1), '1 1 2 3');
  assert.equal(slow('k+s+x k+h h+x', 3), '1+2 1+3 3+5');
  assert.equal(slow('k+s s', 0), '1 2');
  const hand = (notes, level) => chartOf('1', level, `chart { ${notes} }`, 'bpm 40');
  assert.equal(hand('1 2 3 4', 1), '1 1 2 3');
  assert.equal(hand('1 2 3 2', 1), '1 2 3 2');
  assert.equal(hand('5 1+2 3+5 .', 1), '3 1 2+3');
  assert.equal(hand('5 1+2 3+5 .', 0), '3 1 2');
  assert.equal(hand("5' 1+2pm! 3c .", 3), '5 1+2 3');
});

const kept = (notes, level, options = '', before = '') => {
  const song = compile(`${before} riff a on g { ${notes} } section "s" { play a ${options} }`);
  return [...new Set(Strum.chart(song, level).map(({ b }) => round(b)))];
};

/** Two bars with very short notes at these beats, which are multiples of 1/384. */
const at = (...places) => {
  const step = (beat) => (_, index) => (places.includes(beat + index / 384) ? '1' : '.');
  const beat = (number) => `[${Array.from({ length: 384 }, step(number)).join(' ')}]`;
  return `${[0, 1, 2, 3].map(beat).join(' ')} | ${[4, 5, 6, 7].map(beat).join(' ')}`;
};

test('what is kept', () => {
  // at 120 bpm: 0.62 seconds on Easy, 0.29 on Medium, 0.17 on Hard and 0.085 on Expert
  const sixteenths = '[1 2 3 4]*4';
  assert.deepEqual(kept(sixteenths, 0), [0, 2, 3.5]);
  assert.deepEqual(kept(sixteenths, 1), [0, 1, 2, 3, 3.75]);
  assert.deepEqual(kept(sixteenths, 2), [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
  assert.equal(kept(sixteenths, 3).length, 16);
  // at 60 bpm the gap in beats is the longer one: 0.95 seconds on Easy
  assert.deepEqual(kept(sixteenths, 0, '', 'bpm 60'), [0, 1, 2, 3]);
  assert.equal(kept(sixteenths, 3, 'chart g density 0.5').length, 8);
  assert.deepEqual(kept(sixteenths, 3, 'chart g density 0'), kept(sixteenths, 3, 'chart g density 0.15'));
  assert.deepEqual(kept('1 2 3 4', 3, 'chart g density 0'), [0, 2]);
  assert.deepEqual(kept(sixteenths, 0, 'chart g'), kept(sixteenths, 0));
  // an accent is worth more than the beat, and a long note more than a short one
  assert.deepEqual(kept('1 [2 3!] . .', 1, '', 'bpm 200'), [0, 1.5]);
  assert.deepEqual(kept('. [[2 .] 3] ~ .', 1, '', 'bpm 200'), [1.5]);
  // these two are as important, so the earliest stays
  assert.deepEqual(kept('. [2 3] ~ .', 1, '', 'bpm 200'), [1]);
  assert.deepEqual(kept('. [2 3] . .', 1, '', 'bpm 200'), [1]);
  // an accent is worth 1.5, so it does not beat a beat from a quarter of one. No length is worth more than that
  assert.deepEqual(kept('. [1 2! . .] . .', 1, '', 'bpm 200'), [1]);
  assert.deepEqual(kept('. [1 2 ~ ~] ~ ~', 1, '', 'bpm 200'), [1]);
  assert.deepEqual(kept('[1 . . .] 2 ~ ~', 1, '', 'bpm 240'), [1]);
});

test('what is kept: Hard stays on half beats when it is fast', () => {
  // three in a beat are 0.22 seconds apart at 90 bpm, and 0.25 at 80
  assert.deepEqual(kept('[1 2 3] . . .', 2, '', 'bpm 90'), [0, 0.666667]);
  assert.deepEqual(kept('[1 2 3] . . .', 2, '', 'bpm 80'), [0, 0.333333, 0.666667]);
  // half a beat is 0.2 seconds here. A note may be 1/128 of a beat away from it, but not 1/96
  const count = (away) => kept(at(0, 0.5 + away), 2, '', 'bpm 150').length;
  assert.deepEqual([1 / 128, -1 / 128, 1 / 96, -1 / 96].map(count), [2, 2, 1, 1]);
});

test('what is kept: a note may be a little late for its beat', () => {
  // of two notes that are too close, the one on the stronger place stays, unless it is over 0.01 beats late
  const pairs = [
    ['bpm 240', 3, 4],
    ['bpm 200', 0.5, 1],
    ['bpm 200', 1.25, 1.5],
    ['bpm 200', 1.125, 1.25],
  ];
  for (const [bpm, weaker, stronger] of pairs) {
    const winner = (late) => kept(at(weaker, stronger + late), 1, '', bpm);
    assert.deepEqual(winner(1 / 128), [round(stronger + 1 / 128)]);
    assert.deepEqual(winner(1 / 96), [weaker]);
  }
});

test('what is kept: ease', () => {
  const eighths = '1 2 3 4 5 6 7 8';
  const all = `${eighths} | ${eighths} | ${eighths} | ${eighths}`.replaceAll(/\d/g, '[1 2]');
  const inBeat = (options) => {
    const beatsKept = kept(all, 3, options);
    return Array.from({ length: 16 }, (_, beat) => beatsKept.filter((b) => Math.floor(b) === beat).length).join('');
  };
  assert.equal(inBeat(''), '4'.repeat(16));
  assert.equal(inBeat('ease in 2'), '1112222244444444');
  assert.equal(inBeat('ease out 2'), '4444444422222111');
  assert.deepEqual(kept(eighths, 3, 'ease in 1', 'beats 4').slice(0, 4), [0, 1, 1.5, 2]);
});

test('where sections meet', () => {
  const song = (first, second = '1 . . .') =>
    compile(`riff a on g { ${first} } riff c on g { ${second} } section "s" { play a } section "t" { play c }`);
  const perSection = (first, level) => {
    const gems = Strum.chart(song(first), level);
    return [0, 1].map((sec) => gems.filter((gem) => gem.sec === sec).map(({ b }) => b));
  };
  // the last note is 0.25 seconds before the next section
  assert.deepEqual(perSection('1 . . [. 2]', 3), [[0, 3.5], [0]]);
  assert.deepEqual(perSection('1 . . [. 2]', 1), [[0], [0]]);
  const hold = (first, second) => Strum.chart(song(first, second), 3)[0].len;
  assert.equal(hold('1 ~ ~ ~'), 0);
  assert.ok(hold('1 ~ ~ .') > 1);
  assert.ok(hold('1 ~ ~ ~', '. 1 . .') > 1);
  // at 60 bpm these rest for 0.025 and 0.017 seconds, and a hold ends 0.08 seconds early
  const slow = (steps) => {
    const rest = `riff a on g { 1 ~ ~ [${'~ '.repeat(steps - 1)} .] } riff c on g { 1 }`;
    return Strum.chart(compile(`bpm 60 ${rest} section "s" { play a } section "t" { play c }`), 3)[0].len;
  };
  assert.ok(slow(40) > 3);
  assert.equal(slow(60), 0);
});

test('lanes from pitch', () => {
  assert.equal(chartOf('1 2 3 4 | 5 6 7 8', 3), '1 1 2 2 3 4 4 5');
  assert.equal(chartOf('1 2 3 4 5', 3), '1 2 3 4 5');
  assert.equal(chartOf('1 . 2 . | 3 . 4 .', 1), '1 1 2 3');
  // one phrase low and one high: with few pitches, they sit low or high on the neck
  assert.equal(chartOf("1 . 2 . | . | 1' . 2' . | .", 3), '1 2 4 5');
  assert.equal(chartOf("1 . 2 . | . | 1' . 2' . | .", 1), '1 2 2 3');
  assert.equal(chartOf('1 . 1 .', 1), '2 2');
  assert.equal(chartOf('1 . 1 .', 3), '1 1');
});

test('lanes of fast notes', () => {
  // four in a beat are 0.1 seconds apart at 150 bpm
  assert.equal(chartOf('[1 1 1 1] . . .', 3, '', 'bpm 150'), '1 2 1 2');
  assert.equal(chartOf('[1 1 1 1] . . .', 3, '', 'bpm 80'), '1 1 1 1');
  // six pitches share five lanes: the first two are both in lane 1, and the second moves
  assert.equal(chartOf('[1 2 3 4] [5 6] . .', 3, '', 'bpm 150'), '1 2 3 2 4 5');
  // the seventh note would go up, but not from the last lane
  assert.equal(chartOf('1 2 3 4 3 [5 5 .]', 3, '', 'bpm 150'), '1 2 3 4 3 5 4');
  // at 300 bpm a chord can be followed this fast. Lane 1 is taken, and so is the next one up
  assert.equal(chartOf("[1+1' ~ ~ 1'] . . .", 3, '', 'bpm 300'), '1+2 3');
  // with no free lane next to it, it goes two up or two down
  assert.equal(chartOf('[1+1, ~ ~ 2] . 3 [4 5]', 3, '', 'bpm 300'), '1+2 3 3 4 5');
  assert.equal(chartOf('5 1 2 3 | 5 . [1+4 ~ ~ 4] .', 3, '', 'bpm 300'), '5 1 2 3 5 4+5 3');
});

test('chords', () => {
  const at = (notes, level, before = '') => chartOf(notes, level, '', before);
  assert.equal(at('1p ~ ~ ~', 3), '1+2');
  assert.equal(at('1p! ~ ~ ~', 3), '1+3');
  assert.equal(at('1p! ~ ~ ~', 2), '1+2');
  assert.equal(at('1p! ~ ~ ~', 1), '2');
  assert.equal(at('1pm! ~ ~ ~', 3), '1');
  assert.equal(at('1 ~ ~ ~', 3), '1');
  // three quarters of a beat are enough on Expert, but not on Hard
  assert.equal(at('[1p ~ ~ .] . . .', 3), '1+2');
  assert.equal(at('[1p ~ ~ .] . . .', 2), '1');
  // 0.2 seconds after the one before is too soon
  assert.equal(at('[1 1p!] . . .', 3, 'bpm 150'), '3 4');
  assert.equal(at('[1 1p!] . . .', 3, 'bpm 140'), '3 3+5');
  // no room above lane 5
  assert.equal(at('1 2 3 4 5p!', 3), '1 2 3 4 3+5');
});

test('holds', () => {
  const holds = (notes, before = '') =>
    Strum.chart(compile(`${before} riff a on g { ${notes} } section "s" { play a }`), 3).map(({ len }) => len);
  close(holds('1 ~ . 2'), [1, 0.42]);
  close(holds('1 ~ 2 ~'), [0.88, 0.92]);
  close(holds('1 2 . .'), [0.38, 0.42]);
  // under 0.38 seconds, and under 0.95 beats
  close(holds('1 2 . .', 'bpm 122'), [0, 60 / 122 - 0.08]);
  close(holds('[1 ~ ~ ~ .] . . .', 'bpm 60'), [0]);
  const drums = compile('riff a on k { k ~ ~ ~ } section "s" { play a }');
  assert.equal(Strum.chart(drums, 3)[0].len, 0);
});

test('star phrases', () => {
  const stars = (section, count = 4) =>
    compile(`riff a on g { 1 } section "before" { play a } section "s" x${count} { play a ${section} }`).stars;
  const bars = (list) => list.map((phrase) => phrase.map((t) => round((t + 0.01) / 2)));
  assert.deepEqual(bars(stars('star 3..4')), [[3, 5]]);
  assert.deepEqual(bars(stars('star 3')), [[3, 4]]);
  assert.deepEqual(bars(stars('star star 2..9')), [
    [1, 5],
    [2, 5],
  ]);
  assert.deepEqual(bars(stars('star 0')), [[1, 1]]);
  const phrases = (section) =>
    Strum.chart(compile(`riff a on g { 1 } section "s" x4 { play a ${section} }`), 0).map(({ star }) => star);
  assert.deepEqual(phrases('star 1..3 star 2'), [0, 1, 0, -1]);
  assert.deepEqual(phrases('star 3..2 star 9'), [-1, -1, -1, -1]);
  // without any, bars 5 and 6 of every eight, if another bar follows
  const own = (count) => bars(compile(`riff a on g { 1 } section "s" x${count} { play a }`).stars);
  assert.deepEqual(
    [own(6), own(7), own(15)],
    [
      [],
      [[4, 6]],
      [
        [4, 6],
        [12, 14],
      ],
    ],
  );
});
