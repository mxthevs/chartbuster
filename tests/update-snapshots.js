// Records how songs play now. Run it only when that is MEANT to change, then review the diff.
//   pnpm snapshot         the built-in songs
//   pnpm snapshot:others  the rolled songs, and the small ones in language-songs.js
const fs = require('node:fs');
const path = require('node:path');

const others = process.argv[2] === 'others';
const file = path.join(__dirname, 'unit', others ? 'fingerprint.snapshot.json' : 'songs.snapshot.json');
const { rolled, language } = require('./fingerprint.js');
const content = others ? { rolled: rolled(), language: language() } : require('./songs.js').fingerprints();
fs.writeFileSync(file, JSON.stringify(content, null, 2) + '\n');
console.log('Wrote', file);
