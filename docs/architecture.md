# Architecture

How the code is divided, what each file is for, and which parts may use which.

> **Status: proposed.** The code is still in the project's root folder. [The move](#the-move) says how it gets here. This note and that section go away when it is done.

Chartbuster is plain HTML, CSS and JavaScript modules, with no build step and no dependencies in the browser. `index.html` loads `src/main.js`, which loads the rest.

## From a song to a play

1. A song is text in Strum. `strum/` compiles it to a list of timed events, and makes a chart from those events for each level.
2. `audio/` plays the events. Its clock says where the song is.
3. `game/` holds one play: given the time and the player's taps, it decides hits, misses, score and star power. It cannot draw, make sound or see the page.
4. `render/` draws a play on a canvas, in the look the player chose.
5. `screens/play/` connects these four, once per frame.

The shape of the data they hand to each other is in `src/types.js`.

## Folders

| Folder in `src/` | Its one job | May import |
|---|---|---|
| `strum/` | The language: compiler, chart maker, guide | Nothing |
| `songs/` | Built-in songs, the random song writer, the list of all songs | `strum/` |
| `config/` | Looks, config files, key bindings | Nothing |
| `audio/` | All sound, and the clock | Nothing |
| `game/` | The rules and state of one play | `strum/` |
| `render/` | Drawing on the canvas | `config/`, `strum/` |
| `storage/` | What the browser keeps between visits | `config/` |
| `ui/` | Page parts that more than one screen uses | Nothing |
| `screens/` | One folder for each screen | All of the above, but not another screen |
| `main.js` | Creates the parts and connects them | Everything |

Three more rules:

- **`strum/` has one way in.** Other folders import only `strum/strum.js`. The other files in there can then change freely, and the folder can become a package of its own.
- **Screens do not know each other.** A screen that leads to another one calls a function that `main.js` gave it.
- **Parts are passed in.** `game/` gets the sound it triggers as an argument. The settings preview passes a silent one, and so can a test.

Every file may use the types in `types.js`. They are comments, so nothing is imported when the game runs.

## Files

### `strum/`

| File | What it does |
|---|---|
| `strum.js` | What the rest of the game may use: `compile`, `chart`, `LEVELS`, the guide, the error type, random numbers |
| `limits.js` | The language version, and the limits that keep a song from freezing the game |
| `error.js` | A song error, with its line |
| `random.js` | Random numbers from a seed |
| `music.js` | Scales, note names, instruments and drums |
| `reader.js` | Steps through the source text, and knows the line of every position |
| `expressions.js` | Parses expressions |
| `notation.js` | Parses the notes and drum hits in a riff |
| `parser.js` | Parses statements. Turns source text into a syntax tree |
| `evaluate.js` | Works out the value of an expression |
| `flatten.js` | Turns nested notation into a flat list of notes, in beats |
| `melody.js` | Makes the melodies of `gen` |
| `interpreter.js` | Runs the syntax tree. Turns it into a song |
| `section.js` | Runs one section: timing, `play`, `chart` and `star` |
| `levels.js` | The four levels |
| `chart.js` | Turns a song into the notes for one level |
| `guide.js` | The text of the in-game guide |

`evaluate.js`, `flatten.js` and `melody.js` draw random numbers from one shared sequence. The order of those draws is part of how existing songs sound: one more or one less changes them.

### `songs/`

| File | What it does |
|---|---|
| `setlist.js` | The built-in songs. The only file under CC BY 4.0 |
| `blank.js` | The song that a new one starts from |
| `random-song.js` | Writes a song from a seed |
| `library.js` | The built-in songs and the player's own as one list, each compiled when needed |

### `config/`

| File | What it does |
|---|---|
| `fields.js` | Every value in a config file: name, limits, default and purpose |
| `look.js` | A new look, reading and changing one value, and repairing a damaged look |
| `ready-made.js` | The ready-made looks |
| `json.js` | Reads JSON with comments, and remembers the line of each value |
| `read-config.js` | Turns a config file into a look, play options and keys, or an error with its line |
| `write-config.js` | Turns them into a config file |
| `spec.js` | The written specification and the JSON Schema, both made from `fields.js` |
| `keys.js` | Key bindings |

### `audio/`

| File | What it does |
|---|---|
| `context.js` | Starts sound after a tap. Holds the audio context, the noise and the reverb |
| `clock.js` | The steady clock, and the delay of the sound output |
| `strings.js` | The plucked string sound |
| `instruments.js` | One entry for each instrument: its effects chain and how it plays a note |
| `drums.js` | One entry for each drum |
| `noises.js` | The short bursts and thumps that drums and effects are made of |
| `effects.js` | Metronome, count-in, wrong note, star power |
| `band.js` | Plays the events of a song on time, and mutes the lead when the player misses |

