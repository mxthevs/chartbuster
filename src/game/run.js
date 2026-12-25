// @ts-check
// One play of a song: its state, and what a tap, a release, star power and passing time do to it. Nothing here looks at
// a clock, draws or makes a sound. The time comes in with each call, and sound and effects are told what happened.
import { RULES } from './rules.js';
import { fullScore, multiplier } from './scoring.js';

/** @import {PlaySettings} from '../types.js' */
/**
 * @import {
 *   Gem,
 *   Song
 * } from '../../strum-lang/src/types.js'
 */

/** @typedef {Gem & { result: 'hit' | 'missed' | null }} Note */
/** @typedef {{ notes: number; hit: number; lost: boolean }} StarPhrase */
/** @typedef {'early' | 'late' | 'sharp'} HitKind */

// Whether a note was near a tap that hit nothing, and which side of it the tap was on.
/** @typedef {'early' | 'late' | 'none'} StrayKind */

// "scoredTo" is the time up to which a hold was scored.
/** @typedef {{ note: Note; scoredTo: number; dropped: boolean }} Hold */

/**
 * The part of the band that answers the player. See audio/band.js.
 *
 * @typedef {object} RunSound
 * @property {(instrument: string | null, on: boolean) => void} duck
 * @property {() => void} clank
 * @property {() => void} swell
 * @property {(big: boolean) => void} thunder
 * @property {(fade: number) => void} stop
 */

/**
 * What the player gets to see. See render/effects.js.
 *
 * @typedef {object} RunEffects
 * @property {(note: Note, kind: HitKind, streak: number) => void} hit
 * @property {(lane: number, kind: StrayKind) => void} stray
 * @property {(ready: boolean) => void} phrase A star phrase is complete. ready:
 *   star power can start.
 * @property {() => void} power
 */

// With "keepStarPower", autoplay never starts star power.
/** @typedef {Pick<PlaySettings, 'bot' | 'fail'> & { keepStarPower?: boolean }} RunOptions */

/** How many notes to look back for one that a stray tap was near. */
const LOOK_BACK = 16;

export class Run {
  score = 0;
  streak = 0;
  bestStreak = 0;
  hits = 0;
  /** How many hits were as good as exact. */
  sharp = 0;
  /**
   * How late each hit was, in seconds.
   *
   * @type {number[]}
   */
  errors = [];
  /** Taps that hit nothing. */
  strays = { early: 0, late: 0, none: 0 };
  /** The mood of the crowd, from 0 to 1. */
  crowd = RULES.crowdStart;
  /** How full star power is, from 0 to 1. */
  star = 0;
  powered = false;
  /** @type {Note[]} */
  notes = [];
  /** The first note that can still be hit. */
  next = 0;
  /**
   * By lane.
   *
   * @type {(Hold | null)[]}
   */
  holds = [];
  /**
   * By their number in Gem.star.
   *
   * @type {StarPhrase[]}
   */
  phrases = [];
  /** The index of the current section. */
  section = -1;
  /** The crowd walked out. */
  failed = false;
  lastStray = -9;

  /**
   * @param {{
   *   song: Pick<Song, 'sections' | 'length' | 'beats'>;
   *   notes: Gem[];
   *   options: RunOptions;
   *   sound: RunSound;
   *   effects: RunEffects;
   * }} parts
   */
  constructor({ song, notes, options, sound, effects }) {
    this.song = song;
    this.options = options;
    this.sound = sound;
    this.effects = effects;
    this.fullScore = fullScore(notes);
    this.lastTaps = Array(5).fill(-9);
    this.rewind(notes);
  }

  /**
   * Puts the notes back at the start. The score and the streak go on.
   *
   * @param {Gem[]} notes
   */
  rewind(notes) {
    this.notes = notes.map((note) => ({ ...note, result: null }));
    this.next = 0;
    this.holds = Array(5).fill(null);
    this.phrases = countPhrases(notes);
  }

  get multiplier() {
    return multiplier(this.streak, this.powered);
  }

  /** Whether there is enough star power to start it. */
  get starReady() {
    return this.star >= RULES.starReady;
  }

  /** The instrument that the player plays. */
  get lead() {
    return this.song.sections[Math.max(0, this.section)].lead;
  }

  /**
   * @param {number} lane
   * @param {number} t
   */
  tap(lane, t) {
    const bounced = t - this.lastTaps[lane] < RULES.bounce;
    if (!bounced) {
      this.lastTaps[lane] = t;
      const note = this.findNote(lane, t);
      if (note) return this.hit(note, t - note.t);
    }
    if (this.catchHold(lane, t)) return;
    if (!bounced && t >= -0.3 && t <= this.song.length) this.stray(lane, t);
  }

  /**
   * The player let go of a lane.
   *
   * @param {number} lane
   * @param {number} t
   */
  release(lane, t) {
    const hold = this.holds[lane];
    if (!hold || t >= hold.note.t + hold.note.len - RULES.letGo) return;
    hold.dropped = true;
    this.sound.duck(this.lead, true);
  }

  /** Starts star power, if there is enough of it. */
  startPower() {
    if (this.powered || !this.starReady || this.failed) return;
    this.powered = true;
    this.sound.swell();
    this.sound.thunder(true);
    this.effects.power();
  }

  /**
   * @param {number} t
   * @param {number} dt Since the last time.
   */
  advance(t, dt) {
    this.enterSection(t);
    const { spb } = this.song.sections[Math.max(0, this.section)];
    if (this.options.bot) this.playItself(t);
    this.missNotes(t);
    this.scoreHolds(t, spb);
    if (this.powered) this.drainPower(dt / spb);
    this.crowd = Math.max(0, this.crowd);
    if (!this.crowd && this.options.fail && !this.options.bot && !this.failed) {
      this.failed = true;
      this.sound.stop(0.25);
    }
  }

