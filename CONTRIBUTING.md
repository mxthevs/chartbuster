# Contributing to Chartbuster

Thank you for helping. Bug reports, songs, fixes and tests on real devices are all welcome. Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

## Report a problem

[Open an issue](https://github.com/mxthevs/chartbuster/issues/new/choose). Say what you did, what you expected and what happened, with your browser and device. If a song is involved, include its code. If something sounds wrong or feels off the beat, report it even if you think it may be your timing.

If a song or a config file can do harm, report it in private instead: [SECURITY.md](SECURITY.md) says how.

Tests on Safari, phones and Bluetooth headphones help most, because so far only Chromium and Firefox on a computer have been tested.

## Change the code

The [README](README.md#test) says how to set up and run the tests. The game is plain HTML, CSS and JavaScript modules with no build step: run `pnpm start`, edit a file and reload the page.

- [docs/architecture.md](docs/architecture.md) says what each folder is for, where to start for a change, and which folder may import which.
- Run `pnpm check` before you send a change. It checks the formatting and the types, runs the linter and runs all the tests. GitHub runs the same checks on every pull request, and `main` accepts only pull requests that pass. The website is published after every change to `main`.
- `pnpm format` lays out the code for you, 120 columns wide, with docblocks of 80.
- A body on a line of its own has braces, even if it is one statement. `if (done) return;` on one line needs none. `pnpm lint --fix` adds them.
- Each name has a declaration of its own: `const a = 1;` and `const b = 2;`, not `const a = 1, b = 2;`. Only the start of a `for` loop may have several. `pnpm lint --fix` splits them.
- A function has at most 60 lines and a complexity of 10. Split it if it needs more.
- The data that files hand to each other is described in `src/types.js`, and songs and charts in `strum-lang/src/types.js`. TypeScript checks every file in `src/` and `strum-lang/src/`, because each starts with `// @ts-check`. Start a new file with it too.
- Fix one thing at a time. Keep clean-ups apart from fixes.
- Add a test for a bug you fix, and check that it fails without the fix. Tests are in the same folders as the code they test: `src/game/run.js` has `tests/unit/game/run.test.js`.
- After a change to the screens or styles, run `pnpm screenshots`. It compares every screen with the last commit.
- [docs/releasing.md](docs/releasing.md) says how `strum-lang` gets on npm.
- A change to the sound needs ears. Say what to listen for, because the tests cannot tell whether a song sounds good.

## Do not break

- **Existing songs.** They keep the same notes, timing and charts. See the [rules for language versions](docs/strum-versions.md). Run `pnpm snapshot` only when you meant to change a built-in song.
- **The specification.** [It](strum-lang/docs/specification.md) says what the language does, and tests compare the two. Change them together.
- **Saved data.** Songs, scores and settings already in a player's browser must still load, and so must older config files.
- **Safety.** Songs and configs come from strangers. Their text must never become part of the page, and no song may freeze the game.

## Add a song

Songs must be your own work or in the public domain. Built-in songs are shared under CC BY 4.0, so add the song and the artist to credit to [SONGS.md](SONGS.md). Say in a comment where a public domain tune comes from.

If you do not use Git, [offer the song in an issue](https://github.com/mxthevs/chartbuster/issues/new?template=song.yml). Otherwise:

1. Write the song in the game's editor, and play it on all four levels. New to the language? Start with [the tutorial](strum-lang/docs/tutorial.md). In VS Code, [an extension](strum-lang/vscode/README.md) colours `.strum` files.
2. Save it in `songs/`, in a file such as `my-song.strum`. Above the song, copy the comment with the license from another file there, and put in your title, artist, year and name.
3. Run `node strum-lang/bin/strum.js check songs/my-song.strum`. Each level needs more notes than the one below.
4. Add it to the end of `songs/setlist.json`. Its `id` is the name of the file without `.strum`. `art` picks the poster: 0 to 2 for a guitar, 3 for an oud, 4 for a burning oud.
5. Add its title and artist to the end of the table in [SONGS.md](SONGS.md).
6. Run `pnpm generate`, which writes `src/songs/setlist.js`. The game loads the songs from there.
7. Run `pnpm snapshot`, and check that the only change in `tests/unit/strum/songs.snapshot.json` is your new song.

## Licenses

By contributing, you agree that your code is shared under the [MIT license](LICENSE) and your songs under [CC BY 4.0](SONGS.md).
