// Songs that came with the game once. Players may have copies of them, so they must keep playing the same way.
import fs from 'node:fs';
import path from 'node:path';
import { songIn } from '../scripts/write-setlist.js';

const FOLDER = path.join(import.meta.dirname, 'old-songs');

export const OLD_SONGS = fs.readdirSync(FOLDER).map((name) => ({
  id: path.basename(name, '.strum'),
  src: songIn(fs.readFileSync(path.join(FOLDER, name), 'utf8'), name),
}));