  /** @param {number} t */
  isOver(t) {
    return t > this.song.length + RULES.afterSong;
  }

  /**
   * The next note of a lane that a tap can hit.
   *
   * @param {number} lane
   * @param {number} t
   */
  findNote(lane, t) {
    for (let i = this.next; i < this.notes.length; i++) {
      const note = this.notes[i];
      if (note.t > t + RULES.window) return null;
      if (note.lane === lane && !note.result && Math.abs(note.t - t) <= RULES.window) return note;
    }
    return null;
  }

  /**
   * @param {Note} note
   * @param {number} error
   */
  hit(note, error) {
    note.result = 'hit';
    this.hits++;
    this.streak++;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.errors.push(error);
    const kind = hitKind(error);
    if (kind === 'sharp') this.sharp++;
    this.score += RULES.notePoints * this.multiplier;
    this.crowd = Math.min(1, this.crowd + RULES.crowdHit);
    this.sound.duck(null, false);
    if (note.len) this.holds[note.lane] = { note, scoredTo: note.t, dropped: false };
    this.countStar(note);
    this.effects.hit(note, kind, this.streak);
  }

  /** @param {Note} note */
  countStar({ star }) {
    const phrase = this.phrases[star];
    if (!phrase || ++phrase.hit !== phrase.notes || phrase.lost) return;
    this.star = Math.min(1, this.star + RULES.phraseStar);
    this.sound.thunder(false);
    this.effects.phrase(this.starReady && !this.powered);
  }

  /**
   * Picks up a hold that was let go too soon.
   *
   * @param {number} lane
   * @param {number} t
   */
  catchHold(lane, t) {
    const hold = this.holds[lane];
    if (!hold?.dropped || t >= hold.note.t + hold.note.len) return false;
    hold.dropped = false;
    this.sound.duck(null, false);
    return true;
  }

  /**
   * A tap that hit nothing.
   *
   * @param {number} lane
   * @param {number} t
   */
  stray(lane, t) {
    const near = this.nearestNote(lane, t);
    const late = near && near.t <= t ? 'late' : 'early';
    const kind = near ? late : 'none';
    this.strays[kind]++;
    this.streak = 0;
    this.crowd -= RULES.crowdStray;
    if (t - this.lastStray > RULES.scratchGap) this.sound.clank();
    this.lastStray = t;
    this.effects.stray(lane, kind);
  }

  /**
   * @param {number} lane
   * @param {number} t
   */
  nearestNote(lane, t) {
    /** @type {Note | null} */
    let nearest = null;
    for (let i = Math.max(0, this.next - LOOK_BACK); i < this.notes.length; i++) {
      const note = this.notes[i];
      if (note.t > t + RULES.near) break;
      if (note.lane !== lane || note.result === 'hit' || note.t < t - RULES.near) continue;
      if (!nearest || Math.abs(note.t - t) < Math.abs(nearest.t - t)) nearest = note;
    }
    return nearest;
  }

  /** @param {number} t */
  enterSection(t) {
    const { sections } = this.song;
    const before = this.section;
    while (this.section + 1 < sections.length && t >= sections[this.section + 1].t - 0.05) this.section++;
    if (this.section !== before) this.sound.duck(null, false);
  }

  /** @param {number} t */
  playItself(t) {
    for (let i = this.next; i < this.notes.length && this.notes[i].t <= t; i++) {
      if (!this.notes[i].result) this.hit(this.notes[i], 0);
    }
    if (!this.options.keepStarPower) this.startPower();
  }

  /**
   * Moves past the notes that are done, and gives up those that came too long
   * ago.
   *
   * @param {number} t
   */
  missNotes(t) {
    for (; this.next < this.notes.length; this.next++) {
      const note = this.notes[this.next];
      if (note.result) continue;
      if (note.t >= t - RULES.window) return;
      note.result = 'missed';
      this.streak = 0;
      this.crowd -= RULES.crowdMiss;
      this.sound.duck(this.lead, true);
      if (this.phrases[note.star]) this.phrases[note.star].lost = true;
    }
  }

  /**
   * @param {number} t
   * @param {number} spb Seconds per beat.
   */
  scoreHolds(t, spb) {
    this.holds.forEach((hold, lane) => {
      if (!hold) return;
      const end = hold.note.t + hold.note.len;
      const to = Math.min(t, end);
      if (!hold.dropped && to > hold.scoredTo) {
        this.score += ((to - hold.scoredTo) / spb) * RULES.holdPoints * this.multiplier;
      }
      hold.scoredTo = Math.max(hold.scoredTo, to);
      if (t < end) return;
      this.holds[lane] = null;
      if (hold.dropped) this.sound.duck(null, false);
    });
  }

  /** @param {number} beats */
  drainPower(beats) {
    this.star -= beats / RULES.starBeats;
    if (this.star > 0) return;
    this.star = 0;
    this.powered = false;
  }
}

/**
 * @param {number} error How late the tap was, in seconds.
 * @returns {HitKind}
 */
function hitKind(error) {
  if (Math.abs(error) <= RULES.sharp) return 'sharp';
  return error < 0 ? 'early' : 'late';
}

/**
 * The star phrases of a chart, by their number in Gem.star.
 *
 * @param {Gem[]} notes
 */
function countPhrases(notes) {
  /** @type {StarPhrase[]} */
  const phrases = [];
  for (const { star } of notes) {
    if (star < 0) continue;
    phrases[star] ??= { notes: 0, hit: 0, lost: false };
    phrases[star].notes++;
  }
  return phrases;
}
