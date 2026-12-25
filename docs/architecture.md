# Architecture

How the code is divided, what each file is for, and which parts may use which.

Chartbuster is plain HTML, CSS and JavaScript modules, with no build step and no dependencies in the browser. `index.html` loads `src/main.js`, which loads the rest.

## From a song to a play

1. A song is text in Strum. `strum-lang/` compiles it to a list of timed events, and makes a chart from those events for each level.
2. `audio/` plays the events. Its clock says where the song is.
3. `game/` holds one play: given the time and the player's taps, it decides hits, misses, score and star power. It cannot draw, make sound or see the page.
4. `render/` draws a play on a canvas, in the look the player chose.
5. `screens/play/` connects these four, once per frame.

The shape of songs and charts is in `strum-lang/src/types.js`, and that of the other data they hand to each other is in `src/types.js`.

## Folders

The language is a package of its own, in `strum-lang/`, with its code in `strum-lang/src/`. [Its README](../strum-lang/README.md) documents what it offers and what it returns, and [the specification](../strum-lang/docs/specification.md) the language itself. `strum-lang/bin/strum.js` is the command that checks song files. It runs only in Node. `strum-lang/vscode/` colours songs in VS Code. Neither is part of the website. The other folders are in `src/`.

| Folder | Its one job | May import |
|---|---|---|
| `strum-lang/` | The language: compiler, chart maker, guide | Nothing |
| `songs/` | Built-in songs, the random song writer, the list of all songs | `strum-lang/` |
| `config/` | Looks, config files, key bindings | Nothing |
| `audio/` | All sound, and the clock | Nothing |
| `game/` | The rules and state of one play | `strum-lang/` |
| `render/` | Drawing on the canvas | `config/`, `strum-lang/` |
| `storage/` | What the browser keeps between visits | `config/` |
| `ui/` | Page parts that more than one screen uses | Nothing |
| `screens/` | One folder for each screen | All of the above, but not another screen |
| `main.js` | Creates the parts and connects them | Everything |

Three more rules:

- **`strum-lang/` has one way in.** Other folders import only `strum-lang/src/strum.js`, by its path: browsers cannot find a package by its name. The other files in there can then change freely.
- **Screens do not know each other.** A screen that leads to another one calls a function that `main.js` gave it.
- **Parts are passed in.** `game/` gets the sound it triggers as an argument. The settings preview passes a silent one, and so can a test.

The linter enforces the table and the first two rules, through `scripts/import-rules.js`. It also refuses names such as `document` in `strum-lang/`, `songs/`, `config/` and `game/`, because these run without a browser too.

Every file may use the types in the two files named `types.js`. They are comments, so nothing is imported when the game runs.

## Files

### `strum-lang/src/`

| File | What it does |
|---|---|
| `strum.js` | What the rest of the game may use: `compile`, `chart`, `LEVELS`, the guide, the error type, random numbers |
| `limits.js` | The language version, the limits that keep a song from freezing the game, and the checks of a value |
| `error.js` | A song error, with its line |
| `random.js` | Random numbers from a seed |
| `music.js` | Scales, note names, instruments and drums |
| `words.js` | The words of the language that take a value, and those that start something new |
| `reader.js` | Steps through the source text, and knows the line of every position |
| `expressions.js` | Parses expressions |
| `notation.js` | Parses the notes and drum hits in a riff |
| `parser.js` | Parses statements. Turns source text into a list of them |
| `evaluate.js` | Works out the value of an expression |
| `flatten.js` | Turns nested notation into a flat list of notes, in beats |
| `melody.js` | Makes the melodies of `gen` |
| `interpreter.js` | Runs the statements. Turns them into a song |
| `section.js` | Works out one section: its timing, its events, its lead and its star phrases |
| `levels.js` | The four levels |
| `chart.js` | Turns a song into the notes for one level |
| `colors.js` | What each part of a song is, for colouring its code: the only list of these rules |
| `highlight.js` | Splits code into pieces to colour, following `colors.js` |
| `guide.js` | The text of the guide, for the game, `docs/guide.md` and the website |
| `types.js` | The shape of a song and of a chart. Only comments |

`evaluate.js`, `flatten.js` and `melody.js` draw random numbers from one shared sequence. The order of those draws is part of how existing songs sound: one more or one less changes them.

### `songs/`

| File | What it does |
|---|---|
| `setlist.js` | The built-in songs, under CC BY 4.0. `scripts/write-setlist.js` makes it from the files in `songs/`, because browsers cannot import those |
| `blank.js` | The song that a new one starts from |
| `random-song.js` | Writes a song from a seed. Its draws have a fixed order too |
| `library.js` | The built-in songs and the player's own as one list, each compiled when needed |

### `config/`

| File | What it does |
|---|---|
| `fields.js` | Every value in a config file except the keys: name, limits, default and purpose. Says what is wrong with a value |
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
| `context.js` | Starts sound after a tap. Holds the studio: the audio context, and the noise, echo and strings that instruments share |
| `clock.js` | The steady clock, and the delay of the sound output |
| `strings.js` | The plucked string sound |
| `instruments.js` | One entry for each instrument: its effects chain and how it plays a note |
| `drums.js` | One entry for each drum |
| `noises.js` | The short bursts and thumps that drums and effects are made of |
| `effects.js` | Metronome, countdown, wrong note, star power |
| `band.js` | Plays the events of a song on time, mutes the lead when the player misses, and keeps the sound from clipping |

### `game/`

