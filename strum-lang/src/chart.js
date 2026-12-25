// @ts-check
// Turns a song into the notes for one level. Every number here shapes the charts of existing songs.
import { LEVELS } from './levels.js';

/**
 * @import {
 *   Gem,
 *   HandNote,
 *   Level,
 *   Section,
 *   Song,
 *   SongEvent
 * } from '../../src/types.js'
 */

/**
 * A moment of the song that may become notes for the player.
 *
 * @typedef {object} Candidate
 * @property {number} t
 * @property {number} dur
 * @property {number} b The beat, counted from its section.
 * @property {number} d Its length in beats.
 * @property {number} bpb Beats per bar.
 * @property {boolean} [accent]
 * @property {boolean} [palm]
 * @property {number[]} [notes]
 * @property {string[]} [drums]
 * @property {number[]} [lanes] Set when the lanes do not depend on the pitch.
 */

/**
 * What came just before, to keep one finger from having to repeat itself too
 * fast.
 *
 * @typedef {object} Previous
 * @property {number} t
 * @property {number[]} lanes
 * @property {number | null} back The lane before that, if it was just as close.
 * @property {number} pitch
 */

/** Notes closer than this, in seconds, should not share a lane. */
const FAST = 0.16;
/** Allows for rounding when two times are compared. */
const SLACK = 0.004;

/**
 * @param {Song} song
 * @param {Level} level
 * @returns {Gem[]}
 */
export function chart(song, level) {
  /** @type {Gem[]} */
  const gems = [];
  /** @type {{ previous: Previous | null }} */
  const memory = { previous: null };
  const events = bySection(song.events, song.sections.length);
  const hand = bySection(song.hand, song.sections.length);
  song.sections.forEach((section, index) => {
    if (section.lead === 'none' && !section.hand) return;
    const candidates = section.hand
      ? handCandidates(hand[index], level)
      : leadCandidates(events[index], section.lead, level);
    const gap = shortestGap(section, level);
    const kept = thinOut(candidates, section, level, gap);
    makeRoom(gems, kept, gap);
    const ranks = rankPitches(kept, LEVELS[level].lanes);
    kept.forEach((candidate, order) => {
      const lanes = lanesFor(candidate, ranks.get(candidate) ?? 0, order, level, memory);
      const len = holdLength(candidate, kept[order + 1]);
      for (const lane of lanes) {
        gems.push({ t: candidate.t, b: candidate.b, lane, len, beats: len / section.spb, sec: index, star: -1 });
      }
    });
  });
  gems.sort((a, b) => a.t - b.t || a.lane - b.lane);
  song.stars.forEach(([from, to], phrase) => {
    for (const gem of gems) if (gem.t >= from && gem.t < to) gem.star = phrase;
  });
  return gems;
}

/**
 * A list for each section, with its notes in the order they had.
 *
 * @template {{ sec: number }} Note
 * @param {Note[]} notes
 * @param {number} count How many sections there are.
 */
function bySection(notes, count) {
  /** @type {Note[][]} */
  const lists = Array.from({ length: count }, () => []);
  for (const note of notes) lists[note.sec].push(note);
  return lists;
}

/**
 * A chart written by hand. One for five lanes folds into three on the easier
 * levels.
 *
 * @param {HandNote[]} notes Of one section.
 * @param {Level} level
 * @returns {Candidate[]}
 */
function handCandidates(notes, level) {
  const folds = LEVELS[level].lanes === 3 && notes.some(({ lanes }) => lanes.some((lane) => lane > 2));
  /** @type {(note: HandNote) => number[]} */
  const fold = ({ lanes }) => [...new Set(lanes.map((lane) => [0, 0, 1, 2, 2][lane]))];
  return notes.map((note) => ({ ...note, lanes: folds ? fold(note) : note.lanes }));
}

/**
 * What the lead instrument of a section plays.
 *
 * @param {SongEvent[]} all What the section plays.
 * @param {string | null} lead
 * @param {Level} level
 * @returns {Candidate[]}
 */
function leadCandidates(all, lead, level) {
  const events = mergeLayers(all.filter((event) => event.inst === lead));
  if (!events[0]?.drums) return events;
  // hats and rides only keep time, so they are left to Expert
  const played = level < 3 ? events.filter(({ drums = [] }) => drums.some((drum) => !'hor'.includes(drum))) : events;
  return played.map((event) => ({ ...event, lanes: drumLanes(event.drums ?? [], level), dur: 0 }));
}

/**
 * One instrument may play several riffs at once. Joins what lands together.
 *
 * @param {SongEvent[]} events
 */
