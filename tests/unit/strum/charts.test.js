// Turning music into notes to play.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rollSong } from '../../../src/songs/random-song.js';
import { SETLIST } from '../../../src/songs/setlist.js';
import { Strum } from '../../../strum-lang/src/strum.js';
import { OLD_SONGS } from '../../old-songs.js';
import { fingerprints } from '../../songs.js';
import saved from './songs.snapshot.json' with { type: 'json' };

const sources = [
  ...[...SETLIST, ...OLD_SONGS].map((s) => [s.id, s.src]),
  ...Array.from({ length: 100 }, (_, i) => [`roll ${i + 1}`, rollSong(i + 1)]),
];

test('built-in songs play and chart exactly as before', () => {
  // If this fails on purpose, run "pnpm snapshot" and review the diff.
  assert.deepEqual(fingerprints(), saved);
});

test('Easy and Medium use three lanes, Hard and Expert five', () => {
  assert.deepEqual(
    Strum.LEVELS.map((l) => l.lanes),
    [3, 3, 5, 5],
  );
  for (const [id, src] of sources) {
    const song = Strum.compile(src);
    Strum.LEVELS.forEach((level, i) => {
      for (const g of Strum.chart(song, i)) assert.ok(g.lane >= 0 && g.lane < level.lanes, `${id} ${level.name}`);
    });
  }
});

test('each level of a built-in song has more notes than the one below', () => {
  for (const s of [...SETLIST, ...OLD_SONGS]) {
    const counts = Strum.LEVELS.map((_, i) => Strum.chart(Strum.compile(s.src), i).length);
    for (let i = 1; i < counts.length; i++) assert.ok(counts[i] > counts[i - 1], `${s.id}: ${counts}`);
  }
});

test('no lane holds two notes at once', () => {
  for (const [id, src] of sources) {
    const song = Strum.compile(src);
    Strum.LEVELS.forEach((level, i) => {
      const free = Array(level.lanes).fill(-1);
      for (const g of Strum.chart(song, i)) {
        assert.ok(g.t >= free[g.lane] - 1e-6, `${id} ${level.name} at ${g.t.toFixed(2)} s`);
        free[g.lane] = g.t + g.len;
      }
    });
  }
});

test('hand-written charts fold five lanes into three', () => {
  const src = 'inst g = guitar\nriff a on g { 1 }\nsection "s" { play a chart { 1 2 3 4 5 } }';
  const lanes = (i) => new Set(Strum.chart(Strum.compile(src), i).map((g) => g.lane));
  assert.deepEqual([...lanes(3)].sort(), [0, 1, 2, 3, 4]);
  assert.ok(Math.max(...lanes(0)) <= 2);
});

/** Checks that the chart of a hostile song is made in time, at every level. */
const chartsQuickly = (source) => {
  const song = Strum.compile(source);
  Strum.LEVELS.forEach((level, i) => {
    const started = performance.now();
    assert.ok(Strum.chart(song, i).length > 0);
    const time = Math.round(performance.now() - started);
    assert.ok(time < 1000, `${level.name} took ${time} ms`);
  });
};

test('a very full hand-written chart does not freeze the game', () => {
  const chart = 'chart { [[1]*64]*6 }';
  chartsQuickly(`bpm 60\ninst g = guitar\nriff a on g { 1 }\nsection "s" bars 225 { play a ${chart} }`);
});

test('very many full sections do not freeze the game', () => {
  const section = 'section "s" { play a chart { [1]*64 } }';
  chartsQuickly(`bpm 300\nbeats 2\ninst g = guitar\nriff a on g { 1 }\nrepeat 5 { repeat 400 { ${section} } }`);
});

test('the classical tunes have the right notes', () => {
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const opening = (id, inst, section, count) => {
    const song = Strum.compile(SETLIST.find((s) => s.id === id).src);
    const sec = song.sections.findIndex((s) => s.name === section);
    return song.events
      .filter((e) => e.inst === inst && e.sec === sec)
      .slice(0, count)
      .map((e) => NAMES[e.notes[0] % 12])
      .join(' ');
  };
  assert.equal(opening('ode-to-joy', 'organ', 'A Quiet Hymn', 15), 'F# F# G A A G F# E D D E F# F# E E');
  assert.equal(opening('ode-to-joy', 'lead', 'Spark', 14), 'E E F# D E F# G F# D E F# G F# E');
  assert.equal(
    opening('mountain-king', 'pluck', 'The Gate', 26),
    'B C# D E F# D F# F C# F E C E B C# D E F# D F# B A F# D F# A',
  );
  assert.equal(opening('mountain-king', 'pluck', 'Something Moves', 13), 'F# G# A# B C# A# C# D A# D C# A# C#');
  assert.equal(opening('symphony-no-5', 'lead', 'Da Da Da Dum', 8), 'G G G D# F F F D');
  assert.equal(opening('the-entertainer', 'gtr', 'The Entertainer', 15), 'E C E C E C C D D# E C D E B D');
  assert.equal(opening('canon-in-d', 'lead', 'One Violin', 16), 'F# E D C# B A B C# D C# B A G F# G E');
  assert.equal(opening('summer-presto', 'lead', 'Cloudburst', 24).slice(24), 'G G F D# D C A# A G F D# D');
  assert.equal(opening('rondo-alla-turca', 'oud', 'Rondo', 19), 'C D C B C E F E D# E B A G# A B A G# A C');
  assert.equal(opening('toccata-and-fugue', 'organ', 'Fugue: One Voice', 16), 'A G A F A E A D A C# A D A E A F');
});
