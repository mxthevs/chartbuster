// Writes src/songs/setlist.js from the files in songs/, because browsers cannot import a .strum file.
//   pnpm generate
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..');
const SONGS = path.join(ROOT, 'songs');
const SETLIST = path.join(ROOT, 'src', 'songs', 'setlist.js');

const HEAD = `// @ts-check
// The built-in songs, in Strum. Written by "pnpm generate" from the files in songs/, so change those instead.
// This whole file is licensed under CC BY 4.0, with credits in SONGS.md.

`;

/**
 * The song in a file, from its version line on. The comment above that is about
 * the file, and is not part of the song.
 *
 * @param {string} content
 * @param {string} name Of the file, for the error.
 */
function songIn(content, name) {
  const text = content.replaceAll('\r\n', '\n');
  const start = text.search(/^strum[ \t]+\d/m);
  if (start < 0) throw new Error(`${name} needs a line with the version of the language, such as "strum 1"`);
  return text.slice(start);
}

/** The text as a template literal, which gives back exactly the same text. */
const quote = (text) => `\`${text.replace(/[\\`]|\$\{/g, '\\$&')}\``;

/** @returns {Promise<string>} The source of setlist.js. */
async function writeSetlist() {
  const list = JSON.parse(await fs.readFile(path.join(SONGS, 'setlist.json'), 'utf8'));
  const entries = list.map(async ({ id, art, boss }) => {
    const name = `${id}.strum`;
    const song = songIn(await fs.readFile(path.join(SONGS, name), 'utf8'), name);
    const lines = [`id: '${id}'`, `art: ${art}`, ...(boss ? ['boss: true'] : []), `src: ${quote(song)}`];
    return `  {\n${lines.map((line) => `    ${line},\n`).join('')}  },\n`;
  });
  return `${HEAD}export const SETLIST = [\n${(await Promise.all(entries)).join('\n')}];\n`;
}

export { quote, songIn, writeSetlist };
if (import.meta.main) await fs.writeFile(SETLIST, await writeSetlist());
