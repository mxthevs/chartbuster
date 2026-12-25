// The extension for VS Code knows every word of the language, and its files fit together.
// How whole songs are coloured needs VS Code itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DRUMS, KINDS, SCALES } from '../../../strum-lang/src/music.js';
import { RESERVED } from '../../../strum-lang/src/words.js';

const LANGUAGE = path.join(import.meta.dirname, '..', '..', '..', 'strum-lang');
const read = (...name) => fs.readFileSync(path.join(LANGUAGE, ...name), 'utf8');
const extension = JSON.parse(read('vscode', 'package.json'));
const [{ scopeName, path: file }] = extension.contributes.grammars;
const grammar = JSON.parse(read('vscode', file));

/** Whether a rule with one of these names gives the whole text a colour. */
const colours = (names, text) => {
  const rules = names.flatMap((name) => grammar.repository[name].patterns ?? grammar.repository[name]);
  return rules.some(({ name, captures, match }) => {
    const found = match && new RegExp(match).exec(text);
    return Boolean(found && found[0].trim() === text.trim() && (name || captures));
  });
};

test('its files fit together', () => {
  assert.equal(grammar.scopeName, scopeName);
  const [{ id, extensions, configuration }] = extension.contributes.languages;
  assert.deepEqual([id, extensions], [extension.contributes.grammars[0].language, ['.strum']]);
  assert.equal(JSON.parse(read('vscode', configuration)).comments.lineComment, '//');
});

test('it knows every word of the language', () => {
  for (const word of ['strum', 'none', 'out', ...RESERVED, ...Object.keys(KINDS)]) {
    assert.ok(colours(['words'], word), word);
  }
  for (const scale of Object.keys(SCALES)) assert.ok(colours(['key'], `key F# ${scale}`), scale);
  for (const drum of Object.keys(DRUMS)) assert.ok(colours(['notes'], drum), drum);
});

test('it knows every function', () => {
  const [, table] = /\n\| Function \|.*\n\|[-|]+\|\n((?:\|.*\n)+)/.exec(read('docs', 'specification.md'));
  const names = new Set([...table.matchAll(/`(\w+)\([^`]*\)`(?=[^|]*\|)/g)].map(([, name]) => name));
  assert.deepEqual([...names].sort(), ['abs', 'floor', 'max', 'min', 'pick', 'rand']);
  const { match } = grammar.repository.words.patterns.find(({ name }) => name === 'support.function.strum');
  for (const name of names) assert.match(`${name}(1)`, new RegExp(match));
});
