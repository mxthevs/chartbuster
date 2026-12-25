// The pieces of code to colour.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SETLIST } from '../../../src/songs/setlist.js';
import { DRUMS, KINDS, SCALES } from '../../../strum-lang/src/music.js';
import { Strum } from '../../../strum-lang/src/strum.js';
import { RESERVED } from '../../../strum-lang/src/words.js';

/** The coloured pieces of one line, as "text kind". */
const kinds = (line, options) =>
  Strum.highlight(line, options)[0]
    .filter(({ kind }) => kind)
    .map(({ text, kind }) => `${text} ${kind}`);
const LANGUAGE = path.join(import.meta.dirname, '..', '..', '..', 'strum-lang');

test('it knows every word of the language', () => {
  for (const word of ['strum', 'none', 'out', ...RESERVED, ...Object.keys(KINDS)]) {
    assert.equal(kinds(word).length, 1, word);
  }
  for (const scale of Object.keys(SCALES)) {
    assert.deepEqual(kinds(`key F# ${scale}`), ['key command', 'F# number', `${scale} constant`]);
  }
  for (const drum of Object.keys(DRUMS)) assert.deepEqual(kinds(drum, { notes: true }), [`${drum} constant`]);
});

test('it knows every function', () => {
  const specification = fs.readFileSync(path.join(LANGUAGE, 'docs', 'specification.md'), 'utf8');
  const [, table] = /\n\| Function \|.*\n\|[-|]+\|\n((?:\|.*\n)+)/.exec(specification);
  const names = new Set([...table.matchAll(/`(\w+)\([^`]*\)`(?=[^|]*\|)/g)].map(([, name]) => name));
  assert.deepEqual([...names].sort(), ['abs', 'floor', 'max', 'min', 'pick', 'rand']);
  for (const name of names) assert.equal(kinds(`${name}(1)`)[0], `${name} function`);
});

test('the same letters are something else inside a riff, also over several lines', () => {
  assert.deepEqual(kinds('riff x on k { x k*2 }'), [
    ...['riff command', 'x name', 'on command', 'k variable'],
    ...['x constant', 'k constant', '* operator', '2 number'],
  ]);
  const lines = Strum.highlight('riff a on g { // }\n1p!\n}\nplay x2');
  assert.deepEqual(
    lines.map((line) => line.map(({ kind }) => kind).filter(Boolean)),
    [
      ['command', 'name', 'command', 'variable', 'comment'],
      ['number', 'mark', 'mark'],
      [],
      ['command', 'option', 'number'],
    ],
  );
  assert.deepEqual(kinds('chart gtr density 0.8'), ['chart command', 'density option', '0.8 number']);
  assert.deepEqual(kinds('chart { 1+3 }'), ['chart command', '1 number', '+ operator', '3 number']);
});

test('the pieces together are the code, also when it is damaged', () => {
  const sources = SETLIST.map(({ src }) => src);
  for (const { src } of SETLIST) {
    for (let at = 1; at < src.length; at += 997) sources.push(src.slice(at), src.slice(0, at));
  }
  for (const source of [...sources, '', '\n', '"', 'riff', 'chart', '}{']) {
    const lines = Strum.highlight(source).map((pieces) => pieces.map(({ text }) => text).join(''));
    assert.equal(lines.join('\n'), source);
  }
});
