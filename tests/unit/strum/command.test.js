// The command that checks song files, run as people run it.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SETLIST } from '../../../src/songs/setlist.js';

const COMMAND = path.join(import.meta.dirname, '..', '..', '..', 'strum-lang', 'bin', 'strum.js');
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'chartbuster-'));
after(() => fs.rmSync(folder, { recursive: true }));

const GOOD = 'strum 1\ninst g = guitar\nriff a on g { 1 2 3 4 }\nsection "s" x2 { play a }\n';
const write = (name, content) => fs.writeFileSync(path.join(folder, name), content);
/**
 * Runs the command in the folder. One that takes 10 seconds is stopped, and has
 * no exit code.
 */
const strum = (...args) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [COMMAND, ...args], {
    cwd: folder,
    encoding: 'utf8',
    timeout: 10000,
  });
  return { status, stdout, stderr };
};

test('a good song passes, with its length and its notes', () => {
  write('good.strum', GOOD);
  assert.deepEqual(strum('check', 'good.strum'), {
    status: 0,
    stdout: 'good.strum: OK, 0:04 long. Notes to play: Easy 4, Medium 8, Hard 8, Expert 8\n',
    stderr: '',
  });
});

test('the example in the README prints what it says', () => {
  const readme = fs.readFileSync(path.join(path.dirname(COMMAND), '..', 'README.md'), 'utf8');
  const chapter = readme.split('\n## Check a song\n')[1].split('\n## ')[0];
  write('first-light.strum', /`(strum 1\n[^`]*)`/.exec(readme)[1]);
  write('broken.strum', 'strum 1\ntempo 120');
  const [, args] = /npx strum (.+)/.exec(chapter);
  assert.equal(strum(...args.split(' ')).stdout, /```\n(first-light[^]*?)```/.exec(chapter)[1]);
});

test('every built-in song passes', () => {
  for (const { id, src } of SETLIST) write(`${id}.strum`, src);
  const { status, stdout } = strum('check', ...SETLIST.map(({ id }) => `${id}.strum`));
  assert.equal(status, 0, stdout);
  assert.equal(stdout.match(/: OK, /g).length, SETLIST.length);
});

test('a mistake is printed with its file and line, and the other files are still checked', () => {
  write('bad.strum', 'strum 1\n\ntempo 120\n');
  const { status, stdout } = strum('check', 'bad.strum', 'good.strum');
  assert.equal(status, 1);
  const [first, second] = stdout.split('\n');
  assert.equal(first, 'bad.strum:3: Unknown command “tempo”');
  assert.match(second, /^good\.strum: OK/);
});

test('a file that is not a song file is refused', () => {
  write('big.strum', 'x'.repeat(5e6 + 1));
  const lines = strum('check', 'missing.strum', '.', 'big.strum').stdout.split('\n');
  assert.equal(lines[0], 'missing.strum: There is no such file');
  assert.equal(lines[1], '.: This is not a file');
  assert.match(lines[2], /^big\.strum: This file is too big/);
  assert.equal(strum('check', 'missing.strum').status, 1);
});

test('anything else explains how to use it', () => {
  for (const args of [[], ['check'], ['good.strum'], ['--help']]) {
    assert.deepEqual(strum(...args), {
      status: 2,
      stdout: '',
      stderr: 'Usage: strum check <file> [<file> ...]\n',
    });
  }
});

test('a song cannot send commands to the terminal', () => {
  const head = 'inst g = guitar\nriff a on g { ';
  const tricks = ['\x1b[2J', '\x9b2J', '\x07', '\u202e1', '\r1'];
  tricks.forEach((trick, index) => write(`trick${index}.strum`, `${head}q${trick} }`));
  write('trick.strum', '\x1b');
  write('long.strum', 'x'.repeat(100000));
  const names = ['trick.strum', 'long.strum', ...tricks.map((_, index) => `trick${index}.strum`)];
  const { status, stdout } = strum('check', ...names);
  assert.equal(status, 1);
  assert.doesNotMatch(stdout.replaceAll('\n', ''), /[\p{Cc}\p{Cf}]/u);
  assert.equal(stdout.split('\n').length, names.length + 1);
  assert.ok(stdout.length < 2000);
});

test('a hostile song is refused or checked in time', () => {
  const head = 'inst g = guitar\nriff a on g { 1 }\n';
  write('hostile1.strum', `${head}bpm 60\nsection "s" bars 225 { play a chart { [[1]*64]*12 } }`);
  write('hostile2.strum', `${head}section "s" { play a chart { [[[[[.]*64]*64]*64]*64]*64 } }`);
  write('hostile3.strum', `${head}repeat 500 { repeat 500 { } }`);
  for (const index of [1, 2, 3]) assert.notEqual(strum('check', `hostile${index}.strum`).status, null);
});
