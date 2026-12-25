# Chartbuster

A free rhythm game for phones and computers. Its songs are written in Strum Lang, a small language that describes the music and the notes to play in one file.

**[Play it in your browser](https://mxthevs.dev/chartbuster/)**

![Five coloured lanes run towards the player, with notes about to reach the pads](docs/screenshot.png)

- Eight built-in songs, and a button that writes new ones.
- Four levels: three lanes on Easy and Medium, five on Hard and Expert.
- A song editor with a live preview of the notes.
- Colours, note shapes and keys you can change, and share as a config file. [The config format](docs/config-format.md) describes it.

## Play

The newest version is at [mxthevs.dev/chartbuster](https://mxthevs.dev/chartbuster/), with nothing to install.

To run it on your own computer, you need [Node](https://nodejs.org) 26.15.0 or newer within version 26, and [pnpm](https://pnpm.io). Download this repository, and in its folder run:

```bash
pnpm start
```

Then open http://localhost:7625 in a browser. The first start also downloads the tools for working on the code. To play without them, run `node scripts/serve.js` instead, which needs no pnpm and no network.

Opening `index.html` with a double click does not work, because browsers do not load JavaScript modules from disk.

| | Keys |
|---|---|
| Easy and Medium | `A` `S` `J` |
| Hard and Expert | `A` `S` `D` `J` `K` |
| Star power | `Space` |
| Pause | `Esc` |

On a touch screen, tap the pads. If your taps feel early or late, use **Settings > Timing** to calibrate, especially with Bluetooth headphones.

The automatic tests run in Chromium, and the game has been played by hand in Firefox. Safari and real phones still need testing.

## Write a song

In the game, choose **Open the code**, then **Song > New blank song**, and replace the code with this:

```
strum 1
title  "First Light"
artist "You"
bpm    120
key    E minor

inst gtr = guitar drive 0.7
inst low = bass
inst kit = drums

// Numbers are notes of the key, . is a rest and ~ holds the last note
riff main on gtr { 1p! . 1 3  4 . 3 . | 1p! . 1 3  5 ~ ~ . }
riff root on low { 1*8 }
riff beat on kit { k h s h  k+h k s h }

section "Verse" x2 { play main  play root  play beat }
section "Lift" x2  { play main up 2  play root up 2  play beat  star 1..2 }
```

**Listen** plays it, and **Play it** starts the game. **Guide** explains the language in short, [the tutorial](strum-lang/docs/tutorial.md) builds a song from nothing, and [the specification](strum-lang/docs/specification.md) has every detail. They are also [on the website](https://mxthevs.dev/chartbuster/strum/). Songs start with their language version, and [the rules for versions](docs/strum-versions.md) say what will never change.

You can also write a song in a text editor, in a file such as `my-song.strum`. This checks it without the game, and shows the line of a mistake:

```bash
node strum-lang/bin/strum.js check my-song.strum
```

To use the language in a program of your own, see [strum-lang](strum-lang/README.md).

## Test

```bash
pnpm install
pnpm exec playwright install chromium
pnpm test
pnpm test:browser
```

`pnpm check` runs both suites, and checks the formatting, the code style and the types too. [tests/README.md](tests/README.md) says what each suite covers. If Chromium does not start on Linux, `pnpm exec playwright install-deps chromium` installs the system libraries it needs.

## Help out

Bug reports, songs, fixes and tests on real devices are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) says how, and [docs/architecture.md](docs/architecture.md) shows how the code is divided and where to start for each kind of change.

## License

- **Code:** [MIT](LICENSE).
- **Built-in songs:** CC BY 4.0. See the [credits](SONGS.md).
- **Fonts:** SIL Open Font License 1.1, made by others. See [fonts](fonts/README.md).

## Use of AI

The code, documents and built-in songs were written by AI, directed and reviewed by a person. [AI-DECLARATION.md](AI-DECLARATION.md) has the details.

## Not affiliated

Chartbuster is an independent project. Guitar Hero, Rock Band, Clone Hero and YARG are other people's projects, and their names belong to their owners. Chartbuster is not affiliated with, endorsed by or sponsored by any of them. They are mentioned only to describe the kind of game this is.
