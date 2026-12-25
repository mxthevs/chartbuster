// @ts-check
// Creates the parts of the game and connects them. The screens do not know each other: whatever leads from one to
// another is here.
import { paintNotes } from './render/note-sprites.js';
import { Calibrator } from './screens/calibrator/calibrator.js';
import { Editor } from './screens/editor/editor.js';
import { Menu } from './screens/menu/menu.js';
import { PlayScreen } from './screens/play/play.js';
import { Results } from './screens/results/results.js';
import { Settings } from './screens/settings/settings.js';
import { colorOf, compile, Library } from './songs/library.js';
import { Store } from './storage/saved-data.js';
import { $ } from './ui/element.js';

/** @import {LibrarySong} from './songs/library.js' */

/** @typedef {'menu' | 'play' | 'result' | 'edit' | 'calib' | 'settings'} ScreenName */

/** @type {ScreenName[]} */
const SCREENS = ['menu', 'play', 'result', 'edit', 'calib', 'settings'];

const store = new Store();
const library = new Library(store.data);

/** @type {ScreenName} */
let current = 'menu';
/**
 * The song that is played, and the screen to return to afterwards.
 *
 * @type {{ entry: LibrarySong; from: 'menu' | 'edit' } | null}
 */
let playing = null;
/** @type {'settings' | 'result'} */
let calibratingFrom = 'settings';

const menu = new Menu({
  store,
  library,
  play: (entry) => play(entry, 'menu'),
  edit: (entry) => edit(entry),
  openSettings: () => openSettings(),
});

const playScreen = new PlayScreen({
  data: store.data,
  finish: (summary) => {
    if (!playing) return;
    show('result');
    results.show(summary, playing.entry);
  },
  leave: () => leavePlay(),
});

const results = new Results({
  store,
  library,
  again: () => playing && play(playing.entry, playing.from),
  back: () => leavePlay(),
  calibrate: () => calibrate('result'),
});

const editor = new Editor({
  store,
  library,
  play: (entry) => play(entry, 'edit'),
  leave: (index) => showMenu(index),
});

const settings = new Settings($('settings'), {
  DB: store.data,
  save: () => store.save(),
  color: () => colorOf(menu.current),
  calibrate: () => calibrate('settings'),
  leave: () => {
    showMenu();
    $('openset').focus();
  },
});

const calibrator = new Calibrator($('calib'), (saved) => {
  if (saved) store.save();
  if (calibratingFrom === 'result') {
    show('result');
    if (saved) results.timingSaved();
  } else {
    openSettings('timing');
    if (saved) settings.tell('Timing saved.');
  }
});

/**
 * @type {Partial<
 *   Record<ScreenName, { pressKey(code: string, free: boolean): boolean }>
 * >}
 */
const listeningToKeys = { menu, play: playScreen, result: results, settings };

/** @param {ScreenName} name */
function show(name) {
  for (const screen of SCREENS) $(screen).hidden = screen !== name;
  current = name;
  if (name !== 'edit') editor.stopListening();
  if (name !== 'settings') settings.close();
}

/** @param {number} [index] Of the song to show. */
function showMenu(index) {
  show('menu');
  menu.showSongs(index);
}

/**
 * @param {LibrarySong} entry
 * @param {'menu' | 'edit'} from
 */
function play(entry, from) {
  if (!compile(entry).song) return;
  playing = { entry, from };
  show('play');
  playScreen.start(entry);
}

function leavePlay() {
  playScreen.close();
  if (playing?.from === 'edit') edit(playing.entry);
  else showMenu();
}

/** @param {LibrarySong} entry */
function edit(entry) {
  show('edit');
  editor.open(entry);
}

/** @param {string} [page] */
function openSettings(page) {
  show('settings');
  settings.open(page);
}

/** @param {'settings' | 'result'} from */
function calibrate(from) {
  const { look, set } = store.data;
  calibratingFrom = from;
  show('calib');
  const sprites = paintNotes({ look, lanes: 3, keys: set.keys, keyboard: playScreen.stage.keyboard });
  calibrator.open(set, { note: sprites.plain[0], color: look.lanes.three[0] });
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  playScreen.pause();
  editor.stopListening();
  calibrator.interrupt();
});

// keys stop arriving once the page loses focus
addEventListener('blur', () => {
  if (playScreen.stage.keyboard) playScreen.pause();
});

addEventListener('keydown', (event) => {
  if (event.repeat) {
    if (event.code === 'Enter') event.preventDefault();
    return;
  }
  if (document.querySelector('dialog[open]')) return;
  const focused = document.activeElement;
  // Enter presses the focused button, unless that is on a screen that is gone
  const free = !focused?.closest('button') || !(focused instanceof HTMLElement && focused.offsetParent);
  if (listeningToKeys[current]?.pressKey(event.code, free)) event.preventDefault();
});

// For the tests in the browser. Nothing in the game imports this file.
export { settings, calibrator as calib };
export const { stage } = playScreen;
export const DB = store.data;
