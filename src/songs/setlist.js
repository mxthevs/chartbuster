// @ts-check
// The built-in songs, in Strum. Written by "pnpm generate" from the files in songs/, so change those instead.
// This whole file is licensed under CC BY 4.0, with credits in SONGS.md.

export const SETLIST = [
  {
    id: 'symphony-no-5',
    art: 0,
    src: `strum 1
// Music: Ludwig van Beethoven, Symphony No. 5, first movement, 1808 (public domain).
// This hard rock arrangement was written for Chartbuster. It has the first part of the movement and the end.
// "Knuckles" is a new riff that is made from Beethoven's four notes.
title  "Symphony No. 5"
artist "Ludwig van Beethoven"
bpm    132
beats  2
key    C minor
color  "#a3122f"

inst gtr  = guitar drive 0.75 tone 0.55 vol 0.8
inst lead = guitar drive 0.7 tone 0.7 vol 1 verb 0.3 pan -0.1
inst horn = saw tone 0.35 vol 0.5 verb 0.6
inst sky  = pad vol 0.5 verb 0.8
inst low  = bass drive 0.2 vol 0.9
inst kit  = drums vol 0.85

// ---------- da da da dum ----------
riff fate on gtr { . 5p 5p 5p | 3p! ~ ~ ~ | . 4p 4p 4p | 2+6! ~ ~ ~ | ~ ~ ~ . }
riff fatelead on lead { . 5' 5' 5' | 3' ~ ~ ~ | . 4' 4' 4' | 2' ~ ~ ~ | ~ ~ ~ . }
riff fatelow on low { . 5, 5, 5, | 3, ~ ~ ~ | . 4, 4, 4, | 2, ~ ~ ~ | ~ ~ ~ . }
riff fatekit on kit { . t t t | k+x . . . | . t t t | k+x . . . | . . [s s] [s s] }

// ---------- the four notes grow into a storm ----------
riff whisper on lead {
  . 5'*3 | . 6'*3 | 5' 3''*3 | 1'' ~ ~ ~
  ~ 5'*3 | . 6'*3 | 5' 4''*3 | 2'' ~ ~ ~
  ~ 5'' 5'' 4'' | 3'' ~ ~ ~ | 2'' 5'' 5'' 4'' | 3'' ~ ~ ~
  2'' 5'' 5'' 4'' | 3'' ~ . . | 1'' ~ . . | 5'' ~ ~ ~
  . 6''*3 | 4'' ~ ~ ~ | ~ ~ ~ ~
}
riff whisperlow on low {
  . . . . | 1*4 | 1*4 | 1*4
  1*4 | #7,*4 | #7,*4 | #7,*4
  #7,*4 | 1*4 | #7,*4 | 1*4
  #7,*4 | 1 1 . . | 6, 6, . . | 5, 5, . .
  . 6*3 | 4*4 | 4*4
}
riff storm on lead {
  . 6'*3 | 4' 2'*3 | #7 ~ ~ ~ | ~ ~ ~ ~
  3' 6'*3 | 4' 2'*3 | #7 ~ ~ ~ | ~ 4''*3
  3'' 5' 1'' 1'' | 1'' ~ ~ ~ | #7'*3 2'' | 2'' ~ ~ ~
  1''*3 3'' | 3'' 2'' 2'' 4'' | 4'' #3'' #3'' 5'' | 5'' 4'' 4'' 6''
  6'' 5'' 5'' 7'' | 7'' 6'' 6'' 1''' | 1''' #7'' #7'' 2''' | 1''' 3'''*3
  1''' 5''*3 | 3'' 1'' 5' 5' | 3' 1'*3 | #7 2'''*3
  #7'' 5'' 4'' 4'' | 2'' #7' 5' 4' | 2' #7 1' 1' | 1' 3'''*3
  1''' #6''*3 | #4'' 3''*3 | 1'' #6'*3 | #6'' ~ . .
  . . . . | 7'' ~ . .
}
riff stormlow on low {
  . . . . | . . . . | . 6*3 | 5 5,*3
  1 1 . . | . . . . | . 6*3 | 5*4
  1 1 . . | . 1*3 | 1 1 . . | . 1*3
  1 1 . . | 1 1 . . | 1 1 . . | 1 1 . .
  1 1 . . | 1 1 . . | 1 1 . . | 1*4
  1*4 | 1*4 | 1*4 | 5*4
  5*4 | 5*4 | 5 5 1 1 | 1 #6 1 #6
  1 #6 1 #6 | 1 #6 1 #6 | 1 #6 1 1 | 1 1 . .
  . . . . | 2 2 . .
}
riff stormgtr on gtr {
  . . . . | . . . . | . 6,m*3 | 5m 5,m*3
  1m 1m . . | . . . . | . 6,m*3 | 5m 5,m*3
  1m 1m . . | . 1m*3 | 1m 1m . . | . 1m*3
  1m 1m . . | 1m 1m . . | 1m 1m . . | 1m 1m . .
  1m 1m . . | 1m 1m . . | 1m 1m . . | 1m*4
  1m*4 | 1m*4 | 1m*4 | 5,m 5m 5,m 5m
  5,m 5m 5,m 5m | 5,m 5m 5,m 5m | 5,m 5m 1m 1m | 1m #6,m 1m #6,m
  1m #6,m 1m #6,m | 1m #6,m 1m #6,m | 1m #6,m 1m 1m | 1m 1m . .
  . . . . | 2m 2m . .
}
riff stormfast on lead {
  . 6' 6' 6' | 4' [2' 2'] 2' [2' 2'] | #7 ~ ~ ~ | ~ ~ ~ ~
  3' [6' 6'] 6' [6' 6'] | 4' [2' 2'] 2' [2' 2'] | #7 ~ ~ ~ | ~ 4'' 4'' 4''
  3'' [5' 5'] 1'' [1'' 1''] | 1'' ~ ~ ~ | #7' [#7' #7'] #7' [2'' 2''] | 2'' ~ ~ ~
  1'' [1'' 1''] 1'' [3'' 3''] | 3'' [2'' 2''] 2'' [4'' 4'']
  4'' [#3'' #3''] #3'' [5'' 5''] | 5'' [4'' 4''] 4'' [6'' 6'']
  6'' [5'' 5''] 5'' [7'' 7''] | 7'' [6'' 6''] 6'' [1''' 1''']
  1''' [#7'' #7''] #7'' [2''' 2'''] | 1''' [3''' 3'''] 3''' [3''' 3''']
  1''' [5'' 5''] 5'' [5'' 5''] | 3'' [1'' 1''] 5' [5' 5'] | 3' [1' 1'] 1' [1' 1'] | #7 [2''' 2'''] 2''' [2''' 2''']
  #7'' [5'' 5''] 4'' [4'' 4''] | 2'' [#7' #7'] 5' [4' 4'] | 2' [#7 #7] 1' [1' 1'] | 1' [3''' 3'''] 3''' [3''' 3''']
  1''' [#6'' #6''] #6'' [#6'' #6''] | #4'' [3'' 3''] 3'' [3'' 3''] | 1'' [#6' #6'] #6' [#6' #6'] | #6'' ~ . .
  . . . . | 7'' ~ . .
}

// ---------- the horn, and a calm answer ----------
riff horncall on horn { . 7 7 7 | 3' ~ ~ ~ | 4' ~ ~ ~ | 7 ~ ~ ~ }
riff horngtr on gtr { . 7,p 7,p 7,p | 3p! ~ ~ ~ | 4p! ~ ~ ~ | 7,p! ~ ~ ~ }
riff hornlow on low { . 7, 7, 7, | 3 ~ ~ ~ | 4 ~ ~ ~ | 7, ~ ~ ~ }
riff calm on lead {
  7' ~ 3'' ~ | 2'' ~ 3'' ~ | 4'' ~ 1'' ~ | 1'' ~ 7' ~
  7' ~ 3'' ~ | 2'' ~ 3'' ~ | 4'' ~ 1'' ~ | 1'' ~ 7' ~
  7'' ~ 3''' ~ | 2''' ~ 3''' ~ | 4''' ~ 1''' ~ | 1''' ~ 7'' ~
  7' ~ 1'' ~ | #1'' ~ 1'' ~ | 7' ~ 1'' ~ | 7' ~ 6' ~
  #1'' ~ 3'' ~ | 4'' ~ 3'' ~ | #1'' ~ 3'' ~ | #1'' ~ 1'' ~
  3'' ~ 4'' ~ | #4'' ~ 4'' ~ | 3'' ~ 4'' ~ | #4'' ~ 4'' ~
  3'' ~ 4'' ~ | #4'' ~ 4'' ~ | 3'' ~ 4'' ~ | #4'' ~ 4'' ~
  3'' ~ 4'' ~ | #4'' ~ 4'' ~ | #4'' ~ #6'' ~
}
riff calmlow on low {
  7*4 | 7*4 | 7 7,*3 | 3 3 . .
  7*4 | 7*4 | 7 7,*3 | 3 3 . .
  7*4 | 7*4 | 7*4 | 3*4
  5*4 | #3*4 | . 1*3 | 4 4 . .
  6*4 | 5*4 | . 3*3 | 6 6 . .
  6*4 | . #6*3 | #6 #6 . . | . 7*3
  7 7 . . | . #7,*3 | #7, #7, . . | . 1*3
  1 1 . . | . 1*3 | 1*4
}

// ---------- the bright side ----------
riff bright on lead {
  7'' ~ ~ ~ | ~ 1''' 7'' 6'' | 6'' 5'' 4'' 3'' | 3'' 2'' 1'' 2''
  4'' 3'' 7' 5' | 2'' 1'' 6' 4' | 1'' 7' 5' 3' | . #6'' 7'' #6''
  7'' #6'' 7'' #6'' | 7'' 1''' 7'' 6'' | 6'' 5'' 4'' 3'' | 3'' 2'' 1'' 2''
  4'' 3'' 7' 5' | 2'' 1'' 6' 4' | 1'' 7' 5' 3' | 2' 7' 7'' 7''
  3'' 5'''*3 | 3''' 7''*3 | 5'' 3''*3 | 7' 4''*3
  5'' 5'''*3 | 3''' 7''*3 | 5'' 3''*3 | 7' 7''*3
  7'' ~ . . | . 7''*3 | 7'' ~ . . | . 2'''*3
  3''' ~ . . | . . . . | . . . .
}
riff brightlow on low {
  2*4 | 2*4 | 3 3 . . | 4 4 . .
  5 5 . . | 6 6 . . | 7 7 . . | 7 7 . .
  2 2 4 4 | 2 2 4 4 | 3 3 5 5 | 4 4 6 6
  5 5 7 7 | 6 6 1 1 | 7 7 7, 7, | 7 7 4 4
  3 5*3 | 3 7*3 | 5 3*3 | 7 7,*3
  3 5*3 | 3 7*3 | 5 3*3 | 7 7,*3
  3 3 . . | . 7,*3 | 3 3 . . | . 7,*3
  3 3 . . | . . . . | . . . .
}
riff brightgtr on gtr {
  2m*4 | 2m*4 | 3m 3m . . | 4m 4m . .
  5,m 5,m . . | 6,m 6,m . . | 7,m 7,m . . | 7,m 7,m . .
  2m 2m 4m 4m | 2m 2m 4m 4m | 3m 3m 5,m 5,m | 4m 4m 6,m 6,m
  5,m 5,m 7,m 7,m | 6,m 6,m 1m 1m | 7,m*4 | 7,m 7,m 4m 4m
  3m 5m*3 | 3m 7,m*3 | 5m 3m*3 | 7,m*4
  3m 5m*3 | 3m 7,m*3 | 5m 3m*3 | 7,m*4
  3m 3m . . | . 7,m*3 | 3m 3m . . | . 7,m*3
  3m 3m . . | . . . . | . . . .
}

// ---------- the end ----------
riff coda on lead {
  5''*3 5''' | 5'''*4 | 5'''*4 | 5'''*3 ~
  ~ ~ . 5''' | 5'''*3 ~ | ~ ~ ~ ~ | ~ ~ . 5'
  5' 5' 3' 6' | 6' 6' 5' 3'' | 3'' 3'' 1'' ~ | 6'' ~ 5'' 5'
  5' 5' 3' 6' | 6' 6' 5' 3'' | 3'' 3'' 1'' ~ | 6'' ~ 5'' 5''
  5''*3 ~ | . . . 5'' | 5''*3 ~ | . . . 5''
  5''*3 ~
}

riff codalow on low {
  5*4 | 5*4 | 5*4 | 5 5 3 3
  3 3 . 4 | 4 4 2 2 | 2*4 | 2 2 . .
  . . 1 1 | 1*4 | 1*4 | 1*4
  1*4 | 1*4 | 1*4 | 1*3 5,
  5, 5, 1 1 | . . . 5, | 5, 5, 1 1 | . . . 5,
  5, 5, 1 1
}
riff codagtr on gtr {
  5,m*4 | 5,m*4 | 5,m*4 | 5,m 5,m 3m 3m
  3m 3m . 4m | 4m 4m 2m 2m | 2m*4 | 2m 2m . .
  . . 1m 1m | 1m*4 | 1m*4 | 1m*4
  1m*4 | 1m*4 | 1m*4 | 1m*3 5,m
  5,m 5,m 1m 1m | . . . 5,m | 5,m 5,m 1m 1m | . . . 5,m
  5,m 5,m 1m 1m
}
riff finish on lead { 5 . 1' . | 5 . 1' . | 5' . 1'' . | 5' . 1'' . | . . 5' ~ | . . 1'' ~ | ~ ~ ~ . }
riff finishgtr on gtr { 5,p! . 1p! . | 5,p! . 1p! . | 5,p! . 1p! . | 5,p! . 1p! . | . . 5,p! ~ | . . 1p! ~ | ~ ~ ~ . }
riff finishlow on low { 5, . 1 . | 5, . 1 . | 5, . 1 . | 5, . 1 . | . . 5, ~ | . . 1 ~ | ~ ~ ~ . }
riff finishkit on kit { k+x . k+x . | k+x . k+x . | k+x . k+x . | k+x . k+x . | . . k+x . | . . k+x . | . . . . }
// ---------- a riff made from the four notes ----------
riff knuckles on gtr {
  . [5,m 5,m] 5,p 5,p | 3p! ~ [3m 3m] 3p | . [4m 4m] 4p 4p | 2+6! ~ [7,m 7,m] 7,p
  . [1m 1m] 1p 1p | 6,p! ~ [6,m 6,m] 6,p | [5,m 5,m] 5,m 6,p 5,p | #7,+4! ~ [5,m 5,m] 5,p
}
riff knuckleslow on low {
  . 5, 5, 5, | 3, ~ 3, 3, | . 4, 4, 4, | 2, ~ 7, 7, | . 1 1 1 | 6, ~ 6, 6, | 5, 5, 6, 5, | 5, ~ 5, 5,
}
riff knucklesky on sky { 1c | 1c | 4,c | 7,+2+4 | 1c | 6,c | 5,+1+2 | 5,+#7,+2 }
// ---------- drums ----------
riff hush on kit { h . h . | h . h h }
riff rock on kit { k+h h s+h h | k+h k+h s+h h }
riff drive on kit { k+o k s+o k | k+o k s+o k }
riff wide on kit { k+r . s+r . | k+r r s+r . }
riff stop on kit { k+x . . . }
riff fill on kit { k+h h s+h h | [s s] [s s] [t t] [f f] }

section "Da Da Da Dum" {
  play fate
  play fatelead
  play fatelow
  play fatekit
  chart gtr
}
bpm 168
section "A Knock at the Door" {
  play whisper
  play whisperlow vol 0.8
  play hush x8, fill, stop
  chart lead
}
section "The Storm Gathers" {
  play storm
  play stormgtr
  play stormlow
  play rock x9, drive x7, fill
  chart lead
  star 17..24
}
section "The Horn" {
  play horncall
  play horngtr
  play hornlow
  play wide
  chart gtr
}
section "A Calm Answer" {
  play calm
  play calmlow
  play wide x9, rock x5, fill, stop
  chart lead
}
section "The Bright Side" {
  play bright
  play brightgtr
  play brightlow
  play drive x14, fill, stop
  chart lead
  star 9..16
}
section "Knuckles" x2 {
  play knuckles
  play knuckleslow
  play knucklesky
  play rock x3, fill
  chart gtr
  star 9..12
}
section "The Storm Breaks" {
  play stormfast
  play stormgtr
  play stormlow
  play drive x16, fill
  chart lead
  star 9..16
}
section "Fate Answers" {
  play coda, finish
  play codagtr, finishgtr
  play codalow, finishlow
  play drive x3, hush x4, drive x3, stop, finishkit
  chart lead
}
`,
  },

  {
    id: 'the-entertainer',
    art: 0,
    src: `strum 1
// Music: Scott Joplin, The Entertainer, 1902 (public domain).
// This swing arrangement was written for Chartbuster. All four of Joplin's tunes are here, in his order,
// without the repeats. The quick double notes are new.
title  "The Entertainer"
artist "Scott Joplin"
bpm    152
key    C major
swing  0.12
color  "#0f5c8a"

inst gtr  = clean drive 0.35 tone 0.75 vol 1 verb 0.2
inst keys = organ vol 0.4 pan -0.3
inst horn = saw tone 0.35 vol 0.4 verb 0.4 pan 0.3
inst low  = bass vol 0.9
inst kit  = drums vol 0.8

// ---------- Joplin's right hand ----------
riff curtain on gtr {
  2'' 3'' 1'' 6' ~ 7' 5' ~ | 2' 3' 1' 6 ~ 7 5 ~
  2 3 1 . . . . . | . . . . 5' ~ 2 #2
}
riff first on gtr {
  3 1' ~ 3 1' ~ 3 1' | ~ ~ ~ ~ ~ 1'' 2'' #2''
  3'' 1'' 2'' 3'' ~ 7' 2'' ~ | 1'' ~ ~ ~ ~ ~ 2 #2
  3 1' ~ 3 1' ~ 3 1' | ~ ~ ~ ~ ~ ~ 6' 5'
  #4' 6' 1'' 3'' ~ 2'' 1'' 6' | 2'' ~ ~ ~ ~ ~ 2 #2
  3 1' ~ 3 1' ~ 3 1' | ~ ~ ~ ~ ~ 1'' 2'' #2''
  3'' 1'' 2'' 3'' ~ 7' 2'' ~ | 1'' ~ ~ ~ ~ ~ 1'' 2''
  3'' 1'' 2'' 3'' ~ 1'' 2'' 1'' | 3'' 1'' 2'' 3'' ~ 1'' 2'' 1''
  3'' 1'' 2'' 3'' ~ 7' 2'' ~ | 1'' ~ ~ ~ ~ 3' 4' #4'
}
riff second on gtr {
  5' ~ 6' 5' ~ 3' 4' #4' | 5' ~ 6' 5' ~ 3' 1' 5
  6 7 1' 2' 3' 2' 1' 2' | 5 3' 4' 5' 6' 5' 3' 4'
  5' ~ 6' 5' ~ 3' 4' #4' | 5' ~ 6' 5' ~ 5' 6' #6'
  7' 7' ~ 7' ~ 6' #4' 2' | 5' ~ ~ ~ ~ 3' 4' #4'
  5' ~ 6' 5' ~ 3' 4' #4' | 5' ~ 6' 5' ~ 3' 1' 5
  6 7 1' 2' 3' 2' 1' 2' | 1' ~ ~ ~ ~ 5 #4 5
  1' ~ 6 1' ~ 6 1' 6 | 5 1' 3' 5' ~ 3' 1' 5
  6 ~ 1' ~ 3' 2' ~ 1' | ~ ~ ~ ~ ~ ~ 2 #2
}
riff again on gtr {
  3 1' ~ 3 1' ~ 3 [1' 1'] | ~ ~ ~ ~ ~ 1'' 2'' [#2'' #2'']
  3'' 1'' 2'' 3'' ~ 7' 2'' ~ | 1'' ~ ~ ~ ~ ~ 2 [#2 #2]
  3 1' ~ 3 1' ~ 3 [1' 1'] | ~ ~ ~ ~ ~ ~ 6' [5' 5']
  #4' 6' 1'' 3'' ~ 2'' 1'' [6' 6'] | 2'' ~ ~ ~ ~ ~ 2 [#2 #2]
  3 1' ~ 3 1' ~ 3 [1' 1'] | ~ ~ ~ ~ ~ 1'' 2'' [#2'' #2'']
  3'' 1'' 2'' 3'' ~ 7' 2'' ~ | 1'' ~ ~ ~ ~ ~ 1'' [2'' 2'']
  3'' 1'' 2'' 3'' ~ 1'' 2'' [1'' 1''] | 3'' 1'' 2'' 3'' ~ 1'' 2'' [1'' 1'']
  3'' 1'' 2'' 3'' ~ 7' 2'' ~ | 1'' ~ ~ ~ 1'' ~ . .
}
riff horns on horn {
  3, 1 ~ 3, 1 ~ 3, 1 | ~ ~ ~ ~ ~ 1' 2' #2'
  3' 1' 2' 3' ~ 7 2' ~ | 1' ~ ~ ~ ~ ~ 2, #2,
  3, 1 ~ 3, 1 ~ 3, 1 | ~ ~ ~ ~ ~ ~ 6 5
  #4 6 1' 3' ~ 2' 1' 6 | 2' ~ ~ ~ ~ ~ 2, #2,
  3, 1 ~ 3, 1 ~ 3, 1 | ~ ~ ~ ~ ~ 1' 2' #2'
  3' 1' 2' 3' ~ 7 2' ~ | 1' ~ ~ ~ ~ ~ 1' 2'
  3' 1' 2' 3' ~ 1' 2' 1' | 3' 1' 2' 3' ~ 1' 2' 1'
  3' 1' 2' 3' ~ 7 2' ~ | 1' ~ ~ ~ 1' ~ . .
}
riff third on gtr {
  3'' #2'' 3'' ~ ~ ~ 5'' ~ | 6'' ~ 4' 3' 4' 5' 6' ~
  1'' 7' 1'' ~ ~ ~ 3'' ~ | 4'' ~ 2' #1' 2' 3' 4' 2''
  6' ~ 2'' 6' ~ 2'' 6' ~ | 5' ~ ~ ~ 1'' ~ ~ ~
  7' #2'' #4'' 7'' ~ 6'' #4'' 5'' | 3'' ~ ~ ~ 4'' ~ ~ ~
  3'' #2'' 3'' ~ ~ ~ 5'' ~ | 6'' ~ 4' 3' 4' 5' 6' ~
  1'' 7' 1'' ~ ~ ~ 3'' ~ | 4'' ~ 2' #1' 2' 3' 4' 2''
  6' ~ 2'' 6' ~ 2'' 6' ~ | 5' ~ ~ ~ 1'' ~ ~ 1''
  3'' 5'' ~ 2'' ~ 5' 6' 7' | 1'' ~ . . 1''' ~ . .
}
riff fourth on gtr {
  4 ~ 3 4 ~ 3 4 ~ | . 6 2' 6 1' 2' 1' [6 6]
  5 ~ #4 5 ~ #4 5 ~ | . 1' 3' 1' 2' 3' 2' [1' 1']
  2' ~ #1' 2' ~ #1' 2' ~ | . 4' 6' 4' 5' 6' 5' [4' 4']
  1''*3 ~ ~ ~ 6' ~ | 5' ~ 5*3 ~ 5 ~
  4 ~ 3 4 ~ 3 4 ~ | . 6 2' 6 1' 2' 1' [6 6]
  5 ~ #4 5 ~ #4 5 ~ | . 1' 3' 1' 2' 3' 2' [1' 1']
  6 #5 6 5' ~ 4' ~ [1' 1'] | 3' #2' 3' 6' ~ 1'' 5' [3' 3']
  1' ~ 1' ~ 3' 2' ~ [1' 1'] | ~ ~ ~ ~ 1'' ~ . .
}

// ---------- his left hand: a bass note, a chord, a bass note, a chord ----------
riff firstlow on low {
  1 . 5, . | 4, . 3, . | 5, . 5, . | 1 . 1 .
  1 . 5, . | 4, . 3, #2, | 2, . 2, . | 5, . 6, 7,
  1 . 5, . | 4, . 3, . | 5, . 5, . | 1 . 1 .
  1 . b7, . | 6, . b6, . | 5, . 5, . | 1 5, 1 .
}
riff firstkeys on keys {
  . 1+3+5 . 1+3+b7 | . 1+4+6 . 1+3+5 | . 1+3+5 . 7,+2+4 | . 1+3+5 1+3+5 .
  . 1+3+5 . 1+3+b7 | . 1+4+6 . . | . 1+2+#4 . 1+2+#4 | . 7,+2+5 . .
  . 1+3+5 . 1+3+b7 | . 1+4+6 . 1+3+5 | . 1+3+5 . 7,+2+4 | . 1+3+5 1+3+5 .
  . 1+3+5 . 1+3+5 | . 1+4+6 . 1+4+b6 | . 1+3+5 . 7,+2+4 | . 1+3+5 1+3+5 .
}
riff secondlow on low {
  1 . 5, . | 1 . 5, . | 4, . 4, . | 3, . 5, .
  1 . 5, . | 1 . 3, #2, | 2, . 2, . | 5, 4, 3, 2,
  1 . 5, . | 1 . 5, . | 4, . 4, . | 3, . 1 .
  4, . #4, . | 5, . 5, . | 2, . 5, . | 1 5, 1 .
}
riff secondkeys on keys {
  . 1+3+5 . 1+3+5 | . 1+3+5 . 1+3+5 | . 1+4+6 . 1+4+b6 | . 1+3+5 . 1+3+5
  . 1+3+5 . 1+3+5 | . 1+3+5 . . | . 7,+2+5 . 1+2+6 | 7,+2+5 . . .
  . 1+3+5 . 1+3+5 | . 1+3+5 . 1+3+5 | . 1+4+6 . 1+4+b6 | . 1+3+5 . 1+3+b7
  1+4+6 1+4+6 1+#2+#4 1+#2+#4 | 1+3+5*4 | . 1+2+6 . 7,+2+5 | . 1+3+5 1+3+5 .
}
riff thirdlow on low { // F major
  1 . 5, . | 4, . 1 . | 6, . 3, . | 2, . 6, .
  4, . 2, #2, | 3, . 6, . | 7, . #2, . | 3, . 5, .
  1 . 5, . | 4, . 1 . | 6, . 3, . | 2, . 6, .
  4, . 2, #2, | [3, 1,] [7,, 6,,] #5,, ~ | 5,, . 5, 5,, | 1, . 1 .
}
riff thirdkeys on keys {
  . 3+5+1' . 3+5+1' | . 4+6+1' . 4+6+1' | . 3+6+1' . 3+6+1' | . 4+6 . 4+6
  . 4+6 . . | . 3+5+1' . 3+6+1' | . #4+6+7 . #4+6+7 | 3+5+7 . 2+5+7 .
  . 3+5+1' . 3+5+1' | . 4+6+1' . 4+6+1' | . 3+6+1' . 3+6+1' | . 4+6 . 4+6
  . 4+6 . . | . . . . | . 3+5+1' . 2+5+7 | 3+5+1' . . .
}
riff fourthlow on low {
  4, . 6, . | 4, . 6, . | 1 . 5, . | 1 . 5, .
  5, . 7, . | 5, . 2, . | #2, #2, . #2, | 3, . . .
  4, . 6, . | 4, . 6, . | 1 . 5, . | 1 . 5, .
  4, 2, 3, 4, | 5, . #4, . | 6, 2, 5, 7, | 1 5, 1 .
}
riff fourthkeys on keys {
  . 1+4+6 . 1+4+6 | . 1+4+6 . 1+4+6 | . 1+3+5 . 1+3+5 | . 1+3+5 . 1+3+5
  . 7,+2+4 . 7,+2+4 | . 7,+2+4 . 7,+2+4 | 1+#2+#4 1+#2+#4 . 1+#2+#4 | 1+3+5 . . .
  . 1+4+6 . 1+4+6 | . 1+4+6 . 1+4+6 | . 1+3+5 . 1+3+5 | . 1+3+5 . 1+3+5
  . . . . | . 1+3+5 1+#2+#4 1+3+5 | . . . . | 1+3+5 . 1+3+5 .
}
riff brush on kit { r . r+s r  r . r+s r }
riff shuf on kit { k+r . s+r r  k+r k s+r r }
riff swing on kit { k+h h s+h h  k+h k+h s+h o }
riff party on kit { k+o h s+h h  k+h k+h s+h o }
riff fill on kit { k+h h s+h h  [s s] s [t t] f }
riff bow on kit { k+h h s+h h  k+x . k+x . }
riff hands on kit { . . s .  . . s . }

section "Curtain Up" {
  play curtain
  play hands
  chart gtr
}
section "The Entertainer" {
  play first
  play firstlow
  play firstkeys
  play brush x15, fill
  chart gtr
  star 5..8
}
section "A Little Closer" {
  play second
  play secondlow
  play secondkeys
  play shuf x15, fill
  chart gtr
  star 9..12
}
section "Everybody Knows It" {
  play again
  play horns
  play firstlow
  play firstkeys
  play swing x15, fill
  chart gtr
  star 1..4
}
key F major
section "Soft Shoe" {
  play third
  play thirdlow oct 1
  play thirdkeys
  play brush x15, fill
  chart gtr
  star 9..12
}
key C major
section "Take a Bow" {
  play fourth
  play fourthlow
  play fourthkeys
  play party x15, bow
  chart gtr
  star 9..12
}
`,
  },

  {
    id: 'canon-in-d',
    art: 2,
    src: `strum 1
// Music: Johann Pachelbel, Canon in D, written before 1706 (public domain).
// This pop punk arrangement was written for Chartbuster, from Pachelbel's own notes. His eight bass notes go round and
// round, and every new idea of the first violin is played over them. One of his bars is two bars here.
title  "Canon in D"
artist "Johann Pachelbel"
bpm    160
key    D major
color  "#b8430b"

inst pluck = clean tone 0.7 vol 0.9 verb 0.4
inst gtr   = guitar drive 0.6 tone 0.6 vol 0.7
inst lead  = guitar drive 0.55 tone 0.75 vol 1 verb 0.35 pan -0.1
inst twin  = guitar drive 0.55 tone 0.7 vol 0.65 verb 0.4 pan 0.4
inst air   = pad vol 0.45 verb 0.8
inst low   = bass vol 0.9
inst kit   = drums vol 0.85

// ---------- the eight notes under everything: D A B F# G D G A ----------
riff ground on low { 1*4 5,*4 | 6,*4 3,*4 | 4,*4 1*4 | 4,*4 5,*4 }
riff halfnotes on low { 1 ~ 5, ~ | 6, ~ 3, ~ | 4, ~ 1 ~ | 4, ~ 5, ~ }
riff arp on pluck {
  1 3 5 3  5, 7, 2 7,
  6, 1 3 1  3, 5, 7, 5,
  4, 6, 1 6,  1 3 5 3
  4, 6, 1 6,  5, 7, 2 7,
}
riff sky on air { 1c 5,c | 6,c 3,c | 4,c 1c | 4,c 5,c }
riff mute on gtr {
  1pm*4 5,pm*4 | 6,pm*4 3pm*4 | 4,pm*4 1pm*4 | 4,pm*4 5,pm*4
}
riff punk on gtr {
  1p! 1p 1p 1p  5,p! 5,p 5,p 5,p
  6,p! 6,p 6,p 6,p  3p! 3p 3p 3p
  4,p! 4,p 4,p 4,p  1p! 1p 1p 1p
  4,p! 4,p 4,p 4,p  5,p! 5,p 5,p 5,p
}
riff jump on gtr {
  1p! . 1p [1m 1m]  5,p! . 5,p [5,m 5,m]
  6,p! . 6,p [6,m 6,m]  3p! . 3p 2p
  4,p! . 4,p [4,m 4,m]  1p! . 1p [1m 1m]
  4,p! 4,p 5,p 5,p  [5,m 5,m] 5,p 6,p 7,
}

// ---------- the first violin, two of Pachelbel's bars at a time ----------
riff theme on lead {
  3'' ~ ~ ~ 2'' ~ ~ ~
  1'' ~ ~ ~ 7' ~ ~ ~
  6' ~ ~ ~ 5' ~ ~ ~
  6' ~ ~ ~ 7' ~ ~ ~
}
riff answer on lead {
  1'' ~ ~ ~ 7' ~ ~ ~
  6' ~ ~ ~ 5' ~ ~ ~
  4' ~ ~ ~ 3' ~ ~ ~
  4' ~ ~ ~ 2' ~ ~ ~
}
riff walk on lead {
  1' ~ 3' ~ 5' ~ 4' ~
  3' ~ 1' ~ 3' ~ 2' ~
  1' ~ 6 ~ 1' ~ 5' ~
  4' ~ 6' ~ 5' ~ 4' ~
}
riff climb on lead {
  3' ~ 1' ~ 2' ~ 7' ~
  1'' ~ 3'' ~ 5'' ~ 5' ~
  6' ~ 4' ~ 5' ~ 3' ~
  1' ~ 1'' ~ 1'' ~ ~ 7'
}
riff leap on lead {
  1'' 7' 1'' 1' 7 5' 2' 3'
  1' 1'' 7' 6' 7' 3'' 5'' 6''
  4'' 3'' 2'' 4'' 3'' 2'' 1'' 7'
  6' 5' 4' 3' 2' 4' 3' 2'
}
riff pour on lead {
  1' 2' 3' 4' 5' 2' 5' 4'
  3' 6' 5' 4' 5' 4' 3' 2'
  1' 6 6' 7' 1'' 7' 6' 5'
  4' 3' 2' 6' 5' 6' 5' 4'
}
riff calm on lead {
  1''' ~ 1'' ~ 7' ~ ~ ~
  . . 6' ~ 1'' ~ ~ ~
  1'' ~ ~ ~ ~ ~ 1'' ~
  1'' ~ 4'' ~ 2'' ~ 5'' ~
}
riff flight on lead {
  5'' [3'' 4''] 5'' [3'' 4''] [5'' 5'] [6' 7'] [1'' 2''] [3'' 4'']
  3'' [1'' 2''] 3'' [3' 4'] [5' 6'] [5' 4'] [5' 3'] [4' 5']
  4' [6' 5'] 4' [3' 2'] [3' 2'] [1' 2'] [3' 4'] [5' 6']
  4' [6' 5'] 6' [7' 1''] [5' 6'] [7' 1''] [2'' 3''] [4'' 5'']
}
riff spin on lead {
  3'' [1'' 2''] 3'' [2'' 1''] [2'' 7'] [1'' 2''] [3'' 2''] [1'' 7']
  1'' [6' 7'] 1'' [1' 2'] [3' 4'] [3' 2'] [3' 1''] [7' 1'']
  6' [1'' 7'] 6' [5' 4'] [5' 4'] [3' 4'] [5' 6'] [7' 1'']
  6' [1'' 7'] 1'' [7' 6'] [7' 1''] [2'' 1''] [7' 1''] [6' 7']
}
riff offbeat on lead {
  . . 5' ~ . . 5' ~
  . . 3' ~ . . 5' ~
  . . 4' ~ . . 3' ~
  . . 4' ~ . . 2'' ~
}
riff octaves on lead {
  3'' 3' 4' 3' 2' 2'' 3'' 2''
  1'' 3' 1' 6' 5' 5 4 5
  6 6' 7' 6' 5' 5 4 5
  6 6' 5' 6' 7' 7 6 7
}
riff strum on lead {
  3' 5'*7
  3'*6 5' 5'
  4'*3 1''*5
  1'' 1'' 6' 6' 5' 5' 2'' 7'
}
riff drum on lead {
  5' 3''*3 2''*4
  1''*4 5''*4
  6''*4 5''*4
  6''*4 7'' 7'*3
}
riff farewell on lead {
  1'' ~ 1' ~ 7 ~ 7' ~
  6' ~ 6 ~ 5 ~ 5' ~
  4' ~ 4'' ~ 3'' ~ 3' ~
  2' ~ 6' ~ 2' ~ 2'' ~
}
riff bow on lead {
  3'' ~ 3' ~ 2' ~ 2'' ~
  1'' ~ 1' ~ 7 ~ 7' ~
  6' ~ 6'' ~ 5'' ~ 5' ~
  4' ~ ~ 2'' 5' ~ 5' ~
}

// ---------- the second violin follows, two bars behind ----------
riff calm2 on twin {
  1''' ~ 1'' ~ 7' ~ ~ ~
  . . 6' ~ 1'' ~ ~ ~
  1'' ~ ~ ~ ~ ~ 1'' ~
  1'' ~ 4'' ~ 2'' ~ 5'' ~
}
riff flight2 on twin {
  5'' [3'' 4''] 5'' [3'' 4''] [5'' 5'] [6' 7'] [1'' 2''] [3'' 4'']
  3'' [1'' 2''] 3'' [3' 4'] [5' 6'] [5' 4'] [5' 3'] [4' 5']
  4' [6' 5'] 4' [3' 2'] [3' 2'] [1' 2'] [3' 4'] [5' 6']
  4' [6' 5'] 6' [7' 1''] [5' 6'] [7' 1''] [2'' 3''] [4'' 5'']
}
riff octaves2 on twin {
  3'' 3' 4' 3' 2' 2'' 3'' 2''
  1'' 3' 1' 6' 5' 5 4 5
  6 6' 7' 6' 5' 5 4 5
  6 6' 5' 6' 7' 7 6 7
}
riff strum2 on twin {
  3' 5'*7
  3'*6 5' 5'
  4'*3 1''*5
  1'' 1'' 6' 6' 5' 5' 2'' 7'
}
riff theme2 on twin {
  3'' ~ ~ ~ 2'' ~ ~ ~
  1'' ~ ~ ~ 7' ~ ~ ~
  6' ~ ~ ~ 5' ~ ~ ~
  6' ~ ~ ~ 7' ~ ~ ~
}
riff answer2 on twin {
  1'' ~ ~ ~ 7' ~ ~ ~
  6' ~ ~ ~ 5' ~ ~ ~
  4' ~ ~ ~ 3' ~ ~ ~
  4' ~ ~ ~ 2' ~ ~ ~
}

riff tap on kit { h . h .  h . h h }
riff beat on kit { k+h h s+h h  k+h k+h s+h h }
riff fast on kit { k+h s+h k+h s+h  k+h s+h k+h s+h }
riff ring on kit { k+x o s+o o  k+o k+o s+o o }
riff fill on kit { k+h s+h k+h s+h  [s s] [s s] [t t] [f f] }
riff end on gtr { 1p! ~ ~ ~  ~ ~ ~ ~ }
riff endlead on lead { 1'+3' ~ ~ ~  ~ ~ ~ ~ }
riff endlow on low { 1 ~ ~ ~  ~ ~ ~ ~ }
riff endkit on kit { k+x . . .  . . . . }

section "Eight Notes" {
  play arp
  play halfnotes
  chart pluck
}
section "One Violin" {
  play theme, answer
  play arp vol 0.7
  play halfnotes
  play tap
  chart lead
}
section "Two Violins" {
  play walk, climb
  play theme2, answer2
  play mute
  play ground
  play beat x7, fill
  chart lead
  star 5..6
}
section "Three Violins" {
  play leap, pour
  play sky
  play punk vol 0.8
  play ground
  play fast x7, fill
  chart lead
}
section "Plug It In" {
  play jump
  play theme2, answer2
  play sky
  play ground
  play ring x7, fill
  chart gtr
  star 1..2
}
section "The Famous Part" {
  play flight, spin
  play punk vol 0.7
  play sky
  play ground
  play fast x7, fill
  chart lead
  star 5..8
}
section "Lights Down" {
  play offbeat
  play arp vol 0.7
  play sky
  play halfnotes
  play tap
  chart lead
}
section "Up and Down" {
  play octaves, strum, drum
  play calm2, octaves2, strum2
  play mute x2, punk vol 0.8
  play ground
  play beat x7, fast x4, fill
  chart lead
  star 5..6
}
key E major
section "All of Them" {
  play flight, spin
  play calm2, flight2
  play punk vol 0.8
  play sky
  play ground
  play ring x7, fill
  chart lead
  star 1..4
}
section "Farewell" {
  play farewell, bow
  play theme2, answer2
  play jump
  play sky
  play ground
  play ring x7, fill
  chart lead
}
section "Together" {
  play end
  play endlead
  play endlow
  play endkit
  chart lead
}
`,
  },

  {
    id: 'summer-presto',
    art: 1,
    src: `strum 1
// Music: Antonio Vivaldi, the storm from Summer (The Four Seasons), 1725 (public domain).
// This thrash arrangement was written for Chartbuster. The lead guitar plays Vivaldi's solo violin. A few bars are left
// out, and the band stops for the duel, as his orchestra does.
title  "Summer (Presto)"
artist "Antonio Vivaldi"
bpm    132
beats  3
key    G minor
color  "#1d5b4f"

inst gtr  = guitar drive 0.85 tone 0.5 vol 0.7
inst lead = guitar drive 0.75 tone 0.75 vol 1 verb 0.3 pan -0.1
inst sky  = pad vol 0.5 verb 0.8
inst low  = bass drive 0.3 vol 0.9
inst kit  = drums vol 0.85

// ---------- the storm, each part with its guitar and bass ----------
riff thunder on lead {
  1'' 1'*11
  7' 1'*11
  6' 1'*11
  5' 1'*8 ~ . .
  . . . . . . . . . . . .
  5'' 5'*11
  4'' 5'*11
  3'' 5'*11
  2'' 5'*8 ~ . .
  . 5'' 4'' 3'' 2'' 1'' #7' #6' 5' 4' 3' 2'
}
riff thundergtr on gtr {
  1'm 1m*5 | 7m 1m*5 | 6m 1m*5 | 5m 1m*4 .
  . . . . . . | 5m*6 | 4m 5m*5 | 3m 5m*5
  2m 5m*4 . | . . . . . .
}
riff thunderlow on low {
  1'*6 | 7 1'*5 | 6 1'*5 | 5 1'*4 .
  . . . . . . | 5*6 | 4 5*5 | 3' 5*5
  2' 5*4 . | . . . . . .
}
riff burst on lead {
  1'*12
  1' 1''' 7'' 6'' 5'' 4'' 3'' 2'' 1'' 7' 6' 5'
  4'*12
  4' 3''' 2''' 1''' 7'' 6'' 5'' 4'' 3'' 2'' 1'' 7'
  6'*12
  6' 5''' 4''' 3''' 2''' 1''' #7'' #6'' 5'' 4'' 3'' 2''
  1''*12
  1'' 5''' 4''' 3''' 2''' 1''' #7'' #6'' 5'' 4'' 3'' 2''
  1''*12
}
riff burstgtr on gtr {
  1m*6 | 1m*6 | 4m*6 | 4m*6
  6m*6 | 6m*6 | 1'm*6 | 1'm*6
  1'm*6
}
riff burstlow on low {
  1'*6 | 1'*6 | 4*6 | 4*6
  6*6 | 6*6 | 1'*6 | 1'*6
  1'*6
}
riff wind on lead {
  5'' 1''*3 5'' 1''*3 5'' 1''*3
  5' 2'' 3'' 4'' 5'' #6'' #7'' 1''' 2''' ~ . .
  . 2'' 3'' 4'' 5'' #6'' #7'' 1''' 2''' ~ . .
  . 3'' 4'' 5'' 6'' #7'' 1''' 2''' 3''' ~ . .
  . 5'' #6'' #7'' 1''' 2''' 3''' 4''' 5''' ~ . .
  . 5'' #6'' #7'' 1''' 2''' 3''' 4''' 5''' ~ . .
  . 2'' 3'' 4'' 5'' #6'' #7'' 1''' 2''' ~ . .
  . 3'' 4'' 5'' 6'' #7'' 1''' 2''' 3''' ~ . .
  . 5'' #6'' #7'' 1''' 2''' 3''' 4''' 5''' ~ . .
  3''' 1''' 5'' 3'' 3''' 1''' 5'' 3'' 3''' 1''' 5'' 3''
  5'' 3'' 1'' 5' 5'' 3'' 1'' 5' 5'' 3'' 1'' 5'
  1'' 5' 3' 1' 1'' 5' 3' 1' 1'' 5' 3' 1'
}
riff windgtr on gtr {
  1'm 1'm 5m 1'm 5m 1'm | 5m*6 | 5m*6 | 5m*6
  5m*6 | 5m*6 | 5m*6 | 5m*6
  5m*6 | 1m*6 | 1m*6 | 1m*6
}
riff windlow on low {
  1' 1' 5 1' 5 1' | 5*6 | 5*6 | 5*6
  5*6 | 5*6 | 5*6 | 5*6
  5*6 | 1'*6 | 1'*6 | 1'*6
}
riff hail on lead {
  1'' #3'' 1'' #3'' 1'' #3'' 1'' #3'' 1'' #3'' 1'' #3''
  1'' 4'' 1'' 4'' 1'' 4'' 1'' 4'' 1'' 4'' 1'' 4''
  1'' #4'' 1'' #4'' 1'' #4'' 1'' #4'' 1'' #4'' 1'' #4''
  2'' 5'' 2'' 5'' 2'' 5'' 2'' 5'' 2'' 5'' 2'' 5''
  2'' 5'' 2'' 5'' 2'' 5'' 2'' 5'' 2'' 5'' 2'' 5''
  2'' #4'' 2'' #4'' 2'' #4'' 2'' #4'' 2'' #4'' 2'' #4''
  5'' 5' #6' 7' 1'' 2'' #3'' #4'' 5'' 2'' #3'' #4''
  5'' #6'' 7'' 1''' 2''' 5'' #6'' 7'' 1''' 2''' #3''' #4'''
  5''' ~ ~ ~ . 2''' 2''' #4''' #4''' #6''' #6''' 2''''
}
riff hailgtr on gtr {
  1m*6 | 4m*6 | 2m*6 | 5m*6
  2m*6 | 2m*6 | 5m 5m . . . . | . . . . . .
  5m 5m . . . .
}
riff haillow on low {
  1'*6 | 4*6 | 2'*6 | 5*6
  2'*6 | 2'*6 | 5 5 . . . . | . . . . . .
  5 5 . . . .
}
riff duel on lead {
  2'''' 2''' 5' 2''' 1'''' 2''' 5' 2''' 7''' 2''' 5' 2'''
  #6''' 2''' 5' 2''' 7''' 2''' 5' 2''' 1'''' 2''' 5' 2'''
  2'''' 2''' 5' 2''' 1'''' 2''' 5' 2''' 7''' 2''' 5' 2'''
  6''' ~ ~ ~ . 5'' 5'' 7'' 7'' 2''' 2''' 5'''
  5''' 5'' 5' 5'' 4''' 5'' 5' 5'' 3''' 5'' 5' 5''
  2''' 5'' 5' 5'' 3''' 5'' 5' 5'' #4''' 5'' 5' 5''
  5''' 5'' 5' 5'' 4''' 5'' 5' 5'' 3''' 5'' 5' 5''
  2''' ~ ~ ~ . 2'''' 2'''' 1'''' 1'''' 7''' 7''' 6'''
  6''' 5''' 5''' 4''' 4''' 3''' 3''' 2''' 2''' 1''' 1''' 7''
  7'' #6'' #6'' 5'' 5'' 4'' 4'' 3'' 3'' 2'' 2'' #1''
}
riff breath on lead {
  5' ~ 5' ~ 5' ~ 5'' ~ 7'' ~ 2''' ~
  3''' ~ 5' ~ 5' ~ 5'' ~ 1''' ~ 3''' ~
  3''' ~ #6' ~ #6' ~ #6'' ~ 1''' ~ 3''' ~
  2''' ~ 7' ~ 7' ~ 4'' ~ 7'' ~ 2''' ~
  2''' ~ 5' ~ 5' ~ 5'' ~ 7'' ~ 2''' ~
  1''' ~ 6' ~ 6' ~ 3'' ~ 6'' ~ 1''' ~
  1''' ~ 4' ~ 4' ~ 4'' ~ 6'' ~ 1''' ~
  1''' ~ 5' ~ 5' ~ #3'' ~ 5'' ~ 1''' ~
  7'' ~ 5' ~ 5' ~ #3'' ~ 5'' ~ 7'' ~
}
riff breathgtr on gtr {
  5m 4m 2m 7m 5m 7m | 1m 7m 5m 3m 1m 1'm | 4m 3m 1'm #6m 4m 4m | 7m #6m 4m 2m 7m 7m
  3m 2m 7m 5m 3m 3m | 6m 5m 3m 1m 6m 6m | #1m 1'm 6m 4m #1m #1m | #3m 2m 7m 5m #3m #3m
  1m 7m 5m #3m 1m 1'm
}
riff breathlow on low {
  5 4 2' 7 5 7 | 1' 7 5 3' 1' 1' | 4 3' 1' #6 4 4 | 7 #6 4 2' 7 7
  3' 2' 7 5 3' 3' | 6 5 3' 1' 6 6 | #1' 1' 6 4 #1' #1' | #3 2' 7 5 #3 #3
  1' 7 5 #3 1' 1'
}
riff dark on lead {
  6'' 6' 7' 1'' #1'' #3'' 4'' 5'' 6'' ~ . .
  . 6' 7' 1'' #1'' #3'' 4'' 5'' 6'' ~ . .
  . 6' 7' 1'' #1'' #3'' 4'' 5'' 6'' ~ . .
  6' 4'' 3'' 4'' 6' 4'' 3'' 4'' 6' 4'' 3'' 4''
  7' 4'' 3'' 4'' 7' 4'' 3'' 4'' 7' 4'' 3'' 4''
  1'' 4'' #3'' 4'' 1'' 4'' #3'' 4'' 1'' #3'' 2'' #3''
  4'' 4'*11
  3'' 4'*11
  #1'' 4'*11
  1'' 4'*8 ~ . .
}
riff darkgtr on gtr {
  4m 1'm 1'm 6m 4m 6m | 1'm*3 6m 4m 6m | 1'm*3 6m 4m 6m | 6m*6
  7m*6 | 1'm*4 1m 1m | 4m*6 | 3m 4m*5
  #1m 4m*5 | 1'm 4m*4 .
}
riff darklow on low {
  4 1' 1' 6 4 6 | 1'*3 6 4 6 | 1'*3 6 4 6 | 6*6
  7*6 | 1'*6 | 4*6 | 3' 4*5
  #1' 4*5 | 1' 4*4 .
}
riff climb on lead {
  1''' 4'' 6'' 4'' 6'' 4'' 6'' 4'' 6'' 4'' 6'' 4''
  1''' #3'' 5'' #3'' 5'' #3'' 5'' #3'' 5'' #3'' 5'' #3''
  1''' 4'' 6'' 4'' 6'' 4'' 6'' 4'' 6'' 4'' 6'' 4''
  7'' 3'' 5'' 3'' 5'' 3'' 5'' 3'' 5'' 3'' 5'' 3''
  1''' 3'' 6'' 3'' 6'' 3'' 6'' 3'' 6'' 3'' 6'' 3''
  6'' 1''' 1''' #1''' #1''' 3''' 3''' 4''' 4''' 5''' 5''' 6'''
  6''' 3''' 1''' 6'' 6''' 3''' 1''' 6'' 6''' 3''' 1''' 6''
  7'' #1''' #1''' 3''' 3''' 4''' 4''' 5''' 5''' 6''' 6''' 7'''
  7''' 4''' 2''' 7'' 7''' 4''' 2''' 7'' 7''' 4''' 2''' 7''
  1''' 3''' 3''' 4''' 4''' 5''' 5''' 6''' 6''' 7''' 7''' 1''''
  1'''' 5''' #3''' 1''' 1'''' 5''' #3''' 1''' 1'''' 5''' #3''' 1'''
  6''' 4'*11
  #1'' 4'*3 #1'' 4'*3 #1'' 4'*3
  #3'*12
}
riff climbgtr on gtr {
  4m*6 | 1m 1m . . . . | 4m*6 | 3m 3m . . . .
  6m*6 | 1m 1m . . . . | 1m 1'm 1'm 1m 1m 1'm | #1m #1m . . . .
  2m*6 | 3m 3m . . . . | #3m*6 | 4m*6
  #1m 4m #1m 4m #1m 4m | #3m*6
}
riff climblow on low {
  4*6 | 1' 1' . . . . | 4*6 | 3' 3' . . . .
  6*6 | 1' 1' . . . . | 1'*6 | #1' #1' . . . .
  2'*6 | 3' 3' . . . . | #3*6 | 4*6
  #1' 4 #1' 4 #1' 4 | #3*6
}
riff rise on lead {
  5'*4 #7' 5'*3 2'' 5'*3
  3'' 5'*3 4'' 5'*3 5'' 5'*3
  6'' 5'*3 #7'' 5'*3 1''' 5'*3
  2''' 5'*3 3''' 5'*3 4''' 5'*3
  5''' 5'' 4'' 3'' 2'' 1'' #7' #6' 5' 4' 3' 2'
}
riff risegtr on gtr {
  5m*6 | 5m*6 | 5m*6 | 5m*6
  5m 5m . . . .
}
riff riselow on low {
  5*6 | 5*6 | 5*6 | 5*6
  5 5 . . . .
}
riff burst2 on lead {
  1'*12
  1' 1''' 7'' 6'' 5'' 4'' 3'' 2'' 1'' 7' 6' 5'
  4'*12
  4' 3''' 2''' 1''' 7'' 6'' 5'' 4'' 3'' 2'' 1'' 7'
  6'*12
  6' 5''' 4''' 3''' 2''' 1''' #7'' #6'' 5'' 4'' 3'' 2''
  1''*12
  5'' 1'' 1' 1'' 6'' 1'' 1' 1'' #7'' 1'' 1' 1''
  1''' 1'' 1' 1'' 7'' 1'' 1' 1'' 6'' 1'' 1' 1''
  5'' 1'' 1' 1'' 6'' 1'' 1' 1'' #7'' 1'' 1' 1''
  1''' 1'' 1' 1'' 7'' 1'' 1' 1'' 6'' 1'' 1' 6''
  5'' 1'' 2'' 3'' 4'' 5'' #6'' #7'' 1''' 2''' 3''' 2'''
  1''' 7'' 6'' 5'' 4'' 3'' 2'' 1'' #7' #6' 5' 4'
}
riff burst2gtr on gtr {
  1m*6 | 1m*6 | 4m*6 | 4m*6
  6m*6 | 6m*6 | 1'm*6 | 1'm 1'm 1m*4
  1m*6 | 1m*6 | 1m*6 | 1m 1m . . . .
  . . . . . .
}
riff burst2low on low {
  1'*6 | 1'*6 | 4*6 | 4*6
  6*6 | 6*6 | 1'*6 | 1'*6
  1'*6 | 1'*6 | 1'*6 | 1' 1' . . . .
  . . . . . .
}
riff flood on lead {
  3' 1' 3' 1' 3' 1' 3' 1' 3' 1' 3' 1'
  6' 5' #7' #6' 1'' #7' 2'' 1'' 3'' 2'' 4'' 3''
  5'' 4'' 6'' 5'' 7'' #6'' 1''' #7'' 2''' 1''' 3''' 2'''
  6' 5' #7' #6' 1'' #7' 2'' 1'' 3'' 2'' 4'' 3''
  5'' 4'' 6'' 5'' 7'' #6'' 1''' #7'' 2''' 1''' 3''' 2'''
  5'*12
  1'' 5' 3' 1' 1'' 5' 3' 1' 1'' 5' 3' 1'
  1''*12
  #7'*12
  1'' 5' 3' 1' 1'' 5' 3' 1' 1'' 5' 3' 1'
  1''*12
  #7'*12
  1''*4 3''*4 5''*4
  1'''*4 3'''*4 1'''*4
  5''*4 3''*4 1''*4
}
riff floodgtr on gtr {
  3m*6 | 5m 5m . . . . | . . . . . . | . . . . . .
  . . . . . . | 5m 4m 2m 2m #7m 5m | 3m*6 | 4m*6
  5m*6 | 1m 1m 3m*4 | 4m*6 | 5m*6
  1m*6 | 1m*6 | 1m*6
}
riff floodlow on low {
  3'*6 | 5 5 . . . . | . . . . . . | . . . . . .
  . . . . . . | 5 4 2' 2' #7 5 | 3'*6 | 4*6
  5*6 | 1' 1' 3'*4 | 4*6 | 5*6
  1'*6 | 1'*6 | 1'*6
}

riff last on lead { 1'' ~ ~ ~ ~ . }
riff lastgtr on gtr { 1p! ~ ~ ~ ~ . }
riff lastlow on low { 1 ~ ~ ~ ~ . }
riff lastkit on kit { k+x . . . . . }
// ---------- before and around it ----------
riff clouds on sky { 1c | 6,c | 4,c | 5,+#7,+2 }
riff heavy on gtr { 1p! ~ ~ ~ 1m 1m | 6,p! ~ ~ ~ 6,m 6,m | 4p! ~ ~ ~ 4m 4m | 5p! ~ 5p 5m 5p 5p }
riff heavylow on low { 1 ~ ~ ~ 1 1 | 6, ~ ~ ~ 6, 6, | 4, ~ ~ ~ 4, 4, | 5, ~ 5, 5, 5, 5, }
riff rumble on kit { k . . . t t | k . . . f f }
riff rain on kit { h . h . h . }
riff rock on kit { k+h h s+h h s+h h }
riff gust on kit { k+h k s+h k k+h k }
riff blast on kit { k+o [k k] s+o [k k] s+o [k k] }
riff stop on kit { k+x . . . . . }
riff fill on kit { k+h h [s s] [s s] [t t] [f f] }

section "The Air Is Heavy" {
  play heavy
  play heavylow
  play clouds
  play rumble
  chart gtr
}
section "First Drops" {
  play thunder
  play thundergtr
  play thunderlow
  play rock x4, stop, rock x4, fill
  chart lead density 0.8
}
section "Cloudburst" {
  play burst
  play burstgtr
  play burstlow
  play gust x8, fill
  chart lead
  star 1..4
}
section "Wind" {
  play wind
  play windgtr
  play windlow
  play rock x8, blast x3, fill
  chart lead
}
section "Hail" {
  play hail
  play hailgtr
  play haillow
  play gust x8, fill
  chart lead
  star 5..8
}
section "One Against the Storm" {
  play duel
  play rain
  chart lead density 0.7
}
section "A Breath" {
  play breath
  play breathgtr
  play breathlow
  play rock x8, fill
  chart lead density 0.7
}
section "The Sky Goes Dark" {
  play dark
  play darkgtr
  play darklow
  play gust x9, fill
  chart lead
}
section "Lightning" {
  play climb
  play climbgtr
  play climblow
  play rock x6, gust x7, fill
  chart lead
  star 7..12
}
section "It Rises" {
  play rise
  play risegtr
  play riselow
  play blast x4, fill
  chart lead density 0.8
}
section "Cloudburst Again" {
  play burst2
  play burst2gtr
  play burst2low
  play gust x12, fill
  chart lead
  star 8..11
}
section "The Flood" {
  play flood, last
  play floodgtr, lastgtr
  play floodlow, lastlow
  play blast x14, fill, lastkit
  chart lead
}
`,
  },

  {
    id: 'rondo-alla-turca',
    art: 3,
    src: `strum 1
// Music: Wolfgang Amadeus Mozart, the end of the Piano Sonata in A major, K. 331, about 1783 (public domain).
// Mozart wrote it to sound like a Turkish janissary band, with drums and cymbals. In this arrangement, written for
// Chartbuster, the band is real and an oud leads it. The whole piece is here, without the repeats.
title  "Rondo alla Turca"
artist "Wolfgang Amadeus Mozart"
bpm    126
beats  2
key    A minor
color  "#a83246"

inst oud  = clean tone 0.65 vol 1 verb 0.35
inst saz  = clean tone 0.8 vol 0.5 verb 0.3 pan 0.4
inst lead = guitar drive 0.6 tone 0.75 vol 0.95 verb 0.3 pan -0.1
inst gtr  = guitar drive 0.7 tone 0.55 vol 0.7
inst sky  = pad vol 0.45 verb 0.8
inst low  = bass vol 0.9
inst kit  = drums vol 0.85

// ---------- the tune in A minor ----------
riff pickup on oud { . | . | . | . . . . 2 1 #7, 1 }
riff tune on oud {
  3' ~ . . 4' 3' 2' 3' | 5' ~ . . 6' 5' #4' 5'
  2'' 1'' #7' 1'' 2'' 1'' #7' 1'' | 3'' ~ ~ ~ 1'' ~ 3'' ~
  2'' ~ 1'' ~ 7' ~ 1'' ~ | 2'' ~ 1'' ~ 7' ~ 1'' ~
  2'' ~ 1'' ~ 7' ~ #6' ~ | 5 ~ ~ ~ 2 1 #7, 1
}
riff tune2 on oud {
  3' ~ . . 4' 3' 2' 3' | 5' ~ . . 6' 5' #4' 5'
  2'' 1'' #7' 1'' 2'' 1'' #7' 1'' | 3'' ~ ~ ~ 1'' ~ 3'' ~
  2'' ~ 1'' ~ 7' ~ 1'' ~ | 2'' ~ 1'' ~ 7' ~ 1'' ~
  2'' ~ 1'' ~ 7' ~ #6' ~ | 5' ~ ~ ~ 5' ~ 6' ~
}
riff bridge on oud {
  7' ~ 7' ~ 1'' 7' 6' 5' | 4' ~ 7 ~ 5' ~ 6' ~
  7' ~ 7' ~ 1'' 7' 6' 5' | 4' ~ ~ ~ 3' ~ 4' ~
  5' ~ 5' ~ 6' 5' 4' 3' | 2' ~ 5 ~ 3' ~ 4' ~
  5' ~ 5' ~ 6' 5' 4' 3' | 2' ~ ~ ~ 2' 1' #7 1'
}
riff back on oud {
  3' ~ . . 4' 3' 2' 3' | 5' ~ . . 6' 5' #4' 5'
  2'' 1'' #7' 1'' 2'' 1'' #7' 1'' | 3'' ~ . . 1'' ~ 2'' ~
  3'' ~ 2'' ~ 1'' ~ #7' ~ | 1'' ~ 5' ~ 6' ~ 4' ~
  3' ~ ~ ~ 2' ~ ~ [1' 2'] | 1' ~ ~ ~ 1'' ~ 2'' ~
}

// ---------- the march in A major ----------
riff march on lead {
  3'' ~ ~ ~ 1'' ~ 2'' ~ | 3'' ~ 2'' ~ 1'' ~ 7' ~
  6' ~ 7' ~ 1'' ~ 2'' ~ | 7' ~ 5' ~ 1'' ~ 2'' ~
  3'' ~ ~ ~ 1'' ~ 2'' ~ | 3'' ~ 2'' ~ 1'' ~ 7' ~
  6' ~ 2'' ~ 7' ~ 5' ~ | 1'' ~ ~ ~ 3'' 4'' 3'' 2''
}
riff march2 on lead {
  3'' ~ ~ ~ 1'' ~ 2'' ~ | 3'' ~ 2'' ~ 1'' ~ 7' ~
  6' ~ 7' ~ 1'' ~ 2'' ~ | 7' ~ 5' ~ 1'' ~ 2'' ~
  3'' ~ ~ ~ 1'' ~ 2'' ~ | 3'' ~ 2'' ~ 1'' ~ 7' ~
  6' ~ 2'' ~ 7' ~ 5' ~ | 1'' ~ ~ ~ 2' 1' 7 1'
}
riff octaves on lead {
  3' 3'' . . 1' 1'' 2' 2'' | 3' 3'' 2' 2'' 1' 1'' 7 7'
  6 6' 7 7' 1' 1'' 2' 2'' | 7 7' 5 5' 1' 1'' 2' 2''
  3' 3'' . . 1' 1'' 2' 2'' | 3' 3'' 2' 2'' 1' 1'' 7 7'
  6 6' 2' 2'' 7 7' 5 5' | 1'' ~ ~ [~ ~ 1'] 1'' ~ ~ ~
}

// ---------- the oud runs, in F sharp minor and A major ----------
riff run on oud {
  3'' 4'' 3'' 2'' 1'' 3'' 2'' 1'' | #7' 1'' 2'' #7' 5' #6' #7' 5'
  1'' #7' 1'' 2'' 3'' 2'' 3'' 4'' | 5'' #4'' 5'' #4'' 5'' 6'' 5'' 4''
  3'' 4'' 3'' 2'' 1'' 3'' 2'' 1'' | 7' 1'' 2'' 7' 5' #6' 7' 5'
  #6' 7' 1'' #6' #4' 5' #6' #4' | 5' ~ ~ ~ 7' 6' 5' 4'
}
riff sprint on oud {
  1' 2' 3' 4' 5' 6' 7' 1'' | 1'' 7' 6' 5' 5' 4' 3' 2'
  1' 2' 3' 4' 5' 6' 7' 1'' | #1'' ~ 2'' ~ 5' 4' 3' 2'
  1' 2' 3' 4' 5' 6' 7' 1'' | 1'' 7' 6' 5' 5' 4' 3' 2'
  3' 5' 1' 3' 2' 4' 7 2' | 1' ~ ~ ~ 3'' 4'' 3'' 2''
}
riff run2 on oud {
  3'' 4'' 3'' 2'' 1'' 3'' 2'' 1'' | #7' 1'' 2'' #7' 5' #6' #7' 5'
  1'' #7' 1'' 2'' 3'' 2'' 3'' 4'' | 5'' #4'' 5'' #4'' 5'' #4'' 5'' #3''
  6'' 5'' 6'' 5'' 6'' 5'' 6'' 5'' | 6'' 5'' 4'' 3'' 2'' 3'' 4'' 2''
  3'' 4'' 5'' 1'' #7' 1'' 2'' #7' | 1'' ~ ~ ~ 3'' ~ 4'' ~
}

// ---------- the end ----------
riff coda on lead {
  3'' ~ ~ 3'' 3'' ~ ~ ~ | ~ ~ ~ ~ 3'' ~ ~ ~
  ~ ~ ~ ~ 4'' 3'' 2'' 3'' | 4'' 3'' 2'' 3'' 4'' ~ ~ ~
  ~ ~ ~ ~ 3'' ~ 3'' ~ | 3'' ~ 3'' ~ 2'' ~ ~ ~
  ~ ~ 5'' ~ 3'' ~ ~ ~ | ~ ~ ~ ~ 3'' ~ ~ ~
  ~ ~ ~ ~ 4'' 3'' 2'' 3'' | 4'' 3'' 2'' 3'' 4'' ~ ~ ~
  ~ ~ ~ ~ 3'' ~ ~ ~ | ~ ~ ~ ~ 2'' ~ 2'' ~
}
riff coda2 on lead {
  2'' ~ 2'' ~ 1'' ~ ~ ~ | 3'' ~ ~ 3'' 3'' ~ ~ ~
  ~ ~ ~ ~ 3'' ~ ~ ~ | ~ ~ ~ ~ 4'' 3'' 2'' 3''
  4'' 3'' 2'' 3'' 4'' ~ ~ ~ | ~ ~ ~ ~ 3'' ~ 3'' ~
  3'' ~ 3'' ~ 2'' ~ ~ ~ | ~ ~ 5'' ~ 3'' ~ ~ ~
  ~ ~ ~ ~ 3'' ~ ~ ~ | ~ ~ ~ ~ 4'' 3'' 2'' 3''
  4'' 3'' 2'' 3'' 4'' ~ ~ ~ | ~ ~ ~ ~ 3'' ~ ~ ~
  ~ ~ ~ ~ 2'' ~ 2'' ~ | 2'' ~ 2'' ~ 1'' ~ ~ ~
  ~ ~ 3'' ~ 1'' ~ ~ ~ | ~ ~ 5'' ~ 1'' ~ ~ ~
  ~ ~ 3'' ~ 1'' ~ 3'' ~ | 1'' ~ 5'' ~ 1'' ~ ~ ~
  1'' ~ ~ ~ 1'' ~ ~ ~
}

// ---------- the band ----------
riff tunelow on low { 1 . 1 . | 1 . 1 . | 1 . 1 . | 1 . 1 . | 5, . 5, . | 5, . 5, . | 5, . 5, . | 5, ~ . . }
riff tunesaz on saz {
  . 1c . 1c | . 1c . 1c | . 1c . 1c | . 1c . 1c
  . 5,c . 5,c | . 5,c . 5,c | . 5,c . 5,c | 5,c ~ . .
}
riff bridgelow on low { 3, . 5, . | 7, ~ . . | 3, . 5, . | 7, ~ . . | 1, . 3, . | 5, ~ . . | 1, . 3, . | 5, ~ . . }
riff bridgesaz on saz {
  . 3c . 3c | 7,c ~ . . | . 3c . 3c | 7,c ~ . .
  . 1c . 1c | 5,+2 ~ . . | . 1c . 1c | 5,+2 ~ . .
}
riff backlow on low { 1 . 1 . | 1 . 1 . | 1 . 1 . | 6, . 6, . | 5, . 4, . | 3, . 4, . | 5, . 5, . | 1 ~ . . }
riff backsaz on saz {
  . 1c . 1c | . 1c . 1c | . 1c . 1c | . 1+#4+6 . 1+#4+6
  . 1c . 4+6+2' | . 1c . 4+6+2' | . 1c . 2+5+#7 | 1c ~ . .
}
riff marchgtr on gtr {
  1p! [1m 1m] 1p 1p | 1p! [1m 1m] 1p 1p | 4p! 4p #4+1' #4+1' | 5p! [5m 5m] 5p 5p
  1p! [1m 1m] 1p 1p | 1p! [1m 1m] 1p 1p | 4p! 4p 5p 5p | 1p! ~ . .
}
riff marchlow on low { 1 1 1 1 | 1 1 1 1 | 4, 4, #4, #4, | 5, 5, 5, 5, | 1 1 1 1 | 1 1 1 1 | 4, 4, 5, 5, | 1 ~ . . }
riff runlow on low { 1 . 1 . | 2 . 2 . | 1 . 1 . | #7, . #7, . | 1 . 1 . | 2 . 2 . | 2 . 2 . | 5, ~ . . }
riff runsky on sky { 1c | 5,+#7,+2 | 1c | 5,+#7,+2 | 1c | 7,+2+5 | 2+#4+#6 | 5,+7,+2 }
riff sprintlow on low { 1 1 1 1 | 2 2 7, 7, | 1 1 1 1 | 5, 5, 5, 5, | 1 1 1 1 | 2 2 7, 7, | 1 6, 4, 5, | 1 ~ . . }
riff sprintgtr on gtr {
  1p! 1m 1p 1m | 5p! 5m 5p 5m | 1p! 1m 1p 1m | 5p! 5m 5p 5m
  1p! 1m 1p 1m | 5p! 5m 5p 5m | 1p 6,p 4p 5p | 1p! ~ . .
}
riff run2low on low { 1 . 1 . | 2 . 2 . | 1 . 1 . | 5, . 5, . | 4, . 4, . | 4, . 4, . | 5, . 5, . | 1 ~ . . }
riff run2sky on sky { 1c | 5,+#7,+2 | 1c | 5,+#7,+2 | 4,c | 4,+2 | 1+5 | 1c }
riff codalow on low {
  1*4 | 1*4 | 1*4 | 1 1 4, 4, | 4, 4, 1 1 | 1 1 5, 5, | 5, 5, 1 1
  1*4 | 1*4 | 1 1 4, 4, | 4, 4, 1 1 | 1 1 5, 5,
}
riff codagtr on gtr {
  1p! . 1m 1m | 1p . 1m 1m | 1p! . 1m 1m | 1p! 1p 4p! 4p | 4p 4p 1p! 1p | 1p 1p 5,p! 5,p | 5,p 5,p 1p! 1p
  1p . 1m 1m | 1p! . 1m 1m | 1p! 1p 4p! 4p | 4p 4p 1p! 1p | 1p 1p 5,p! 5,p
}
riff coda2low on low {
  5, 5, 1 1 | 1*4 | 1*4 | 1*4 | 1 1 4, 4, | 4, 4, 1 1 | 1 1 5, 5, | 5, 5, 1 1
  1*4 | 1*4 | 1 1 4, 4, | 4, 4, 1 1 | 1 1 5, 5, | 5, 5, 1 1 | 1*4 | 1*4 | 1*4 | 1*4 | 1 . 1 .
}
riff coda2gtr on gtr {
  5,p 5,p 1p! 1p | 1p! . 1m 1m | 1p . 1m 1m | 1p! . 1m 1m
  1p! 1p 4p! 4p | 4p 4p 1p! 1p | 1p 1p 5,p! 5,p | 5,p 5,p 1p! 1p
  1p . 1m 1m | 1p! . 1m 1m | 1p! 1p 4p! 4p | 4p 4p 1p! 1p | 1p 1p 5,p! 5,p | 5,p 5,p 1p! 1p
  1p [1m 1m] 1p! 1p | 1p [1m 1m] 1p! 1p | 1p [1m 1m] 1p! 1p | 1p [1m 1m] 1p! 1p | 1p! . 1p! .
}
riff drum on kit { k . k k }
riff tap on kit { k h k+s h }
riff janissary on kit { k+x h s+h k | k+h k s+h h }
riff roll on kit { k+h h s+h h | k+h s [s s] [s s] }
riff gallop on kit { k+h [k k] s+h [k k] }
riff last on kit { k+x k k+x . | k+x . k+x . }

section "Drums at the Gate" {
  play pickup
  play drum x2, roll
  chart oud
}
section "Rondo" {
  play tune
  play tunelow
  play tunesaz
  play tap
  chart oud
}
section "And Again" {
  play tune2
  play tunelow
  play tunesaz
  play janissary x3, roll
  chart oud
  star 5..8
}
section "Over the Bridge" {
  play bridge
  play bridgelow
  play bridgesaz
  play tap x6, roll
  chart oud
}
section "Rondo Returns" {
  play back
  play backlow
  play backsaz
  play janissary x3, roll
  chart oud
}
key A major
section "The Janissaries" {
  play march
  play marchgtr
  play marchlow
  play janissary x3, roll
  chart lead
  star 1..4
}
key F# minor
section "The Oud Runs" {
  play run
  play runsky
  play runlow
  play tap x6, roll
  chart oud
}
key A major
section "Up and Down the Hill" {
  play sprint
  play sprintgtr vol 0.7
  play sprintlow
  play gallop x6, roll
  chart oud
  star 5..8
}
key F# minor
section "Out of Breath" {
  play run2
  play run2sky
  play run2low
  play janissary x3, roll
  chart oud
}
key A major
section "The Janissaries Return" {
  play march2
  play marchgtr
  play marchlow
  play janissary x3, roll
  chart gtr
}
key A minor
section "One Last Rondo" {
  play tune2, bridge, back
  play tunelow, bridgelow, backlow
  play tunesaz, bridgesaz, backsaz
  play janissary x11, roll
  chart oud
  star 17..20
}
key A major
section "Everyone Marches" {
  play octaves
  play marchgtr
  play marchlow
  play gallop x6, roll
  chart lead
}
section "Fireworks" {
  play coda, coda2
  play codagtr, coda2gtr
  play codalow, coda2low
  play janissary x5, roll, janissary x7, gallop x3, last
  chart lead
  star 13..18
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
