# Chartbuster tests

Needs Node 26, version 26.15.0 or newer, for its security fixes. `pnpm install` refuses any other version. Run everything from the project's root folder.

| Command | What it checks | Needs | Time |
|---|---|---|---|
| `pnpm test` | Language, charts, config files, key bindings | Nothing to install | About 6 seconds |
| `pnpm test:browser` | Taps, scoring, sound, settings, calibrator, and hostile songs and configs, fonts, in Chromium | `pnpm install`, then `pnpm exec playwright install chromium` | About 35 seconds |
| `pnpm snapshot` | Nothing: it records how the built-in songs play now | Nothing to install | A few seconds |
| `pnpm snapshot:others` | Nothing: the same for 1,500 rolled songs and the small songs in `language-songs.js` | Nothing to install | About 6 seconds |

- **Snapshots.** `unit/songs.snapshot.json` holds a fingerprint of every built-in song and its four charts. If the test fails and you meant to change a song, run `pnpm snapshot` and review the diff. If you did not mean to, you have broken existing songs. `unit/fingerprint.snapshot.json` does the same for 1,500 rolled songs, and for small songs that use what the others do not. A new part of the language needs a new song in `language-songs.js`.
- **`todo` tests** describe known problems. They fail without failing the run. Remove the `todo` flag along with the fix.
- **How the source is loaded.** The source files are browser scripts that share globals. `game.js` sets those up for Node, and `browser/open.js` adds `window.__t` to the page. Both can be simplified once the source uses modules.
- **What tests cannot tell you.** Whether a song sounds good, how a chart feels to play, and anything about real phones, Bluetooth, Firefox or Safari.
