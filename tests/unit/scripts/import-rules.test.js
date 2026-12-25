// The linter knows the import rules in docs/architecture.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Linter } from 'eslint';
import { importRules } from '../../../scripts/import-rules.js';

const ROOT = path.join(import.meta.dirname, '..', '..', '..');
const config = { plugins: { game: { rules: { imports: importRules } } }, rules: { 'game/imports': 'error' } };

/** The language, as seen from src/. */
const STRUM = '../strum-lang/src';

/** What the linter says about a line of code in a file of src/. */
const complaints = (file, code) =>
  new Linter({ cwd: ROOT })
    .verify(code, config, { filename: path.join(ROOT, 'src', file) })
    .map(({ message }) => message);
const allowed = (from, to) => {
  const name = path.relative(path.dirname(from), to);
  return !complaints(from, `import '${name.startsWith('.') ? name : './' + name}';`).length;
};

test('each folder may import what the table in docs/architecture.md says', () => {
  const doc = fs.readFileSync(path.join(ROOT, 'docs', 'architecture.md'), 'utf8');
  const table = doc.split('\n## Folders\n')[1].split('\n## ')[0];
  const rows = [...table.matchAll(/^\| `([\w-]+)\/` \|[^|]+\| (.+) \|$/gm)].map(([, folder, may]) => [folder, may]);
  const folders = rows.map(([folder]) => folder);
  assert.equal(folders.length, 9);
  const entry = (folder) => (folder === 'strum-lang' ? `${STRUM}/strum.js` : `${folder}/a.js`);
  const file = (folder) => (folder === 'strum-lang' ? `${STRUM}/b.js` : `${folder}/b.js`);
  for (const [from, may] of rows) {
    for (const to of folders) {
      if (from === to) continue;
      const expected = may.startsWith('All of the above') || may.includes(`\`${to}/\``);
      assert.equal(allowed(file(from), entry(to)), expected, `${from} -> ${to}`);
    }
  }
});

test('strum has one way in, and screens and main.js stay apart', () => {
  assert.ok(allowed(`${STRUM}/chart.js`, `${STRUM}/levels.js`));
  assert.ok(!allowed('game/run.js', `${STRUM}/levels.js`));
  assert.ok(!allowed('main.js', `${STRUM}/levels.js`));
  assert.ok(allowed('main.js', 'screens/play/play.js'));
  assert.ok(allowed('screens/settings/pages/keyboard.js', 'screens/settings/settings.js'));
  assert.ok(!allowed('screens/settings/settings.js', 'screens/play/play.js'));
  assert.ok(!allowed('screens/play/play.js', 'main.js'));
  assert.ok(!allowed('render/color.js', '../tests/songs.js'));
  assert.ok(!allowed('other/a.js', 'ui/copy.js'));
});

test('no other way of importing gets around the rules', () => {
  for (const code of [
    "export { a } from '../audio/band.js';",
    "export * from '../audio/band.js';",
    "import('../audio/band.js');",
    'import(`../audio/${name}.js`);',
    "import 'package';",
    "import '/src/audio/band.js';",
  ]) {
    assert.equal(complaints('game/run.js', code).length, 1, code);
  }
  assert.deepEqual(complaints('game/run.js', 'export const a = 1;'), []);
});
