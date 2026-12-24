// Loads the source files in Node. They are browser scripts that find each other as globals,
// so the globals are set here, in one place, until the source becomes real modules.
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import Strum from '../strum.js';
import Look from '../look.js';
import songs from '../songs.js';

const { SETLIST, rollSong, BLANK } = songs;
const Keys = vm.runInThisContext(fs.readFileSync(path.join(import.meta.dirname, '..', 'keys.js'), 'utf8') + '\nKeys');
Object.assign(globalThis, { Strum, Keys });
export { Strum, Keys, Look, SETLIST, rollSong, BLANK };
