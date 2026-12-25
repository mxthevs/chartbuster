#!/usr/bin/env node
// Checks song files, and says on which line a mistake is.
//   strum check song.strum another.strum
// It exits with 0 if every song is fine, 1 if one is not, and 2 if it was asked for something else.
import fs from 'node:fs/promises';
import { Strum } from '../src/strum.js';

const USAGE = 'Usage: strum check <file> [<file> ...]';
/** In bytes. The longest built-in song has 17,000. */
const LARGEST_FILE = 5e6;
/** In characters. A message may repeat a word from the song, however long. */
const LONGEST_MESSAGE = 300;

/** A file that cannot be checked at all. */
class FileError extends Error {}

/** @param {string} file */
async function read(file) {
  const about = await fs.stat(file).catch(() => null);
  if (!about) throw new FileError('There is no such file');
  // a device or a pipe may never end
  if (!about.isFile()) throw new FileError('This is not a file');
  if (about.size > LARGEST_FILE) throw new FileError(`This file is too big: a song has at most ${LARGEST_FILE} bytes`);
  return fs.readFile(file, 'utf8').catch(() => {
    throw new FileError('This file cannot be read');
  });
}

/**
 * How long a song is, and how many notes it has at each level.
 *
 * @param {string} source
 */
function describe(source) {
  const song = Strum.compile(source);
  const seconds = Math.round(song.length);
  const length = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const notes = Strum.LEVELS.map(({ name }, level) => `${name} ${Strum.chart(song, level).length}`);
  return `OK, ${length} long. Notes to play: ${notes.join(', ')}`;
}

/**
 * Text that is safe to print. A song or a file name could otherwise send
 * commands to the terminal, or change the order of the letters on a line.
 *
 * @param {string} text
 */
const printable = (text) => text.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '\ufffd');

/**
 * Checks one file and prints one line about it.
 *
 * @param {string} file
 * @returns {Promise<boolean>} Whether the song is fine.
 */
async function check(file) {
  try {
    console.log(`${printable(file)}: ${describe(await read(file))}`);
    return true;
  } catch (error) {
    if (!(error instanceof Strum.StrumError || error instanceof FileError)) throw error;
    const place = error instanceof Strum.StrumError ? `${file}:${error.line}` : file;
    const { message } = error;
    const short = message.length > LONGEST_MESSAGE ? `${message.slice(0, LONGEST_MESSAGE)}…` : message;
    console.log(`${printable(place)}: ${printable(short)}`);
    return false;
  }
}

const [command, ...files] = process.argv.slice(2);
if (command === 'check' && files.length) {
  for (const file of files) if (!(await check(file))) process.exitCode = 1;
} else {
  console.error(USAGE);
  process.exitCode = 2;
}
