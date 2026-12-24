// @ts-check
// What the player sees when something happens: lights on the lanes, sparks, and words such as "Early".
import { shade } from './color.js';
import { laneX } from './perspective.js';
import { FULL_TURN, outline, padRadius } from './shapes.js';

/**
 * @import {
 *   Note,
 *   RunEffects,
 *   StrayKind
 * } from '../game/run.js'
 */
/** @import {LookData} from '../types.js' */
/** @import {Frame} from './highway.js' */

/** @typedef {{ angle: number; speed: number; size: number }} Spark */
/** @typedef {{ lane: number; age: number; ring: boolean; sparks: Spark[] }} Burst */
/**
 * @typedef {{
 *   text: string;
 *   lane: number;
 *   color: string;
 *   age: number;
 *   life: number;
 * }} Word
 */

/** How long a burst lasts, in seconds. */
const BURST = 0.4;
const STAR_COLOR = '#8be9ff';
const HIT_WORDS = { early: 'Early', late: 'Late' };
const STRAY_WORDS = { none: 'No note', early: 'Too early', late: 'Too late' };

/** @implements {RunEffects} */
export class Effects {
  /** How brightly each lane is lit, from 0 to 1. */
  lights = Array(5).fill(0);
  /** @type {Burst[]} */
  bursts = [];
  /** @type {Word[]} */
  words = [];
  /** @type {LookData | null} */
  look = null;
  /** The player asked the system for less motion. */
  calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  clear() {
    this.lights.fill(0);
    this.bursts = [];
    this.words = [];
  }

  /** @param {number} lane */
  light(lane) {
    this.lights[lane] = 1;
  }

  /** @type {RunEffects['hit']} */
  hit(note, kind, streak) {
    this.light(note.lane);
    if (streak === 50 || streak % 100 === 0) this.announce(`${streak} note streak`, '#ffd42e', 1.1);
    if (this.look?.labels.timing && kind !== 'sharp') this.nudge(HIT_WORDS[kind], note.lane);
    const sparks = this.hasSparks
      ? Array.from({ length: 9 }, () => createSpark(90, 190, () => 2 + Math.random() * 3.5))
      : [];
    this.bursts.push({ lane: note.lane, age: 0, ring: true, sparks });
  }

  /**
   * @param {number} lane
   * @param {StrayKind} kind
   */
  stray(lane, kind) {
    if (this.look?.labels.timing) this.say({ text: STRAY_WORDS[kind], lane, color: '#fff', life: 0.55 });
  }

  /** @param {boolean} ready */
  phrase(ready) {
    this.announce(ready ? 'Star power ready' : 'Star phrase', STAR_COLOR, 1.1);
  }

  power() {
    this.announce('Star power', STAR_COLOR, 1.2);
  }

  /**
   * A short word over a pad.
   *
   * @param {string} text
   * @param {number} lane
   */
  nudge(text, lane) {
    this.say({ text, lane, color: '#fffc', life: 0.4 });
  }

  /**
   * Big words in the middle. They stay for more than a second, which is how
   * drawWords() knows them.
   *
   * @param {string} text
   * @param {string} color
   * @param {number} life
   */
  announce(text, color, life) {
    this.say({ text, lane: 1, color, life });
  }

  /**
   * Replaces the word that was in the same place. A short one leaves big words
   * alone.
   *
   * @param {Omit<Word, 'age'>} word
   */
  say(word) {
    this.words = this.words.filter(({ lane, life }) => lane !== word.lane || (life > 1 && word.life < 1));
    this.words.push({ ...word, age: 0 });
  }

  get hasSparks() {
    return !this.calm && !!this.look?.effects.sparks;
  }

  /**
   * @param {Frame} frame
   * @param {number} dt
   */
  drawBursts({ g, view, look, colors, powerColor, run }, dt) {
    const { shape } = look.notes;
    const radius = padRadius(view, shape);
    run.holds.forEach((hold, lane) => {
      if (!hold || hold.dropped || !this.hasSparks || Math.random() >= 0.5) return;
      this.bursts.push({ lane, age: 0.1, ring: false, sparks: [createSpark(80, 130, () => 2.5)] });
    });
    this.bursts = this.bursts.filter((burst) => (burst.age += dt) < BURST);
    for (const { lane, age, ring, sparks } of this.bursts) {
      const progress = age / BURST;
      const x = laneX(view, lane);
      g.globalAlpha = 1 - progress;
      if (ring) {
        const size = radius * (1 + progress * 0.7);
        g.strokeStyle = '#fff';
        g.lineWidth = 5 * (1 - progress);
        outline(g, shape, x, view.pads - 4, size, size * 0.5);
        g.stroke();
      }
      g.fillStyle = progress < 0.35 ? '#fff' : powerColor || shade(colors[lane], 0.3);
      for (const { angle, speed, size } of sparks) {
        const across = Math.cos(angle) * speed * age * 1.4;
        const down = Math.sin(angle) * speed * age * 1.8 + 260 * age * age; // they fall back
        g.beginPath();
        g.arc(x + across, view.pads - 6 + down, size * (1 - progress * 0.6), 0, FULL_TURN);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  /**
   * @param {Frame} frame
   * @param {number} dt
   */
  drawWords({ g, view, look }, dt) {
    const radius = padRadius(view, look.notes.shape);
    this.words = this.words.filter((word) => (word.age += dt) < word.life);
    for (const { text, lane, color, age, life } of this.words) {
      const big = life > 1;
      const progress = age / life;
      const x = big ? view.center : laneX(view, lane);
      const y = big ? view.height * 0.56 - progress * 14 : view.pads - radius * 0.75 - progress * 16;
      g.globalAlpha = Math.min(1, (1 - progress) * 3);
      g.font = `${big ? '400 24px "Bowlby One"' : '700 17px Barlow'},sans-serif`;
      g.lineWidth = 5;
      g.strokeStyle = '#000b';
      g.strokeText(text, x, y);
      g.fillStyle = color;
      g.fillText(text, x, y);
    }
    g.globalAlpha = 1;
  }

  /**
   * Turns the lights of the lanes down, except where one is held.
   *
   * @param {(lane: number) => boolean} isHeld
   * @param {number} dt
   */
  fadeLights(isHeld, dt) {
    this.lights = this.lights.map((light, lane) => (isHeld(lane) ? 1 : Math.max(0, light - dt * 7)));
  }
}

/**
 * @param {number} slowest
 * @param {number} spread
 * @param {() => number} size
 * @returns {Spark}
 */
function createSpark(slowest, spread, size) {
  return { angle: -Math.PI * Math.random(), speed: slowest + Math.random() * spread, size: size() };
}
