// @ts-check
// The stage: connects the rules, the drawing, the sound and the player's input, once per frame.
import { Band } from '../../audio/band.js';
import { audioTime, outputDelay } from '../../audio/clock.js';
import { audioContext } from '../../audio/context.js';
import { Run } from '../../game/run.js';
import { summarize } from '../../game/scoring.js';
import { Highway } from '../../render/highway.js';
import { Strum } from '../../../strum-lang/src/strum.js';
import { LaneInput } from '../../ui/lane-input.js';
import { listenToKeys } from './keyboard.js';

/**
 * @import {
 *   LookData,
 *   PlaySettings
 * } from '../../types.js'
 */
/**
 * @import {
 *   Level,
 *   Song
 * } from '../../../strum-lang/src/types.js'
 */

/**
 * What the rest of the page hears from the stage.
 *
 * @typedef {object} StageHooks
 * @property {(name: string) => void} section A section begins.
 * @property {(run: Run, progress: number) => void} hud Called for every frame.
 *   progress: from 0 to 1.
 * @property {(summary: ReturnType<typeof summarize>) => void} finish
 */

/** The least time before the first beat, in seconds. */
const SHORTEST_LEAD = 2.2;
/**
 * The longest step from one frame to the next, in seconds, for a page that got
 * stuck.
 */
const LONGEST_STEP = 0.05;
/**
 * An event that says it is older than this, in milliseconds, has a clock of its
 * own.
 */
const OLDEST_TAP = 250;
/** How long the last moment stays after the crowd walked out, in milliseconds. */
const AFTER_FAIL = 900;

export class Stage {
  live = false;
  paused = false;
  frame = 0;
  /**
   * When the last frame was, as in performance.now().
   *
   * @type {number | null}
   */
  lastFrame = null;
  /**
   * When the crowd walked out, as in performance.now().
   *
   * @type {number | null}
   */
  failedAt = null;
  /** @type {Run | null} */
  run = null;
  /** @type {Band | null} */
  band = null;
  /** @type {PlaySettings | null} */
  settings = null;

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {StageHooks} hooks
   */
  constructor(canvas, hooks) {
    this.canvas = canvas;
    this.hooks = hooks;
    this.highway = new Highway(canvas);
    this.input = new LaneInput({
      tap: (lane, timeStamp) => this.tap(lane, timeStamp),
      release: (lane) => this.release(lane),
      power: () => this.startPower(),
      device: (keyboard) => this.highway.setKeyboard(keyboard),
    });
    this.input.listenToPointers(canvas, (x, y) => this.highway.laneAt(x, y));
    listenToKeys(this.input, () => this.bindings());
  }

  /** Whether the player uses a keyboard. */
  get keyboard() {
    return this.highway.keyboard;
  }

  /** Whether the player can still do something. */
  get playing() {
    return this.live && !this.paused && !this.run?.failed;
  }

  bindings() {
    const { setup } = this.highway;
    return this.playing && setup ? { lanes: setup.keys[setup.lanes], star: setup.keys.star } : null;
  }

  /**
   * @param {Song} song
   * @param {Level} level
   * @param {PlaySettings} settings
   * @param {LookData} look
   */
  start(song, level, settings, look) {
    this.stop();
    const lanes = /** @type {3 | 5} */ (Strum.LEVELS[level].lanes);
    const band = new Band(song);
    this.settings = settings;
    this.band = band;
    this.input.clear();
    this.highway.effects.clear();
    this.highway.prepare({ look, lanes, keys: settings.keys, songColor: song.color });
    this.run = new Run({
      song,
      notes: Strum.chart(song, level),
      options: settings,
      sound: band,
      effects: this.highway.effects,
    });
    this.failedAt = null;
    this.live = true;
    this.paused = false;
    const { spb0, bpb } = song.sections[0];
    band.start(0, Math.max(SHORTEST_LEAD, spb0 * bpb));
    for (let beat = bpb; beat > 0; beat--) band.tick(-beat * spb0, beat === bpb);
    this.loop();
  }

  /**
   * Where the song is, as the player hears it. See calibrator.js for how the
   * two offsets work together.
   *
   * @param {number} [at] A moment of performance.now().
   */
  time(at) {
    const { band, settings } = this;
    if (!band || !settings) return 0;
    return audioTime(at) - band.zero - outputDelay() - settings.offset / 1000;
  }

  /**
   * @param {number} lane
   * @param {number} timeStamp
   */
  tap(lane, timeStamp) {
    this.highway.effects.light(lane);
    const { run, settings } = this;
    if (!run || !settings || !this.playing || settings.bot) return;
    const now = performance.now();
    const { hits } = run;
    run.tap(lane, this.time(timeStamp > 0 && Math.abs(now - timeStamp) < OLDEST_TAP ? timeStamp : now));
    if (settings.buzz && run.hits > hits) vibrate();
  }

  /** @param {number} lane */
  release(lane) {
    const { run, settings } = this;
    if (!run?.holds[lane] || !this.live || this.paused || settings?.bot) return;
    run.release(lane, this.time());
  }

  startPower() {
    if (this.playing) this.run?.startPower();
  }

  /** @returns {boolean} Whether there was something to pause. */
  pause() {
    if (!this.playing) return false;
    this.paused = true;
    audioContext().suspend();
    cancelAnimationFrame(this.frame);
    this.input.clear();
    return true;
  }

  async resume() {
    await audioContext().resume();
    if (!this.live) return;
    this.paused = false;
    this.lastFrame = null;
    this.loop();
  }

  stop() {
    this.live = false;
    cancelAnimationFrame(this.frame);
    this.band?.stop(0.05, this.paused);
  }

  loop() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.loop());
    const { run, settings } = this;
    if (!run || !settings || !this.live || this.paused) return;
    const now = performance.now();
    const dt = Math.min(LONGEST_STEP, (now - (this.lastFrame ?? now)) / 1000);
    const t = this.time(now);
    this.lastFrame = now;
    this.step(run, t, dt);
    if (!this.live) return;
    const { isHeld } = this.input;
    this.highway.draw(run, { time: t + settings.video / 1000, dt, speed: settings.speed, isHeld });
  }

  /**
   * A failed play ends by the clock, because the band has stopped.
   *
   * @param {Run} run
   * @param {number} t
   */
  isOver(run, t) {
    if (!run.failed) return run.isOver(t);
    this.failedAt ??= performance.now();
    return performance.now() - this.failedAt > AFTER_FAIL;
  }

  /**
   * @param {Run} run
   * @param {number} t
   * @param {number} dt
   */
  step(run, t, dt) {
    const { section, song } = run;
    const progress = Math.max(0, Math.min(1, t / song.length));
    run.advance(t, dt);
    if (run.section !== section) this.hooks.section(song.sections[run.section].name);
    if (!this.isOver(run, t)) return this.hooks.hud(run, progress);
    this.stop();
    this.hooks.finish(summarize(run, progress));
  }
}

function vibrate() {
  try {
    navigator.vibrate?.(8);
  } catch {
    // only a nicety
  }
}
