// Shared by the snapshot test and its update script: a short fingerprint of how each built-in song plays and charts.
import { createHash } from 'node:crypto';
import { SETLIST } from '../src/songs/setlist.js';
import { Strum } from '../strum-lang/src/strum.js';

// Round first, so a different processor's last decimal place is not reported as a change.
const hash = (value) =>
  createHash('sha256')
    .update(JSON.stringify(value, (key, v) => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v)))
    .digest('hex')
    .slice(0, 16);

function fingerprint(source) {
  const song = Strum.compile(source);
  const charts = Strum.LEVELS.map((level, i) => {
    const gems = Strum.chart(song, i);
    return { level: level.name, notes: gems.length, hash: hash(gems) };
  });
  return { seconds: Math.round(song.length), events: song.events.length, music: hash(song.events), charts };
}

const fingerprints = () => Object.fromEntries(SETLIST.map((s) => [s.id, fingerprint(s.src)]));
export { fingerprints };
