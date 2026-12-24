// @ts-check
// The songs in SETLIST are licensed under CC BY 4.0, with credits in SONGS.md.
// The rest of this file is code, under the MIT license.
// Built-in setlist (written in Strum) and the "roll a song" writer, which also outputs Strum.
import { Strum } from '../strum/strum.js';

export const SETLIST = [
  {
    id: 'gravel-crown',
    art: 0,
    src: `strum 1
title  "Gravel Crown"
artist "The Loading Docks"
bpm    122
key    E minor
color  "#a3122f"

inst gtr  = guitar drive 0.7
inst lead = guitar drive 0.85 vol 0.8 verb 0.4
inst low  = bass
inst kit  = drums

// 8 steps a bar. p = power chord, m = palm mute
riff main on gtr {
  1p! . 1m [1m 1m]  3p . 4p 3p
  1p! . 1m [1m 1m]  7,p . 1p [3 4]
  1p! . 1m [1m 1m]  3p . 4p 5p
  5p! ~ [5 4] 3  [4 3] 1 7, .
}
riff mainlow on low {
  1 . 1 1  3 . 4 .  | 1 . 1 1  7, . 1 .
  1 . 1 1  3 . 4 .  | 5 ~ 4 .  3 ~ 1 .
}
riff big on gtr {
  6p! ~ ~ ~  . [6 7] 1' [7 6]
  3p! ~ ~ ~  . [3 4] 5 [4 3]
  7p! ~ ~ .  7p [7m 7m] 7p .
  1p! ~ ~ ~  ~ [3 4] [5 4] 3
}
riff biglow on low { 6,*8 | 3*8 | 7,*8 | 1*8 }

riff hook on lead {
  5 . [5 6] [5 4]  3 [4 3] 1 .
  3 ~ [4 5] 4  5 ~ ~ [6 7]
  8 . [8 7] [5 4]  3 [4 3] 1 .
  [7 8] 7 5 [4 5]  [4 3] 1 7, 1
}

// 16 steps a bar: Expert plays all of it, easier levels keep the strong beats
riff burn on lead {
  1 3 4 5   4 3 1 .   3 4 5 7   5 4 3 .
  8 7 5 4   5 7 5 4   3 4 3 1   3 ~ ~ .
  5 7 8 7   5 4 5 7   8 3' 8 7  5 7 5 4
  3 4 5 4   3 1 3 4   5 ~ ~ ~   8 ~ ~ .
}

riff rock on kit { k+h h s+h h  k+h k+h s+h h }
riff open on kit { k+x o s+o o  k+o k+o s+o o }
riff fill on kit { k+h h s+h h  [s s] [t t] [t f] [f f] }

riff last on gtr { 1p! ~ ~ ~ ~ ~ ~ ~ }
riff lastlow on low { 1 ~ ~ ~ ~ ~ ~ ~ }
riff crash on kit { k+x . . . . . . . }

section "Count it off" {
  play main
  play mainlow vol 0.6
}
section "Verse" x2 {
  play main
  play mainlow
  play rock x3, fill
  star 3..4
}
section "Chorus" x2 {
  play big
  play biglow
  play open x3, fill
  chart gtr
}
section "Hook" x2 {
  play main vol 0.6
  play hook oct 1
  play mainlow
  play rock x3, fill
  chart lead
  star 1..2
}
section "Burn" x2 {
  play burn oct 1
  play main vol 0.45
  play mainlow
  play rock x3, fill
  chart lead
  star 1..2
}
section "Last chorus" x2 {
  play big
  play hook oct 1 vol 0.6
  play biglow
  play open x3, fill
  chart gtr
  star 5..8
}
section "Ring out" {
  play last
  play lastlow
  play crash
}
`,
  },

  {
    id: 'last-tram-shuffle',
    art: 1,
    src: `strum 1
title  "Last Tram Shuffle"
artist "Marguerite & the Fares"
bpm    116
key    A mixolydian
swing  0.5
color  "#0f5c8a"

inst gtr  = clean drive 0.35 tone 0.7
inst low  = bass
inst keys = organ vol 0.45 pan -0.3
inst kit  = drums

riff boogie on gtr {
  1+5 1+5 1+6 1+5  [1+b7 1+6] 1+5 1+6 1+3
}
riff walk on low { 1 1 3 3  5 5 6 5 }
riff stab on keys { . 1c . .  . 1c 1c . }
riff shuf on kit { k+r . s+r r  k+r k s+r r }

riff call on gtr {
  8 . [8 7] 5  [6 5] 3 5 .
  [5 3] 1 . .  [3 4] 5 [6 7] 5
  8 . [8 7] 5  [6 5] 3 [5 6] 7
  8 ~ ~ ~  5+8 ~ [6 5] 3
}
riff turn on gtr { [8 7] 6 [7 6] 5  [6 5] 4 [3 2] 1 | 5+9 ~ ~ .  5+9 . 5+9 . }

// With swing on, [8 7] 5 comes out as an even triplet
riff break on gtr {
  [1 3] 5 [6 5] 3   [5 6] 8 [6 5] 3
  [8 7] 6 [7 6] 5   [6 5] 3 1 .
  [5 6] 8 [2' 8] 6  [8 6] 5 [6 5] 3
  [5 3] 1 [3 5] 6   8 ~ ~ .
}

riff home on gtr { 1+5+8 ~ ~ ~ }
riff homelow on low { 1 ~ ~ ~ }
riff homekit on kit { k+x . . . }

section "Twelve bars" {
  play boogie x4, boogie up 3 x2, boogie x2, boogie up 4, boogie up 3, turn
  play walk x4,   walk up 3 x2,   walk x2,   walk up 4,   walk up 3,   walk, walk up 4
  play shuf
  star 5..6
}
section "Call" x2 {
  play call
  play walk
  play stab
  play shuf
  chart gtr
  star 3..4
}
section "Break" x2 {
  play break
  play walk
  play stab
  play shuf
  chart gtr
  star 1..2
}
section "Twelve more" {
  play boogie x4, boogie up 3 x2, boogie x2, boogie up 4, boogie up 3, turn
  play walk x4,   walk up 3 x2,   walk x2,   walk up 4,   walk up 3,   walk, walk up 4
  play stab x4,   stab up 3 x2,   stab x2,   stab up 4,   stab up 3,   stab, stab up 4
  play shuf
  star 9..10
}
section "Doors closing" {
  play call, turn
  play walk x4, walk, walk up 4
  play shuf
}
section "Home" {
  play home
  play homelow
  play homekit
}
`,
  },

  {
    id: 'paper-comet',
    art: 2,
    src: `strum 1
title  "Paper Comet"
artist "Second Hand Summer"
bpm    164
key    D major
color  "#b8430b"

inst gtr  = guitar drive 0.55
inst lead = square vol 0.5 verb 0.4
inst low  = bass
inst air  = pad vol 0.4 verb 0.7
inst kit  = drums

// Four chords: 1 5 6 4
riff chug on gtr {
  1p! 1pm 3 1pm    5 1pm 3 2
  5,p! 5,m 7, 5,m  2 5,m 7, 2
  6,p! 6,m 1 6,m   3 6,m 1 3
  4,p! 4,m 6, 4,m  1 6, 5,p 7,
}
riff wide on gtr {
  1p! ~ ~ ~   3 5 [6 5] 3
  5,p! ~ ~ ~  2 3 [5 3] 2
  6,p! ~ ~ ~  1 3 [5 3] 1
  4,p! ~ ~ .  4,p 6, 5,p 7,
}
riff roots on low { 1*8 | 5,*8 | 6,*8 | 4,*8 }
riff sky on air { 1c ~ | 5,c ~ | 6,c ~ | 4,c ~ }
riff tune on lead {
  5 . [5 6] 8  [6 5] 3 2 3
  2 . 2 3  [5 3] 2 ~ .
  1 . [1 2] 3  5 6 [8 6] 5
  6 ~ [6 5] 4  3 2 1 2
}
riff tail on lead {
  1 3 5 8     [7 8] 7 5 3
  2 5 7 2'    [1' 2'] 8 7 5
  1 3 6 8     [3' 2'] 8 6 5
  4 6 [8 6] 5  [5 6] [5 4] 3 2
}
riff fast on kit { k+h s+h k+h s+h k+h [k s+h] k+h s+h }
riff half on kit { k+x o . o  s+o o k o }
riff roll on kit { s*8 | [s s]*4 [t t]*2 [f f]*2 }

riff end on gtr { 1p! ~ ~ ~ }
riff endlow on low { 1 ~ ~ ~ }
riff endkit on kit { k+x . . . }

section "Intro" {
  play tune oct 1
  play sky
}
section "Verse" x2 {
  play chug
  play roots
  play fast
  chart gtr
  star 3..4
}
section "Lift" bars 4 {
  play sky
  play tune oct 1
  play roots slow 1
  play half x2, roll
  chart lead
}
for lap in 1..2 {
  section "Chorus" x2 {
    play wide
    play roots
    play sky
    play tune oct 1 vol 0.7
    if lap == 1 { play half } else { play fast }
    chart gtr
    star 1..2
  }
  if lap == 1 {
    section "Tune" {
      play tune oct 1
      play chug vol 0.6
      play roots
      play fast
      chart lead
    }
  }
}
section "Comet tail" x2 {
  play tail oct 1
  play chug vol 0.5
  play roots
  play fast
  chart lead
  star 3..4
}
section "Landing" {
  play end
  play endlow
  play endkit
}
`,
  },

  {
    id: 'iron-weather',
    art: 0,
    src: `strum 1
// This one is mostly generated. Change the seed and
// every riff, solo and fill comes out different.
title  "Iron Weather"
artist "Seed No. 11"
seed   11
bpm    148
key    E phrygian
color  "#1d5b4f"

inst gtr  = guitar drive 0.95 tone 0.45
inst lead = guitar drive 0.9 vol 0.75 verb 0.5
inst low  = bass drive 0.4
inst kit  = drums

gen storm on gtr bars 2 steps 16 density 0.6 low 1 high 5 hold 0.1
gen solo  on lead bars 4 steps 16 density 0.8 low 5 high 14 leap 3
gen cry   on lead bars 4 steps 8 density 0.55 low 5 high 12 hold 0.9

riff chug on gtr { 1pm*2 1p! 1pm*3 2p! 1pm*2 4p! 1pm*2 3p! . 1pm*2 }
riff pedal on low { 1*16 }
riff slab on gtr { 1p! ~ ~ ~ 2p! ~ . 1pm | 4p! ~ ~ ~ 2p! ~ 1p . }
riff slablow on low { 1*4 2*4 | 4*4 2*2 1*2 }
riff kicks on kit { k+x k k+h k s+h k k+h k  k+h k k+h k s+h k k+h k/s/t }
riff stomp on kit { k+o . h k  s+o . k h }

riff after on gtr { 1p! ~ ~ ~ }
riff afterlow on low { 1 ~ ~ ~ }
riff afterkit on kit { k+x . . . }

def verse(n) {
  section "Verse" x2 {
    play chug x2, chug up n, chug
    play pedal x2, pedal up n, pedal
    play kicks
    chart gtr
    star 3..4
  }
}
def slam(n) {
  section "Slam" x2 {
    play slab, slab up n
    play slablow, slablow up n
    play stomp
    chart gtr
  }
}

section "Clouds" x2 { play storm }
section "Storm" x2 {
  play storm
  play pedal
  play kicks
  star 1..2
}
verse(1)
slam(rand(1, 2))
section "Solo" x2 {
  play solo
  play chug vol 0.5
  play pedal
  play kicks
  chart lead density 0.9
  star 1..2
}
section "Eye" {
  play cry
  play slab vol 0.5
  play slablow
  play stomp
  chart lead
}
verse(pick(1, 3))
slam(2)
section "After" {
  play after
  play afterlow
  play afterkit
}
`,
  },

  {
    id: 'layali-al-qamar',
    art: 3,
    src: `strum 1
title "Layali Al Qamar"
artist "The Desert Roses"

bpm 108
beats 4
swing 0.38
key D harmonic
color "#a83246"
seed 27

inst oud = clean tone 0.65 vol 0.85 verb 0.55
inst lead = guitar drive 0.25 tone 0.8 vol 0.9 verb 0.65
inst strings = pad vol 0.65 verb 0.85
inst bass = bass vol 0.8 tone 0.65
inst bells = bell vol 0.55 verb 0.8
inst kit = drums vol 0.85

riff oudmain on oud {
  1 . 3 4  5 . 4 3 | 2 . 4 5  6 . 5 4 |
  3 . 5 6  7 . 6 5 | 4 . 3 2  1 ~ ~ .
}

riff oudanswer on oud {
  5 . 6 5  4 . 3 2 | 3 . 4 5  6 ~ 5 . |
  7 . 6 5  4 . 3 2 | 2 . 3 4  1 ~ ~ .
}

riff bassline on bass {
  1 . 1 .  5 . 5 . | 6 . 6 .  3 . 3 . |
  4 . 4 .  1 . 1 . | 5 . 5 .  1 ~ ~ .
}

riff stringsbed on strings {
  1c ~ ~ ~  6,c ~ ~ ~ |
  4c ~ ~ ~  5c ~ ~ ~
}

riff melody on lead {
  5 . 6 5  4 3 2 . | 3 . 4 5  6 ~ 5 . |
  7 . 1' 7  6 5 4 . | 5 . 4 3  2 ~ 1 . |
  5 . 6 1'  7 6 5 . | 4 . 5 6  5 ~ 4 . |
  3 . 4 5  6 5 4 3 | 2 . 3 4  1 ~ ~ .
}

riff ornament on bells {
  . 5' . 6'  . 5' 4' . |
  . 3' . 4'  . 5' 6' .
}

riff darbuka on kit {
  k+h h s+h h  k+h h s+h o |
  k+h h s+h h  k+h [t t] s+h o
}

riff darbukafill on kit {
  k+h h s+h h  [t t] [t t] [f f] [t f]
}

riff climax on lead {
  5 . 6 1'  7 6 5 4 | 6 . 7 2'  1' 7 6 5 |
  4 . 5 6  1' 7 6 5 | 7 . 1' 2'  3' 2' 1' 7 |
  5 . 6 1'  7 6 5 4 | 6 . 7 2'  1' 7 6 5 |
  4 . 3 2  1 ~ ~ ~ | 1' ~ 7 6  5 ~ ~ .
}

// 16 steps a bar. Expert plays all of it, easier levels keep the strong beats
riff moonfire on lead {
  1 2 3 4     5 4 3 2     5 6 7 1'    7 6 5 .
  6 5 6 7     1' 7 6 5    3 4 5 6     5 4 3 .
  4 5 6 1'    7 6 5 4     1' 7 1' 2'  1' 7 6 5
  5 6 7 2'    1' 7 6 5    1'! ~ ~ ~   . 5 6 7
  1' 5 1' 5   2' 5 2' 5   3' 5 3' 5   2' 1' 7 5
  6 1' 3' 1'  6 1' 2' 1'  3 6 1' 6    5 4 3 2
  4 6 1' 2'   4' 3' 2' 1' 3' 2' 1' 7  1' 7 6 5
  5 6 7 1'    2' 3' 2' 7  1'! ~ ~ ~   ~ ~ ~ .
}

riff finalchord on oud {
  1c ~ ~ ~ ~ ~ ~ ~
}

riff finalbass on bass {
  1 ~ ~ ~ ~ ~ ~ ~
}

section "Desert at Dusk" bars 4 {
  play stringsbed
  play ornament vol 0.5
  play bassline vol 0.5
  chart none
}

section "Oud Introduction" x2 {
  play oudmain
  play stringsbed
  play bassline vol 0.6
  play darbuka vol 0.55
  chart oud density 0.7
}

section "The First Dance" x2 {
  play oudmain
  play oudanswer
  play bassline
  play stringsbed
  play darbuka x3, darbukafill x2
  star 5..8
}

section "Layali" x2 {
  play melody
  play oudmain vol 0.55
  play bassline
  play stringsbed
  play darbuka x3, darbukafill x2
  play ornament
  chart lead density 0.8
  star 1..4
}

section "Moonlight Interlude" bars 4 {
  play oudanswer
  play stringsbed
  play ornament
  play bassline vol 0.45
  chart none
}

section "The Grand Dance" x2 {
  play climax
  play oudmain vol 0.65
  play bassline
  play stringsbed vol 0.85
  play darbuka x3, darbukafill x2
  play ornament
  chart lead density 0.9
  star 5..8
}

swing 0  // straight time, so the fast notes run evenly
section "Moonfire Solo" {
  play moonfire
  play oudmain vol 0.45
  play bassline
  play stringsbed vol 0.7
  play darbuka x3, darbukafill x2
  chart lead
  star 5..6
}
swing 0.38

section "Final Layali" x2 {
  play climax
  play melody oct 1 vol 0.65
  play bassline
  play stringsbed
  play darbuka x3, darbukafill x2
  play oudanswer
  chart lead density 1
  star 1..8
}

section "The Last Moon" bars 4 {
  play oudanswer slow 2
  play stringsbed
  play ornament
  play finalbass
  chart none
}

section "Eternal Night" {
  play finalchord
  play finalbass
  play stringsbed
  chart none
}
`,
  },

  {
    id: 'ode-to-joy',
    art: 1,
    src: `strum 1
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
`,
  },

  {
    id: 'mountain-king',
    art: 2,
    src: `strum 1
// Music: Edvard Grieg, from Peer Gynt, 1875 (public domain).
// This metal arrangement was written for Chartbuster. The plan is Grieg's: one tune, three times over,
// faster and louder until the mountain comes down. The crashes at the end are arranged freely.
title  "In the Hall of the Mountain King"
artist "Edvard Grieg"
bpm    108
key    B minor
color  "#3d4a7a"

inst pluck = clean tone 0.55 vol 1 verb 0.45
inst gtr   = guitar drive 0.8 tone 0.5 vol 0.75
inst lead  = guitar drive 0.75 tone 0.7 vol 1 verb 0.4 pan -0.15
inst twin  = guitar drive 0.75 tone 0.65 vol 0.65 verb 0.4 pan 0.4
inst horn  = saw tone 0.3 vol 0.55 verb 0.7
inst choir = pad vol 0.65 verb 0.8
inst star  = bell vol 0.5 verb 0.8
inst low   = bass vol 0.9
inst kit   = drums vol 0.85

// ---------- the tune ----------
riff creep on pluck {
  1 2 3 4  5 3 5 ~
  #4 2 #4 ~  4 b2 4 ~
  1 2 3 4  5 3 5 1'
  7 5 3 5  7 ~ ~ .
}
riff answer on pluck { // the same tune, five notes higher
  5 #6 #7 1'  2' #7 2' ~
  3' #7 3' ~  2' #7 2' ~
  5 #6 #7 1'  2' #7 2' ~
  3' #7 3' ~  2' ~ ~ .
}
riff march on gtr {
  1 2 3 4  5 3 5 [5 5]
  #4 2 #4 [#4 #4]  4 b2 4 [4 4]
  1 2 3 4  5 3 5 1'
  7 5 3 5  7 [7 7] 7 .
}
riff marchup on gtr {
  5 #6 #7 1'  2' #7 2' [2' 2']
  3' #7 3' [3' 3']  2' #7 2' [2' 2']
  5 #6 #7 1'  2' #7 2' [2' 2']
  3' #7 3' [3' 3']  2' [2' 2'] 2' .
}
riff hunt on lead {
  1 2 3 4  5 3 5 [5 5]
  #4 2 #4 [#4 #4]  4 b2 4 [4 4]
  1 2 3 4  5 3 5 1'
  7 5 3 5  7 [7 5] 7 .
}
riff huntup on lead {
  5 #6 #7 1'  2' #7 2' [2' 1']
  3' #7 3' [3' 2']  2' #7 2' [2' 1']
  5 #6 #7 1'  2' #7 2' [2' 1']
  3' #7 3' [3' 2']  2' [1' #7] 2' .
}
riff pack on twin { // the hunters, an octave below
  1, 2, 3, 4,  5, 3, 5, 5,
  #4, 2, #4, #4,  4, b2, 4, 4,
  1, 2, 3, 4,  5, 3, 5, 1
  7, 5, 3, 5,  7, 7, 7, .
}
riff packup on twin {
  5, #6, #7, 1  2 #7, 2 2
  3 #7, 3 3  2 #7, 2 2
  5, #6, #7, 1  2 #7, 2 2
  3 #7, 3 3  2 2 2 .
}

// ---------- the hall ----------
riff steps on low { 1 . 5, .  1 . 5, . | 2 . 2 .  b2 . b2 . | 1 . 5, .  1 . 5, . | 3 . 3 .  7, . . . }
riff stepsup on low { 5, . 2 .  5, . 2 . | 5, . 2 .  5, . 2 . | 5, . 2 .  5, . 2 . | 5, . 2 .  5, . . . }
riff chug on gtr {
  1p! 1m 1m 1p  1m 1m 1p 1m | 2p! 2m 2m 2p  b2p! b2m b2m b2p
  1p! 1m 1m 1p  1m 1m 1p 1m | 3p! 3m 3m 3p  7,p! 7,m 7,p .
}
riff chugup on gtr {
  5,p! 5,m 5,m 5,p  5,m 5,m 5,p 5,m | 5,p! 5,m 5,m 5,p  5,m 5,m 5,p 5,m
  5,p! 5,m 5,m 5,p  5,m 5,m 5,p 5,m | 5,p! 5,m 5,m 5,p  5,p! 5,m 5,p .
}
riff run on low { 1*8 | 2*4 b2*4 | 1*8 | 3*4 7,*4 }
riff runup on low { 5,*8 | 5,*8 | 5,*8 | 5,*8 }
riff fog on choir { 1c ~ | 2+#4+#6 b2+4+b6 | 1c ~ | 3c 7,c }
riff fogup on choir { 5,+#7,+2 ~ | 5,+#7,+3 5,+#7,+2 | 5,+#7,+2 ~ | 5,+#7,+3 5,+#7,+2 }
riff eyes on star { . . 1' .  . . 5 . | . . #4 .  . . 4 . | . . 1' .  . . 5 . | . . 3' .  . . 7 . }
riff eyesup on star { . . 2' .  . . #7 . | . . 3' .  . . 2' . | . . 2' .  . . #7 . | . . 3' .  . . 2' . }
riff wail on horn { 1 ~ ~ ~  5 ~ ~ ~ | #4 ~ ~ ~  4 ~ ~ ~ | 1 ~ ~ ~  5 ~ ~ ~ | 7 ~ ~ ~  ~ ~ ~ . }
riff wailup on horn { 5 ~ ~ ~  2' ~ ~ ~ | 3' ~ ~ ~  2' ~ ~ ~ | 5 ~ ~ ~  2' ~ ~ ~ | 3' ~ ~ ~  2' ~ ~ . }

riff tiptoe on kit { h . h .  h . h . | h . h .  h . h h }
riff stomp on kit { k . h .  s . h . | k . h k  s . h h }
riff tramp on kit { k+h h s+h h  k+h k+h s+h h }
riff charge on kit { k+o k s+o k  k+o k s+o k }
riff blast on kit { k+x k s+o k  k+o k s+o k }
riff fill on kit { k+h k s+h k  [s s] [s s] [t t] [f f] }

// ---------- the mountain comes down ----------
riff fall on lead {
  1'! . . .  1 2 3 4 | 5 3 5 1'  1'! . . .
  1'! . . .  1 2 3 4 | 5 3 5 1'  1'! . . .
  5 3 5 1'  5 3 5 1' | #4 2 #4 7  4 b2 4 6
  5 3 5 1'  5 3 5 1' | 7 5 3 5  1' ~ ~ .
}
riff fallgtr on gtr {
  1p! . . .  . . . . | . . . .  1p! . . .
  1p! . . .  . . . . | . . . .  1p! . . .
  1p! 1m 1m 1p  1m 1m 1p 1m | 2p! 2m 2m 2p  b2p! b2m b2m b2p
  1p! 1m 1m 1p  1m 1m 1p 1m | 5,p! 5,m 5,p 5,m  1p! ~ ~ .
}
riff falllow on low {
  1 . . .  . . . . | . . . .  1 . . .
  1 . . .  . . . . | . . . .  1 . . .
  1*8 | 2*4 b2*4 | 1*8 | 5,*4 1 ~ ~ .
}
riff fallkit on kit {
  k+x . . .  . . . . | . . . .  k+x . . .
  k+x . . .  . . . . | . . . .  k+x . . .
  k+x k s+o k  k+o k s+o k | k+x k s+o k  k+x k s+o k
  k+x k s+o k  k+o k s+o k | [s s] [s s] [t t] [f f]  k+x . . .
}
riff last on gtr { 1p! . . .  . . . . | 1p! . . .  . . . . | 1p! ~ ~ ~  ~ ~ ~ ~ }
riff lastlow on low { 1 . . .  . . . . | 1 . . .  . . . . | 1, ~ ~ ~  ~ ~ ~ ~ }
riff lastkit on kit { k+x . . .  . . . . | k+x . . .  [s s] [s s] [t t] [f f] | k+x+f . . .  . . . . }
riff lastsky on choir { . | . | 1c }

// ==================== first time: do not wake them ====================
section "The Gate" to 114 {
  play creep x2
  play steps vol 0.7
  play tiptoe vol 0.6
  chart pluck
}
section "Something Moves" to 121 {
  play answer x2
  play stepsup vol 0.8
  play eyesup
  play tiptoe vol 0.8
  chart pluck
}
section "Eyes in the Dark" to 129 {
  play creep x2
  play steps
  play eyes
  play wail vol 0.7
  play stomp
  chart pluck
  star 5..8
}
// ==================== second time: they are awake ====================
section "The Trolls Wake" to 138 {
  play march x2
  play steps
  play fog vol 0.7
  play tramp x7, fill
  chart gtr
}
section "Torches" to 147 {
  play marchup x2
  play stepsup
  play fogup vol 0.7
  play eyesup
  play tramp x7, fill
  chart gtr
  star 1..4
}
section "The Hall Fills" to 156 {
  play march x2
  play run
  play fog
  play wail
  play charge x7, fill
  chart gtr
}
// ==================== third time: run ====================
section "Run" to 164 {
  play hunt x2 oct 1
  play pack x2 oct 1
  play chug
  play run
  play charge x7, fill
  chart lead
}
section "Faster" to 172 {
  play huntup x2
  play packup x2
  play chugup
  play runup
  play wailup
  play blast x7, fill
  chart lead
  star 1..4
}
section "They Have You" to 178 {
  play hunt x2 oct 1
  play pack x2 oct 1
  play chug
  play run
  play fog
  play blast x7, fill
  chart lead
}
section "The Mountain Falls" {
  play fall oct 1
  play fallgtr
  play falllow
  play fallkit
  chart lead
}
section "Dawn" {
  play last
  play lastlow
  play lastkit
  play lastsky
  chart gtr
}
`,
  },

  // the final boss
  {
    id: 'ember-and-crown',
    art: 4,
    boss: true,
    src: `strum 1
// A hero's journey in twenty-eight scenes. One melody, the oath, runs through all of it:
// a far-off horn, then a chorus, then a duel, then a crown.
title  "The Ember and the Crown"
artist "Vigil of the Ninth Gate"
beats  4
key    D minor
color  "#c93406"
seed   9

inst gtr   = guitar drive 0.8 tone 0.5 vol 0.75
inst lead  = guitar drive 0.75 tone 0.7 vol 1 verb 0.45 pan -0.15
inst twin  = guitar drive 0.75 tone 0.65 vol 0.7 verb 0.45 pan 0.4
inst harp  = clean tone 0.75 vol 1 verb 0.55
inst horn  = saw tone 0.3 vol 0.6 verb 0.7
inst choir = pad vol 0.7 verb 0.8
inst organ = organ vol 0.45 verb 0.6 pan -0.3
inst star  = bell vol 0.7 verb 0.8
inst low   = bass vol 0.9
inst kit   = drums vol 0.85

// ---------- the oath: the melody everything grows from ----------
riff oath on lead {
  1' ~ ~ 7   1' ~ 3' ~
  2' ~ 1' ~  6 ~ ~ ~
  5 ~ 1' ~   3' ~ 2' 1'
  2' ~ ~ ~   7 ~ ~ .
  1' ~ ~ 7   1' ~ 5' ~
  4' ~ 3' ~  1' ~ ~ ~
  3' ~ 2' 1' 6 ~ 4 ~
  5 ~ #7 ~   2' ~ ~ .
}
riff oathhorn on horn {
  1' ~ ~ 7   1' ~ 3' ~
  2' ~ 1' ~  6 ~ ~ ~
  5 ~ 1' ~   3' ~ 2' 1'
  2' ~ ~ ~   7 ~ ~ .
  1' ~ ~ 7   1' ~ 5' ~
  4' ~ 3' ~  1' ~ ~ ~
  3' ~ 2' 1' 6 ~ 4 ~
  5 ~ #7 ~   2' ~ ~ .
}
riff oathstar on star {
  1' ~ ~ 7   1' ~ 3' ~ | 2' ~ 1' ~  6 ~ ~ ~ | 5 ~ 1' ~  3' ~ 2' 1' | 2' ~ ~ ~  7 ~ ~ .
  1' ~ ~ 7   1' ~ 5' ~ | 4' ~ 3' ~  1' ~ ~ ~ | 3' ~ 2' 1'  6 ~ 4 ~ | 5 ~ #7 ~  2' ~ ~ .
}
// the same melody, set on fire
riff oathfire on lead {
  1' 5 1' 2'   3' 2' 1' 7    1' 2' 3' 4'   5' 3' 2' 1'
  6' 5' 4' 3'  4' 3' 2' 1'   3' 2' 1' 7    1' 7 6 5
  3 5 1' 3'    5' 3' 1' 5    3' 5' 3' 1'   2' 1' 7 6
  7 2' 4' 2'   7 4' 2' 7     2' 4' 5' 4'   2' ~ ~ .
  1' 5 1' 2'   3' 2' 1' 7    1' 3' 5' 1''  5' 3' 1' 5
  6 1' 3' 6'   3' 1' 6 1'    4' 3' 1' 6    3' 1' 6 5
  4 6 1' 4'    6' 4' 1' 6    4' 1' 6 4     1' 6 4 3
  5 #7 2' 4'   5' 4' 2' #7   5' ~ ~ ~      ~ ~ ~ .
}

// the same melody, its long notes filled in: the step between the calm oath and the burning one
riff oathlift on lead {
  1' ~ [1' 7] [6 7]     1' ~ 3' [2' 1']
  2' ~ 1' [7 1']        6 5 [6 7] 1'
  5 [6 7] 1' ~          3' [4' 3'] 2' 1'
  2' ~ [1' 7] 6         7 [1' 2'] 4' 2'
  1' ~ [1' 7] [6 7]     1' 3' 5' [4' 3']
  4' ~ 3' [2' 3']       1' [7 1'] 3' 1'
  3' [4' 3'] 2' [1' 7]  6 [5 6] 4 [3 4]
  5 [6 #7] 2' [#7 2']   4' [2' #7] [2' 4'] 5'
}

// ---------- the village ----------
riff hearth on harp {
  1 5 1' 3'   2' 1' 5 3
  6, 3 6 1'   3' 1' 6 3
  3 5 1' 3'   5' 3' 1' 5
  7, 4 7 2'   4' 2' 7 4
  1 5 1' 3'   5' 3' 1' 5
  4 6 1' 4'   6' 4' 1' 6
  5 #7 2' 5'  4' 2' #7 5
  1 5 1' ~    ~ ~ ~ .
}
riff hearthsky on choir { 1c ~ | 6,c ~ | 3c ~ | 7,c ~ | 1c ~ | 4c ~ | 5+#7+2' ~ | 1c ~ }
riff hearthlow on low   { 1 ~ | 6, ~ | 3 ~ | 7, ~ | 1 ~ | 4 ~ | 5 ~ | 1 ~ }
riff hills on harp {
  1 5 1' 3'   2' 1' 5 3
  6, 3 6 1'   3' 1' 6 3
  3 5 1' 3'   5' 3' 1' 5
  7, 4 7 2'   4' 2' 7 4
  1 5 1' 3'   5' 3' 1' 5
  6, 3 6 1'   3' 1' 6 3
  4 6 1' 4'   6' 4' 1' 6
  5 #7 2' 5'  4' 2' #7 5
}
riff sky on choir    { 1c ~ | 6,c ~ | 3c ~ | 7,c ~ | 1c ~ | 6,c ~ | 4c ~ | 5+#7+2' ~ }
riff nave on organ   { 1c ~ | 6,c ~ | 3c ~ | 7,c ~ | 1c ~ | 6,c ~ | 4c ~ | 5+#7+2' ~ }
riff longlow on low  { 1 ~ | 6, ~ | 3 ~ | 7, ~ | 1 ~ | 6, ~ | 4 ~ | 5 ~ }
riff riddle on star {
  1' 5 3' 5   2' 5 1' 5   1' 5 4' 5   3' 5 2' 5
  7 4 2' 4    1' 4 7 4    7 4 4' 4    2' 4 1' 4
  6 3 1' 3    7 3 6 3     6 3 3' 3    2' 3 1' 3
  5 2 #7 2    2' 2 #7 2   5' 4' 2' #7  5 ~ ~ .
}
riff riddlesky on choir { 1c ~ | 7,c ~ | 6,c ~ | 5,+#7,+2 ~ }
riff riddlelow on low   { 1 ~ | 7, ~ | 6, ~ | 5, ~ }

// ---------- the road ----------
riff ride on lead {
  1 2 3 5     4 3 2 3    1 3 5 1'    7 5 4 3
  6 5 4 3     4 5 6 1'   3' 1' 6 5   6 5 3 1
  3 4 5 1'    7 6 5 6    5 3 5 1'    3' 2' 1' 5
  2' 1' 7 4   7 5 4 2    7, 2 4 7    2' ~ ~ .
}
riff ridetwin on twin { // the same ride, two notes higher
  3 4 5 7     6 5 4 5    3 5 7 3'    2' 7 6 5
  1' 7 6 5    6 7 1' 3'  5' 3' 1' 7  1' 7 5 3
  5 6 7 3'    2' 1' 7 1' 7 5 7 3'    5' 4' 3' 7
  4' 3' 2' 6  2' 7 6 4   2 4 6 2'    4' ~ ~ .
}
riff gallop on gtr {
  1p! . 1m 1m    1p . 1m 1m    3p . 1m 1m    4p . 3p .
  6,p! . 6,m 6,m 6,p . 6,m 6,m 1p . 6,m 6,m  3p . 1p .
  3p! . 3m 3m    3p . 3m 3m    5p . 3m 3m    6p . 5p .
  7,p! . 7,m 7,m 7,p . 7,m 7,m 2p . 7,m 7,m  4p . 2 3
}
riff galloplow on low { [1 . 1 1]*4 | [6, . 6, 6,]*4 | [3 . 3 3]*4 | [7, . 7, 7,]*4 }
riff tale on horn {
  5 . 5 4   3 ~ 1 ~ | 3 . 4 5   6 ~ ~ . | 5 . 1' 7  5 ~ 3 ~ | 4 . 3 2   2 ~ ~ .
  5 . 5 4   3 ~ 5 ~ | 6 . 5 6   1' ~ ~ . | 3' . 2' 1' 5 ~ 1' ~ | 7 . 1' 7  2' ~ ~ .
}
riff wall on gtr {
  1p! ~ ~ ~   1p . 1p .  | 6,p! ~ ~ ~  6,p . 7,p .
  3p! ~ ~ ~   3p . 3p .  | 7,p! ~ ~ ~  7,p . 7,p .
  1p! ~ ~ ~   1p . 3p .  | 6,p! ~ ~ ~  6,p . 1p .
  4p! ~ ~ ~   4p . 3p .  | 5p! ~ ~ ~   5p 5p 5p .
}
riff walllow on low { 1*8 | 6,*8 | 3*8 | 7,*8 | 1*8 | 6,*8 | 4*8 | 5*8 }

// a jig, twelve steps a bar
riff tavern on lead {
  1' 7 1'  5 3 5     1' 7 1'  3' 2' 1'
  7 6 7    4 2 4     7 6 7    2' 1' 7
  6 5 6    3 1 3     6 1' 3'  2' 1' 6
  5 6 #7   2' #7 5   4' 3' 2' #7 6 5
  1' 5 3'  1' 5 3'   5' 4' 3' 2' 1' 5
  2' 7 4'  2' 7 4'   5' 4' 2' 7 5 4
  3' 1' 6  1' 6 3    6 1' 3'  4' 3' 1'
  2' #7 5  #7 2' 4'  5' ~ ~   ~ ~ .
}
riff taverngtr on gtr { 1p! . . 1p . 1  1p . . 3p . . | 7,p! . . 7,p . 7,  7,p . . 2p . . | 6,p! . . 6,p . 6,  6,p . . 1p . . | 5,p! . . 5,p . 5,  5,p . . 5,p . . }
riff tavernlow on low { 1 . 1 1 . 1  1 . 1 3 . 1 | 7, . 7, 7, . 7,  7, . 7, 2 . 7, | 6, . 6, 6, . 6,  6, . 6, 1 . 6, | 5, . 5, 5, . 5,  5, . 5, 5, . 5, }

// ---------- drums ----------
riff camp on kit    { k . h .  s . h . | k . h k  s . h o }
riff charge on kit  { k+r k k+r k  s+r k k+r k  k+r k k+r k  s+r k k+r k }
riff flood on kit   { k+x k k+o k  s+o k k+o k  k+o k k+o k  s+o k k+o k }
riff turn on kit    { k+h k s k  s k s s  t t t t  f f s+f s+f }
riff jig on kit     { k+x . h  s . h  k k h  s . h }
riff tread on kit   { k+x . . h  . . h .  s+o . . h  k . k k }
riff march on kit   { s! s s s  s! . s s  s! s s s  s! s s! s }
riff trip on kit    { k+r k k  s+r k k  k+r k k  s+r k k }
riff hit on kit     { k+x . . . }

// ---------- the mountain ----------
riff maw on gtr {
  1p! ~ ~ .  1m 1m 2p .   1p ~ . 1m   4p . 2p .
  1p! ~ ~ .  1m 1m 2p .   5p ~ 4p ~   2p ~ 1m 1m
  1p! ~ ~ .  1m 1m 2p .   1p ~ . 1m   6p . 5p .
  4p! ~ 3p ~ 2p ~ 1m 1m   7,p ~ ~ ~   2p ~ ~ .
}
riff mawlow on low  { 1 ~ ~ .  1 1 2 .  1 ~ . 1  4 . 2 . | 1 ~ ~ .  1 1 2 .  5 ~ 4 ~  2 ~ 1 1 | 1 ~ ~ .  1 1 2 .  1 ~ . 1  6 . 5 . | 4 ~ 3 ~  2 ~ 1 1  7, ~ ~ ~  2 ~ ~ . }
riff torches on star { 1' . 2' .  1' . 5 . | 1' . 2' .  4' . 2' . }

// the dragon speaks in arpeggios (harmonic minor, so 7 is sharp)
riff wake on lead {
  1 3 5 1'    3' 1' 5 3    1 3 5 1'    3' 5' 3' 1'
  2 4 6 7     2' 7 6 4     2 4 6 7     2' 4' 2' 7
  5 7 2' 4'   5' 4' 2' 7   5 7 2' 4'   6' 5' 4' 2'
  1' 7 6 5    6 5 4 3      4 3 2 1     2 3 4 5
  6 1' 3' 6'  3' 1' 6 3    6 1' 3' 6'  5' 3' 1' 6
  4 6 1' 4'   6' 4' 1' 6   4 6 1' 4'   3' 1' 6 4
  5 7 2' 5'   4' 2' 7 5    7 2' 4' 6'  5' 4' 2' 7
  1' 2' 3' 4' 5' 6' 7' 1'' 5' ~ ~ ~    ~ ~ . .
}
riff wakegtr on gtr { 1p! . 1m 1m 1p . 1m 1m | 2 . 4 .  6 . 4 . | 5p! . 5m 5m 5p . 5m 5m | 1p! . 1m 1m 4p . 5p . | 6p! . 6m 6m 6p . 6m 6m | 4p! . 4m 4m 4p . 4m 4m | 5p! . 5m 5m 5p . 5m 5m | 1p! ~ ~ ~ ~ ~ . . }
riff wakelow on low { 1*8 | 2*8 | 5*8 | 1*4 4*2 5*2 | 6*8 | 4*8 | 5*8 | 1 ~ ~ ~ ~ ~ . . }
riff fires on lead {
  1' 5 3' 5   1' 5 2' 5   1' 5 3' 5   4' 5 3' 5
  1' 6 3' 6   1' 6 4' 6   1' 6 3' 6   5' 6 3' 6
  1' 4 3' 4   1' 4 4' 4   6' 4 4' 4   3' 4 1' 4
  7 5 2' 5    4' 5 2' 5   7 5 4' 5    5' 5 4' 5
  1'' 7' 6' 5' 7' 6' 5' 4' 6' 5' 4' 3' 5' 4' 3' 2'
  4' 3' 2' 1' 3' 2' 1' 7  2' 1' 7 6   1' 7 6 5
  7 6 5 4     6 5 4 3     5 4 3 2     4 3 2 1
  5 7 2' 4'   7 2' 4' 5'  2' 4' 5' 7' 1''! ~ ~ .
}
riff firesgtr on gtr { 1p! . 1m 1m 1p . 1m 1m | 6p! . 6m 6m 6p . 6m 6m | 4p! . 4m 4m 4p . 4m 4m | 5p! . 5m 5m 5p . 5m 5m | 1p! ~ ~ ~ 5p ~ ~ ~ | 4p! ~ ~ ~ 6p ~ ~ ~ | 5p! ~ ~ ~ 1p ~ ~ ~ | 5p! ~ 5p ~ 5p ~ 1p . }
riff fireslow on low { 1*8 | 6*8 | 4*8 | 5*8 | 1*4 5*4 | 4*4 6*4 | 5*4 1*4 | 5*6 1 . }

// ---------- the fall ----------
riff lament on lead {
  5 ~ ~ [5 6]     5 ~ 3 ~
  4 ~ [3 4] 3     1 ~ ~ .
  3 ~ 5 ~         1' ~ [7 1'] 2'
  7 ~ ~ ~         [5 4] [3 2] 2 .
  5 ~ ~ [1' 2']   3' ~ 1' ~
  6 ~ [1' 6] 5    4 ~ ~ .
  [5 6] [5 4] 2 ~ #7 ~ 2' ~
  1' ~ ~ ~        ~ ~ ~ .
}
riff forge on gtr {
  1p! . . 1m   1p . 1m 1m   3p! . . 1m   3p . 1m 1m
  4p! . . 1m   4p . 1m 1m   6p! . 5p .   4p . 3p .
  1p! . 1m 1m  3p . 1m 1m   4p! . 1m 1m  5p . 1m 1m
  6p! . 6m 6m  7p . 7m 7m   5p! ~ 5m 5m  5p 5m 5p .
}
riff forgelow on low { 1*8 | 4*4 6 5 4 3 | 1*8 | 6*2 7*2 5*4 }
riff anvil on star   { 1' . . .  5' . . . }

// ---------- the duel ----------
riff steel on lead {
  1 2 3 1     2 3 4 2     3 4 5 3     4 5 6 4
  5 6 7 5     6 7 1' 6    7 1' 2' 7   1' 2' 3' 1'
  3' 2' 1' 7  2' 1' 7 6   1' 7 6 5    7 6 5 4
  6 4 5 3     4 2 3 1     2 5 7 2'    5' ~ ~ .
  1' 3' 5' 3' 1' 3' 4' 3' 6 1' 3' 1'  6 1' 2' 1'
  4 6 1' 6    4 6 7 6     5 7 2' 7    5 7 1' 7
  3 5 1' 5    3' 5 1' 5   4 6 1' 6    4' 6 1' 6
  5 7 2' 4'   2' 7 5 7    2' 4' 5' ~  ~ ~ . .
}
riff steelgtr on gtr { 1p! . 1m 1m 1p . 1m 1m | 5p! . 5m 5m 5p . 5m 5m | 6p! . 6m 6m 6p . 6m 6m | 5p! . 5m 5m 5p ~ ~ . | 1p! . 1m 1m 6p . 6m 6m | 4p! . 4m 4m 5p . 5m 5m | 1p! . 1m 1m 4p . 4m 4m | 5p! . 5m 5m 5p ~ ~ . }
riff steellow on low { 1*8 | 5*8 | 6*8 | 5*8 | 1*4 6*4 | 4*4 5*4 | 1*4 4*4 | 5*8 }
riff blaze on lead { // triplets
  1 3 5    1' 5 3    1 3 5     1' 3' 1'
  6 1' 3'  6' 3' 1'  6 1' 3'   5' 3' 1'
  4 6 1'   4' 1' 6   4 6 1'    6' 4' 1'
  5 7 2'   5' 2' 7   5 7 2'    4' 2' 7
  1' 5 3'  5 4' 5    5' 5 4'   5 3' 5
  1' 6 3'  6 4' 6    6' 6 4'   6 3' 6
  1' 4 3'  4 4' 4    6' 4 4'   4 1' 4
  7 5 2'   5 4' 5    5' 5 7'   5' 4' 2'
}
riff blazegtr on gtr { 1p! ~ 1p 1p | 6p! ~ 6p 6p | 4p! ~ 4p 4p | 5p! ~ 5p 5p }
riff blazelow on low { 1*12 | 6*12 | 4*12 | 5*12 }
riff breath on lead { // the oath again, buried in the storm
  1' 5 3 5    1' 5 7 5    1' 5 3 5    3' 5 1' 5
  2' 6 3 6    1' 6 3 6    6 3 1 3     6 1' 3' 1'
  5 3 1 3     1' 5 3 5    3' 1' 5 1'  2' 1' 7 1'
  2' 7 4 7    2' 7 4 7    5' 4' 2' 7  4' 2' 7 5
  1 2 3 4     5 6 7 1'    2' 3' 4' 5' 6' 7' 1'' 7'
  6' 5' 4' 3' 4' 3' 2' 1' 6 1' 4' 6'  4' 1' 6 4
  5 4 5 6     7 6 7 1'    2' 1' 2' 3' 4' 3' 4' 5'
  5+5'! . 7+7'! .  2'+2''! . 4'+4''! .  5'+5''! ~ ~ ~  ~ ~ . .
}
riff breathgtr on gtr { 1p! . 1m 1m 1p . 1m 1m | 6p! . 6m 6m 6p . 6m 6m | 3 . 3m 3m 1p . 1m 1m | 5p! . 5m 5m 5p . 5m 5m | 1p! ~ ~ ~ 1p ~ ~ ~ | 4p! ~ ~ ~ 4p ~ ~ ~ | 5p! . 5m 5m 5p . 5m 5m | 5p! 5p 5p 5p 5p ~ ~ . }
riff breathlow on low { 1*8 | 6*8 | 3*4 1*4 | 5*8 | 1*8 | 4*8 | 5*8 | 5*4 5 ~ ~ . }

// ---------- the end ----------
riff embers on harp  { 1 5 1' 3'  5' 3' 1' 5 | 1 5 1' #3'  5' ~ ~ ~ }
riff amen on choir   { 1c ~ | 1+#3+5 ~ }
riff amenlow on low  { 1 ~ | 1 ~ }
riff amenlead on lead { 5 ~ 3 2  1 ~ ~ . | 1+#3+5+1'! ~ ~ ~  ~ ~ ~ ~ }

// ---------- bridges: tempo and notes change together, a little at a time ----------
riff calls on gtr {
  1p! ~ ~ ~    1p ~ 1p ~
  6,p! ~ 6,p ~ 6,p 1p 6,p 1p
  4p! 4m 4p 4m 6p 4m 6p 4m
  5p! 5m [5p 5m] 5m  [5p 5m] [6p 5m] [5p 5m] [6p 5m]
}
riff callslow on low { 1 ~ ~ ~ 1 ~ 1 ~ | 6, ~ 6, ~ 6,*4 | 4*8 | 5*8 }
riff callshorn on horn { 1' ~ ~ 7  1' ~ 3' ~ | 2' ~ 1' ~  6 ~ ~ ~ | 4' ~ 3' 2'  1' ~ 6 ~ | 5 ~ #7 ~  2' ~ ~ ~ }
riff gather on kit { k . . .  k . . . | k . . .  s . . . | k . s .  k . s s | [s s]*4 [s s]*2 [t t] [f f] }
riff fading on gtr { 1p! ~ 1p ~  5p ~ 4p ~ | 3p! ~ ~ ~  2p ~ ~ . }
riff fadinglow on low { 1 ~ 1 ~  5 ~ 4 ~ | 3 ~ ~ ~  2 ~ ~ . }
riff slowing on kit { k+x . s .  k . s . | k+x . . .  f . . . }
riff quake on gtr {
  1p! ~ 1p ~   2p ~ 1p ~
  1p! 1m 2p 1m 4p 1m 2p 1m
  1p! 1m 2p 4p 5p 4p 2p 1m
  [1p 1m] 2p [2p 1m] 4p  [4p 2m] 5p [5p 4m] [6p 5m]
}
riff quakelow on low { 1 ~ 1 ~ 2 ~ 1 ~ | 1*8 | 1*8 | 1*2 2*2 4*2 5*2 }
riff falling on lead {
  [1' 7] 6 5 4   5 4 3 2
  3 ~ 2 ~        4 ~ 2 ~
  1 ~ ~ ~        5 ~ ~ ~
}
riff fallinglow on low { 1 ~ ~ ~ 5 ~ ~ ~ | 6 ~ ~ ~ 4 ~ ~ ~ | 1 ~ ~ ~ ~ ~ ~ ~ }
riff fallingsky on choir { 1c ~ | 6,c 4,c | 1c ~ }
riff settle on harp {
  [1' 5] [3' 5] [1' 5] [3' 5]   1' 5 3' 5
  6 1' 3' 1'   6 1' 3' 1'
  5 #7 2' #7   5 #7 2' 4'
}
riff settlesky on choir { 1c ~ | 6,c ~ | 5+#7+2' ~ }
riff settlelow on low   { 1 ~ | 6, ~ | 5, ~ }

// ==================== the story ====================
let o = 0
bpm 84

section "The Quiet Village" {
  play hearth
  play hearthsky vol 0.6
  play hearthlow vol 0.5
  chart harp
}
section "A Horn Beyond the Hills" {
  play oathhorn
  play hills
  play sky
  play longlow
  play camp
  chart horn
  star 5..6
}
section "The Mage's Riddle" {
  play riddle
  play riddlesky
  play riddlelow
  chart star
  ease in 2
}
section "The Road Calls" to 170 {
  play calls
  play callslow
  play callshorn
  play gather
  chart gtr
}
section "Crossing the Threshold" x2 {
  play ride oct 1
  play ridetwin oct 1
  play gallop
  play galloplow
  play charge x3, turn
  chart lead
  star 1..2
  ease in 1
}
section "Road of Trials" x2 {
  play gallop x2
  play galloplow
  play tale oct 1
  play sky vol 0.5
  play charge x7, turn
  chart gtr
  star 5..8
  ease out 2
}
section "The Oath" {
  play oath oct 1, oathlift oct 1
  play wall
  play walllow
  play sky
  play nave
  play flood x7, turn
  chart lead
  star 1..4
}
section "Tavern at the Crossroads" x2 {
  play tavern oct 1
  play taverngtr vol 0.8
  play tavernlow
  play jig
  chart lead
  star 9..12
}
section "Deeper Into the Wild" {
  play gallop x2
  play galloplow
  play tale oct 1
  play oathstar vol 0.4
  play charge x7, turn
  chart gtr
}
section "The Oath Renewed" x2 {
  play oathfire oct 1
  play oathhorn oct 1 vol 0.8
  play wall
  play walllow
  play sky
  play flood x7, turn
  chart lead
  star 1..4
  ease out 2
}
section "The Torches Dim" to 120 {
  play fading
  play fadinglow
  play slowing
  chart gtr
}

key D phrygian
section "Gates Under the Mountain" x2 {
  play maw
  play mawlow
  play torches
  play tread
  chart gtr
  star 5..6
}
section "The Ground Shakes" to 170 {
  play quake
  play quakelow
  play gather
  chart gtr
}

key D harmonic minor
section "The Dragon Wakes" {
  play wake oct 1
  play wakegtr
  play wakelow
  play charge x7, turn
  chart lead
  ease in 1
}
section "A Thousand Fires" {
  play fires oct 1
  play firesgtr
  play fireslow
  play flood x7, turn
  chart lead
  star 1..4
  ease out 2
}
section "Silence Falls" to 84 {
  play falling oct 1
  play fallinglow
  play fallingsky
  play hit x3
  chart lead
}

key D minor
section "The Fallen" {
  play lament oct 1
  play hearth vol 0.7
  play hearthsky
  play hearthlow
  chart lead
  star 7..8
}

// the forge heats up
section "The Sword Reforged" to 130 {
  play forge
  play forgelow
  play anvil
  play march vol 0.7
  chart gtr
  ease in 3
}
section "The Blade Sings" to 170 {
  play forge
  play forgelow
  play anvil
  play march x3, turn
  play ride x1
  chart gtr
  star 1..2
}

key D harmonic minor
section "Duel: Steel" {
  play steel oct 1
  play steelgtr
  play steellow
  play charge x7, turn
  chart lead
}
section "Duel: Dragonfire" {
  play blaze oct 1
  play blazegtr
  play blazelow
  play trip
  chart lead
  star 1..4
}
section "Duel: The Last Breath" {
  play breath oct 1
  play breathgtr
  play breathlow
  play flood x7, turn
  chart lead
}

// everything rises a whole step. E sits an octave lower than D here, so o lifts it back
key E minor
let o = 1
section "The Road Back" x2 {
  play ride oct 1 + o
  play ridetwin oct 1 + o
  play gallop oct o
  play galloplow oct o
  play sky oct o vol 0.6
  play charge x3, turn
  chart lead
  star 5..6
  ease out 2
}
section "The Crown Returned" {
  play oath oct 1 + o, oathlift oct 1 + o
  play oathhorn oct o
  play wall oct o
  play walllow oct o
  play sky oct o
  play nave oct o
  play flood x7, turn
  chart lead
  star 1..4
}
section "Ember and Crown" x2 {
  play oathfire oct 1 + o
  play oathhorn oct 1 + o
  play wall oct o
  play walllow oct o
  play sky oct o
  play oathstar oct o vol 0.5
  play flood x7, turn
  chart lead
  star 9..12
}
section "The Embers Settle" to 84 {
  play settle oct o
  play settlesky oct o
  play settlelow oct o
  play hit x3
  chart harp
}

section "Home at Dawn" {
  play hearth oct o
  play hearthsky oct o
  play hearthlow oct o
  play oathstar oct o vol 0.6
  chart harp
}
section "The Fire Still Burns" {
  play embers oct o
  play amen oct o
  play amenlow oct o
  play amenlead oct 1 + o
  play hit x2
  chart lead
}
`,
  },
];

