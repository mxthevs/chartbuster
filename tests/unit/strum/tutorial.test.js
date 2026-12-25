// Follows strum-lang/docs/tutorial.md: builds the song step by step, and checks it with the command.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Strum } from '../../../strum-lang/src/strum.js';

const LANGUAGE = path.join(import.meta.dirname, '..', '..', '..', 'strum-lang');
const COMMAND = path.join(LANGUAGE, 'bin', 'strum.js');
const document = fs.readFileSync(path.join(LANGUAGE, 'docs', 'tutorial.md'), 'utf8');
const [lesson, ending] = document.split('\n## The whole song\n');

/** The statements of a song that are not inside another one. */
const statements = (source) => source.trimEnd().split(/\n(?=[a-z/])/);
/** An instruction in bold and its code, or what the command prints. */
const STEP = /\*\*([^*]+)\*\*\n\n```strum\n([^]*?)```|```text\n([^]*?)```/g;

/** The song after an instruction. One that the test does not know fails. */
const follow = (song, instruction, code) => {
  const added = statements(code);
  if (instruction === 'Write this in the file:') return added;
  if (instruction === 'Add this at the end:') return [...song, ...added];
  const first = song.findIndex((statement) => /^(section|repeat)/.test(statement));
  if (instruction === 'Add this above the first section:') return song.toSpliced(first, 0, ...added);
  assert.match(instruction, /^Replace `/);
  const old = [...instruction.matchAll(/`([^`]+)`/g)].map(([, start]) => {
    const found = song.filter((statement) => statement.startsWith(`${start} `));
    assert.equal(found.length, 1, `${instruction} finds ${found.length} of ${start}`);
    return found[0];
  });
  const place = song.indexOf(old[0]);
  return song.toSpliced(place, 1, ...added).filter((statement) => !old.includes(statement));
};

/** What the command in the tutorial prints for a song. */
const check = (song) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'chartbuster-'));
  try {
    fs.writeFileSync(path.join(folder, 'night-bus.strum'), song.join('\n'));
    const [, args] = /^node strum-lang\/bin\/strum\.js (.+)$/m.exec(lesson);
    const options = { cwd: folder, encoding: 'utf8', timeout: 10000 };
    const { stdout, stderr } = spawnSync(process.execPath, [COMMAND, ...args.split(' ')], options);
    return stdout + stderr;
  } finally {
    fs.rmSync(folder, { recursive: true });
  }
};

test('each step of the tutorial prints what it says, and the steps make the whole song', () => {
  let song = [];
  let checks = 0;
  for (const [, instruction, code, output] of lesson.matchAll(STEP)) {
    if (instruction) {
      song = follow(song, instruction, code);
    } else {
      assert.equal(check(song), output);
      checks++;
    }
  }
  assert.equal(checks, lesson.match(/^## \d/gm).length, 'every step is checked once');
  assert.equal(lesson.match(/```strum/g).length, [...lesson.matchAll(STEP)].length - checks, 'no code is skipped');
  const [, whole] = /```strum\n([^]*?)```/.exec(ending);
  const trimmed = (list) => list.map((statement) => statement.trimEnd());
  assert.deepEqual(trimmed(song), trimmed(statements(whole)));
});

test('what the tutorial suggests to try next works', () => {
  const [, whole] = /```strum\n([^]*?)```/.exec(ending);
  const [, idea] = /`(gen [^`]+)`/.exec(ending);
  const [, key] = /`(key [^`]+)`/.exec(ending);
  let changed = whole;
  for (const [from, to] of [
    ['key E minor', key],
    ['up 2', 'up 4'],
    ['3p . 4p', '3p? . 4p'],
  ]) {
    assert.ok(changed.includes(from), from);
    changed = changed.replace(from, to);
  }
  const longer = Strum.compile(`${changed}\n${idea}\nsection "Idea" { play idea }`);
  assert.ok(longer.length > Strum.compile(whole).length);
});
