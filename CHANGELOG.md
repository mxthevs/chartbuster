# Changelog

Changes that players and song writers notice. The game's version is separate from the version of Strum Lang, which has [its own rules](docs/strum-versions.md).

## 0.1.0 (not released yet)

The first open source version. The game itself already existed, so this lists what changed on the way here.

### Added

- Songs can start with their language version, `strum 1`. A song for a newer version is refused with a clear message.
- A command checks song files without the game, and prints the line of a mistake. See [strum-lang](strum-lang/README.md#check-a-song).
- The language has [a specification](strum-lang/docs/specification.md): its grammar, timing, charts, limits and errors.
- [A tutorial](strum-lang/docs/tutorial.md) builds one song from nothing.
- The guide, the tutorial, the specification and the API of the language are [on the website](https://mxthevs.dev/chartbuster/strum/).
- [The config format](docs/config-format.md) is a document too, with a JSON Schema for code editors.
- [An extension for VS Code](strum-lang/vscode/README.md) colours song files.
- The game and the website colour code by the same rules: also riff names, instruments, drums and marks.
- The song editor and the config editor show line numbers, and mark the line with a mistake.
- Licenses: MIT for the code, CC BY 4.0 for the songs.

### Changed

- The game is started with `pnpm start`, and no longer by opening `index.html`. Songs and scores saved the old way do not appear at the new address.
- The fonts come with the game, so it works offline and asks nothing of other websites.
- The set list is now eight well-known tunes in the public domain, from Ode to Joy to Bach's Toccata and Fugue. Six original songs left the game, and their best scores are no longer shown. The song you had chosen may be another one now.

### Fixed

- Songs with nested repeats, very long riffs or very deep brackets can no longer freeze or crash the game. They get an error with a line number.
- A loop over numbers that are too big to count with can no longer freeze the game.
- A song with a very full chart written by hand, or with very many full sections, can no longer freeze the game.
- A volume or another sound option that is not a usable number gives an error with its line, instead of a stage where nothing starts.
- A drum riff no longer accepts words such as `constructor` as a drum hit.
- Star power over the loudest part of a song can no longer make the sound crackle.
- In the editor, tapping the strip of notes right after typing plays the song as it is now, not as it was before.
- Calibrating by ear again, after a visual test, shows the right picture when it fails.

### Known limits

- Tested only in Chromium and Firefox, on a computer. Safari, real phones and Bluetooth headphones still need testing.
