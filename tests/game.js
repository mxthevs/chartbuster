// Loads the source files in Node. They are browser scripts that find each other as globals,
// so the globals are set here, in one place, until the source becomes real modules.
global.Strum = require('../strum.js');
const songs = require('../songs.js');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
global.Keys = vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'keys.js'), 'utf8') + '\nKeys');
module.exports = { Strum, Keys, Look: require('../look.js'), ...songs };
