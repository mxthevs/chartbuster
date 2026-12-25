<!-- Written by "pnpm generate" from strum-lang/src/guide.js, so change that instead. -->

# Strum Lang, a song language

A Strum Lang file (.strum) describes a song and its rhythm game chart. Easy and Medium use three lanes, Hard and Expert use five. For a busy Expert part, use 16th notes such as [5 6] and a wide range of pitches.

## Set up the song
- `strum 1`: The version of the language. It comes first; only comments may stand above it. A song without it is version 1.
- `title "Name"   artist "You"`: Shown on the poster.
- `bpm 128   beats 4   swing 0.3`: Speed, beats per bar, shuffle (0 to 0.5).
- `key E minor`: Seven-note scales: major (or ionian), minor (natural minor, or aeolian), harmonic minor, melodic minor, dorian, phrygian, lydian, mixolydian, locrian. Shorter ones: minor pentatonic, major pentatonic (5 notes, so 6 is the next 1 up) and blues (6 notes). bpm and key can change between sections.
- `color "#a3122f"   seed 7`: Poster and stage colour. The seed fixes every random choice.
- `inst gtr = guitar drive 0.7`: Kinds: guitar, clean, bass, saw, square, pad, organ, bell, drums. Options: vol, pan, drive, tone, verb (0 to 1; pan -1 to 1).

## Write riffs
- `riff main on gtr { 1 . 3 4 | 5 ~ ~ . }`: Each bar is split evenly between its steps. A | or a new line starts the next bar, so keep a bar on one line. Numbers are notes of the key.
- `.   ~   [1 3]   1*4`: Rest, hold the last note, squeeze several notes into one step (played in turn, not as a chord), repeat a step.
- `1'   1,   #4   b7   E2`: Octave up, octave down, sharp, flat, exact pitch.
- `1p   1c   1m   1!   1+5`: Power chord, full chord, palm mute, accent, notes together. They combine: 1pm!
- `1+3+4   1+2+4   1+2+5`: Chords in short scales: 1c only makes an ordinary chord in seven-note scales. Spell it out instead: 1+3+4 in major pentatonic, 1+2+4 in minor pentatonic, 1+2+5 in blues.
- `1+5`: Power chords in locrian: 1p always adds a perfect fifth, which clashes with the flat fifth of the scale. 1+5 stays in the scale.
- `1?   1/3/5`: Play it half of the time. Pick one at random.
- `riff beat on kit { k h s h  k+h h s o }`: Drums: k kick, s snare, h hat, o open hat, x crash, r ride, t tom, f floor tom.
- `gen solo on gtr bars 4 steps 16 density 0.7 low 5 high 14`: Writes a riff for you. Also: leap (biggest jump), hold (0 to 1), seed.

## Arrange
- `section "Verse" x2 { play main  play beat }`: Everything in a section plays together. Short parts loop to fill it. Set a length with: section "Verse" bars 8
- `bpm 84   section "Rise" bars 4 to 170 { }`: Glides the tempo from 84 to 170 across the section, so a fast part does not start out of nowhere. The song stays at 170 after it. Works for slowing down too.
- `play main, main up 3, main x2 oct 1`: Commas play parts in turn. Also: vol 0.6, fast 2, slow 2, rev. Play takes riff names, not instrument names.

## Make it playable
- `chart gtr density 0.8`: Builds the note chart from an instrument. Leave it out to follow the lead part. "chart none" gives the player a break.
- `chart { 1 . 2 . | 1+3 ~ ~ . }`: Write the chart yourself. The numbers are lanes here, 1 to 5. Easy and Medium fold them into three.
- `ease in 2   ease out 2`: Builds the note chart up over the first 2 bars of the section, or winds it down over the last 2. The music does not change. Handy where a calm part meets a busy one.
- `star 3..4`: Makes bars 3 to 4 of the section a star phrase.

## Program it
- `let n = 3   repeat 4 { }   for i in 1..4 { }`: Variables and loops.
- `if i % 2 == 0 { } else { }`: Choices. Operators: + - * / % == != < > <= >= && || !
- `def drop(n) { section "Drop" { play main up n } }`: Define a block, then run it with drop(2).
- `rand(1, 5)   pick(1, 4, 5)`: Seeded random numbers. Also: min, max, abs, floor.
- `// a comment`: Ignored.

## Example

