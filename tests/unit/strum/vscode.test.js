// The files of the extension for VS Code fit together. Its colours are those of highlight.test.js, and
// write-docs.test.js checks that its grammar is up to date. How it looks needs VS Code itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const FOLDER = path.join(import.meta.dirname, '..', '..', '..', 'strum-lang', 'vscode');
const read = (name) => JSON.parse(fs.readFileSync(path.join(FOLDER, name), 'utf8'));

test('its files fit together', () => {
  const { languages, grammars } = read('package.json').contributes;
  const [{ id, extensions, configuration }] = languages;
  const [{ language, scopeName, path: file }] = grammars;
  assert.deepEqual([id, extensions], [language, ['.strum']]);
  assert.equal(read(configuration).comments.lineComment, '//');
  const { scopeName: written, repository } = read(file);
  assert.equal(written, scopeName);
  const used = JSON.stringify(read(file)).matchAll(/"include":"#(\w+)"/g);
  for (const [, part] of used) assert.ok(repository[part], part);
});
