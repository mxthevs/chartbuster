// @ts-check
// Writes a song from a seed, in Strum. The same seed has to give the same song forever, so the order in which things
// are drawn must never change: not one draw more, less or earlier.
import { Strum } from '../../strum-lang/src/strum.js';

/**
 * @typedef {object} Style
 * @property {string[]} modes
 * @property {[from: number, to: number]} tempo In beats per minute.
 * @property {string} guitar The instrument of the main riff.
 * @property {string} lead The instrument of the solo.
 * @property {number} steps In each bar of the main riff.
 * @property {string} beat One bar of drums.
 * @property {string} loudBeat The same for the chorus.
 */

/** @type {Style[]} */
const STYLES = [
  {
    modes: ['minor', 'dorian'],
    tempo: [104, 136],
    guitar: 'guitar drive 0.7',
    lead: 'guitar drive 0.85 vol 0.8 verb 0.4',
    steps: 8,
    beat: 'k+h h s+h h  k+h k+h s+h h',
    loudBeat: 'k+x o s+o o  k+o k+o s+o o',
  },
  {
    modes: ['phrygian', 'minor'],
    tempo: [138, 164],
    guitar: 'guitar drive 0.95 tone 0.45',
    lead: 'guitar drive 0.9 vol 0.75 verb 0.5',
    steps: 16,
    beat: 'k+h k h k  s+h k h k',
    loudBeat: 'k+x . o k  s+o . k o',
  },
  {
    modes: ['major', 'mixolydian'],
    tempo: [148, 176],
    guitar: 'guitar drive 0.55',
    lead: 'square vol 0.5 verb 0.4',
    steps: 8,
    beat: 'k+h s+h k+h s+h  k+h [k s+h] k+h s+h',
    loudBeat: 'k+x o . o  s+o o k o',
  },
  {
    modes: ['dorian', 'minor'],
    tempo: [98, 118],
    guitar: 'clean drive 0.4',
    lead: 'saw vol 0.5 verb 0.5',
    steps: 8,
    beat: 'k+h h k+h h  s+h h h k',
    loudBeat: 'k+x h k+h o  s+h h k+h o',
  },
];
const KEYS = ['E', 'F', 'G', 'A', 'B', 'C', 'D'];
const COLORS = ['#a3122f', '#0f5c8a', '#b8430b', '#1d5b4f', '#7a1f5c', '#7a5200'];

/** Four chords, one for each bar, as degrees of the scale. */
const BRIGHT = [
  ['1', '5,', '6,', '4,'],
  ['1', '4', '5', '4'],
  ['6,', '4,', '1', '5,'],
];
const DARK = [
  ['1', '6,', '3', '7,'],
  ['1', '4', '6,', '7,'],
  ['1', '7,', '6,', '7,'],
];
/** @type {Record<string, string[][]>} */
const PROGRESSIONS = {
  major: BRIGHT,
  mixolydian: BRIGHT,
  phrygian: [
    ['1', '2', '1', '4'],
    ['1', '1', '3', '2'],
  ],
  minor: DARK,
  dorian: DARK,
};
/**
 * How the chorus plays each chord. It starts with the chord, and D is the chord
 * too.
 */
const HITS = ['p! ~ ~ ~  . . Dp Dp', 'p! ~ ~ .  Dp . Dp .', 'p! ~ . Dp  ~ . Dp ~'];

const FIRST_WORDS = 'Copper Velvet Broken Paper Midnight Sugar Hollow Electric Borrowed Winter'.split(' ');
const LAST_WORDS = 'Highway Antenna Lions Machine Orchard Riot Telegram Harbour Parade Engine'.split(' ');

/**
 * @param {number} seed
 * @returns {string} The source of a song.
 */
export function rollSong(seed) {
  const random = Strum.rng(seed);
  /** @type {<T>(list: T[]) => T} */
  const pick = (list) => list[Math.floor(random() * list.length)];
  /** @type {(from: number, to: number) => number} */
  const between = (from, to) => from + Math.floor(random() * (to - from + 1));

  // drawn in this order
  const style = pick(STYLES);
  const key = pick(KEYS);
  const mode = pick(style.modes);
  const chords = pick(PROGRESSIONS[mode]);
  const title = `${pick(FIRST_WORDS)} ${pick(LAST_WORDS)}`;
  const hit = pick(HITS);
  const bpm = between(...style.tempo);
  const color = pick(COLORS);
  const riff = { density: between(55, 75), high: between(4, 6) };
  const solo = { steps: pick([8, 16]), leap: between(2, 4) };

  const wall = chords.map((chord) => chord + hit.replaceAll('D', chord));
  const deep = chords.map((chord) => `${chord}*8`);
  return writeSong({ seed, style, key, mode, title, bpm, color, riff, solo, wall, deep });
}

/**
 * @param {{
 *   seed: number;
 *   style: Style;
 *   key: string;
 *   mode: string;
 *   title: string;
 *   bpm: number;
 *   color: string;
 *   riff: { density: number; high: number };
 *   solo: { steps: number; leap: number };
 *   wall: string[];
 *   deep: string[];
 * }} parts
 *   Wall and deep: a bar for each chord, on the guitar and the bass.
 */
function writeSong({ seed, style, key, mode, title, bpm, color, riff, solo, wall, deep }) {
  return `strum 1
// Rolled with seed ${seed}. Edit anything.
title  "${title}"
artist "Seed ${seed}"
seed   ${seed}
bpm    ${bpm}
key    ${key} ${mode}
color  "${color}"

inst gtr  = ${style.guitar}
inst lead = ${style.lead}
inst low  = bass
inst kit  = drums

gen  main on gtr bars 4 steps ${style.steps} density 0.${riff.density} low 1 high ${riff.high} hold 0.2
gen  solo on lead bars 4 steps ${solo.steps} density 0.7 low 5 high 13 leap ${solo.leap}
gen  tune on lead bars 4 steps 8 density 0.55 low 3 high 10 hold 0.8
riff root on low { 1*8 }
riff wall on gtr { ${wall.join(' | ')} }
riff deep on low { ${deep.join(' | ')} }
riff beat on kit { ${style.beat} }
riff loud on kit { ${style.loudBeat} }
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
