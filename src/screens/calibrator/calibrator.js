// @ts-check
// Timing calibrator. Two tap tests, as in Rock Band and Clone Hero: one by ear, one by eye, then a try-out.
//   by ear: taps land at  sound delay + input delay    -> audio
//   by eye: taps land at  picture delay + input delay  -> video
// The stage judges taps `audio` ms late, and draws `audio - video` ms late, so notes land when you hear them.
import { Band } from '../../audio/band.js';
import { audioTime, outputDelay } from '../../audio/clock.js';
import { startAudio } from '../../audio/context.js';
import { NOTE_TRAVEL } from '../../render/perspective.js';
import { BEAT, BEATS, distanceToBeat, limitDelay, TapTest, TEST_LENGTH, WARM_UP } from './measure.js';
import { clearCanvas, drawAmplifier, drawLane } from './pictures.js';
import {
  checkView,
  describeFailure,
  describeResult,
  describeTap,
  FRAME,
  recentTaps,
  TAP_DOTS,
  TESTS,
} from './views.js';

/** @import {PlaySettings} from '../../types.js' */
/** @import {Measurement} from './measure.js' */
/** @import {TestName} from './views.js' */

/**
 * What is on the screen. "sound", "picture" and "check" listen to taps.
 *
 * @typedef {'off'
 *   | 'askSound'
 *   | 'sound'
 *   | 'askPicture'
 *   | 'picture'
 *   | 'retry'
 *   | 'result'
 *   | 'check'} Phase
 */

// What a button does, and what it says.
/** @typedef {[action: keyof Calibrator['actions'], text: string]} Button */

/** The countdown before each test, in seconds. */
const COUNTDOWN = 3;
/** The try-out has this many clicks, about two minutes. */
const CHECK_BEATS = 200;
/** How many taps the try-out shows. */
const RECENT_TAPS = 12;
/**
 * An event that says it is older than this, in milliseconds, has a clock of its
 * own.
 */
const OLDEST_TAP = 250;
/**
 * Buttons do nothing for this long after a test, in milliseconds, because the
 * player may still be tapping.
 */
const GUARD = 700;

export class Calibrator {
  /** @type {Phase} */
  phase = 'off';
  /** How late sound is, in milliseconds. */
  audio = 0;
  /** How late the picture is, in milliseconds. */
  video = 0;
  /** @type {Partial<Record<TestName, Measurement>>} */
  measured = {};
  /**
   * The test that was last shown or done. Its picture stays behind the words.
   *
   * @type {TestName}
   */
  current = 'sound';
  test = new TapTest();
  /**
   * How late the last taps of the try-out were, in milliseconds.
   *
   * @type {number[]}
   */
  recent = [];
  /** How recent the last tap is, from 1 to 0. */
  flash = 0;
  /** @type {Band | null} */
  band = null;
  frame = 0;
  /** When the last frame was, as in performance.now(). */
  lastFrame = 0;
  /** When the first beat is, in seconds of performance.now(). */
  firstBeat = 0;
  /** Until when buttons do nothing. */
  guardedUntil = 0;
  /** What each button does, by its data-a. */
  actions = {
    askSound: () => this.askSound(),
    runSound: () => this.runTest('sound'),
    runPicture: () => this.runTest('picture'),
    runCheck: () => this.runCheck(),
    result: () => this.showResult(),
    save: () => this.save(),
  };

  /**
   * @param {HTMLElement} root
   * @param {(saved: boolean) => void} done
   */
  constructor(root, done) {
    this.root = root;
    this.done = done;
    root.innerHTML = FRAME;
    /** @type {(selector: string) => HTMLElement} */
    const find = (selector) => /** @type {HTMLElement} */ (root.querySelector(selector));
    const canvas = /** @type {HTMLCanvasElement} */ (root.querySelector('canvas'));
    this.g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
    this.count = find('.cnum');
    this.title = find('#calh');
    this.text = find('#calp');
    this.view = find('#calview');
    this.buttons = find('#calbtn');
    this.observer = new ResizeObserver(() => this.drawIdle());
    find('#calx').onclick = () => this.close(false);
    this.listenToButtons();
    this.listenToTaps();
    addEventListener('keydown', (event) => this.pressKey(event));
  }

  listenToButtons() {
    this.buttons.onclick = ({ target }) => {
      const action = buttonAt(target)?.dataset.a;
      if (!action || performance.now() <= this.guardedUntil) return;
      this.actions[/** @type {Button[0]} */ (action)]();
    };
    this.view.onclick = ({ target }) => {
      const button = buttonAt(target);
      if (button) this.nudge(/** @type {'audio' | 'video'} */ (button.dataset.k), Number(button.dataset.d));
    };
  }

  listenToTaps() {
    this.root.addEventListener('pointerdown', (event) => {
      if (!this.testing || buttonAt(event.target)) return;
      event.preventDefault();
      this.tap(event.timeStamp);
    });
    // no scrolling or zooming
    const still = (/** @type {TouchEvent} */ event) => {
      if (this.testing && !buttonAt(event.target)) event.preventDefault();
    };
    this.root.addEventListener('touchstart', still, { passive: false });
  }

