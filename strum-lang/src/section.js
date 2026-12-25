// @ts-check
// Turns one section into events: when it plays, what sounds, and what the chart will follow.
import { fail } from './error.js';
import { evaluate } from './evaluate.js';
import { flatten } from './flatten.js';
import { inRange, LIMITS } from './limits.js';
import { DRUMS, KINDS, SCALES } from './music.js';

/** @import {SongEvent} from '../../src/types.js' */
/** @import {Scope} from './evaluate.js' */
/** @import {FlatNote} from './flatten.js' */
/**
 * @import {
 *   Part,
 *   Run,
 *   SectionPlan
 * } from './interpreter.js'
 */
/** @import {Pitch} from './notation.js' */
/** @import {StatementOf} from './parser.js' */

/** Beats are fractions, so two that should be the same may differ by this much. */
const TINY = 1e-6;

/**
 * @typedef {object} Timing
 * @property {number} beats The length of the section.
 * @property {number} length The same in seconds.
 * @property {number} endBpm
 * @property {(beat: number) => number} timeOf When a beat of the grid comes, in
 *   seconds from the start of the song.
 * @property {(beat: number) => number} noteTimeOf The same for a note, which
 *   swing may delay.
 */

/**
 * Adds a section to the end of the song.
 *
 * @param {Run} run
 * @param {StatementOf<'section'>} statement
 * @param {Scope} scope
 * @param {SectionPlan} plan
 */
export function addSection(run, statement, scope, plan) {
  const { song, beatsPerBar } = run;
  const { name, line } = statement;
  const start = run.time;
  const startBpm = run.bpm;
  const timing = planTiming(run, statement, scope, plan);
  const { beats, endBpm, timeOf } = timing;
  const counts = addLayers(run, plan, timing, line);
  addHandChart(run, plan, timing);
  const lead = findLead(run, plan, counts, statement);
  addStarPhrases(run, plan, timing);
  for (let beat = 0; beat < beats; beat++) song.beats.push({ t: timeOf(beat), bar: beat % beatsPerBar === 0 });
  run.time = start + timing.length;
  run.bpm = endBpm;
  song.sections.push({
    name,
    line,
    t: start,
    end: run.time,
    spb: timing.length / beats,
    spb0: 60 / startBpm / run.rate,
    spb1: 60 / endBpm / run.rate,
    beats,
    ease: plan.ease,
    bpb: beatsPerBar,
    lead,
    hand: !!plan.hand,
    density: plan.density,
  });
}

/**
 * @param {Run} run
 * @param {StatementOf<'section'>} statement
 * @param {Scope} scope
 * @param {SectionPlan} plan
 * @returns {Timing}
 */
function planTiming(run, { name, times, bars, to, line }, scope, plan) {
  const start = run.time;
  const secondsPerBeat = 60 / run.bpm / run.rate;
  const oneTurn = bars
    ? inRange(evaluate(run, bars, scope), 1, 256, 'bars', line) * run.beatsPerBar
    : naturalLength(plan, run.beatsPerBar);
  const beats = oneTurn * Math.floor(times ? inRange(evaluate(run, times, scope), 1, 64, 'x', line) : 1);
  if (!beats) fail(`Section “${name}” has nothing to play`, line);
  const endBpm = to ? inRange(evaluate(run, to, scope), 40, 300, 'to', line) : run.bpm;

  // the tempo glides evenly from one to the other
  const change = endBpm / run.bpm - 1;
  /** @type {(beat: number) => number} */
  const glide = (beat) =>
    Math.abs(change) < 1e-9
      ? beat * secondsPerBeat
      : ((secondsPerBeat * beats) / change) * Math.log(1 + (change * beat) / beats);
  const length = glide(beats);
  if (start + length > LIMITS.seconds) fail('This song is longer than 15 minutes', line);
  const middle = 0.5 + run.swing / 3; // where swing puts the second half of a beat
  /** @type {(beat: number) => number} */
  const swing = (beat) => {
    const whole = Math.floor(beat);
    const part = beat - whole;
    return whole + (part < 0.5 ? part * 2 * middle : middle + (part - 0.5) * 2 * (1 - middle));
  };
  return {
    beats,
    length,
    endBpm,
    timeOf: (beat) => start + glide(beat),
    noteTimeOf: (beat) => start + glide(swing(beat)),
  };
}