/** @param {number} seed */
export function rollSong(seed) {
  const r = Strum.rng(seed);
  /** @type {<T>(a: T[]) => T} */
  const pick = (a) => a[Math.floor(r() * a.length)];
  /** @type {(a: number, b: number) => number} */
  const n = (a, b) => a + Math.floor(r() * (b - a + 1));
  const style = pick([
    {
      mode: ['minor', 'dorian'],
      bpm: [104, 136],
      gtr: 'guitar drive 0.7',
      beat: 'k+h h s+h h  k+h k+h s+h h',
      big: 'k+x o s+o o  k+o k+o s+o o',
      steps: 8,
      lead: 'guitar drive 0.85 vol 0.8 verb 0.4',
    },
    {
      mode: ['phrygian', 'minor'],
      bpm: [138, 164],
      gtr: 'guitar drive 0.95 tone 0.45',
      beat: 'k+h k h k  s+h k h k',
      big: 'k+x . o k  s+o . k o',
      steps: 16,
      lead: 'guitar drive 0.9 vol 0.75 verb 0.5',
    },
    {
      mode: ['major', 'mixolydian'],
      bpm: [148, 176],
      gtr: 'guitar drive 0.55',
      beat: 'k+h s+h k+h s+h  k+h [k s+h] k+h s+h',
      big: 'k+x o . o  s+o o k o',
      steps: 8,
      lead: 'square vol 0.5 verb 0.4',
    },
    {
      mode: ['dorian', 'minor'],
      bpm: [98, 118],
      gtr: 'clean drive 0.4',
      beat: 'k+h h k+h h  s+h h h k',
      big: 'k+x h k+h o  s+h h k+h o',
      steps: 8,
      lead: 'saw vol 0.5 verb 0.5',
    },
  ]);
  const key = pick(['E', 'F', 'G', 'A', 'B', 'C', 'D']);
  const mode = pick(style.mode);
  const prog = pick(
    mode === 'major' || mode === 'mixolydian'
      ? [
          ['1', '5,', '6,', '4,'],
          ['1', '4', '5', '4'],
          ['6,', '4,', '1', '5,'],
        ]
      : mode === 'phrygian'
        ? [
            ['1', '2', '1', '4'],
            ['1', '1', '3', '2'],
          ]
        : [
            ['1', '6,', '3', '7,'],
            ['1', '4', '6,', '7,'],
            ['1', '7,', '6,', '7,'],
          ],
  );
  const title =
    pick(['Copper', 'Velvet', 'Broken', 'Paper', 'Midnight', 'Sugar', 'Hollow', 'Electric', 'Borrowed', 'Winter']) +
    ' ' +
    pick(['Highway', 'Antenna', 'Lions', 'Machine', 'Orchard', 'Riot', 'Telegram', 'Harbour', 'Parade', 'Engine']);
  const hit = pick(['p! ~ ~ ~  . . Dp Dp', 'p! ~ ~ .  Dp . Dp .', 'p! ~ . Dp  ~ . Dp ~']);
  return `strum 1
// Rolled with seed ${seed}. Edit anything.
title  "${title}"
artist "Seed ${seed}"
seed   ${seed}
bpm    ${n(.../** @type {[number, number]} */ (style.bpm))}
key    ${key} ${mode}
color  "${pick(['#a3122f', '#0f5c8a', '#b8430b', '#1d5b4f', '#7a1f5c', '#7a5200'])}"

inst gtr  = ${style.gtr}
inst lead = ${style.lead}
inst low  = bass
inst kit  = drums

gen  main on gtr bars 4 steps ${style.steps} density 0.${n(55, 75)} low 1 high ${n(4, 6)} hold 0.2
gen  solo on lead bars 4 steps ${pick([8, 16])} density 0.7 low 5 high 13 leap ${n(2, 4)}
gen  tune on lead bars 4 steps 8 density 0.55 low 3 high 10 hold 0.8
riff root on low { 1*8 }
riff wall on gtr { ${prog.map((d) => d + hit.replaceAll('D', d)).join(' | ')} }
riff deep on low { ${prog.map((d) => d + '*8').join(' | ')} }
riff beat on kit { ${style.beat} }
riff loud on kit { ${style.big} }
riff fill on kit { k+h h s+h h  [s s] [t t] [t f] [f f] }
riff end  on gtr { 1p! ~ ~ ~ }
riff boom on kit { k+x . . . }

section "Intro" { play main }
for lap in 1..2 {
  section "Verse" x2 {
    play main
    play root
    play beat x3, fill
    star 3..4
  }
  section "Chorus" x2 {
    play wall
    play deep
    if lap == 2 { play tune vol 0.6 }
    play loud x3, fill
    chart gtr
    star 1..2
  }
  if lap == 1 {
    section "Solo" x2 {
      play solo
      play wall vol 0.5
      play deep
      play beat x3, fill
      chart lead density 0.9
    }
  }
}
section "End" { play end  play boom }
`;
}
export const BLANK = `strum 1
title  "Untitled"
artist "You"
bpm    120
key    E minor
color  "#7a1f5c"

inst gtr = guitar drive 0.7
inst low = bass
inst kit = drums

riff main on gtr { 1p! . 1m 1m  3p . 4p . | 1p! . 1m 1m  5p ~ ~ . }
riff root on low { 1*8 }
riff beat on kit { k+h h s+h h  k+h k+h s+h h }

section "Verse" x4 {
  play main
  play root
  play beat
}
`;