function mergeLayers(events) {
  /** @type {Map<number, SongEvent>} */
  const byPlace = new Map();
  for (const event of events) {
    const place = Math.round(event.b * 96);
    const first = byPlace.get(place);
    if (!first) {
      byPlace.set(place, { ...event, notes: event.notes && [...event.notes], drums: event.drums && [...event.drums] });
      continue;
    }
    if (event.notes) first.notes?.push(...event.notes);
    if (event.drums) first.drums?.push(...event.drums);
    first.d = Math.max(first.d, event.d);
    first.dur = Math.max(first.dur, event.dur);
  }
  return [...byPlace.values()];
}

/** @type {Record<string, number>} */
const FIVE_DRUM_LANES = { k: 0, s: 1, h: 2, o: 3, r: 3, t: 3, x: 4, f: 4 };
/** @type {Record<string, number>} */
const THREE_DRUM_LANES = { k: 0, f: 0, s: 1, t: 1, h: 2, o: 2, r: 2, x: 2 };

/**
 * @param {string[]} drums
 * @param {Level} level
 */
function drumLanes(drums, level) {
  const map = LEVELS[level].lanes === 5 ? FIVE_DRUM_LANES : THREE_DRUM_LANES;
  const lanes = [...new Set(drums.map((drum) => map[drum]))].sort();
  return (lanes.length > 1 && level < 3 ? lanes.filter((lane) => lane !== 2) : lanes).slice(0, 2);
}

/**
 * @param {Section} section
 * @param {Level} level
 */
function shortestGap(section, level) {
  const { gap, weight } = LEVELS[level];
  return Math.max(gap, weight * section.spb * 0.95) / Math.max(0.15, section.density);
}

/**
 * How much a moment deserves a note: strong beats, accents and long notes come
 * first.
 *
 * @param {Candidate} candidate
 */
function importance({ b, bpb, accent, d }) {
  const beat = b % bpb;
  let strength = 0;
  if (beat < 0.01) strength = 4;
  else if (Math.abs(beat % 1) < 0.01) strength = 3;
  else if (Math.abs(beat % 0.5) < 0.01) strength = 2;
  else if (Math.abs(beat % 0.25) < 0.01) strength = 1;
  return strength + (accent ? 1.5 : 0) + Math.min(1.5, d);
}

/**
 * Keeps as many as the level has room for. The most important claim their place
 * first.
 *
 * @param {Candidate[]} candidates
 * @param {Section} section
 * @param {Level} level
 * @param {number} gap
 */
function thinOut(candidates, section, level, gap) {
  /** @type {(candidate: Candidate) => number} */
  const gapAt = ({ b }) => {
    const offEighth = Math.abs(b % 0.5) > 0.01 && Math.abs(b % 0.5) < 0.49;
    // Hard stays on the eighth notes when it is fast
    return Math.max(gap, easedGap(section, b), level === 2 && offEighth ? 0.24 : 0);
  };
  /**
   * In order of time, so that only the two next to a candidate can be too
   * close.
   *
   * @type {Candidate[]}
   */
  const kept = [];
  for (const candidate of [...candidates].sort((a, b) => importance(b) - importance(a) || a.t - b.t)) {
    const room = gapAt(candidate) - SLACK;
    const place = placeInTime(kept, candidate.t);
    const tooClose = [kept[place - 1], kept[place]].some((near) => near && Math.abs(near.t - candidate.t) < room);
    if (!tooClose) kept.splice(place, 0, candidate);
  }
  return kept;
}

/**
 * How many of the notes come before a time.
 *
 * @param {Candidate[]} notes In order of time.
 * @param {number} t
 */
function placeInTime(notes, t) {
  let low = 0;
  let high = notes.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (notes[middle].t < t) low = middle + 1;
    else high = middle;
  }
  return low;
}

/**
 * The wider gap where a section builds up or winds down.
 *
 * @param {Section} section
 * @param {number} beat
 */
function easedGap({ ease, beats, spb }, beat) {
  const progress = Math.min(ease.in ? beat / ease.in : 1, ease.out ? (beats - beat) / ease.out : 1);
  if (progress >= 0.999) return 0;
  return spb * (progress < 0.34 ? 0.95 : 0.47);
}

/**
 * Makes room where two sections meet: removes notes that come too close to the
 * next section, and ends holds that would reach into it.
 *
 * @param {Gem[]} gems
 * @param {Candidate[]} next
 * @param {number} gap
 */
function makeRoom(gems, [first], gap) {
  if (!first) return;
  while (gems.length && first.t - gems[gems.length - 1].t < gap - SLACK) gems.pop();
  for (const gem of gems) {
    if (gem.len && gem.t + gem.len > first.t - 0.1) {
      gem.len = 0;
      gem.beats = 0;
    }
  }
}

/** @param {number[]} values */
const average = (values) => values.reduce((a, b) => a + b, 0) / (values.length || 1);
/** The note that the player hears best. @param {Candidate} candidate */
const topNote = ({ notes = [] }) => notes[notes.length - 1];

