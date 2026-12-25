// @ts-check
// The moving example beside the settings: a short loop of notes that plays itself, drawn as in the game.
import { Run } from '../../game/run.js';
import { Highway } from '../../render/highway.js';
import { LaneInput } from '../../ui/lane-input.js';

/**
 * @import {
 *   KeyBindings,
 *   LookData,
 *   PlaySettings
 * } from '../../types.js'
 */
/** @import {Gem} from '../../../strum-lang/src/types.js' */

/** Seconds per beat. */
const BEAT = 0.5;
/** Seconds from one step of the pattern to the next. */
const STEP = 0.375;
/** The moment to show when nothing may move. */
const STILL = 2.2;
/**
 * One step after the other: the lanes to play, "h" to hold them, or a dot for
 * nothing.
 */
const PATTERNS = {
  3: '0 1 2 1 0 2 1h . . . 0+2 . 1 2 0 1 . 2 1 . 0h . . . 0+1 . 2 1',
  5: '0 1 2 3 4 3 2h . . . 0+2 . 1 2 3 4 . 3 1 . 4h . . . 1+3 . 2 0',
};

const SILENCE = { duck() {}, clank() {}, swell() {}, thunder() {}, stop() {} };

/**
 * @param {3 | 5} lanes
 * @returns {Gem[]}
 */
function createNotes(lanes) {
  return PATTERNS[lanes].split(' ').flatMap((step, index) => {
    if (step === '.') return [];
    const len = step.includes('h') ? BEAT * 1.6 : 0;
    const star = index > 11 && index < 20 ? 0 : -1;
    return step
      .replace('h', '')
      .split('+')
      .map((lane) => ({ t: 1 + index * STEP, b: index, lane: Number(lane), len, beats: 0, sec: 0, star }));
  });
}

/** It never ends, and it has one section. */
const SONG = {
  length: 1e9,
  beats: Array.from({ length: 60 }, (_, index) => ({ t: index * BEAT, bar: index % 4 === 0 })),
  sections: [
    {
      name: '',
      line: 1,
      t: 0,
      end: 1e9,
      beats: 60,
      bpb: 4,
      spb: BEAT,
      spb0: BEAT,
      spb1: BEAT,
      ease: { in: 0, out: 0 },
      lead: null,
      hand: false,
      density: 1,
    },
  ],
};

export class Preview {
  /** Whether it is on the page. The settings change it. */
  visible = false;
  frame = 0;
  /** Where the loop is, in seconds. */
  time = 0;
  /** How fast notes move, where 1 is normal. */
  speed = 1;
  /** @type {3 | 5 | null} */
  lanes = null;
  /** @type {Gem[]} */
  notes = [];
  /** @type {Run | null} */
  run = null;

  /** @param {HTMLCanvasElement} canvas */
  constructor(canvas) {
    const { effects } = (this.highway = new Highway(canvas));
    // the pads light up, but nothing is played
    this.input = new LaneInput({
      tap: (lane) => effects.light(lane),
      release() {},
      power() {},
      device: (keyboard) => this.highway.setKeyboard(keyboard),
    });
    this.input.listenToPointers(canvas, (x, y) => this.highway.laneAt(x, y));
  }

  /**
   * Shows the settings as they are now.
   *
   * @param {{
   *   look: LookData;
   *   settings: PlaySettings & { keys: KeyBindings };
   *   lanes: 3 | 5;
   *   songColor: string;
   * }} options
   */
  show({ look, settings, lanes, songColor }) {
    if (!this.visible) return;
    if (this.lanes !== lanes) this.createRun(lanes);
    this.speed = settings.speed;
    this.highway.prepare({ look, lanes, keys: settings.keys, songColor });
    if (this.highway.effects.calm) this.draw(STILL, 0);
  }

  /** @param {3 | 5} lanes */
  createRun(lanes) {
    const { effects } = this.highway;
    effects.clear();
    this.lanes = lanes;
    this.time = 0;
    this.notes = createNotes(lanes);
    this.run = new Run({
      song: SONG,
      notes: this.notes,
      options: { bot: true, fail: false, keepStarPower: true },
      sound: SILENCE,
      effects,
    });
    this.run.crowd = 0.7;
    this.run.star = 0.25;
  }

  start() {
    cancelAnimationFrame(this.frame);
    let last = performance.now();
    /** @param {number} now */
    const loop = (now) => {
      this.frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!this.visible) return;
      if (!this.highway.effects.calm) this.advance(dt);
      else if (now % 500 < 20) this.draw(STILL, 0);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  /** @param {number} dt */
  advance(dt) {
    const { run, highway } = this;
    if (!run || !highway.view) return;
    this.time += dt;
    if (this.time > this.notes[this.notes.length - 1].t + 1.6) {
      this.time = 0;
      run.rewind(this.notes);
    }
    const { hits } = run;
    run.advance(this.time, dt);
    // it never misses, so now and then it pretends, to show the word
    if (run.hits !== hits && run.hits % 7 === 0 && highway.effects.look?.labels.timing) {
      const last = run.notes.findLast((note) => note.result === 'hit');
      if (last) highway.effects.nudge('Early', last.lane);
    }
    this.draw(this.time, dt);
  }

  /**
   * @param {number} time
   * @param {number} dt
   */
  draw(time, dt) {
    if (this.run) this.highway.draw(this.run, { time, dt, speed: this.speed, isHeld: this.input.isHeld });
  }
}
