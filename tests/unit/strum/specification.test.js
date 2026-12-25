// What strum-lang/docs/specification.md says about the text of a song: grammar, tables, limits and errors.
// The rules about time, pitch and charts are in rules.test.js, and gen is in gen.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { rollSong } from '../../../src/songs/random-song.js';
import { SETLIST } from '../../../src/songs/setlist.js';
import { LIMITS } from '../../../strum-lang/src/limits.js';
import { KINDS, SCALES } from '../../../strum-lang/src/music.js';
import { parse } from '../../../strum-lang/src/parser.js';
import { Strum } from '../../../strum-lang/src/strum.js';
import { RESERVED } from '../../../strum-lang/src/words.js';
import { readGrammar } from '../../grammar.js';
import LANGUAGE_SONGS from '../../language-songs.js';
import { OLD_SONGS } from '../../old-songs.js';

const LANGUAGE = path.join(import.meta.dirname, '..', '..', '..', 'strum-lang');
const document = fs.readFileSync(path.join(LANGUAGE, 'docs', 'specification.md'), 'utf8');

/** The blocks of code of one kind. */
const blocks = (kind) =>
  [...document.matchAll(new RegExp(`\`\`\`${kind}\n([^]*?)\`\`\``, 'g'))].map(([, code]) => code);
/**
 * The rows of the first table under a heading, as text without the marks of
 * code.
 */
const table = (heading) => {
  const [, chapter] = document.split(new RegExp(`^##+ ${heading}$`, 'm'));
  const [, rows] = /\n\|[-|]+\|\n((?:\|.*\n)+)/.exec(chapter);
  const cells = (row) => row.slice(2, -2).split(' | ');
  return rows
    .trimEnd()
    .split('\n')
    .map((row) => cells(row).map((cell) => cell.replaceAll('\\|', '|')));
};
const plain = (cell) => cell.replace(/^`|`$/g, '');
/** The mistake in a song, as message and line, or null. */
const mistake = (source, run = Strum.compile) => {
  try {
    run(source);
    return null;
  } catch (error) {
    assert.ok(error instanceof Strum.StrumError, error.stack);
    return { message: error.message, line: error.line };
  }
};

test('every example is a song', () => {
  assert.ok(blocks('strum').length >= 3);
  for (const source of blocks('strum')) assert.equal(mistake(source), null);
});

