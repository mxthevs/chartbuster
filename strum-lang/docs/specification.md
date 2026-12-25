# Strum Lang specification

This describes version 1 of Strum Lang exactly: what a song may contain, when each note sounds, and which notes the player gets at each level. It is for people who write tools for the language, or who want to know why a song does what it does.

Tests check this document against the code: the grammar, the tables, every example, and the rules in the text. If you find a difference, it is a bug. [The rules for versions](../../docs/strum-versions.md) say what can never change.

## Contents

- [The text of a song](#the-text-of-a-song)
- [Grammar](#grammar)
- [Running a song](#running-a-song)
- [Expressions](#expressions)
- [Random numbers](#random-numbers)
- [Song settings](#song-settings)
- [Instruments](#instruments)
- [Riffs](#riffs)
- [Pitch](#pitch)
- [Written riffs: gen](#written-riffs-gen)
- [Sections](#sections)
- [Time](#time)
- [Charts](#charts)
- [Star phrases](#star-phrases)
- [Ranges](#ranges)
- [Limits](#limits)
- [Errors](#errors)

## The text of a song

A song is Unicode text, in a file with a name that ends in `.strum`.

- **Spaces.** Spaces, tabs, line breaks and the other spaces of Unicode separate things, and mean nothing else. The one exception is a line break [between the notes of a riff](#bars).
- **Lines.** They are counted from 1, and end with a line feed. A carriage return is a space.
- **Comments.** `//` starts a comment, which lasts until the end of the line. Inside double quotes it is ordinary text.
- **Names.** They are made of the letters A to Z in either case, digits and `_`, and do not start with a digit. `Main` and `main` are two names.
- **Text.** It is in double quotes, on one line. A double quote cannot be part of it.

This is a whole song:

```strum
strum 1
title "First Light"
artist "You"
bpm 120
key E minor

inst gtr = guitar drive 0.7
inst kit = drums

riff main on gtr { 1 . 3 4 | 5 ~ ~ . }
riff beat on kit { k h s h }

section "Verse" x2 {
  play main
  play beat
}
```

### Version

A song may start with the version of the language: `strum` and a whole number from 1. Only spaces and comments may stand above it. A song without it is version 1.

A version higher than 1 is refused before anything else is read.

## Grammar

- `"play"` is that text. In a rule in small letters, a word must match as a whole word: `player` does not start with `"play"`.
- `/.../` is a JavaScript regular expression, which must match at that place.
- `[ a ]` is optional, `{ a }` may come any number of times, or never, and round brackets group.
- `a | b` is the first of the two that fits. A part takes as much as it can, and never gives it back.
- `!a` means that `a` does not come next. It takes nothing.
- Spaces and comments may stand before each part of a rule in small letters. They may not stand inside a rule in CAPITALS.

```ebnf
song        = [ version ] { statement }
version     = "strum" VERSION
statement   = setting | inst | riff | gen | section | play | chart | ease | star
            | let | repeat | for | if | def | call
block       = "{" { statement } "}"

setting     = ( "title" | "artist" | "color" ) TEXT
            | ( "bpm" | "seed" | "beats" | "swing" ) expression
            | "key" TONIC scale
scale       = "natural" "minor" | "harmonic" "minor" | "melodic" "minor"
            | "minor" "pentatonic" | "major" "pentatonic"
            | "major" | "minor" | "ionian" | "aeolian" | "dorian" | "phrygian" | "lydian" | "mixolydian"
            | "locrian" | "harmonic" | "melodic" | "pentatonic" | "blues"

inst        = "inst" NAME "=" kind { instoption expression } !instoption
instoption  = "vol" | "pan" | "drive" | "tone" | "verb"
kind        = "guitar" | "clean" | "bass" | "saw" | "square" | "pad" | "organ" | "bell" | "drums"
riff        = "riff" NAME "on" NAME notes
gen         = "gen" NAME "on" NAME { genoption expression } !genoption
genoption   = "bars" | "steps" | "density" | "low" | "high" | "leap" | "hold" | "seed"

section     = "section" TEXT { times | ( "bars" | "to" ) expression } block
play        = "play" part { "," part }
part        = NAME { times | "rev" | partoption expression } !( "x" | partoption )
partoption  = "up" | "oct" | "vol" | "fast" | "slow"
times       = TIMES | "x" expression
chart       = "chart" ( notes | NAME ( "density" expression | !"density" ) )
ease        = "ease" ( "in" | "out" ) expression
star        = "star" [ /(?=[\d(])/ expression [ ".." expression ] ]

let         = "let" NAME "=" expression
repeat      = "repeat" expression block
for         = "for" NAME "in" expression ".." expression block
if          = "if" expression block ( "else" ( if | block ) | !"else" )
def         = "def" NAME "(" [ NAME { "," NAME } ] ")" block
call        = !command NAME "(" [ arguments ] ")"
arguments   = expression { "," expression }
command     = "title" | "artist" | "color" | "bpm" | "seed" | "beats" | "swing" | "key"
            | "inst" | "riff" | "gen" | "section" | "play" | "chart" | "ease" | "star"
            | "let" | "repeat" | "for" | "if" | "def"

expression  = and { "||" and }
and         = comparison { "&&" comparison }
comparison  = sum { ( "==" | "!=" | "<=" | ">=" | "<" | ">" ) sum }
sum         = product { ( "+" | "-" ) product }
product     = operand { ( "*" | "/" | "%" ) operand }
operand     = "-" operand
            | !"!=" "!" operand
            | "(" expression ")"
            | NUMBER
            | NAME "(" [ arguments ] ")"
            | NAME

notes       = "{" { "|" } step { step | "|" } "}"
step        = "[" step { step } "]" { SUFFIX } | STEP
STEP        = ( "." | "~" | CHOICE { "/" CHOICE } { "p" | "c" | "m" } [ "!" ] [ "?" ] ) [ REPEAT ] END
SUFFIX      = ( "?" [ REPEAT ] | REPEAT ) END
CHOICE      = PITCH { "+" PITCH }
PITCH       = [ "#" | "b" ] /[1-9]/ { "'" | "," } | /[A-G][#b]?[0-8]/ | /[kshoxrtf]/
REPEAT      = "*" /\d+/
END         = /(?=[\s[\]|}]|\/\/)/

NAME        = /[A-Za-z_]\w*/
NUMBER      = /\d+(\.\d+)?|\.\d+/
TEXT        = /"[^"\n]*"/
TONIC       = /[A-G][#b]?/
TIMES       = /x\d+\b/
VERSION     = /0*[1-9]\d*(?![\w.])/
```

Three rules do not fit in the grammar:

- **A forgotten number.** Where a word must be followed by a number, as after `bpm`, `vol` or `x`, the next word may not be one of the words of the language. `slow play` is therefore a mistake. The exception is a word that the song has already used for a variable or a parameter, anywhere above.
- **`]` and its marks.** A mark such as `?` or `*2` must be on the same line as the `]` it belongs to, unless both are inside another `[ ]`.
- **Empty groups.** `*0` can leave a group or a whole riff without steps. That is [a mistake](#errors), just like writing it empty.

These are the words of the language. All of them may still be used as names.

```words
title artist color bpm seed beats swing key inst riff gen section play chart star ease to let repeat for if else def
x rev on in vol pan drive tone verb bars steps density low high leap hold up oct fast slow
```

A definition with the name of a command can be written, but not used: `play(1)` is read as the command `play`.

## Running a song

A song is read as a whole, and then run from top to bottom. Each statement does its work when it is reached, so an instrument, riff, variable or definition must stand above the place that uses it. A second one with the same name replaces the first from there on. Instruments, riffs, variables and definitions do not share names: one of each may be called `main`.

`play`, `chart`, `ease` and `star` belong inside a section. `let`, `repeat`, `for`, `if`, `seed` and the use of a definition may stand anywhere. Everything else belongs outside sections. What counts is where a statement runs, so a definition may hold `play` if it is used inside a section.

A song needs at least one section.

### Variables

A variable holds a number. It belongs to the block in which `let` first gave it a value, and the blocks inside that one see it too. A later `let` in any of those blocks changes it, and does not make a new one.

The blocks of `section`, `repeat`, `for` and `def` have variables of their own, new for each turn. The blocks of `if` and `else` do not: a `let` in them belongs to the block around the `if`.

### Repeat, for and if

- **`repeat n`** runs its block `n` times. A fraction is rounded up: `repeat 2.5` runs it 3 times.
- **`for i in a..b`** runs its block with `i` at `a`, then one further each time, for as long as it does not pass `b`. It counts down if `b` is smaller than `a`. `for i in 0.5..2` has two turns, 0.5 and 1.5.
- **`if`** runs its block unless its number is 0. The other block runs if it is.

### Definitions

`def name(a, b) { }` names a block, and `name(1, 2)` runs it. The number of values must match. The block sees the values and the variables outside all blocks, but not the variables of the place that uses it. Definitions may use themselves and each other.

```strum
inst gtr = guitar
riff main on gtr { 1 3 5 3 }
let high = 0
def verse(n) {
  section "Verse" { play main up n + high }
}
for i in 1..3 {
  verse(i)
  if i == 2 { let high = 7 } else { }
}
```

## Expressions

Numbers are 64-bit floating point numbers, as in JavaScript. A number is written with digits and at most one point: `4`, `0.5` or `.5`.

From the loosest to the tightest. Those in one row are worked out from left to right.

| Operators | What they give |
|---|---|
| `\|\|` | The left number if it is not 0, or else the right one |
| `&&` | The left number if it is 0, or else the right one |
| `==` `!=` `<=` `>=` `<` `>` | 1 if it is true, 0 if it is not |
| `+` `-` | Sum and difference |
| `*` `/` `%` | Product, quotient and remainder. Division by 0 gives 0. A remainder has the sign of the number on its right: `-7 % 3` is 2 |
| `-` `!` in front | Minus, and not: `!0` is 1, and any other number gives 0 |

`||` and `&&` leave out the right side if the left one decides. Random numbers in it are then not drawn.

| Function | What it gives |
|---|---|
| `rand(a, b)` | A random whole step from `a` to `b`, both included: `a + floor(r * (b - a + 1))`, where `r` is the next random number |
| `rand(n)`, `rand()` | The same as `rand(0, n)` and `rand(0, 1)` |
| `pick(a, b, ...)` | One of its values, at random: number `floor(r * count)`, counted from 0. `pick()` is 0, and draws a random number too |
| `min(a, b, ...)`, `max(a, b, ...)` | The smallest and the largest |
| `abs(a)` | The number without its minus |
| `floor(a)` | Rounded down |

`min`, `max`, `abs` and `floor` need a value. What they give without one is of no use.

## Random numbers

A song has one sequence of random numbers, and draws from it in the order in which it runs. The same song therefore always comes out the same. The sequence starts from seed 1, and `seed n` starts it again from `n`.

This function makes a sequence. Each call of what it returns gives the next number, from 0 up to but not including 1:

```js
function rng(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
```

These draw from the sequence, where they are worked out. Numbers after a word are worked out in the order they are written, except that the `x` of a riff in `play` comes before its other numbers.

1. **`rand` and `pick`** draw one number each.
2. **`gen`** draws numbers while it [writes its riff](#written-riffs-gen), unless it has a seed.
3. **A section** draws when it ends, after its own statements and then its `bars`, `x` and `to`, in that order. Each `play` is worked out in turn, and then the chart written by hand.

A riff draws again every time it is played, in the order of its steps:

- A step with `?` draws one number, and is left out if that is below 0.5.
- A note that is not left out draws one more, to choose between its `/`. It does so even if there is only one choice.
- A `[ ]` with `?` draws one number. If it is left out, its steps draw nothing.
- Rests and holds draw nothing.

A riff that starts before the end of its section draws for all of its steps, also for those that come too late to sound. The turns after that do not start, and draw nothing.

## Song settings

| Command | Until it is given | What it does |
|---|---|---|
| `title "..."` | `Untitled` | The last one counts |
| `artist "..."` | `You` | The last one counts |
| `color "#a3122f"` | `#a3122f` | `#` and six hexadecimal digits. The last one counts |
| `bpm n` | 120 | The tempo of the sections below it. The first `bpm` is the one that the song shows |
| `beats n` | 4 | Beats in each bar of the sections below it. A fraction is rounded down |
| `swing n` | 0 | [Swing](#swing) of the sections below it |
| `key E minor` | `E minor` | Key of the sections below it. The last one above the first section is the one that the song shows |
| `seed n` | 1 | [Random numbers](#random-numbers) |

Tempo, beats, swing and key are read when a section ends, so a riff follows the key of the section that plays it.

## Instruments

`inst name = kind` makes an instrument. The options are numbers: `vol` for volume, `pan` from -1, left, to 1, right, `drive` for distortion, `tone` for brightness and `verb` for reverb. Except for `pan` they usually go from 0 to 1. The language passes them on as they are, and the program that plays the song decides what they sound like.

A song has one instrument for each name. If a name is given twice, the whole song sounds like the last one.

The kind sets the lowest note that degree 1 may be, as a MIDI number. Middle C is 60.

| Kind | Lowest degree 1 |
|---|---|
| `guitar` | 40 |
| `clean` | 40 |
| `bass` | 28 |
| `saw` | 52 |
| `square` | 52 |
| `pad` | 52 |
| `organ` | 52 |
| `bell` | 64 |
| `drums` | none |

## Riffs

`riff name on instrument { }` names some bars of music. It does not sound until a section plays it.

### Bars

`|` and a line break both end a bar. Empty bars are left out, so a `|` at the end of a line does no harm. A line break inside `[ ]` does not end a bar, and a `|` there is a mistake.

A bar is as long as the `beats` of the section that plays it. It is split evenly between its steps: `1 2 3 4` is four beats of one step each, and `1 2 3` is three longer ones.

### Steps

| Step | What it does |
|---|---|
| `1` to `9` | A degree of the scale |
| `#4` `b7` | A semitone higher or lower |
| `1'` `1,` | An octave higher or lower. More marks move it further, as in `1''` |
| `E2` `F#3` `Bb4` | An exact note, in any key. `C4` is MIDI number 60 |
| `k` `s` `h` `o` `x` `r` `t` `f` | Drums: kick, snare, hat, open hat, crash, ride, tom, floor tom |
| `1+5` `k+h` | Together |
| `1/3/5` | One of them, chosen at random each time. `+` binds tighter: `1+3/5` is `1+3` or `5` |
| `1p` | Power chord: adds the notes 7 and 12 semitones above each note |
| `1c` | Chord: adds the notes 2 and 4 degrees above each note |
| `1m` | Palm mute |
| `1!` | Accent: 1.2 times as loud |
| `1?` | Left out half of the time |
| `.` | A rest |
| `~` | Makes the note before it longer, also across a bar line. After a rest or a note that was left out, it is a rest |
| `[1 3]` | Its steps share the time of one, evenly. They may hold more `[ ]` |
| `1*4` | The same as `1 1 1 1` |

The marks stand in this order: `p`, `c` and `m` in any order, then `!`, then `?`, then `*`. They apply to the whole step, also to each choice.

After a `]` only `?` and `*` may stand, with or without spaces before them: `[1 3]?*2`. Each copy that `*` makes is left out or not on its own.

`*` makes at most 64 copies, and a higher number counts as 64. `1*0` is no step at all, but `[1 3]*0` is the same as `[1 3]`.

A drum kit plays only drums, and the other instruments only notes. `p` and `c` add nothing to a drum, and `c` adds nothing to an exact note.

## Pitch

The scales, in semitones above the first note:

| Scale | Semitones |
|---|---|
| `major`, `ionian` | 0 2 4 5 7 9 11 |
| `minor`, `natural minor`, `aeolian` | 0 2 3 5 7 8 10 |
| `harmonic`, `harmonic minor` | 0 2 3 5 7 8 11 |
| `melodic`, `melodic minor` | 0 2 3 5 7 9 11 |
| `dorian` | 0 2 3 5 7 9 10 |
| `phrygian` | 0 1 3 5 7 8 10 |
| `lydian` | 0 2 4 6 7 9 11 |
| `mixolydian` | 0 2 4 5 7 9 10 |
| `locrian` | 0 1 3 5 6 8 10 |
| `pentatonic`, `minor pentatonic` | 0 3 5 7 10 |
| `major pentatonic` | 0 2 4 7 9 |
| `blues` | 0 3 5 6 7 10 |

Degree 1 is the lowest note with the name of the key that the [instrument](#instruments) allows. In E minor it is 40 on a guitar and 28 on a bass. In D minor it is 50 on a guitar.

The other degrees go up the scale from there, and go on in the next octave when the scale is used up. In a scale of seven notes, `8` is `1'`. In one of five notes, `6` is.

A note is worked out in this order:

1. The degree, plus `up`, plus 2 or 4 for the notes of a `c` chord, is looked up in the scale. `up` must come to a whole number.
2. `#` or `b` moves it by a semitone.
3. `'`, `,` and `oct` move it by 12 semitones each. `oct` may be a fraction.
4. The notes of a `p` chord are added.
5. The result is rounded to a whole number.

An exact note such as `E2` ignores the key and `up`, but not `oct`. Every note must come out from 12 to 115. A note that a step has twice sounds once.

## Written riffs: gen

`gen name on instrument` writes a riff once, where it stands. After that it is a riff like any other.

| Option | Until it is given | What it is |
|---|---|---|
| `bars` | 4 | Bars |
| `steps` | 8 | Steps in each bar |
| `density` | 0.65 | How many of the steps sound |
| `low` | 1 | The lowest degree |
| `high` | 8 | The highest degree. If it is below `low`, it is the same as `low` |
| `leap` | 2 | The biggest jump, in degrees, at least 1 |
| `hold` | 0.4 | How likely a note is to last longer when no other follows |
| `seed` | none | Gives this riff a random sequence of its own |

All but `density`, `hold` and `seed` are rounded down.

It first writes two bars, A and B. The riff is then made bar by bar:

- The last bar is a new one that comes home, unless the riff has only one bar.
- Any other bar with a number that is a multiple of 4 is a new one.
- The other odd bars are A, and the other even bars are B.

Below, "a chance of n" draws a random number, and is true if that is below n. The strength of a step is 1 for the first step of a bar, 0.8 halfway, 0.55 at the other quarters, 0.2 at the other eighths, and 0 elsewhere.

### A bar of melody

The melody starts at degree 1, or at the nearest that `low` and `high` allow. Each bar goes on from the degree at which the last one ended. For each step:

1. With a chance of `density * (0.65 + strength * 0.6)` it is a note:
   1. A number `r` is drawn, and the degree moves by `(r * 2 - 1) * leap`, rounded to the nearest whole number, and up from exactly half.
   2. Above `high`, the degree becomes `high - 1`. Below `low`, it becomes `low + 1`. If that is outside the range too, it becomes the end of the range that is nearest.
   3. If the strength is over 0.7, there is a chance of 0.6 that the degree becomes the nearest of 1, 3, 5, 8, 10 and 12 between `low` and `high`, and the lower one if two are as near.
   4. If the strength is over 0.7, the note is accented.
2. If not, and the step before it in this bar is not a rest, there is a chance of `hold` that it is a `~`.
3. If not, it is a rest.

In a bar that comes home, only the first `steps * 0.75` steps, rounded up, are made like this. The next one is degree 1, or the degree that the melody is at if 1 is outside the range. The rest of the bar holds it.

### A bar of drums

For each step:

1. On the second and fourth quarter of the bar there is a snare. On the first step there is a kick. On the third quarter there is a kick with a chance of 0.5. If the step has neither yet, there is a kick with a chance of `density * 0.3`.
2. There is a hat with a chance of `density + strength * 0.5`.

Only a step that falls exactly on a quarter counts as one. With 8 steps the quarters are steps 1, 3, 5 and 7.

## Sections

`section "Name" { }` adds a section to the end of the song. When its statements have run, its size is worked out, and then its notes.

### Length

`bars n` sets the length of a section in bars, and may be a fraction. Without it, a section is as long as the longest of its `play` statements and its chart written by hand. `x3` after the name plays the section three times over, as one section. A fraction is rounded down.

### Play

All `play` statements of a section sound together. In one statement, commas play riffs in turn. If they end before the section does, the statement starts again from its first riff. What does not fit in the section is cut off: a note that starts at the end or later does not sound, and one that lasts too long is made shorter.

| Option | What it does |
|---|---|
| `x2` | Plays the riff twice before the next one. A fraction is rounded down |
| `up 2` | Moves it up by degrees of the scale. The last one counts |
| `oct 1` | Moves it up by octaves. The last one counts |
| `vol 0.6` | How loud it is, where 1 is normal. The last one counts |
| `fast 2` | Twice as fast, so it takes half of the time |
| `slow 2` | Half as fast. `fast` and `slow` add up: `fast 3 slow 2` is 1.5 times as fast |
| `rev` | Backwards: a note that ended 1 beat before the end of the riff now starts 1 beat after its beginning |

`up` and `oct` do nothing to drums.

## Time

The time of a beat is worked out in this order: its place in the section, then swing, then the tempo. A section starts where the last one ended.

At a steady tempo, a beat lasts `60 / bpm` seconds. This riff at 120 bpm has notes at 0, 0.5, 1, 1.5, 2 and 2.25 seconds, and the last one lasts 1.25 seconds:

```strum
bpm 120
inst gtr = guitar
riff main on gtr { 1 2 3 4 | [5 6] ~ ~ . }
section "One" { play main }
```

### Swing

Swing moves the middle of each beat to `m = 0.5 + swing / 3` of the beat. With `swing 0.5` that is two thirds, as in a triplet. The two halves of the beat stretch to fit. For a place `p` in the beat, from 0 to 1:

- Below 0.5, it moves to `p * 2 * m`.
- From 0.5, it moves to `m + (p - 0.5) * 2 * (1 - m)`.

Swing changes the start and the length of notes. It does not change whole beats, nor the length of a section.

### A tempo that glides

`section "Rise" to 170` moves the tempo evenly, beat by beat, from what it was to 170. It stays there for the sections below. In a section of `B` beats that goes from `bpm` to `to`, with `c = to / bpm - 1`, beat `b` comes after this many seconds:

```
60 / bpm * B / c * ln(1 + c * b / B)
```

### Rate

The `rate` that a program may give to `compile` divides every time and length by that number. The notes and beats stay the same.

### Length of a note

A note lasts until the end of its step and of the `~` after it, but always at least 0.03 seconds.

## Charts

A chart is the list of notes that the player has to press at one level. Lanes are counted from 1 here. In the output of `Strum.chart` they are counted from 0.

| Level | Lanes | Gap in seconds | Gap in beats | Chord, in beats |
|---|---|---|---|---|
| Easy | 3 | 0.62 | 1 | never |
| Medium | 3 | 0.29 | 0.5 | never |
| Hard | 5 | 0.17 | 0 | 1 |
| Expert | 5 | 0.085 | 0 | 0.7 |

Each section is charted on its own, in five steps: which moments may become notes, which of those are kept, how sections meet, which lanes they use, and how long they are held. A beat of a section with a gliding tempo counts as its average length here.

### 1. What the chart follows

- **`chart gtr`** follows that instrument, which must play in the section.
- **`chart none`** leaves the section empty.
- **`chart { }`** is a chart written by hand. It is used even if the section also has one of the others.
- **Without any**, the chart follows the instrument that plays the most notes. Instruments that are not drums or a bass come first, then a bass, then drums, unless the drums play over 1,000 notes more than the bass. Of two that play as many, it is the one that played first in the order of the `play` statements.

The last one of each sort counts.

**Notes of an instrument.** Every moment at which it plays may become a note. If it plays several riffs at once, what starts at the same beat, rounded to a 96th of one, becomes one moment. It has all of their notes, in the order of the `play` statements, and the longest of their lengths. The accent and the palm mute are those of the first.

**Drums.** Below Expert, a moment with only `h`, `o` and `r` is left out.

**By hand.** The notation is that of riffs, but the numbers are lanes, from 1 to 5. The chart starts again until the section is full, as `play` does. On three lanes, a section that uses lane 4 or 5 anywhere is folded: lanes 1 and 2 become 1, lane 3 becomes 2, and lanes 4 and 5 become 3. `!`, `p`, `c`, `m`, `'` and `,` do nothing here.

### 2. What is kept

The most important moments claim their place first, and of those that are as important, the earliest. A moment is dropped if a kept one is closer to it than its gap. All gaps allow for a rounding of 0.004 seconds.

The importance is the sum of:

- 4 on the first beat of a bar, 3 on another beat, 2 on half a beat, 1 on a quarter of a beat, and 0 elsewhere. It may be up to 0.01 beats late.
- 1.5 with an accent.
- Its length in beats, up to 1.5.

The gap is the largest of:

- **The level.** The gap in seconds, or 0.95 times the gap in beats if that is longer. It is divided by the `density` of the section, or by 0.15 if the density is lower. `chart gtr density 0.5` therefore doubles it.
- **`ease in n` and `ease out n`.** They work on the first or last `n` bars of a section. The gap is 0.95 beats in the 34% of them next to the edge of the section, and 0.47 beats in the rest. Where both work, the one whose edge is nearer for its size counts.
- **Hard, away from half beats.** 0.24 seconds for a moment that is not within 0.01 beats of a beat or half a beat.

### 3. Where sections meet

The first kept moment of a section removes the notes before it, in earlier sections, that are closer than the gap of its level and density. A hold in an earlier section that would last until 0.1 seconds before it, or longer, becomes a note without a hold.

### 4. Lanes

**By hand** and on **drums**, the lanes are given. Easy uses only the first.

| Drum | Five lanes | Three lanes |
|---|---|---|
| `k` | 1 | 1 |
| `s` | 2 | 2 |
| `h` | 3 | 3 |
| `o` | 4 | 3 |
| `r` | 4 | 3 |
| `t` | 4 | 2 |
| `x` | 5 | 3 |
| `f` | 5 | 1 |

Drums that are hit together use the lowest two of their lanes. Below Expert, lane 3 is left out first if there are others.

**Other instruments** get a lane from their pitch. The pitch of a moment is its highest note, or that of the last riff if several play at once. Each phrase of two bars is worked out on its own:

1. The different pitches of the phrase are put in order, from low to high, and numbered from 0. There are `n` of them.
2. If there are at least as many pitches as lanes, pitch `i` gets lane `floor(i * lanes / n) + 1`.
3. With fewer pitches than lanes, on five lanes, pitch `i` gets lane `i + 1 + round((5 - n) * (mean - lowest) / span)`. The mean is that of the different pitches of the phrase. The lowest pitch, and the span from lowest to highest, are those of the whole section. The span is at least 1.
4. With fewer pitches than lanes, on three lanes, a single pitch gets lane 2. Of two pitches, the lower one gets lane 1 and the higher one lane 2, or 2 and 3 if their mean is above the average of all kept moments of the section.

**Fast notes** should not hammer one lane. If a moment comes less than 0.16 seconds after the one before, and its lane is one that the one before used, it moves:

1. To the next lane up if its number in the section is odd, counted from 1, and to the next lane down if it is even. From the first lane it always goes up, and from the last always down.
2. If it has the same pitch as the one before, and that one was fast too, it goes instead to the first lane of the moment before that. Repeated notes therefore alternate between two lanes.
3. If the one before used that lane too, as a quick chord can, it takes the first free one of these, seen from there: one down, one up, two down, two up.

The moment before may be in an earlier section. Moments of drums and charts by hand do not count.

**Chords.** On Hard and Expert, a moment with two notes or more becomes two lanes if it has no palm mute, comes more than 0.2 seconds after the one before, and has an accent or lasts as many beats as the level asks. The second lane is the next one up, or the second one up for an accent on Expert. If there is no room for that, both move down.

### 5. Holds

A note is held for the length of its music, but ends at least 0.12 seconds before the next kept moment of the section. The last note of a section ends 0.08 seconds early instead. If less than 0.38 seconds are left, or the music lasts less than 0.95 beats, the note has no hold. Drums never have one.

## Star phrases

- **`star 3..4`** makes bars 3 to 4 of the section a star phrase, counted from 1. `star 3` is one bar, and `star` alone is the whole section.
- What lies outside the section is cut off. A phrase that is outside it, or that ends before it starts, holds no notes.
- A phrase starts and ends 0.01 seconds early, so that a note on its last bar line belongs to what comes next.
- A note in two phrases belongs to the one that the song gave last.

A song without any `star` gets phrases of its own: bars 5 and 6, and the same two in every eight bars after that. The bars are counted through the whole song. Two bars get a phrase only if another bar follows them.

## Ranges

A number outside its range is a mistake. Both ends are allowed.

| What | Lowest | Highest | Written as |
|---|---|---|---|
| `bpm` | 40 | 300 | `bpm N` |
| `beats` | 2 | 12 | `beats N` |
| `swing` | 0 | 0.5 | `swing N` |
| `bars` | 1 | 256 | `section "s" bars N { play a }` |
| `x` | 1 | 64 | `section "s" x N { play a }` |
| `to` | 40 | 300 | `section "s" to N { play a }` |
| `x` | 1 | 64 | `section "s" bars 1 { play a x N }` |
| `fast` | 0.125 | 8 | `section "s" { play a fast N }` |
| `slow` | 0.125 | 8 | `section "s" { play a slow N }` |
| `density` | 0 | 1 | `section "s" { play a chart g density N }` |
| `ease` | 0 | 64 | `section "s" { play a ease in N }` |
| `repeat` | 0 | 500 | `repeat N { }` |
| `bars` | 1 | 32 | `gen b on g bars N` |
| `steps` | 1 | 32 | `gen b on g steps N` |
| `density` | 0 | 1 | `gen b on g density N` |
| `low` | -14 | 30 | `gen b on g low N` |
| `high` | -14 | 30 | `gen b on g high N` |

## Limits

Songs come from strangers, and none may freeze a program that reads it. A song that goes over one of these is refused. They [may go up](../../docs/strum-versions.md#what-may-change-within-a-version) in the future.

| Limit | Name | Most | Message |
|---|---|---|---|
| Statements run. Those in a loop count at every turn | `steps` | 20000 | This song runs too many steps. Is a loop too long? |
| Notes and drum hits that sound | `events` | 20000 | This song has too many notes |
| Length in seconds | `seconds` | 900 | This song is longer than 15 minutes |
| Steps of riffs that are played, rests, holds and each `[ ]` included, plus the notes in them | `cells` | 400000 | This song has too many notes and rests |
| Numbers, variables, operators and functions worked out | `math` | 1000000 | This song has too much to work out. Is a loop too long? |
| Characters in one step of a riff, without spaces | `token` | 1000 | This note is too long |
| `[` inside each other in a riff | `nest` | 200 | Too many “[” are nested inside each other here |
| Blocks, `else if`, brackets and signs inside each other, with the number in the middle | `nest` | 200 | Too many things are nested inside each other here |
| Blocks that run inside each other, those of definitions included, and the song itself | `depth` | 500 | Too many things are nested inside each other here |
| Terms of one sum | `depth` | 500 | This sum is too long. Split it with “let” |
| Definitions that use each other | `calls` | 40 | “f” keeps calling itself |
| From one end of a `for` to the other | `loop` | 500 | This loop is too long |

The options of an instrument and the `vol` of `play` must be below 1e30, and above -1e30.

## Errors

A song with a mistake is refused, and the first one is reported with its line. Mistakes in the text are found before the song runs, so they come first even if they are further down. The line is that of the statement, or that of the note for a mistake in one note.

The words of a message may change at any time. Each row has a song that gives the message.

| Song | Message |
|---|---|
| `strum one` | The language version is a whole number, like “strum 1” |
| `strum 2` | This song needs a newer version of the game (Strum 2) |
| `bpm 120 strum 1` | The language version goes at the very top of the song |
| `* 2` | I didn't expect “*” here |
| `tempo 120` | Unknown command “tempo” |
| `repeat 2 {` | A “{” is never closed |
| `repeat 2 bpm 120` | Expected “{” after repeat |
| `inst = guitar` | Expected a name |
| `title First` | Expected the title in double quotes |
| `bpm` | “bpm” needs a number, like “bpm 120” |
| `inst g = violin` | Unknown instrument “violin”. Try guitar, clean, bass, saw, square, pad, organ, bell, drums |
| `riff a { 1 }` | Expected “on” and an instrument name |
| `key H minor` | Expected a key such as E or F# |
| `key E sad` | Unknown scale “sad”. Try major, minor, dorian, phrygian, lydian, mixolydian, harmonic, locrian, melodic, pentatonic, major pentatonic, blues, aeolian, ionian, natural minor, harmonic minor, melodic minor, minor pentatonic |
| `section "s" { ease 2 }` | Expected “in” or “out”, as in: ease in 2 |
| `for i = 1..4 { }` | Expected “in”, as in: for i in 1..4 |
| `inst g = guitar riff a on g { 1 2` | These notes are never closed with “}” |
| `inst g = guitar riff a on g { }` | There are no notes here |
| `inst g = guitar riff a on g { 0 }` | I can't read the note “0” |
| `inst g = guitar riff a on g { [1 2 }` | A “[” is never closed |
| `inst g = guitar riff a on g { 1 2] }` | This “]” has no matching “[” |
| `inst g = guitar riff a on g { [1 \| 2] }` | Close “]” before the bar line |
| `inst g = guitar riff a on g { [ ] }` | Empty “[ ]” |
| `bpm 120` | Add at least one section, so there is something to play |
| `section "s" { bpm 90 }` | “bpm” belongs outside a section |
| `play a` | “play” belongs inside a section |
| `color "red"` | A color looks like "#a3122f" |
| `bpm 20` | bpm must be from 40 to 300, not 20 |
| `inst g = guitar vol abs()` | “vol” is not a number the game can use |
| `riff a on g { 1 }` | There is no instrument called “g” |
| `section "s" { play a }` | There is no riff called “a” |
| `inst g = guitar section "s" { play g }` | “g” is an instrument, not a riff. Write a riff on g first |
| `inst g = guitar riff a on g { 1 } section "s" { play g }` | “g” is an instrument, not a riff. Try “play a” |
| `inst g = guitar riff a on g { 1 } section "s" { play a chart b }` | There is no instrument called “b” |
| `inst g = guitar riff a on g { 1 } section "s" { play a chart a }` | “a” is a riff, not an instrument. Try “chart g” |
| `inst g = guitar inst b = bass riff a on g { 1 } section "s" { play a chart b }` | The chart follows “b”, but it doesn't play in “s” |
| `inst g = guitar riff a on g { 1 } section "s" { play a chart { 6 } }` | A chart uses lanes 1 to 5 |
| `section "s" { }` | Section “s” has nothing to play |
| `inst g = guitar riff a on g { k } section "s" { play a }` | “k” is a drum hit, but “g” is a guitar |
| `inst k = drums riff a on k { 1 } section "s" { play a }` | “1” is a note, but “k” is a drum kit. Use k s h o x r t f |
| `inst g = guitar riff a on g { 1 } section "s" { play a oct 9 }` | This note is too high or too low to play |
| `let a = b` | Unknown variable “b” |
| `let a = sin(1)` | Unknown function “sin”. Try rand, pick, min, max, abs, floor |
| `verse(1)` | Nothing called “verse” is defined |
| `def verse(n) { } verse()` | “verse” takes 1 value(s), not 0 |
| `let a = 9007199254740992 for i in a..a { }` | The numbers of this loop are too big to count with |

[Limits](#limits) have messages of their own. A program gets the message and the line from a [StrumError](../README.md#strumerror).
