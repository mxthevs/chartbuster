// @ts-check
// What the language knows about music. Nothing here depends on a song.

/**
 * The notes of each scale, in semitones above its first.
 *
 * @type {Record<string, number[]>}
 */
export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
  locrian: [0, 1, 3, 5, 6, 8, 10],
  melodic: [0, 2, 3, 5, 7, 9, 11], // melodic minor, the rising form in both directions
  pentatonic: [0, 3, 5, 7, 10],
  'major pentatonic': [0, 2, 4, 7, 9],
  blues: [0, 3, 5, 6, 7, 10],
};
// other names for the same scales
Object.assign(SCALES, {
  aeolian: SCALES.minor,
  ionian: SCALES.major,
  'natural minor': SCALES.minor,
  'harmonic minor': SCALES.harmonic,
  'melodic minor': SCALES.melodic,
  'minor pentatonic': SCALES.pentatonic,
});

/**
 * Semitones above C.
 *
 * @type {Record<string, number>}
 */
export const PITCH_CLASSES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/**
 * The kinds of instrument, with the lowest MIDI note that degree 1 may be.
 *
 * @type {Record<string, number>}
 */
export const KINDS = { guitar: 40, clean: 40, bass: 28, saw: 52, square: 52, pad: 52, organ: 52, bell: 64, drums: 0 };

/** The letters for drum hits. */
export const DRUMS = {
  k: 'kick',
  s: 'snare',
  h: 'hat',
  o: 'open hat',
  x: 'crash',
  r: 'ride',
  t: 'tom',
  f: 'floor tom',
};
