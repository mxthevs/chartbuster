# Contributing to Chartbuster

Thank you for helping. Bug reports, songs, fixes and tests on real devices are all welcome.

## Report a problem

Say what you did, what you expected and what happened, with your browser and device. If a song is involved, include its code. If something sounds wrong or feels off the beat, report it even if you think it may be your timing.

Tests on Firefox, Safari, phones and Bluetooth headphones help most, because so far only Chromium has been tested.

## Change the code

The [README](README.md#test) says how to set up and run the tests. The game is plain HTML, CSS and JavaScript modules with no build step: run `pnpm start`, edit a file and reload the page.

- [docs/architecture.md](docs/architecture.md) says what each folder of `src/` is for, where to start for a change, and which folder may import which.
- Run `pnpm check` before you send a change. It checks the formatting and the types, runs the linter and runs all the tests.
- `pnpm format` lays out the code for you, 120 columns wide, with docblocks of 80.
- A body on a line of its own has braces, even if it is one statement. `if (done) return;` on one line needs none. `pnpm lint --fix` adds them.
- Each name has a declaration of its own: `const a = 1;` and `const b = 2;`, not `const a = 1, b = 2;`. Only the start of a `for` loop may have several. `pnpm lint --fix` splits them.
- A function has at most 60 lines and a complexity of 10. Older code that breaks these rules is listed in `eslint-suppressions.json`. Never add to that list. If your change makes an entry unnecessary, `pnpm lint --prune-suppressions` removes it.
- The data that files hand to each other is described in `src/types.js`. TypeScript checks every file that starts with `// @ts-check`. New files should.
- Fix one thing at a time. Keep clean-ups apart from fixes.
- Add a test for a bug you fix, and check that it fails without the fix.
- A change to the sound needs ears. Say what to listen for, because the tests cannot tell whether a song sounds good.

## Do not break

- **Existing songs.** They keep the same notes, timing and charts. See the [rules for language versions](docs/strum-versions.md). Run `pnpm snapshot` only when you meant to change a built-in song.
- **Saved data.** Songs, scores and settings already in a player's browser must still load, and so must older config files.
- **Safety.** Songs and configs come from strangers. Their text must never become part of the page, and no song may freeze the game.

## Add a song

Songs must be your own work or in the public domain. Built-in songs are shared under CC BY 4.0, so add the song and the artist to credit to [SONGS.md](SONGS.md). Say in a comment where a public domain tune comes from.

## Licenses

By contributing, you agree that your code is shared under the [MIT license](LICENSE) and your songs under [CC BY 4.0](SONGS.md).
