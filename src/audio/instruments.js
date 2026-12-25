// @ts-check
// How each kind of instrument sounds: the effects that all its notes go through, and what makes one note.
import { DRUM_SOUNDS } from './drums.js';
import { frequencyOf, pluckedString } from './strings.js';

/**
 * @import {
 *   Instrument,
 *   SongEvent
 * } from '../../strum-lang/src/types.js'
 */
/** @import {Studio} from './context.js' */
/** @import {PluckedString} from './strings.js' */

/**
 * @typedef {object} InstrumentKind
 * @property {number} level How loud it is in the mix.
 * @property {number} reverb Unless the song gives its own, as for drive.
 * @property {number} [drive]
 * @property {(drive: number) => number} [evenOut] Makes up for the loudness
 *   that drive adds.
 * @property {(
 *   context: BaseAudioContext,
 *   tone: number,
 *   drive: number,
 * ) => AudioNode[]} effects
 * @property {(
 *   studio: Studio,
 *   output: AudioNode,
 *   event: SongEvent,
 *   at: number,
 * ) => void} play
 * @property {(studio: Studio, midi: number) => void} [prepare] Does the slow
 *   part of a note before the song starts.
 */

/**
 * @typedef {[wave: OscillatorType, ratio: number, volume: number]} Partial
 *   Ratio: to the pitch of the note.
 */

/** The longest that a string rings. */
const LONGEST_STRING = 2.8;

/** @type {Record<string, InstrumentKind>} */
export const INSTRUMENT_KINDS = {
  guitar: {
    level: 0.3,
    reverb: 0.18,
    drive: 0.7,
    evenOut: (drive) => 1.1 - drive * 0.4,
    effects: (context, tone, drive) => guitarEffects(context, tone, distortion(context, drive, '2x'), 3),
    ...strings({ bright: true, vibrato: true }),
  },
  clean: {
    level: 0.5,
    reverb: 0.18,
    drive: 0.15,
    effects: (context, tone, drive) => guitarEffects(context, tone, distortion(context, drive), 0),
    ...strings({ bright: true }),
  },
  bass: {
    level: 0.62,
    reverb: 0,
    drive: 0.1,
    evenOut: (drive) => 1.1 - drive * 1.2 * (1 - drive * 0.5),
    effects: (context, tone, drive) => [distortion(context, drive), filter(context, 'lowpass', 500 + tone * 1600)],
    ...strings({ bright: false }),
  },
  saw: synth(0.5, [
    ['sawtooth', 1, 0.6],
    ['sawtooth', 1.006, 0.5],
  ]),
  square: synth(0.42, [
    ['square', 1, 0.6],
    ['square', 1.004, 0.4],
  ]),
  pad: synth(
    0.42,
    [
      ['sawtooth', 0.997, 0.4],
      ['sawtooth', 1.004, 0.4],
      ['triangle', 0.5, 0.5],
    ],
    { attack: 0.12, release: 0.2, tail: 1 },
  ),
  organ: synth(0.42, [
    ['sine', 0.5, 0.4],
    ['sine', 1, 0.6],
    ['sine', 2, 0.35],
    ['sine', 3, 0.2],
  ]),
  bell: {
    level: 0.45,
    reverb: 0.18,
    effects: synthEffects,
    play: playBell,
  },
  drums: {
    level: 0.95,
    reverb: 0.1,
    effects: () => [],
    play(studio, output, { drums = [], vel }, at) {
      for (const drum of drums) DRUM_SOUNDS[drum](studio, output, at, vel);
    },
  },
};

/**
 * Sets up an instrument of the song.
 *
 * @param {Studio} studio
 * @param {Instrument} instrument
 * @param {AudioNode} output
 * @param {AudioNode} reverb
 * @returns {{ input: AudioNode; duck: GainNode; kind: InstrumentKind }} Notes
 *   go to input. Turning duck down mutes the instrument, and its reverb too.
 */