  /** @param {KeyboardEvent} event */
  pressKey(event) {
    if (this.phase === 'off') return;
    if (event.code === 'Escape') {
      event.preventDefault();
      this.close(false);
    } else if (this.testing) {
      this.tapKey(event);
    } else if (event.code === 'Enter' && !event.repeat && !this.focusedButton) {
      event.preventDefault();
      /** @type {HTMLElement | null} */ (this.buttons.querySelector('.main'))?.click();
    }
  }

  /**
   * Any key is a tap, except those that the browser or a button needs.
   *
   * @param {KeyboardEvent} event
   */
  tapKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.code === 'Tab') return;
    if (this.phase === 'check' && this.focusedButton && /^(Space|Enter)$/.test(event.code)) return;
    event.preventDefault();
    if (!event.repeat) this.tap(event.timeStamp);
  }

  get focusedButton() {
    const button = buttonAt(document.activeElement);
    return button && this.root.contains(button) ? button : null;
  }

  /** Whether taps count now. */
  get testing() {
    return this.phase === 'sound' || this.phase === 'picture' || this.phase === 'check';
  }

  /**
   * @param {PlaySettings} settings Gets the new delays when the player saves.
   * @param {{ note: HTMLCanvasElement; color: string }} lane How the test by
   *   eye looks.
   */
  open(settings, { note, color }) {
    this.settings = settings;
    this.note = note;
    this.color = color;
    this.measured = {};
    this.root.hidden = false;
    this.askSound();
  }

  /** @param {boolean} saved */
  close(saved) {
    this.halt();
    this.phase = 'off';
    this.done(saved);
  }

  save() {
    if (this.settings) Object.assign(this.settings, { offset: this.audio, video: this.video });
    this.close(true);
  }

  halt() {
    cancelAnimationFrame(this.frame);
    this.band?.stop();
    this.band = null;
    this.count.textContent = '';
  }

  /** The page was hidden, which spoils a test. */
  interrupt() {
    if (this.phase === 'sound') this.askSound();
    else if (this.phase === 'picture') this.askPicture();
    else if (this.phase === 'check') this.showResult();
  }

  // ----- what the player reads -----

  /**
   * @param {string} title
   * @param {string} text
   * @param {Button[]} buttons The first one is the main one.
   * @param {string} [view] HTML
   */
  say(title, text, buttons, view = '') {
    this.title.textContent = title;
    this.text.textContent = text;
    this.view.innerHTML = view;
    this.buttons.innerHTML = buttons
      .map(([action, label], index) => `<button data-a="${action}" class="${index ? '' : 'main'}">${label}</button>`)
      .join('');
  }

  /**
   * Shows something to read, between the tests.
   *
   * @param {Phase} phase
   * @param {Parameters<Calibrator['say']>} words
   */
  card(phase, ...words) {
    this.halt();
    if (this.phase === 'sound' || this.phase === 'picture') this.guardedUntil = performance.now() + GUARD;
    this.phase = phase;
    this.say(...words);
    this.title.focus({ preventScroll: true });
    this.flash = 0;
    // this draws, now and each time the size changes
    this.observer.disconnect();
    this.observer.observe(this.g.canvas);
  }

  askSound() {
    const { title, intro } = TESTS.sound;
    this.current = 'sound';
    this.card('askSound', title, intro, [['runSound', 'Start']]);
  }

  askPicture() {
    const { title, intro } = TESTS.picture;
    this.current = 'picture';
    this.card('askPicture', title, intro, [
      ['runPicture', 'Start'],
      ['askSound', 'Redo test 1'],
    ]);
  }

  showResult() {
    const { sound, picture } = this.measured;
    if (!sound || !picture) return;
    this.recent = [];
    const { title, text, view } = describeResult({ sound: this.audio, picture: this.video }, { sound, picture });
    /** @type {Button[]} */
    const buttons = [
      ['save', 'Save'],
      ['runCheck', 'Try it out'],
      ['askSound', 'Start over'],
    ];
    this.card('result', title, text, buttons, view);
  }

  // ----- running a test -----

  /** @param {TestName} name */
  runTest(name) {
    this.current = name;
    this.begin(name, name === 'sound' ? BEATS : 0);
    this.say('Get ready', TESTS[name].start, [], TAP_DOTS);
  }

  runCheck() {
    this.begin('check', CHECK_BEATS);
    this.say(
      'Try it out',
      'Tap along. The note should land exactly when you hear the click. Nudge the numbers if it does not.',
      [
        ['save', 'Save'],
        ['result', 'Back'],
      ],
      checkView(this.audio, this.video),
    );
  }

  /**
   * @param {Phase} phase
   * @param {number} clicks
   */
  begin(phase, clicks) {
    this.halt();
    startAudio();
    this.phase = phase;
    this.test = new TapTest();
    this.flash = 0;
    /** @type {HTMLElement | null} */ (document.activeElement)?.blur();
    this.band = new Band({ events: [], insts: {} });
    this.band.start(0, COUNTDOWN);
    this.firstBeat = performance.now() / 1000 + COUNTDOWN + 0.12; // the band starts that much later too
    for (let beat = 0; beat < clicks; beat++) this.band.tick(beat * BEAT, beat % 4 === 0);
    const early = phase === 'picture' ? outputDelay() : 0;
    // one for each number, and none on the first beat
    for (let second = COUNTDOWN; second > 0; second--) this.band.tok(-second - early);
    this.lastFrame = performance.now();
    this.loop();
  }

  /**
   * Seconds since the first beat, as each test measures it. The test by eye
   * needs no audio clock.
   *
   * @param {number} [at] A moment of performance.now().
   */
  now(at = performance.now()) {
    if (this.phase === 'picture' || !this.band) return at / 1000 - this.firstBeat;
    const heard = audioTime(at) - this.band.zero - outputDelay();
    return this.phase === 'check' ? heard - this.audio / 1000 : heard;
  }

  /** @param {number} timeStamp When it happened, as in performance.now(). */
  tap(timeStamp) {
    const now = performance.now();
    const t = this.now(timeStamp > 0 && Math.abs(now - timeStamp) < OLDEST_TAP ? timeStamp : now);
    if (t < -0.25) return;
    this.flash = 1;
    if (this.phase === 'check') {
      this.recent = [...this.recent, distanceToBeat(t)].slice(-RECENT_TAPS);
      this.showRecent();
    } else if (this.test.add(t)) {
      const dots = this.view.querySelectorAll('i');
      dots.forEach((dot, index) => dot.classList.toggle('on', index < this.test.errors.size));
    }
  }

  loop() {
    this.frame = requestAnimationFrame(() => this.loop());
    const now = performance.now();
    const t = this.now(now);
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.flash = Math.max(0, this.flash - dt * 6);
    setText(this.count, t < 0 ? String(Math.min(COUNTDOWN, Math.ceil(-t))) : '');
    if (this.phase === 'check') return this.drawLane(t + this.video / 1000, Infinity);
    const name = this.phase === 'sound' ? 'sound' : 'picture';
    setText(this.title, instruction(name, t));
    if (t > TEST_LENGTH) this.finish(name);
    else if (name === 'sound') this.drawAmplifier();
    else this.drawLane(t, BEATS);
  }

  /** @param {TestName} name */
  finish(name) {
    const measurement = this.test.measure();
    this.measured[name] = measurement;
    if (!measurement.ok) {
      const { title, text } = describeFailure(name, measurement);
      this.card('retry', title, text, [[name === 'sound' ? 'runSound' : 'runPicture', 'Try again']]);
    } else if (name === 'sound') {
      this.audio = limitDelay('audio', measurement.delay);
      this.askPicture();
    } else {
      this.video = limitDelay('video', measurement.delay);
      this.showResult();
    }
  }

  // ----- trying it out -----

  /**
   * @param {'audio' | 'video'} name
   * @param {number} step In milliseconds.
   */
  nudge(name, step) {
    this[name] = limitDelay(name, this[name] + step);
    this.recent = [];
    setText(this.view.querySelector('#cal-' + name), this[name] + ' ms');
    this.showRecent();
  }

  showRecent() {
    setText(this.view.querySelector('#calerr'), describeTap(this.recent.at(-1) ?? null));
    const strip = this.view.querySelector('.cstrip div');
    if (strip) strip.innerHTML = recentTaps(this.recent);
  }

  // ----- pictures -----

  /** What is behind the words between the tests. */
  drawIdle() {
    if (this.testing || this.phase === 'off') return;
    if (this.current === 'sound') this.drawAmplifier();
    else this.drawLane(-BEAT * 0.45, Infinity);
  }

  drawAmplifier() {
    drawAmplifier(this.g, clearCanvas(this.g), this.flash);
  }

  /**
   * @param {number} time Seconds since the first beat.
   * @param {number} beats How many notes there are.
   */
  drawLane(time, beats) {
    const { settings, note, color } = this;
    if (!settings || !note || !color) return;
    const travel = NOTE_TRAVEL / settings.speed;
    drawLane(this.g, clearCanvas(this.g), this.flash, { time, beat: BEAT, beats, travel, color, note });
  }
}

/** @param {EventTarget | null} target */
function buttonAt(target) {
  return target instanceof Element ? target.closest('button') : null;
}

/**
 * Leaves the page alone when nothing changes, so that screen readers stay
 * quiet.
 *
 * @param {Element | null} element
 * @param {string} text
 */
function setText(element, text) {
  if (element && element.textContent !== text) element.textContent = text;
}

/**
 * What to do at a moment of a test.
 *
 * @param {TestName} name
 * @param {number} t
 */
function instruction(name, t) {
  if (t < 0) return 'Get ready';
  return t < (WARM_UP - 0.5) * BEAT ? TESTS[name].warmUp : 'Tap along';
}
