// Run only when a built-in song is MEANT to change: npm run snapshot, then review the diff.
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, 'unit', 'songs.snapshot.json');
fs.writeFileSync(file, JSON.stringify(require('./songs.js').fingerprints(), null, 2) + '\n');
console.log('Wrote', file);