export function createChannel({ context }, instrument, output, reverb) {
  const kind = INSTRUMENT_KINDS[instrument.kind];
  const { tone = 0.55, vol = 1, pan = 0, verb = kind.reverb } = instrument;
  const drive = Math.max(0, Math.min(1, instrument.drive ?? kind.drive ?? 0));
  const input = context.createGain();
  const volume = context.createGain();
  const duck = context.createGain();
  const send = context.createGain();
  volume.gain.value = kind.level * vol * (kind.evenOut?.(drive) ?? 1);
  send.gain.value = verb;
  link(input, ...kind.effects(context, tone, drive), volume, duck, panner(context, pan), output);
  link(duck, send, reverb);
  return { input, duck, kind };
}

/**
 * Connects each node to the next.
 *
 * @param {AudioNode[]} nodes
 */
function link(...nodes) {
  nodes.reduce((from, to) => from.connect(to));
}

/**
 * @param {BaseAudioContext} context
 * @param {number} pan
 * @returns {AudioNode}
 */
function panner(context, pan) {
  // an old Safari: no left or right
  if (!('createStereoPanner' in context)) return /** @type {any} */ (context).createGain();
  const node = context.createStereoPanner();
  node.pan.value = Math.max(-1, Math.min(1, pan));
  return node;
}

/**
 * @param {BaseAudioContext} context
 * @param {BiquadFilterType} type
 * @param {number} frequency
 */
function filter(context, type, frequency, q = 0.7, gain = 0) {
  const node = context.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  node.gain.value = gain;
  return node;
}

/**
 * Overdrive, as of an amplifier that is turned up too far.
 *
 * @param {BaseAudioContext} context
 * @param {number} drive From 0 to 1.
 * @param {OverSampleType} [oversample] Less harsh, for more work.
 */
function distortion(context, drive, oversample = 'none') {
  const node = context.createWaveShaper();
  const amount = 1 + drive * drive * 34;
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) {
    const x = i / 511.5 - 1;
    curve[i] = Math.tanh(x * amount + 0.08) - Math.tanh(0.08);
  }
  node.curve = curve;
  node.oversample = oversample;
  return node;
}

/**
 * @param {BaseAudioContext} context
 * @param {number} tone
 * @param {AudioNode} drive
 * @param {number} middle How much to lift the middle, in decibels.
 */
function guitarEffects(context, tone, drive, middle) {
  return [
    filter(context, 'highpass', 90),
    drive,
    filter(context, 'highpass', 80),
    filter(context, 'peaking', 750, 0.8, middle),
    filter(context, 'lowpass', 2200 + tone * 4200, 0.9),
    filter(context, 'lowpass', 6500),
  ];
}

/**
 * @param {BaseAudioContext} context
 * @param {number} tone
 */
function synthEffects(context, tone) {
  return [filter(context, 'lowpass', 900 + tone * 7000)];
}

/**
 * An instrument that holds a note for as long as it is written.
 *
 * @param {number} level
 * @param {Partial[]} partials
 * @param {{ attack: number; release: number; tail: number }} [shape] Tail: how
 *   long it may still sound after the note.
 * @returns {InstrumentKind}
 */
function synth(level, partials, { attack, release, tail } = { attack: 0.008, release: 0.04, tail: 0.3 }) {
  return {
    level,
    reverb: 0.18,
    effects: synthEffects,
    play({ context }, output, event, at) {
      for (const midi of event.notes ?? []) {
        const gain = noteGain(context, output);
        shapeNote(gain, { at, length: event.dur * 0.95, volume: noteVolume(event), attack, release });
        playPartials(context, gain, partials, frequencyOf(midi), at, at + (event.dur + tail));
      }
    },
  };
}

/** @type {Partial[]} */
const BELL = [
  ['sine', 1, 0.7],
  ['sine', 2.76, 0.25],
  ['sine', 5.4, 0.1],
];

/**
 * A bell fades by itself, however long the note is.
 *
 * @type {InstrumentKind['play']}
 */
