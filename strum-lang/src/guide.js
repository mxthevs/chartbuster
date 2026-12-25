// @ts-check
// The guide that the editor shows. It can also be copied, for example to give to an AI.

/**
 * Chapters, each with its title and rows of code and explanation.
 *
 * @type {[title: string, rows: [code: string, meaning: string][]][]}
 */
export const GUIDE = [
  [
    'Set up the song',
    [
      [
        'strum 1',
        'The version of the language. It comes first; only comments may stand above it. A song without it is version 1.',
      ],
      ['title "Name"   artist "You"', 'Shown on the poster.'],
      ['bpm 128   beats 4   swing 0.3', 'Speed, beats per bar, shuffle (0 to 0.5).'],
      [
        'key E minor',
        'Seven-note scales: major (or ionian), minor (natural minor, or aeolian), harmonic minor, melodic minor, dorian, phrygian, lydian, mixolydian, locrian. Shorter ones: minor pentatonic, major pentatonic (5 notes, so 6 is the next 1 up) and blues (6 notes). bpm and key can change between sections.',
      ],
      ['color "#a3122f"   seed 7', 'Poster and stage colour. The seed fixes every random choice.'],
      [
        'inst gtr = guitar drive 0.7',
        'Kinds: guitar, clean, bass, saw, square, pad, organ, bell, drums. Options: vol, pan, drive, tone, verb (0 to 1; pan -1 to 1).',
      ],
    ],
  ],
  [
    'Write riffs',
    [
      [
        'riff main on gtr { 1 . 3 4 | 5 ~ ~ . }',
        'Each bar is split evenly between its steps. A | or a new line starts the next bar, so keep a bar on one line. Numbers are notes of the key.',
      ],
      [
        '.   ~   [1 3]   1*4',
        'Rest, hold the last note, squeeze several notes into one step (played in turn, not as a chord), repeat a step.',
      ],
      ["1'   1,   #4   b7   E2", 'Octave up, octave down, sharp, flat, exact pitch.'],
      ['1p   1c   1m   1!   1+5', 'Power chord, full chord, palm mute, accent, notes together. They combine: 1pm!'],
      [
        '1+3+4   1+2+4   1+2+5',
        'Chords in short scales: 1c only makes an ordinary chord in seven-note scales. Spell it out instead: 1+3+4 in major pentatonic, 1+2+4 in minor pentatonic, 1+2+5 in blues.',
      ],
      [
        '1+5',
        'Power chords in locrian: 1p always adds a perfect fifth, which clashes with the flat fifth of the scale. 1+5 stays in the scale.',
      ],
      ['1?   1/3/5', 'Play it half of the time. Pick one at random.'],
      [
        'riff beat on kit { k h s h  k+h h s o }',
        'Drums: k kick, s snare, h hat, o open hat, x crash, r ride, t tom, f floor tom.',
      ],
      [
        'gen solo on gtr bars 4 steps 16 density 0.7 low 5 high 14',
        'Writes a riff for you. Also: leap (biggest jump), hold (0 to 1), seed.',
      ],
    ],
  ],
  [
    'Arrange',
    [
      [
        'section "Verse" x2 { play main  play beat }',
        'Everything in a section plays together. Short parts loop to fill it. Set a length with: section "Verse" bars 8',
      ],
      [
        'bpm 84   section "Rise" bars 4 to 170 { }',
        'Glides the tempo from 84 to 170 across the section, so a fast part does not start out of nowhere. The song stays at 170 after it. Works for slowing down too.',
      ],
      [
        'play main, main up 3, main x2 oct 1',
        'Commas play parts in turn. Also: vol 0.6, fast 2, slow 2, rev. Play takes riff names, not instrument names.',
      ],
    ],
  ],
  [
    'Make it playable',
    [
      [
        'chart gtr density 0.8',
        'Builds the note chart from an instrument. Leave it out to follow the lead part. "chart none" gives the player a break.',
      ],
      [
        'chart { 1 . 2 . | 1+3 ~ ~ . }',
        'Write the chart yourself. The numbers are lanes here, 1 to 5. Easy and Medium fold them into three.',
      ],
      [
        'ease in 2   ease out 2',
        'Builds the note chart up over the first 2 bars of the section, or winds it down over the last 2. The music does not change. Handy where a calm part meets a busy one.',
      ],
      ['star 3..4', 'Makes bars 3 to 4 of the section a star phrase.'],
    ],
  ],
  [
    'Program it',
    [
      ['let n = 3   repeat 4 { }   for i in 1..4 { }', 'Variables and loops.'],
      ['if i % 2 == 0 { } else { }', 'Choices. Operators: + - * / % == != < > <= >= && || !'],
      ['def drop(n) { section "Drop" { play main up n } }', 'Define a block, then run it with drop(2).'],
      ['rand(1, 5)   pick(1, 4, 5)', 'Seeded random numbers. Also: min, max, abs, floor.'],
      ['// a comment', 'Ignored.'],
    ],
  ],
];

/**
 * The whole guide as Markdown.
 *
 * @param {string} example The source of a song to show at the end.
 */
export const guideText = (example) =>
  '# Strum Lang, a song language\n\nA Strum Lang file (.strum) describes a song and its rhythm game chart. Easy and Medium use three lanes, Hard and Expert use five. For a busy Expert part, use 16th notes such as [5 6] and a wide range of pitches.\n' +
  GUIDE.map(([h, rows]) => `\n## ${h}\n` + rows.map(([c, d]) => `- \`${c}\`: ${d}`).join('\n')).join('\n') +
  '\n\n## Example\n\n```strum\n' +
  example.trim() +
  '\n```\n';
