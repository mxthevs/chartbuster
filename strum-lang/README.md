# Strum Lang

A small language that describes a song and its rhythm game charts. This package turns the text of a song into timed notes, and those into a chart for each of four levels. It makes no sound and draws nothing: that is up to the game that uses it. [Chartbuster](https://mxthevs.dev/chartbuster/) is one.

It is plain JavaScript without dependencies, for browsers and for Node 26.15.0 or newer within version 26.

New to the language? [The tutorial](docs/tutorial.md) builds a song from nothing. [The specification](docs/specification.md) describes the language exactly. [The guide](docs/guide.md) is a list of the commands on one page. [An extension](vscode/README.md) colours songs in VS Code. All but the last are also [on the website](https://mxthevs.dev/chartbuster/strum/).

## Use it

The package is not on npm yet. Download [the repository](https://github.com/mxthevs/chartbuster), and add its `strum-lang` folder to your project:

```bash
npm install path/to/chartbuster/strum-lang
```

In a browser without a build step, import `strum-lang/src/strum.js` by its path instead of by name. For TypeScript, the packed package has types.

```js
import { Strum } from 'strum-lang';

const source = `strum 1
title "First Light"
bpm 120
key E minor
inst gtr = guitar
riff main on gtr { 1 3 5 3 | 4 . 1 ~ }
section "Verse" x2 { play main }
`;

const song = Strum.compile(source);
console.log(`${song.title}: ${song.length} seconds, ${song.events.length} notes`);

Strum.LEVELS.forEach(({ name }, level) => {
  console.log(`${name}: ${Strum.chart(song, level).length} to play`);
});

try {
  Strum.compile('strum 1\ntempo 120');
} catch (error) {
  if (!(error instanceof Strum.StrumError)) throw error;
  console.log(`Line ${error.line}: ${error.message}`);
}
```

It prints:

```
First Light: 8 seconds, 12 notes
Easy: 8 to play
Medium: 12 to play
Hard: 12 to play
Expert: 12 to play
Line 2: Unknown command “tempo”
```

## Check a song

A song is a text file with a name that ends in `.strum`. In a project that has the package, this checks one or more of them:

```bash
npx strum check first-light.strum broken.strum
```

For each file it prints one line: how long the song is and how many notes it has at each level, or the first mistake and its line.

```
first-light.strum: OK, 0:08 long. Notes to play: Easy 8, Medium 12, Hard 12, Expert 12
broken.strum:2: Unknown command “tempo”
```

In a copy of the repository, `node strum-lang/bin/strum.js check` does the same, with nothing to install. The exit code is 0 if every song is fine, 1 if one is not, and 2 if the command is written wrong. Files over 5 MB are refused.

## Interface

The package exports one object, `Strum`. Apart from that and the `strum` command, everything in the folder may change at any time.

| Name | What it is |
|---|---|
| `compile(source, options)` | Turns the text of a song into a [song](#song), or throws a `StrumError`. `options` may be left out. Its `rate` says how fast to play: 0.5 is half speed, at the same pitch |
| `chart(song, level)` | Makes the [notes to play](#chart) for a level, from 0 to 3 |
| `highlight(source, options)` | Splits code into pieces to colour: a list for each line, of [pieces](#piece). It works for code with mistakes too. `options` may be left out. With `notes: true` the source is from inside the brackets of a riff |
| `LEVELS` | The four levels in order. Each has a `name` and its number of `lanes`: three for Easy and Medium, five for Hard and Expert |
| `StrumError` | The type of every mistake in a song |
| `rng(seed)` | Makes a function that returns random numbers from 0 up to 1. The same seed always gives the same numbers |
| `GUIDE` | A short guide to the language: chapters, each with a title and rows of code and explanation |
| `guideText(example)` | The same guide as Markdown, with a song of yours at the end |

The same source always gives the same song and the same charts. Text such as titles comes from the song as it was written, so make it safe before you put it in a web page.

### StrumError

| Name | What it is |
|---|---|
| `message` | What is wrong, in English, for the person who wrote the song |
| `line` | The line it is on, from 1 |
| `newer` | `true` if the song is for a newer version of the language. Otherwise it is not there |

`compile` stops at the first mistake. It refuses songs that are too big, so a song cannot run without end.

## Output

Times and lengths are in seconds from the start of the song. Beats are counted from the start of a section. [src/types.js](src/types.js) describes the same data as types.

### Song

| Name | What it is |
|---|---|
| `title`, `artist` | Text |
| `color` | Such as `#a3122f` |
| `key` | The key of the first section, such as `E minor` |
| `bpm` | The first tempo, in beats per minute. `rate` does not change it |
| `length` | Of the whole song |
| `insts` | The [instruments](#instrument), by name |
| `events` | The [music](#event), in order of time |
| `sections` | The [sections](#section), in order |
| `beats` | Every beat: its time `t`, and whether it starts a `bar` |
| `stars` | The star phrases, each as the time it starts and the time it ends |
| `hand` | Charts written by hand, as [steps](#hand). `chart` uses them |

### Instrument

| Name | What it is |
|---|---|
| `kind` | `guitar`, `clean`, `bass`, `saw`, `square`, `pad`, `organ`, `bell` or `drums` |
| `vol`, `drive`, `tone`, `verb` | Volume, distortion, brightness and reverb, usually from 0 to 1. Only there if the song sets them |
| `pan` | From -1, left, to 1, right. Only there if the song sets it |

The package does not limit these options, so a game has to.

### Event

One note, one chord, or drums that are hit together.

| Name | What it is |
|---|---|
| `t`, `dur` | When it starts, and how long it sounds |
| `b`, `d` | The same in beats |
| `bpb` | Beats per bar |
| `inst` | The name of its instrument |
| `sec` | The index of its section |
| `vel` | How loud: 1 is normal |
| `palm`, `accent` | Whether it is muted with the palm, and whether it is accented. May be `undefined` |
| `notes` | MIDI numbers, from low to high. Not there for drums |
| `drums` | Only for drums: `k` kick, `s` snare, `h` hat, `o` open hat, `x` crash, `r` ride, `t` tom, `f` floor tom |

### Section

| Name | What it is |
|---|---|
| `name` | Text |
| `line` | Its line in the source, from 1 |
| `t`, `end` | When it starts and ends |
| `beats` | Its length in beats |
| `bpb` | Beats per bar |
| `spb`, `spb0`, `spb1` | Seconds per beat: on average, at the start and at the end. They differ when the tempo glides |
| `lead` | The instrument that the chart follows, `none`, or `null` if nothing plays |
| `hand` | Whether its chart was written by hand |
| `density` | How full the chart may be, from 0 to 1 |
| `ease` | For how many beats the chart builds up (`in`) and winds down (`out`) |

### Hand

One step of a chart written by hand. It has `t`, `dur`, `b`, `d`, `bpb` and `sec`, as an [event](#event) has.

| Name | What it is |
|---|---|
| `lanes` | The lanes to press, from 0 to 4 |

### Chart

`chart` returns a list in order of time. Two notes at the same time are a chord.

| Name | What it is |
|---|---|
| `t` | When to press |
| `b` | The same in beats, from the start of the section |
| `lane` | From 0, on the left |
| `len` | How long to hold, or 0 |
| `beats` | The same in beats |
| `sec` | The index of its section |
| `star` | The index of its star phrase, or -1 |

### Piece

A piece of code, from `highlight`. The pieces of a line together are exactly that line.

| Name | What it is |
|---|---|
| `text` | The code |
| `kind` | What it is, or `null` if it needs no colour. See below |

- `comment`, `text`, `number` and `operator`, which includes rests and holds
- `command`, such as `riff`, `control`, such as `repeat`, and `option`, such as `drive`
- `constant` for instruments, scales and drums, `function` for `rand` and the like, and `mark` for `p` and the like
- `name` for a riff or a definition, and `variable` for an instrument or a variable, where they get their name

## Versions

The version of this package and the version of the language are two different things. The language is at version 1, and [the rules for its versions](../docs/strum-versions.md) promise that songs keep their notes, timing and charts.

## License

[MIT](LICENSE)
