// @ts-check

/** The song that a new one starts from, in Strum. */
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
