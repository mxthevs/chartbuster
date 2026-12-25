# Chartbuster tests

Needs Node 26, version 26.15.0 or newer, for its security fixes. `pnpm install` refuses any other version. Run everything from the project's root folder.

| Command | What it checks | Needs | Time |
|---|---|---|---|
| `pnpm test` | What runs without a browser: the language, its command, charts, built-in and rolled songs, scoring, config files, key bindings, saved data, song files, how the calibrator measures a delay, the local server, the import rules | `pnpm install` | About 6 seconds |
| `pnpm test:browser` | In Chromium: taps, sound, the editor, settings, the calibrator, fonts, hostile songs and configs, and the website as it is published | `pnpm install`, then `pnpm exec playwright install chromium` | About 35 seconds |
| `pnpm check` | The formatting, the linter, the types and both suites. Run it before every push | The same as `pnpm test:browser` | About 40 seconds |
| `pnpm screenshots` | That every screen looks as it did in the last commit, on a phone and on a desktop | The same as `pnpm test:browser` | About 45 seconds |
| `pnpm snapshot` | Nothing: it records how the built-in and the old songs play now | Nothing to install | A few seconds |
| `pnpm snapshot:others` | Nothing: the same for 1,500 rolled songs and the small songs in `language-songs.js` | Nothing to install | About 6 seconds |

- **Where a test is.** `unit/` and `browser/` have the same folders as `src/`. The tests of the language are in `unit/strum/`. A test that covers more than one folder is directly in `unit/` or `browser/`.
- **Snapshots.** `unit/strum/songs.snapshot.json` holds a fingerprint of every built-in song and its four charts, and of the songs in `old-songs/`, which came with the game before. If the test fails and you meant to change a song, run `pnpm snapshot` and review the diff. If you did not mean to, you have broken existing songs. `unit/strum/fingerprint.snapshot.json` does the same for 1,500 rolled songs, and for small songs that use what the others do not. A new part of the language needs a new song in `language-songs.js`.
- **The specification.** `unit/strum/specification.test.js`, `rules.test.js` and `gen.test.js` check what `strum-lang/docs/specification.md` says. They read its grammar, tables and examples from the document, so a new row there is tested too. `grammar.js` matches songs with the grammar.
- **The tutorial.** `unit/strum/tutorial.test.js` follows `strum-lang/docs/tutorial.md` step by step, and compares what the command prints with what the tutorial says. It knows only the instructions in bold that are there now, so use the same words for a new step.
- **Documents made from the code.** `unit/scripts/write-docs.test.js` fails if they are out of date. Run `pnpm generate`.
- **The colours of code.** `unit/strum/highlight.test.js` checks that they know every word of the language. The extension for VS Code follows the same rules, but the tests cannot run them there, so open a few songs in VS Code after a change.
- **Screenshots.** `pnpm screenshots HEAD~3` compares with an older commit, and `pnpm screenshots HEAD menu` takes only the scenes with "menu" in their name. Scenes that differ are saved in `screenshots/`, with the changed pixels in red. Time stands still while a picture is taken, so even one changed pixel is a real change. The scenes are in `scenes.js`. They leave out what fades by itself, such as section names.
- **`todo` tests** describe known problems. They fail without failing the run. Remove the `todo` flag along with the fix.
- **How the source is loaded.** A unit test imports the files that it tests. `browser/open.js` serves the game on a free port, and puts what the tests use on the page: `window.__t` is what `src/main.js` exports.
- **Time limits.** A few tests check that a hostile song is refused quickly. If one fails, run `pnpm test` again with nothing else running before you look for a cause.
- **What tests cannot tell you.** Whether a song sounds good, how a chart feels to play, and anything about real phones, Bluetooth, Firefox or Safari.
