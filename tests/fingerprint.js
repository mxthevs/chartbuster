// Fingerprints of songs beyond the built-in ones: rolled songs, and small ones that use the rest of the language.
// Unlike songs.js, these cover everything the compiler returns, and ignore the order of the properties.
import { createHash } from 'node:crypto';
import { rollSong } from '../src/songs/random-song.js';
import { Strum } from '../strum-lang/src/strum.js';
import LANGUAGE_SONGS from './language-songs.js';

const ROLLED = 1500;
const GROUP = 50;

/**
 * Writes a value like JSON, rounded as in songs.js and with the names in an
 * object sorted, so only its contents count.
 */
function write(value) {
  if (typeof value === 'number') return String(Math.round(value * 1e4) / 1e4);
  if (Array.isArray(value)) return `[${value.map(write).join()}]`;
  if (!value || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  let text = '{';
  for (const name of Object.keys(value).sort()) if (value[name] !== undefined) text += `${name}:${write(value[name])},`;
  return text + '}';
}
const digest = (parts) => {
  const hash = createHash('sha256');
  for (const part of parts) hash.update(part + '\n');
  return hash.digest('hex').slice(0, 16);
};
const play = (source, options) => {
  const song = Strum.compile(source, options);
  return write([song, Strum.LEVELS.map((_, level) => Strum.chart(song, level))]);
};

/**
 * In groups, to keep the file short: `text` is what the song writer wrote,
 * `play` is what the compiler made of it.
 */
function rolled() {
  const groups = {};
  for (let first = 1; first <= ROLLED; first += GROUP) {
    const sources = Array.from({ length: GROUP }, (_, i) => rollSong(first + i));
    groups[`${first} to ${first + GROUP - 1}`] = {
      text: digest(sources),
      play: digest(sources.map((source) => play(source))),
    };
  }
  return groups;
}
/** At full speed, and slowed down to practise. */
const language = () =>
  Object.fromEntries(
    Object.entries(LANGUAGE_SONGS).map(([name, source]) => [
      name,
      digest([play(source), play(source, { rate: 0.75 })]),
    ]),
  );

export { rolled, language };