/**
 * The length of the longest part, in beats, for a section that does not give
 * its own.
 *
 * @param {SectionPlan} plan
 * @param {number} beatsPerBar
 */
function naturalLength({ layers, hand }, beatsPerBar) {
  /** @type {(part: Part) => number} */
  const lengthOf = ({ riff, speed, times }) => ((riff.bars.length * beatsPerBar) / speed) * times;
  return Math.max(
    0,
    ...layers.map((parts) => parts.reduce((sum, part) => sum + lengthOf(part), 0)),
    hand ? hand.bars.length * beatsPerBar : 0,
  );
}

/**
 * Adds what the play statements ask for, each repeated until the section is
 * full.
 *
 * @param {Run} run
 * @param {SectionPlan} plan
 * @param {Timing} timing
 * @param {number} line
 * @returns {Record<string, number>} How many notes each instrument plays.
 */
function addLayers(run, { layers }, timing, line) {
  const { beats } = timing;
  /** @type {Record<string, number>} */
  const counts = Object.create(null);
  /** @type {(part: Part, start: number) => void} */
  const addOnce = (part, start) => {
    const { instrument, bars } = part.riff;
    const riffLength = bars.length * run.beatsPerBar;
    for (const note of flatten(run, bars, run.beatsPerBar, part.line)) {
      const inRiff = part.reversed ? riffLength - note.beat - note.length : note.beat;
      const beat = start + inRiff / part.speed;
      if (beat >= beats - TINY) continue;
      run.song.events.push(makeEvent(run, part, note, beat, timing));
      counts[instrument] = (counts[instrument] || 0) + 1;
      if (run.song.events.length > LIMITS.events) fail('This song has too many notes', line);
    }
  };
  for (const parts of layers) {
    for (let position = 0; position < beats - TINY;) {
      for (const part of parts) {
        for (let turn = 0; turn < part.times; turn++) {
          if (position < beats - TINY) addOnce(part, position);
          position += (part.riff.bars.length * run.beatsPerBar) / part.speed;
        }
      }
    }
  }
  return counts;
}

/**
 * @param {Run} run
 * @param {Part} part
 * @param {FlatNote} note
 * @param {number} beat Where it starts in the section.
 * @param {Timing} timing
 * @returns {SongEvent}
 */
function makeEvent(run, part, note, beat, { beats, noteTimeOf }) {
  const { song, beatsPerBar } = run;
  const { instrument } = part.riff;
  const { step } = note;
  const length = Math.min(note.length / part.speed, beats - beat);
  /** @type {SongEvent} */
  const event = {
    b: beat,
    d: length,
    t: noteTimeOf(beat),
    dur: Math.max(0.03, noteTimeOf(beat + length) - noteTimeOf(beat)),
    inst: instrument,
    sec: song.sections.length,
    vel: part.volume * (step.accent ? 1.2 : 1),
    palm: step.palm,
    accent: step.accent,
    bpb: beatsPerBar,
  };
  if (song.insts[instrument].kind === 'drums') event.drums = drumsOf(note, instrument);
  else event.notes = midiNotesOf(run, part, note);
  return event;
}

/**
 * @param {FlatNote} note
 * @param {string} instrument
 */
function drumsOf({ pitches, step }, instrument) {
  return pitches.map(({ drum, degree }) => {
    if (drum) return drum;
    const letters = Object.keys(DRUMS).join(' ');
    return fail(`“${degree ?? 'That'}” is a note, but “${instrument}” is a drum kit. Use ${letters}`, step.line);
  });
}

/**
 * @param {Run} run
 * @param {Part} part
 * @param {FlatNote} note
 */