### `game/`

| File | What it does |
|---|---|
| `rules.js` | Timing windows and points |
| `scoring.js` | Multiplier, best possible score, stars and the final summary |
| `run.js` | The state of one play, and what a tap, a release, star power and passing time do to it |

### `render/`

| File | What it does |
|---|---|
| `color.js` | Makes a colour lighter or darker |
| `perspective.js` | Where a lane and a moment in time are on the canvas |
| `shapes.js` | Outlines of notes, pads and stars |
| `note-sprites.js` | Notes, painted once for each look |
| `backdrop.js` | The scene behind the neck |
| `neck.js` | Fretboard, strings, frets and pads |
| `notes.js` | Notes and held notes on their way to the player |
| `effects.js` | Sparks, and words such as "Early" |
| `highway.js` | Draws one frame of a play, using the files above |

### `storage/`

| File | What it does |
|---|---|
| `saved-data.js` | Loads and saves, repairs what it loads, and reads data saved under the game's older names |
| `scores.js` | The best score for a song and level |

### `ui/`

| File | What it does |
|---|---|
| `safe-text.js` | Makes text from songs and configs safe to put in the page. The only function for this |
| `copy.js` | Copies text, and says on the button whether that worked |
| `base.css` | Colours, fonts, buttons and layout that all screens share |

### `screens/`

Each folder has a file with the screen's name, which is the only one that `main.js` imports, and its own styles.

| Folder | Files besides the screen itself and its styles |
|---|---|
| `menu/` | `poster.js` draws a song's poster |
| `play/` | `input.js` turns touches and keys into lanes, `hud.js` shows score and star power, `pause.js` pauses and counts back in |
| `results/` | None |
| `editor/` | `highlight.js` colours the code, `song-map.js` draws the strip with the whole chart, `listen.js` plays from a place in the song, `guide.js` fills the guide, `song-menu.js` is the Song dialog |
| `settings/` | `pages/` has a file for each kind of page: `options.js` (playing and timing), `keyboard.js`, `ready-made.js`, `look-fields.js` (the five pages made from `config/fields.js`), `config-file.js` and `file-format.js`. `preview.js` is the moving example, `color-picker.js` the colour picker |
| `calibrator/` | `measure.js` works out the delay from the taps, `pictures.js` draws the amplifier and the lane |

The fixed HTML of a screen is in `index.html`. The settings and the calibrator make their own.

## Where to change something

| To change | Start in |
|---|---|
| How close a tap must be, or what a note scores | `game/rules.js` |
| The sound of an instrument | `audio/instruments.js`. A new one also needs a name in `strum/music.js` |
| How hard a level is | `strum/levels.js`, then `strum/chart.js`. This changes the charts of existing songs |
| A shape for notes | `config/fields.js`, then `render/shapes.js`, and its small picture in `screens/settings/pages/ready-made.js` |
| A value that players can set for the look | `config/fields.js`. The settings page, the file check and the specification follow by themselves |
| A word in the language | `strum/parser.js`, `strum/interpreter.js` and `strum/guide.js`, after reading the [rules for versions](strum-versions.md) |
| A built-in song | `songs/setlist.js` |

## Tests

`tests/unit/` and `tests/browser/` follow the folders of `src/`. Everything in `strum/`, `songs/`, `config/` and `game/` runs in Node, without a browser. [tests/README.md](../tests/README.md) has the details.

## The move

First, whole files move, so that Git can follow their history. Nothing in them changes but the paths of their imports.

| Now | First moves to |
|---|---|
| `strum.js` | `src/strum/strum.js` |
| `songs.js` | `src/songs/setlist.js` |
| `look.js` | `src/config/look.js` |
| `keys.js` | `src/config/keys.js` |
| `audio.js` | `src/audio/band.js` |
| `stage.js` | `src/screens/play/play.js` |
| `calib.js` | `src/screens/calibrator/calibrator.js` |
| `settings.js` | `src/screens/settings/settings.js` |
| `picker.js` | `src/screens/settings/color-picker.js` |
| `app.js` | `src/main.js` |
| `style.css` | `src/ui/base.css` |
| `types.js` | `src/types.js` |

`index.html`, `fonts/`, `scripts/`, `tests/` and `docs/` stay where they are.

Then ESLint enforces the import rules. Two imports break them until `stage.js` is split: the calibrator and the settings both use parts of it. They are listed as exceptions, like the long functions.

Last, each file is split into the files above, one component at a time.
