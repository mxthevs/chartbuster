// Small songs that use what the built-in and rolled songs do not, so that a change to the compiler cannot go unnoticed.
// Never edit one: its fingerprint would change. Add a new one instead.
const HEAD = 'strum 1\nseed 5\ninst g = guitar\ninst b = bass\ninst k = drums\n';
const RIFFS = `${HEAD}riff a on g { 1 2 3 4  5 [6 7] 8 . | 5! ~ 3 1  [4 3] 2 1 ~ }\nriff low on b { 1*4 | 5,*4 }\nriff beat on k { k+h h s+h h  k k/t s+x o }\n`;
const PLAIN = 'section "Plain" { play a  play low  play beat }';

module.exports = {
  'steps and marks': `${HEAD}riff a on g { 1p 2c 3m 4! 5pm! 6c! 1+5 1+3+5m | 1' 1'' 1, #4 b7 b3' E2 F#3 Bb4p | [1 2 [3 4]]*2 5*3 ~ . }\nsection "s" { play a }`,
  'steps that may be left out': `${HEAD}riff a on g { 1? 2? [3 4]? 5 6? ~ 7? 8 | [1 2]?*3 5/6/7 1+3/2+4 3/5p? . }\nriff d on k { k? s/t h? k+x }\nsection "s" x4 { play a  play d }`,
  'every drum': `${HEAD}riff d on k { k s h o x r t f | k+h s+o x+f [r r] t! h? k/s/f k+s+x }\nsection "s" x2 { play d }`,
  'riffs in turn': `${RIFFS}section "s" { play a up 2, a rev, a x2 oct 1, a fast 2, a slow 2 vol 0.5, a up 1 oct -1 rev fast 1.5  play low  play beat }`,
  'fast and slow together': `${RIFFS}section "s" bars 6 { play a fast 2 slow 4  play low fast 0.5  play beat slow 3 }`,
  'hand-written chart in three lanes': `${RIFFS}section "s" x2 { play a  play beat  chart { 1 . 2 . | 1+3 ~ ~ [2 3] | 2? 1/3 . 3 } }`,
  'hand-written chart in five lanes': `${RIFFS}section "s" x2 { play a  chart { 1 2 3 4 5 ~ | 1+5 ~ ~ . 2+4 [3 4] } }\n${PLAIN}`,
  'charts by density': `${RIFFS}section "s" { play a  play low  chart b density 0.4 }\nsection "t" { play a  play beat  chart k density 0.7 }\nsection "u" { play a  chart none }`,
  'one instrument in two layers': `${RIFFS}riff c on g { 8 . 5 . 3+5 . [1 2] ~ }\nsection "s" x2 { play a  play c oct 1  play beat  play beat slow 2 }`,
  'ease and star': `${RIFFS}section "s" x4 { play a  ease in 2  ease out 2.5  star 1  star 3..4 }\nsection "t" x2 { play low  ease in 1  star }`,
  'tempo that glides': `${RIFFS}bpm 80\nsection "up" bars 4 to 200 { play a  play beat }\n${PLAIN}\nsection "down" bars 3 to 60.5 { play low }`,
  'swing and beats': `${RIFFS}swing 0.3\nbeats 3\n${PLAIN}\nbeats 7\nswing 0.5\nsection "s" x2 { play a  play low }\nbeats 5\nbpm 171\nsection "t" bars 3 { play a  play beat }`,
  'keys that change': `${RIFFS}key F# dorian\n${PLAIN}\nkey C blues\n${PLAIN}\nkey Bb major pentatonic\n${PLAIN}\nkey A locrian\n${PLAIN}\nkey G melodic minor\n${PLAIN}\nkey D lydian\n${PLAIN}`,
  'every instrument': `strum 1\n${['guitar', 'clean', 'bass', 'saw', 'square', 'pad', 'organ', 'bell'].map((kind, i) => `inst i${i} = ${kind} vol 0.${i + 1} pan -0.${i} drive 0.${i} tone 0.${i} verb 0.${i}\nriff r${i} on i${i} { 1 [2 3] 5c ~ }`).join('\n')}\nsection "s" { ${Array.from({ length: 8 }, (_, i) => `play r${i}`).join(' ')} }\nsection "t" { play r3 play r5 play r7 }`,
  'generated riffs': `${HEAD}gen m on g\ngen n on g bars 5 steps 12 density 0.9 low -3 high 12 leap 5 hold 0.8 seed 3\ngen o on g bars 1 steps 7 density 0.3 low 4 high 4\ngen p on b bars 9 steps 16 density 1 low 2 high 3\ngen q on k bars 4 steps 16 density 0.5\ngen r on k steps 6 density 0\nsection "s" { play m, n, o  play p  play q, r }`,
  'loops and choices': `${RIFFS}let n = 0\nrepeat 3 { let n = n + 1  if n % 2 == 0 { section "even" { play a up n } } else if n > 2 { section "third" { play low } } else { section "odd" { play beat } } }\nfor i in 3..1 { for j in 1..2 { section "s" bars 1 { play a up i * j - 1 } } }`,
  'sums': `${RIFFS}let a1 = (1 + 2) * 3 - 8 / 4 % 5\nlet b1 = -a1 + 10 / 0 + 7 % 0 + -7 % 3\nlet c1 = 1 < 2 && 3 >= 3 || 0\nlet d1 = !(1 != 1) + !5 + (2 <= 1) + (2 > 1) + (1 == 1) + .5\nlet e1 = min(4, 2, 3) + max(1, 6) + abs(-3) + floor(2.7)\nsection "s" x 1 + c1 { play a up a1 - 5  play low up b1 % 4  play a up floor(d1)  play a up e1 - 8 }`,
  'random numbers': `${RIFFS}for i in 1..6 { section "s" { play a up rand(-3, 5) vol 0.5 + rand(1) / 4  play low up pick(0, 2, 4) x rand(1, 2) } }\nseed 99\nif rand() { ${PLAIN} }\nsection "t" bars rand(2, 3) { play a up pick() }`,
  'definitions': `${RIFFS}let up1 = 1\ndef part(n, long) { section "Part" x long { play a up n + up1  play beat }  if n > 0 { part(n - 2, 1) } }\npart(4, 2)\ndef none() { }\nnone()`,
  'fast notes on few pitches': `${HEAD}bpm 190\nriff a on g { 1*8 | 1 1 5 5 1 1 5 5 | [1 1]*8 | 1+5! [2 2]*3 1+5 1+5 1+5! 1 }\nriff c on g { 1+5 ~ ~ ~ 3+7! ~ 8+5 [1 2] }\nsection "s" x2 { play a }\nsection "t" x2 { play c }`,
  'no version, comments and odd names': `// A song from before versions\ntitle "Old"  artist "Someone"  color "#123456"\ninst constructor = clean\ninst low = bass // the bass\ndef strum(x) { section "s" x x { play toString up x  play low2 } }\nriff toString on constructor {\n  // the tune\n  1 2 // half\n  3 | 4\n\n  5 ~\n}\nriff low2 on low { 1 }\nlet rand = 2\nlet up = 1\nstrum(rand)\nstrum(up || 0)\nstrum(0 || up)`,
  'two drum layers': `${RIFFS}riff more on k { x ~ k . f+t . h h }\nsection "s" x2 { play beat  play more }\nsection "t" x2 { play beat  play more  play a slow 2 }`,
  'sections that meet': `${HEAD}bpm 240\nriff a on g { . . . 1 ~ ~ ~ ~ | [1 2 3 4] 5 ~ ~ [6 7] 8 ~ ~ }\nriff c on g { 5 ~ ~ ~ }\nsection "s" { play a }\nsection "t" bars 1 { play c }\nsection "u" { play a, c }`,
};