function midiNotesOf(run, part, { pitches, step }) {
  const { instrument } = part.riff;
  const { kind } = run.song.insts[instrument];
  /** @type {Set<number>} */
  const notes = new Set();
  for (const pitch of pitches) {
    if (pitch.drum) fail(`“${pitch.drum}” is a drum hit, but “${instrument}” is a ${kind}`, step.line);
    /** @type {(above: number) => number} */
    const midi = (above) => midiOf(run, part, pitch, KINDS[kind], above);
    notes.add(midi(0));
    if (step.power) notes.add(midi(0) + 7).add(midi(0) + 12);
    if (step.chord) notes.add(midi(2)).add(midi(4));
  }
  const sorted = [...notes].map((midi) => Math.round(midi)).sort((a, b) => a - b);
  if (!sorted.every((midi) => midi >= 12 && midi <= 115)) fail('This note is too high or too low to play', step.line);
  return sorted;
}

/**
 * @param {Run} run
 * @param {Part} part
 * @param {Pitch} pitch
 * @param {number} lowest The lowest that degree 1 may be on this instrument.
 * @param {number} above Degrees above the pitch, for the notes of a chord.
 */
function midiOf({ pitchClass, scale }, part, pitch, lowest, above) {
  if (pitch.midi != null) return pitch.midi + 12 * part.octaves;
  const { degree = 1, accidental = 0, octaves = 0 } = pitch;
  const semitones = SCALES[scale];
  const size = semitones.length;
  const base = lowest + ((((pitchClass - lowest) % 12) + 12) % 12);
  const index = degree + part.up + above - 1;
  const inScale = base + semitones[((index % size) + size) % size] + 12 * Math.floor(index / size);
  return inScale + accidental + 12 * (part.octaves + octaves);
}

/**
 * Adds a chart that was written by hand, repeated until the section is full.
 *
 * @param {Run} run
 * @param {SectionPlan} plan
 * @param {Timing} timing
 */
function addHandChart(run, { hand }, { beats, noteTimeOf }) {
  if (!hand) return;
  const { song, beatsPerBar } = run;
  for (let position = 0; position < beats - TINY; position += hand.bars.length * beatsPerBar) {
    for (const { beat, length, pitches, step } of flatten(run, hand.bars, beatsPerBar, hand.line)) {
      const start = position + beat;
      if (start >= beats - TINY) continue;
      const kept = Math.min(length, beats - start);
      const lanes = pitches.map(({ degree, accidental }) =>
        degree && degree <= 5 && !accidental ? degree - 1 : fail('A chart uses lanes 1 to 5', step.line),
      );
      song.hand.push({
        b: start,
        d: kept,
        t: noteTimeOf(start),
        dur: noteTimeOf(start + kept) - noteTimeOf(start),
        lanes: [...new Set(lanes)],
        sec: song.sections.length,
        bpb: beatsPerBar,
      });
    }
  }
}

/**
 * The instrument that the chart follows, and that goes quiet when the player
 * misses. Unless the song says which, it is the busiest one, with drums and
 * bass only if there is nothing else.
 *
 * @param {Run} run
 * @param {SectionPlan} plan
 * @param {Record<string, number>} counts
 * @param {StatementOf<'section'>} statement
 */
function findLead({ song }, { from }, counts, { name, line }) {
  if (from && from !== 'none' && !counts[from]) {
    fail(`The chart follows “${from}”, but it doesn't play in “${name}”`, line);
  }
  if (from) return from;
  /** @type {(instrument: string) => number} */
  const rank = (instrument) => {
    const { kind } = song.insts[instrument];
    return (kind === 'drums' ? 0 : kind === 'bass' ? 1000 : 1e5) + counts[instrument];
  };
  return Object.keys(counts).sort((a, b) => rank(b) - rank(a))[0] || null;
}

/**
 * @param {Run} run
 * @param {SectionPlan} plan
 * @param {Timing} timing
 */
function addStarPhrases(run, { stars }, { beats, noteTimeOf }) {
  const { song, beatsPerBar } = run;
  if (stars.length) run.starsGiven = true;
  for (const [first, last] of stars) {
    song.stars.push([
      noteTimeOf(Math.max(0, (first - 1) * beatsPerBar)) - 0.01,
      noteTimeOf(Math.min(beats, last * beatsPerBar)) - 0.01,
    ]);
  }
}
