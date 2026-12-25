// The parts of the game that run without a browser, in one place for the tests.
export { Strum } from '../src/strum/strum.js';
export * from '../src/config/fields.js';
export * from '../src/config/look.js';
export * from '../src/config/read-config.js';
export * from '../src/config/ready-made.js';
export * from '../src/config/spec.js';
export * from '../src/config/write-config.js';
export * from '../src/config/keys.js';
export { Run } from '../src/game/run.js';
export { fullScore, multiplier, summarize } from '../src/game/scoring.js';
export { SETLIST, rollSong, BLANK } from '../src/songs/setlist.js';
export * from '../src/screens/calibrator/measure.js';
export * from '../src/songs/library.js';
export * from '../src/storage/saved-data.js';
export * from '../src/storage/scores.js';
export * from '../src/ui/safe-text.js';
export * from '../src/screens/settings/color-values.js';
export { highlight } from '../src/screens/editor/highlight.js';