test('every link inside the document leads to a heading', () => {
  const anchors = [...document.matchAll(/^#+ (.+)$/gm)].map(([, heading]) =>
    heading
      .toLowerCase()
      .replace(/[^\w -]/g, '')
      .replaceAll(' ', '-'),
  );
  for (const [, anchor] of document.matchAll(/\]\(#(.*?)\)/g)) assert.ok(anchors.includes(anchor), anchor);
});

/** Changes one or two words, signs or spaces of a song. */
function damage(source, random) {
  const pieces = (text) => text.match(/\w+|[^\s\w]|\s/g);
  const any = (list) => Math.floor(random() * list.length);
  const others = pieces(Object.values(LANGUAGE_SONGS).join('\n'));
  const song = pieces(source);
  for (let count = 1 + Math.floor(random() * 2); count > 0; count--) {
    const at = any(song);
    song.splice(at, Math.floor(random() * 2), ...(random() < 0.7 ? [others[any(others)]] : []));
  }
  return song.join('');
}

test('the grammar accepts what the language accepts', () => {
  const [grammar] = blocks('ebnf');
  const accepts = readGrammar(grammar);
  const rolled = [1, 2, 3, 4, 5].map((seed) => rollSong(seed));
  const small = Object.values(LANGUAGE_SONGS);
  for (const source of [...[...SETLIST, ...OLD_SONGS].map(({ src }) => src), ...rolled, ...small]) {
    assert.ok(accepts(source), source.slice(0, 100));
  }
  // the document says that these do not fit in the grammar
  const beyond = /needs a number, like|needs a newer version|I can't read the note “\??(\*\d+)?”/;
  const random = Strum.rng(3);
  let good = 0;
  for (let count = 0; count < 4000; count++) {
    const source = damage(small[count % small.length], random);
    const { message } = mistake(source, parse) ?? {};
    if (beyond.test(message)) continue;
    assert.equal(accepts(source), !message, `${message}\n${source}`);
    if (!message) good++;
  }
  assert.ok(good > 500 && good < 3000, `${good} were good, so this says little`);
});

test('what does not fit in the grammar', () => {
  const inSection = (line) => `inst g = guitar riff a on g { 1 }\n${line}\nsection "s" { play a }`;
  for (const word of RESERVED) assert.match(mistake(`bpm ${word}`).message, /needs a number/);
  assert.equal(mistake(inSection('let vol = 90 bpm vol')), null);
  assert.equal(mistake(inSection('def f(low) { bpm low } f(90)')), null);
  const riff = (notes) => mistake(inSection(`riff b on g { ${notes} }`));
  assert.ok(riff('[1 2]\n*2'));
  assert.equal(riff('[1 2] *2'), null);
  assert.equal(riff('[[1 2]\n*2 3]'), null);
  assert.match(riff('[1*0]').message, /Empty/);
  assert.match(riff('1*0').message, /no notes/);
});

test('the words of the language', () => {
  const [words] = blocks('words');
  assert.deepEqual(words.trim().split(/\s+/).sort(), [...RESERVED].sort());
  for (const word of [...RESERVED, 'strum']) {
    const source = `inst ${word} = guitar riff ${word} on ${word} { 1 } let ${word} = 1 section "s" { play ${word} up ${word} }`;
    assert.equal(mistake(source), null, word);
  }
});

test('the tables of kinds, scales and levels', () => {
  const kinds = table('Instruments').map(([kind, lowest]) => [plain(kind), Number(lowest) || 0]);
  assert.deepEqual(Object.fromEntries(kinds), KINDS);
  const scales = table('Pitch').flatMap(([names, steps]) =>
    names.split(', ').map((name) => [plain(name), steps.split(' ').map(Number)]),
  );
  assert.deepEqual(Object.fromEntries(scales), { ...SCALES });
  const levels = table('Charts').map(([name, lanes, gap, weight, chord]) => {
    return { name, lanes: Number(lanes), gap: Number(gap), weight: Number(weight), chord: Number(chord) || Infinity };
  });
  assert.deepEqual(levels, Strum.LEVELS);
});

test('the settings that a song starts with', () => {
  const bare = 'inst g = guitar riff a on g { 1 } section "s" { play a }';
  const settings = table('Song settings').map(([command, before]) => [/\w+/.exec(command)[0], plain(before)]);
  const { title, artist, color, bpm, key, sections } = Strum.compile(bare);
  const starts = { title, artist, color, bpm, beats: sections[0].bpb, swing: 0, key, seed: 1 };
  assert.deepEqual(
    settings,
    Object.entries(starts).map(([name, value]) => [name, String(value)]),
  );
  const given = settings.map(([name, value]) => `${name} ${/title|artist|color/.test(name) ? `"${value}"` : value}`);
  const random = bare.replace('{ 1 }', '{ 1/2/3/4 [5? 6]*3 }');
  assert.deepEqual(Strum.compile(`${given.join('\n')}\n${random}`).events, Strum.compile(random).events);
});

test('the options that gen starts with', () => {
  const written = table('Written riffs: gen').map(([option, before]) => `${plain(option)} ${before}`);
  const options = written.filter((option) => !option.endsWith('none')).join(' ');
  const song = (more) => `inst g = guitar gen a on g ${more} section "s" x4 { play a }`;
  assert.deepEqual(Strum.compile(song(options)).events, Strum.compile(song('')).events);
});

test('every range, at both ends', () => {
  const rows = table('Ranges');
  assert.equal(rows.length, 17);
  for (const [name, lowest, highest, example] of rows) {
    const at = (value) =>
      mistake(
        `inst g = guitar riff a on g { 1 } ${plain(example).replace(/\bN\b/, `(${value})`)} section "end" { play a }`,
      );
    const [low, high] = [Number(lowest), Number(highest)];
    assert.equal(at(low), null, example);
    assert.equal(at(high), null, example);
    for (const value of [low - 0.01, high + 0.01]) {
      assert.equal(at(value).message, `${plain(name)} must be from ${low} to ${high}, not ${value}`);
    }
  }
});

const HEAD = 'inst g = guitar riff a on g { 1 } ';
const END = ' section "end" { play a }';
const nested = (count, open, middle, close) => open.repeat(count) + middle + close.repeat(count);
/**
 * For each row of the table of limits: a song that reaches the limit, or goes
 * over it by one.
 */
const AT_LIMITS = [
  // four commands and what is in the section
  (over) => HEAD + 'let z = 1 '.repeat(LIMITS.steps - 4 + over) + END,
  (over) =>
    `inst g = guitar riff a on g { ${'[1*50]*40\n'.repeat(10)} } riff b on g { 1 }
    section "s" { play a ${over ? 'play b' : ''} }`,
  (over) => `${HEAD} bpm 40 section "s" bars ${150 + over / 100} { play a }`,
  // each bar has 20 groups of 49 rests
  (over) =>
    `inst g = guitar riff a on g { ${'[.*49]*20\n'.repeat(100)} } riff b on g { . }
    section "s" { play a play a play a play a } ${over ? 'section "t" { play b }' : ''}`,
  // each max() is worked out along with its 999 numbers, and each repeat has a number too
  (over) => {
    const sum = (count) => `let z = max(${Array(count - 1).fill(1)})`;
    return `${HEAD} repeat 500 { ${sum(1000)} } repeat 499 { ${sum(1000)} } ${sum(998 + over)} ${END}`;
  },
  (over) => `inst g = guitar riff a on g { 1${"',".repeat(499)}'${over ? ',' : ''} } ${END}`,
  (over) => `inst g = guitar riff a on g { ${nested(200 + over, '[', '1', ']')} } ${END}`,
  (over) => `${HEAD} let z = ${nested(199 + over, '(', '1', ')')} ${END}`,
  // the song, six times a definition with an if and 81 loops, and the definition once more
  (over) =>
    `${HEAD} def f(n) { if n > 0 { ${nested(81, 'repeat 1 { ', 'f(n - 1)', ' }')} } }
    ${over ? 'repeat 1 { f(6) }' : 'f(6)'} ${END}`,
  (over) => `${HEAD} let z = 1${' + 1'.repeat(499 + over)} ${END}`,
  (over) => `${HEAD} def f(n) { if n > 1 { f(n - 1) } } f(${40 + over}) ${END}`,
  (over) => `${HEAD} for i in 1..${501 + over} { } ${END}`,
];

test('every limit, reached and passed by one', () => {
  const rows = table('Limits');
  assert.equal(rows.length, AT_LIMITS.length);
  rows.forEach(([what, name, most, message], index) => {
    assert.equal(LIMITS[plain(name)], Number(most), what);
    assert.equal(mistake(AT_LIMITS[index](0)), null, what);
    assert.equal(mistake(AT_LIMITS[index](1))?.message, message, what);
  });
  const others = Object.keys(LIMITS).filter((name) => !rows.some((row) => plain(row[1]) === name));
  assert.deepEqual(others, ['level']);
  const level = (value) => mistake(`inst g = guitar vol ${value} riff a on g { 1 } ${END}`);
  assert.equal(level(`-9${'0'.repeat(29)}`), null);
  assert.match(level(`1${'0'.repeat(30)}`).message, /not a number the game can use/);
  assert.match(level(`-1${'0'.repeat(30)}`).message, /not a number the game can use/);
});

test('blocks count like brackets, and *2 stops at 64', () => {
  assert.equal(mistake(HEAD + nested(200, 'repeat 1 { ', '', '} ') + END), null);
  assert.match(mistake(HEAD + nested(201, 'repeat 1 { ', '', '} ') + END).message, /nested/);
  const count = (notes) => Strum.compile(`inst g = guitar riff a on g { ${notes} } ${END}`).events.length;
  assert.deepEqual(['1*64', '1*99', '[1 2]*99', '1*0 1', '[1 2]*0'].map(count), [64, 64, 128, 1, 2]);
});

test('every error, with a song that gives it', () => {
  for (const [song, message] of table('Errors')) assert.deepEqual(mistake(plain(song)), { message, line: 1 }, song);
});

test('no message is missing', () => {
  const messages = [...table('Errors').map((row) => row[1]), ...table('Limits').map((row) => row[3])];
  messages.push('“vol” is not a number the game can use');
  const folder = path.join(LANGUAGE, 'src');
  const code = fs
    .readdirSync(folder)
    .map((name) => fs.readFileSync(path.join(folder, name), 'utf8'))
    .join('\n');
  const written = [
    ...code.matchAll(/(?:\bfail|StrumError)\(\s*(?:from in run\.riffs\s*\?\s*)?(['`])(.*?)\1(?=[,)\s])/g),
  ];
  assert.ok(written.length > 45, `found only ${written.length}`);
  for (const [, , text] of written) {
    const fixed = text.split(/\$\{(?:[^{}]|\{[^{}]*\})*\}/).map((part) => part.replace(/[^\w\s]/g, '\\$&'));
    const pattern = new RegExp(`^${fixed.join('.*')}$`);
    assert.ok(
      messages.some((message) => pattern.test(message)),
      text,
    );
  }
});

test('mistakes in the text come first, and a mistake in a note has its line', () => {
  assert.equal(mistake('play a\n\ntempo 1').line, 3);
  assert.equal(mistake('inst g = guitar\nriff a on g {\n 1 2\n k\n}\nsection "s" { play a }').line, 4);
  assert.equal(mistake('// one\r\n// two\r\nplay a').line, 3);
});