function playBell({ context }, output, event, at) {
  for (const midi of event.notes ?? []) {
    const gain = noteGain(context, output);
    gain.gain.setValueAtTime(noteVolume(event), at);
    gain.gain.setTargetAtTime(0, at, 0.35);
    playPartials(context, gain, BELL, frequencyOf(midi), at, at + 1.8);
  }
}

/**
 * @param {{ bright: boolean; vibrato?: boolean }} options
 * @returns {Pick<InstrumentKind, 'play' | 'prepare'>}
 */
function strings({ bright, vibrato = false }) {
  return {
    prepare(studio, midi) {
      pluckedString(studio, midi, bright);
    },
    play(studio, output, event, at) {
      const { notes = [], palm, dur } = event;
      notes.forEach((midi, index) => {
        const string = pluckedString(studio, midi, bright);
        const start = at + (palm ? 0 : index * 0.004); // a strum: one string after the other
        const length = Math.min(LONGEST_STRING, palm ? Math.min(dur, 0.09) : dur * 0.97);
        const volume = noteVolume(event) * (palm ? 1.1 : 1);
        const gain = noteGain(studio.context, output);
        const source = playBuffer(studio.context, gain, string, start, start + length + 0.2);
        shapeNote(gain, { at: start, length, volume, attack: 0.001, release: palm ? 0.025 : 0.02 });
        if (vibrato && notes.length === 1 && dur > 0.45) {
          addVibrato(studio.context, source, string.rate, start, start + length + 0.2);
        }
      });
    },
  };
}

/**
 * @param {BaseAudioContext} context
 * @param {GainNode} output
 * @param {PluckedString} string
 * @param {number} start
 * @param {number} end
 */
function playBuffer(context, output, { buffer, rate }, start, end) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  source.connect(output);
  source.start(start);
  source.stop(end);
  source.onended = () => output.disconnect();
  return source;
}

/**
 * Lets a long note sway, once it has settled.
 *
 * @param {BaseAudioContext} context
 * @param {AudioBufferSourceNode} source
 * @param {number} rate Of the source.
 * @param {number} start
 * @param {number} end
 */
function addVibrato(context, { playbackRate }, rate, start, end) {
  const sway = context.createOscillator();
  const depth = context.createGain();
  sway.frequency.value = 5.6;
  depth.gain.value = 0;
  depth.gain.setValueAtTime(0, start + 0.2);
  depth.gain.linearRampToValueAtTime(rate * 0.007, start + 0.5);
  sway.connect(depth).connect(playbackRate);
  sway.start(start);
  sway.stop(end);
}

/**
 * Where one note goes, before the effects of its instrument.
 *
 * @param {BaseAudioContext} context
 * @param {AudioNode} output
 */
function noteGain(context, output) {
  const gain = context.createGain();
  gain.connect(output);
  return gain;
}

/**
 * The notes of a chord share its loudness.
 *
 * @param {SongEvent} event
 */
const noteVolume = ({ vel, notes = [] }) => vel / Math.sqrt(notes.length);

/**
 * Fades a note in and out.
 *
 * @param {GainNode} node
 * @param {{
 *   at: number;
 *   length: number;
 *   volume: number;
 *   attack: number;
 *   release: number;
 * }} shape
 */
function shapeNote({ gain }, { at, length, volume, attack, release }) {
  const end = Math.max(at + attack, at + length);
  gain.setValueAtTime(0, at);
  gain.linearRampToValueAtTime(volume, at + attack);
  gain.setValueAtTime(volume, end);
  gain.setTargetAtTime(0, end, release);
}

/**
 * @param {BaseAudioContext} context
 * @param {GainNode} output
 * @param {Partial[]} partials
 * @param {number} frequency
 * @param {number} start
 * @param {number} end
 */
function playPartials(context, output, partials, frequency, start, end) {
  partials.forEach(([wave, ratio, volume], index) => {
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.type = wave;
    tone.frequency.value = frequency * ratio;
    gain.gain.value = volume;
    link(tone, gain, output);
    tone.start(start);
    tone.stop(end);
    if (index === partials.length - 1) tone.onended = () => output.disconnect();
  });
}
