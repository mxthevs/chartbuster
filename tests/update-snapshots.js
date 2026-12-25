// Records how songs play now. Run it only when that is MEANT to change, then review the diff.
//   pnpm snapshot         the built-in songs
//   pnpm snapshot:others  the rolled songs, and the small ones in language-songs.js
import fs from 'node:fs';
import path from 'node:path';
import { rolled, language } from './fingerprint.js';
import { fingerprints } from './songs.js';

const others = process.argv[2] === 'others';
const file = path.join(
  import.meta.dirname,
  'unit',
  'strum',
  others ? 'fingerprint.snapshot.json' : 'songs.snapshot.json',
);
const content = others ? { rolled: rolled(), language: language() } : fingerprints();
fs.writeFileSync(file, JSON.stringify(content, null, 2) + '\n');
console.log('Wrote', file);
