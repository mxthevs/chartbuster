// @ts-check
// Plays a song. Every sound is made here in the browser, from the events that Strum.compile() returns.
import { currentStudio } from './context.js';
import { playRise, playScratch, playThunder, playTick, playWoodBlock } from './effects.js';
import { createChannel } from './instruments.js';

/**
 * @import {
 *   Song,
 *   SongEvent
 * } from '../../strum-lang/src/types.js'
 */
/** @import {Studio} from './context.js' */

/**
 * Notes are handed to the browser this long before they sound, in seconds, so
 * that a busy page delays none.
 */
const AHEAD = 0.3;
/** How often to look for the next notes, in milliseconds. */
const LOOK_EVERY = 40;

/**
 * Sound up to here is left as it is. A speaker can play up to 1, and anything
 * louder would crackle.
 */
const LOUD = 0.9;
/** The loudest that the game ever gets. */
const LOUDEST = 0.99;
/** Louder than anything that reaches the ceiling. */
const CEILING_RANGE = 8;

export class Band {
  /** The audio time at which the song starts. */
  zero = 0;
  /** The index of the first event that was not handed over yet. */
  next = 0;
  /**
   * The instrument that is muted.
   *
   * @type {string | null}
   */
  ducked = null;
  done = false;
  /** @type {ReturnType<typeof setInterval> | undefined} */
  timer = undefined;

  /**
   * @param {Pick<Song, 'insts' | 'events'>} song
   * @param {Studio} [studio]
   */
  constructor({ insts, events }, studio = currentStudio()) {
    const { context } = studio;
    this.studio = studio;
    this.events = events;
    this.limiter = createLimiter(context);
    this.limiter.connect(createCeiling(context, context.destination));
    this.master = context.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.limiter);
    this.reverb = createReverb(studio, this.master);
    /** @type {Record<string, ReturnType<typeof createChannel>>} */
    this.channels = Object.create(null); // no prototype: an instrument may have any name
    for (const [name, instrument] of Object.entries(insts)) {
      this.channels[name] = createChannel(studio, instrument, this.master, this.reverb);
    }
    for (const { inst, notes = [] } of events) {
      for (const midi of notes) this.channels[inst].kind.prepare?.(studio, midi);
    }
  }

  /**
   * Plays the song.
   *
   * @param {number} [from] Where in the song, in seconds.
   * @param {number} [lead] How long to wait before, in seconds.
   */
  start(from = 0, lead = 0) {
    this.zero = this.studio.context.currentTime + 0.12 + lead - from;
    const first = this.events.findIndex((event) => event.t >= from - 0.001);
    this.next = first < 0 ? this.events.length : first;
    this.handOver();
    this.timer = setInterval(() => this.handOver(), LOOK_EVERY);
  }

  /** Hands the browser the notes that come next. */
  handOver() {
    const now = this.studio.context.currentTime;
    for (; this.next < this.events.length; this.next++) {
      const event = this.events[this.next];
      if (event.t + this.zero >= now + AHEAD) return;
      this.play(event, Math.max(now, event.t + this.zero));
    }
  }

  /**
   * @param {SongEvent} event
   * @param {number} at In audio time.
   */
  play(event, at) {
    const { kind, input } = this.channels[event.inst];
    kind.play(this.studio, input, event, at);
  }

  /**
   * Mutes the lead when the player misses, or brings it back.
   *
   * @param {string | null} name Of the instrument.
   * @param {boolean} on
   */
  duck(name, on) {
    const { currentTime } = this.studio.context;
    if (this.ducked && (this.ducked !== name || !on)) {
      this.channels[this.ducked].duck.gain.setTargetAtTime(1, currentTime, 0.006);
      this.ducked = null;
    }
    if (on && name && this.channels[name]) {
      this.channels[name].duck.gain.setTargetAtTime(0.06, currentTime, 0.012);
      this.ducked = name;
    }
  }

  /**
   * One beat of a metronome.
   *
   * @param {number} time In the song. Below 0 is before it starts.
   * @param {boolean} first Of the bar.
   */
  tick(time, first) {
    playTick(this.studio, this.master, this.zero + time, first);
  }

  /**
   * One beat of a countdown.
   *
   * @param {number} time In the song.
   */
  tok(time) {
    playWoodBlock(this.studio, this.master, Math.max(this.studio.context.currentTime, this.zero + time));
  }

  /** A wrong note. */
  clank() {
    playScratch(this.studio, this.master);
  }

  /** Star power begins. */
  swell() {
    playRise(this.studio, this.reverb);
  }

  /**
   * @param {boolean} big For star power itself, not for the end of a star
   *   phrase.
   */
  thunder(big) {
    playThunder(this.studio, this.master, this.reverb, big);
  }

  /**
   * Stops for good.
   *
   * @param {number} [fade] In seconds.
   * @param {boolean} [cut] Stop at once.
   */
  stop(fade = 0.05, cut = false) {
    if (this.done) return;
    this.done = true;
    clearInterval(this.timer);
    const { context } = this.studio;
    // paused: a fade would only be heard on resuming
    if (cut || context.state !== 'running') return this.limiter.disconnect();
    this.master.gain.setTargetAtTime(0, context.currentTime, fade);
    setTimeout(() => this.limiter.disconnect(), fade * 6000 + 100);
  }
}

/**
 * Turns loud moments down. It takes a few milliseconds to react, so a sudden
 * peak still gets through: see createCeiling().
 *
 * @param {BaseAudioContext} context
 */
function createLimiter(context) {
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -14;
  limiter.ratio.value = 5;
  limiter.attack.value = 0.004;
  limiter.release.value = 0.16;
  return limiter;
}

/**
 * Rounds off the peaks that are too loud to play. Everything else passes
 * through unchanged.
 *
 * @param {BaseAudioContext} context
 * @param {AudioNode} output
 * @returns {AudioNode}
 */
function createCeiling(context, output) {
  const scale = context.createGain();
  const ceiling = context.createWaveShaper();
  scale.gain.value = 1 / CEILING_RANGE; // the curve below covers -1 to 1 only
  ceiling.curve = Float32Array.from({ length: 16385 }, (_, i) => roundOff((i / 8192 - 1) * CEILING_RANGE));
  scale.connect(ceiling).connect(output);
  return scale;
}

/** @param {number} sample */
function roundOff(sample) {
  const room = LOUDEST - LOUD;
  const over = Math.abs(sample) - LOUD;
  return over <= 0 ? sample : Math.sign(sample) * (LOUD + room * Math.tanh(over / room));
}

/**
 * @param {Studio} studio
 * @param {AudioNode} output
 */
function createReverb({ context, hall }, output) {
  const reverb = context.createConvolver();
  const volume = context.createGain();
  reverb.buffer = hall;
  volume.gain.value = 0.9;
  reverb.connect(volume).connect(output);
  return reverb;
}