```strum
strum 1
// Music: Ludwig van Beethoven, from the Ninth Symphony, 1824 (public domain).
// This punk arrangement was written for Chartbuster.
title  "Ode to Joy"
artist "Ludwig van Beethoven"
bpm    96
key    D major
color  "#1f6f4a"

inst gtr   = guitar drive 0.7 tone 0.6 vol 0.75
inst lead  = guitar drive 0.65 tone 0.75 vol 1 verb 0.35 pan -0.1
inst twin  = guitar drive 0.65 tone 0.7 vol 0.65 verb 0.35 pan 0.4
inst organ = organ vol 0.6 verb 0.6
inst choir = pad vol 0.6 verb 0.8
inst low   = bass vol 0.9
inst kit   = drums vol 0.85

// ---------- the tune, one step a beat ----------
riff joy on lead {
  3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3 [~ 2] 2 ~
  3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2 [~ 1] 1 ~
}
riff spark on lead { // the 3 at the end comes in a beat early, as Beethoven wrote it
  2 2 3 1 | 2 [3 4] 3 1 | 2 [3 4] 3 2 | 1 2 5, 3
  ~ 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2 [~ 1] 1 ~
}
riff joytwin on twin { // a third above
  5 5 6 7 | 7 6 5 4 | 3 3 4 5 | 5 [~ 4] 4 ~
  5 5 6 7 | 7 6 5 4 | 3 3 4 5 | 4 [~ 3] 3 ~
}
riff sparktwin on twin {
  4 4 5 3 | 4 [5 6] 5 3 | 4 [5 6] 5 4 | 3 4 7, 5
  ~ 5 6 7 | 7 6 5 4 | 3 3 4 5 | 4 [~ 3] 3 ~
}
riff hymn on organ {
  3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3 [~ 2] 2 ~
  3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2 [~ 1] 1 ~
}
riff hymnsky on choir { 1c ~ | 5,c ~ | 6,c ~ | 5,c ~ | 1c ~ | 5,c ~ | 6,c ~ | 5,c 1c }
riff hymnlow on low   { 1 ~ | 5, ~ | 6, ~ | 5, ~ | 1 ~ | 5, ~ | 6, ~ | 5, 1 }

// ---------- variations: the tune still lands on every beat ----------
riff skip on lead {
  3 1 3 1   4 2 5 3
  5 3 4 2   3 1 2 7,
  1 5, 1 5,  2 1 3 2
  3 1 2 7,  2 5, 6, 7,
  3 1 3 1   4 2 5 3
  5 3 4 2   3 1 2 7,
  1 5, 1 5,  2 1 3 2
  2 1 7, 2  1 ~ ~ .
}
riff sprint on lead {
  2 7, 2 5,  3 1 1 5,
  2 7, 3 4   3 1 1 5,
  2 7, 3 4   3 1 2 7,
  1 5, 2 6,  5, 6, 7, 3
  ~ [3 4] 3 1       4 [4 5] 5 [6 5]
  5 [5 4] 4 [3 2]   3 [3 2] 2 [1 7,]
  1 [1 2] 1 [7, 1]  2 [2 3] 3 [4 5]
  2 [3 2] [1 7,] 2  1 ~ ~ .
}

// ---------- the band ----------
riff punk on gtr {
  1p! 1p 1p 1p  1p 1p 1p 1p | 5,p! 5,p 5,p 5,p  5,p 5,p 5,p 5,p
  6,p! 6,p 6,p 6,p  6,p 6,p 6,p 6,p | 5,p! 5,p 5,p 5,p  5,p 5,p 5,p 5,p
  1p! 1p 1p 1p  1p 1p 1p 1p | 5,p! 5,p 5,p 5,p  5,p 5,p 5,p 5,p
  6,p! 6,p 6,p 6,p  6,p 6,p 6,p 6,p | 5,p! 5,p 5,p 5,p  1p! ~ 1p 1p
}
riff push on gtr {
  5,p! ~ 5,p 5,p  1p! ~ 1p 1p | 5,p! ~ 5,p 5,p  1p! ~ 1p 1p
  5,p! ~ 5,p 5,p  3p! ~ 3p 3p | 6,p! ~ 6,p 6,p  5,p! ~ 5,p 5,p
  1p! 1p 1p 1p  1p 1p 1p 1p | 5,p! 5,p 5,p 5,p  5,p 5,p 5,p 5,p
  6,p! 6,p 6,p 6,p  6,p 6,p 6,p 6,p | 5,p! 5,p 5,p 5,p  1p! ~ 1p 1p
}
riff punklow on low { 1*8 | 5,*8 | 6,*8 | 5,*8 | 1*8 | 5,*8 | 6,*8 | 5,*4 1*4 }
riff pushlow on low { 5,*4 1*4 | 5,*4 1*4 | 5,*4 3*4 | 6,*4 5,*4 | 1*8 | 5,*8 | 6,*8 | 5,*4 1*4 }
riff fast on kit { k+h s+h k+h s+h  k+h s+h k+h s+h }
riff ring on kit { k+x o s+o o  k+o k+o s+o o }
riff fill on kit { k+h s+h k+h s+h  [s s] [s s] [t t] [f f] }
riff clicks on kit { h . h . | h h [s s] [s s] }
riff end on gtr { 1p! . 1p! . | 1p! ~ ~ ~ }
riff endlead on lead { 1' . 5 . | 1' ~ ~ ~ }
riff endlow on low { 1 . 1 . | 1 ~ ~ ~ }
riff endkit on kit { k+x . k+x . | k+x . . . }

// ---------- the song ----------
section "A Quiet Hymn" {
  play hymn
  play hymnsky
  play hymnlow vol 0.6
  chart organ
}
bpm 168
section "Count It In" {
  play clicks
  chart none
}
section "Joy" {
  play joy oct 1
  play punk
  play punklow
  play fast x7, fill
  chart lead
}
section "Spark" {
  play spark oct 1
  play push
  play pushlow
  play ring x7, fill
  chart lead
  star 5..8
}
section "Chartbusters" {
  play punk, push
  play joy oct 1 vol 0.6, spark oct 1 vol 0.6
  play punklow, pushlow
  play fast x15, fill
  chart gtr
  star 9..12
}
section "Skipping" {
  play skip oct 1
  play punk vol 0.7
  play punklow
  play fast x7, fill
  chart lead
  star 1..2
}
section "Sprint" {
  play sprint oct 1
  play push vol 0.7
  play pushlow
  play fast x7, fill
  chart lead
}
key E major
section "Everybody Sing" {
  play joy oct 1, spark oct 1
  play joytwin oct 1, sparktwin oct 1
  play punk, push
  play punklow, pushlow
  play hymnsky vol 0.7
  play ring x15, fill
  chart lead
  star 9..12
}
section "One More Time" {
  play skip oct 1, sprint oct 1
  play punk vol 0.7, push vol 0.7
  play punklow, pushlow
  play ring x15, fill
  chart lead
  star 5..8
}
section "Amen" {
  play end
  play endlead oct 1
  play endlow
  play endkit
  chart gtr
}
```