/**
 * Finds a lane for each pitch, from low to high inside each phrase of two bars.
 *
 * @param {Candidate[]} kept
 * @param {number} laneCount
 */
function rankPitches(kept, laneCount) {
  const pitched = kept.filter(({ lanes }) => !lanes);
  /** @type {Map<number, Candidate[]>} */
  const phrases = new Map();
  for (const candidate of pitched) {
    const phrase = Math.floor(candidate.b / candidate.bpb / 2);
    if (!phrases.has(phrase)) phrases.set(phrase, []);
    phrases.get(phrase)?.push(candidate);
  }
  const all = pitched.map(topNote);
  const middle = average(all);
  const lowest = Math.min(...all);
  const span = Math.max(...all) - lowest || 1;
  /** @type {Map<Candidate, number>} */
  const lanes = new Map();
  for (const phrase of phrases.values()) {
    const pitches = [...new Set(phrase.map(topNote))].sort((a, b) => a - b);
    const count = pitches.length;
    const mean = average(pitches);
    /** @type {(rank: number) => number} */
    const laneOf = (rank) => {
      if (count >= laneCount) return Math.floor((rank * laneCount) / count);
      // few pitches: sit low or high on the neck
      if (laneCount === 5) return rank + Math.round(((laneCount - count) * (mean - lowest)) / span);
      return count === 1 ? 1 : rank + (mean > middle ? 1 : 0);
    };
    for (const candidate of phrase) lanes.set(candidate, laneOf(pitches.indexOf(topNote(candidate))));
  }
  return lanes;
}

/**
 * The lane or lanes of one moment.
 *
 * @param {Candidate} candidate
 * @param {number} rank The lane that its pitch suggests.
 * @param {number} order Its place in the section.
 * @param {Level} level
 * @param {{ previous: Previous | null }} memory
 */
function lanesFor(candidate, rank, order, level, memory) {
  if (candidate.lanes) return level === 0 ? candidate.lanes.slice(0, 1) : candidate.lanes;
  const { t } = candidate;
  const { previous } = memory;
  const since = previous ? t - previous.t : 9;
  const pitch = topNote(candidate);
  const lane = previous && since < FAST ? otherLane(rank, pitch, order, previous, LEVELS[level].lanes) : rank;
  const lanes = isChord(candidate, since, level) ? chordLanes(candidate, lane, level) : [lane];
  memory.previous = { t, lanes, back: previous && since < FAST ? previous.lanes[0] : null, pitch };
  return lanes;
}

/**
 * Moves a fast note off the lane that was just used, so that one thumb need not
 * hammer.
 *
 * @param {number} lane
 * @param {number} pitch
 * @param {number} order
 * @param {Previous} previous
 * @param {number} laneCount
 */
function otherLane(lane, pitch, order, previous, laneCount) {
  if (!previous.lanes.includes(lane)) return lane;
  const last = laneCount - 1;
  let moved = lane + (order % 2 ? -1 : 1);
  if (lane === 0) moved = 1;
  else if (lane === last) moved = last - 1;
  if (previous.pitch === pitch && previous.back != null) moved = previous.back; // a trill on two lanes
  if (!previous.lanes.includes(moved)) return moved;
  // the last one was a chord
  const free = [moved - 1, moved + 1, moved - 2, moved + 2].find(
    (near) => near >= 0 && near <= last && !previous.lanes.includes(near),
  );
  return free ?? moved;
}

/**
 * Whether a moment becomes two notes.
 *
 * @param {Candidate} candidate
 * @param {number} since Seconds since the one before.
 * @param {Level} level
 */
function isChord({ notes = [], palm, accent, d }, since, level) {
  const { chord } = LEVELS[level];
  if (notes.length < 2 || palm || since <= 0.2) return false;
  return d >= chord || (!!accent && chord < Infinity);
}

/**
 * @param {Candidate} candidate
 * @param {number} lane
 * @param {Level} level
 */
function chordLanes({ accent }, lane, level) {
  const { lanes } = LEVELS[level];
  if (lanes === 3) {
    return [
      [0, 1],
      [0, 2],
      [1, 2],
    ][lane];
  }
  const width = level === 3 && accent ? 2 : 1;
  const low = Math.min(lane, lanes - 1 - width);
  return [low, low + width];
}

/**
 * How long to hold a note, or 0. A hold ends in time for the next note.
 *
 * @param {Candidate} candidate
 * @param {Candidate | undefined} next
 */
function holdLength({ t, d, dur }, next) {
  const length = next ? Math.min(dur, next.t - t - 0.12) : dur - 0.08;
  return length < 0.38 || d < 0.95 ? 0 : length;
}
