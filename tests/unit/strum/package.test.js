// What strum-lang/README.md says about the package is true.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Strum } from '../../../strum-lang/src/strum.js';
import LANGUAGE_SONGS from '../../language-songs.js';

const FOLDER = path.join(import.meta.dirname, '..', '..', '..', 'strum-lang');
const readme = fs.readFileSync(path.join(FOLDER, 'README.md'), 'utf8');
const { exports } = JSON.parse(fs.readFileSync(path.join(FOLDER, 'package.json'), 'utf8'));
const ROOT = path.join(FOLDER, '..');

/** The names in the table under a heading. `compile(source)` counts as compile. */
const documented = (heading) => {
  const chapter = new RegExp(`\n##+ ${heading}\n([^]*?)(?=\n#|$)`).exec(readme)[1];
  const cells = [...chapter.matchAll(/^\| (`.+?) \|/gm)].map(([, cell]) => cell);
  return cells.flatMap((cell) => [...cell.matchAll(/`(\w+)/g)].map(([, name]) => name)).sort();
};
/** Every name that any of the objects has. */
const namesIn = (objects) => [...new Set(objects.flatMap((object) => Object.keys(object)))].sort();

test('the example in the README prints what it says', async (t) => {
  const code = /```js\n([^]*?)```/.exec(readme)[1];
  const output = /It prints:\n\n```\n([^]*?)```/.exec(readme)[1];
  const printed = [];
  t.mock.method(console, 'log', (line) => printed.push(line));
  const module = code.replace("'strum-lang'", `'${pathToFileURL(path.join(FOLDER, exports.default))}'`);
  await import(`data:text/javascript,${encodeURIComponent(module)}`);
  assert.equal(printed.join('\n') + '\n', output);
});

test('the README names everything in the interface', () => {
  assert.deepEqual(documented('Interface'), Object.keys(Strum).sort());
  assert.throws(
    () => Strum.compile('strum 2'),
    (error) => {
      assert.deepEqual(documented('StrumError'), namesIn([error, { message: error.message }]));
      return true;
    },
  );
});

test('the README names everything in the output', () => {
  const songs = Object.values(LANGUAGE_SONGS).map((source) => Strum.compile(source));
  const all = (name) => songs.flatMap((song) => song[name]);
  assert.deepEqual(documented('Song'), namesIn(songs));
  assert.deepEqual(documented('Instrument'), namesIn(songs.flatMap(({ insts }) => Object.values(insts))));
  assert.deepEqual(documented('Event'), namesIn(all('events')));
  assert.deepEqual(documented('Section'), namesIn(all('sections')));
  const shared = ['t', 'dur', 'b', 'd', 'bpb', 'sec'];
  assert.deepEqual([...shared, ...documented('Hand')].sort(), namesIn(all('hand')));
  assert.deepEqual(documented('Chart'), namesIn(songs.flatMap((song) => Strum.chart(song, 3))));
});

test('npm packs the code, the README and the license, and nothing else', () => {
  // without scripts, or it would write the types into the folder
  const [{ files }] = JSON.parse(
    execSync('npm pack --dry-run --json --ignore-scripts', { cwd: FOLDER, stdio: 'pipe' }),
  );
  const names = files.map(({ path: name }) => name).filter((name) => !name.startsWith('types/'));
  const source = fs.readdirSync(path.join(FOLDER, 'src')).map((name) => `src/${name}`);
  assert.deepEqual(names.sort(), ['LICENSE', 'README.md', 'bin/strum.js', 'package.json', ...source].sort());
  const license = (folder) => fs.readFileSync(path.join(folder, 'LICENSE'), 'utf8');
  assert.equal(license(FOLDER), license(ROOT));
});