| File | What it does |
|---|---|
| `rules.js` | Timing windows and points |
| `scoring.js` | Multiplier, best possible score, stars and the final summary |
| `run.js` | The state of one play, and what a tap, a release, star power and passing time do to it |

### `render/`

| File | What it does |
|---|---|
| `color.js` | The standard lane colours, and making a colour lighter or darker |
| `perspective.js` | Where a lane and a moment in time are on the canvas |
| `shapes.js` | Outlines of notes, pads and stars |
| `note-sprites.js` | Notes, painted once for each look |
| `backdrop.js` | The scene behind the neck |
| `neck.js` | Fretboard, strings, frets and pads |
| `meters.js` | The crowd, star power and the multiplier |
| `notes.js` | Notes and held notes on their way to the player |
| `effects.js` | Lights on the lanes, sparks, and words such as "Early" |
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
| `lane-input.js` | Which lanes are held down, by touch, mouse or key. The stage and the settings preview use it |
| `element.js` | `$()` finds an element of `index.html` and checks its type |
| `tint.js` | Gives the page the colour of a song |
| `line-numbers.js`, `line-numbers.css` | The numbers beside the lines of a text box |
| `select-line.js` | Selects the line with a mistake in a text box |
| `copy.js` | Copies text, and says on the button whether that worked |
| `base.css` | Colours, fonts, buttons and layout that all screens share |
| `code.css` | The colours of Strum code, for the game and the website |

### `screens/`

Each folder has a file with the screen's name, which is the only one that `main.js` imports, and its own styles.

| Folder | Files besides the screen itself and its styles |
|---|---|
| `menu/` | `poster.js` draws a song's poster, and `oud.js` the oud on some of them |
| `play/` | `stage.js` connects the rules, the drawing, the sound and the input, once per frame, `keyboard.js` turns keys into lanes, `hud.js` shows score and star power, `pause.js` pauses and counts back in |
| `results/` | None |
| `editor/` | `highlight.js` colours the code, `song-map.js` draws the strip with the whole chart, `listen.js` plays from a place in the song, `guide.js` fills the guide, `song-menu.js` is the Song dialog |
| `settings/` | `pages/` has a file for each kind of page: `options.js` (playing and timing), `keyboard.js`, `ready-made.js`, `look-fields.js` (the five pages made from `config/fields.js`), `config-file.js` and `file-format.js`. `preview.js` is the moving example, `color-picker.js` the colour picker, and `color-values.js` its arithmetic. The picker has styles of its own, in `color-picker.css` |
| `calibrator/` | `measure.js` works out the delay from the taps, `pictures.js` draws the amplifier and the lane, `views.js` has the HTML and the words |

`index.html` loads the styles, those in `ui/` first. The fixed HTML of a screen is there too. The settings and the calibrator make their own.

## Scripts and the website

`scripts/` has what runs only in Node:

| File | What it does |
|---|---|
| `serve.js` | `pnpm start`: serves the game on this computer |
| `write-setlist.js` | Part of `pnpm generate`: writes `src/songs/setlist.js` from the files in `songs/` |
| `write-docs.js` | The other part: writes `strum-lang/docs/guide.md`, `docs/config-format.md`, `docs/config.schema.json` and the colours for VS Code from the code |
| `vscode-grammar.js` | Turns `strum-lang/src/colors.js` into a grammar for VS Code |
| `gather-site.js` | Puts the website together: the game, the pages and the JSON Schema |
| `site-pages.js` | Turns documents into pages, with the styles in `site-pages.css`. `PAGES` lists them, with their addresses |
| `import-rules.js` | The linter rule for the table of folders |

What `pnpm generate` writes is committed, and a test fails if it is out of date. The pages are not: they are made each time the website is published, with `marked`, which never reaches the browser. To see them, gather the website in a new folder and serve that folder:

```bash
node scripts/gather-site.js _site preview
node scripts/serve.js _site
```

## Where to change something

| To change | Start in |
|---|---|
| How close a tap must be, or what a note scores | `game/rules.js` |
| The sound of an instrument | `audio/instruments.js`. A new one also needs a name in `strum-lang/src/music.js` |
| How hard a level is | `strum-lang/src/levels.js`, then `strum-lang/src/chart.js`. This changes the charts of existing songs |
| A shape for notes | `config/fields.js`, then `render/shapes.js`, and its small picture in `screens/settings/pages/ready-made.js` |
| A value that players can set for the look | `config/fields.js`. The settings page and the file check follow by themselves. Run `pnpm generate` for [the config format](config-format.md) and its JSON Schema |
| A statement of the language | In `strum-lang/src/`: `FIELDS` in `parser.js`, `STATEMENTS` in `interpreter.js`, `words.js` and `guide.js`, after reading the [rules for versions](strum-versions.md). Then the [specification](../strum-lang/docs/specification.md), `pnpm generate` for [the guide](../strum-lang/docs/guide.md), the colours in VS Code and more. A command or a function also needs a colour in `colors.js` |
| A built-in song | Its file in `songs/`, then run `pnpm generate`. `songs/setlist.json` has the order, the posters and which song is the final boss |

## Tests

`tests/unit/` and `tests/browser/` follow the folders of `src/`, and the tests of the language are in `tests/unit/strum/`. A test that covers more than one folder, such as `safety.test.js`, is directly in one of the two. Everything in `strum-lang/`, `songs/`, `config/` and `game/` runs in Node, without a browser. [tests/README.md](../tests/README.md) has the details.
