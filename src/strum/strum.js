// Strum: a small language that describes a song AND its note chart (3 lanes on Easy and Medium, 5 on Hard and Expert).
// Strum.compile(source, {rate}) -> song.  Strum.chart(song, level) -> gems.
// Pipeline: source text -> parse() -> AST -> run() -> timed events -> chart() -> gems.
import { StrumError } from './error.js';
import { GUIDE, guideText } from './guide.js';
import { compile } from './interpreter.js';
import { LEVELS } from './levels.js';
import { KINDS, SCALES } from './music.js';
import { rng } from './random.js';

export const Strum = (() => {
  // ---------- chart generator ----------
  function chart(song, level) {
    const L = LEVELS[level],
      M = L.lanes,
      gems = [];
    let prev = null;
    song.sections.forEach((sec, si) => {
      if (sec.lead === 'none' && !sec.hand) return;
      let src;
      if (sec.hand) {
        src = song.hand.filter((h) => h.sec === si);
        const wide = src.some((h) => h.lanes.some((l) => l > 2)); // a five-lane chart folds into three on the easier levels
        src = src.map((h) => ({
          ...h,
          fixed: wide && M === 3 ? [...new Set(h.lanes.map((l) => [0, 0, 1, 2, 2][l]))] : h.lanes,
        }));
      } else {
        const by = new Map(); // one instrument may have several layers: merge what lands together
        for (const e of song.events)
          if (e.sec === si && e.inst === sec.lead) {
            const k = Math.round(e.b * 96),
              o = by.get(k);
            if (!o) by.set(k, { ...e, notes: e.notes && [...e.notes], drums: e.drums && [...e.drums] });
            else {
              if (e.notes) o.notes.push(...e.notes);
              if (e.drums) o.drums.push(...e.drums);
              o.d = Math.max(o.d, e.d);
              o.dur = Math.max(o.dur, e.dur);
            }
          }
        src = [...by.values()];
        if (src[0]?.drums) {
          if (level < 3) src = src.filter((e) => e.drums.some((d) => !'hor'.includes(d)));
          for (const e of src) {
            const l = [
              ...new Set(
                e.drums.map((d) =>
                  M === 5
                    ? { k: 0, s: 1, h: 2, o: 3, r: 3, t: 3, x: 4, f: 4 }[d]
                    : 'kf'.includes(d)
                      ? 0
                      : 'st'.includes(d)
                        ? 1
                        : 2,
                ),
              ),
            ].sort();
            e.fixed = l.length > 1 && level < 3 ? l.filter((x) => x !== 2).slice(0, 2) : l.slice(0, 2);
            e.dur = 0;
          }
        }
      }
      // thin out: strongest beats claim their place first
      const w = (e) => {
        const p = e.b % e.bpb;
        return (
          (p < 0.01
            ? 4
            : Math.abs(p % 1) < 0.01
              ? 3
              : Math.abs(p % 0.5) < 0.01
                ? 2
                : Math.abs(p % 0.25) < 0.01
                  ? 1
                  : 0) +
          (e.accent ? 1.5 : 0) +
          Math.min(1.5, e.d)
        );
      };
      const kept = [],
        gap = Math.max(L.gap, L.weight * sec.spb * 0.95) / Math.max(0.15, sec.density);
      const eased = (b) => {
        const { in: a, out: z } = sec.ease,
          p = Math.min(a ? b / a : 1, z ? (sec.beats - b) / z : 1);
        return p >= 0.999 ? 0 : sec.spb * (p < 0.34 ? 0.95 : 0.47);
      };
      for (const e of [...src].sort((a, b) => w(b) - w(a) || a.t - b.t)) {
        const g =
          level === 2 && Math.abs(e.b % 0.5) > 0.01 && Math.abs(e.b % 0.5) < 0.49
            ? Math.max(gap, 0.24, eased(e.b))
            : Math.max(gap, eased(e.b)); // Hard stays on the eighth notes when it is fast
        if (!kept.some((k) => Math.abs(k.t - e.t) < g - 0.004)) kept.push(e);
      }
      kept.sort((a, b) => a.t - b.t);
      while (kept.length && gems.length && kept[0].t - gems.at(-1).t < gap - 0.004) gems.pop(); // make room where two sections meet
      if (kept.length) for (const g of gems) if (g.len && g.t + g.len > kept[0].t - 0.1) ((g.len = 0), (g.beats = 0));
      // lanes: rank the pitches inside each two-bar phrase
      const phrases = new Map();
      for (const e of kept)
        if (!e.fixed) {
          const k = Math.floor(e.b / e.bpb / 2);
          (phrases.get(k) || phrases.set(k, []).get(k)).push(e);
        }
      const all = kept.filter((e) => e.notes).map((e) => e.notes.at(-1)),
        mid = all.reduce((a, b) => a + b, 0) / (all.length || 1),
        low = Math.min(...all),
        span = Math.max(...all) - low || 1;
      for (const ph of phrases.values()) {
        const u = [...new Set(ph.map((e) => e.notes.at(-1)))].sort((a, b) => a - b),
          avg = u.reduce((a, b) => a + b, 0) / u.length;
        for (const e of ph) {
          const r = u.indexOf(e.notes.at(-1));
          e.lane =
            u.length >= M
              ? Math.floor((r * M) / u.length)
              : M === 5
                ? r + Math.round(((M - u.length) * (avg - low)) / span) // few pitches: sit low or high on the neck
                : u.length === 1
                  ? 1
                  : r + (avg > mid ? 1 : 0);
        }
      }
      kept.forEach((e, n) => {
        let lanes = e.fixed;
        if (!lanes) {
          let l = e.lane;
          const dt = prev ? e.t - prev.t : 9;
          if (dt < 0.16 && prev.lanes.includes(l))
            l =
              prev.pp === e.notes.at(-1) && prev.back != null
                ? prev.back
                : l === 0
                  ? 1
                  : l === M - 1
                    ? M - 2
                    : l + (n % 2 ? -1 : 1); // no one-thumb jackhammers
          if (dt < 0.16 && prev.lanes.includes(l))
            l = [l - 1, l + 1, l - 2, l + 2].find((x) => x >= 0 && x < M && !prev.lanes.includes(x)) ?? l; // the last hit was a chord
          lanes = [l];
          if (e.notes.length > 1 && !e.palm && dt > 0.2 && (e.d >= L.chord || (e.accent && L.chord < 9))) {
            if (M === 3) lanes = l === 0 ? [0, 1] : l === 2 ? [1, 2] : [0, 2];
            else {
              const w = level === 3 && e.accent ? 2 : 1,
                a = Math.min(l, M - 1 - w);
              lanes = [a, a + w];
            }
          }
          prev = { t: e.t, lanes, back: prev && dt < 0.16 ? prev.lanes[0] : null, pp: e.notes.at(-1) };
        } else if (lanes.length > 1 && level === 0) lanes = [lanes[0]];
        const next = kept[n + 1];
        let len = e.dur;
        if (next) len = Math.min(len, next.t - e.t - 0.12);
        else len -= 0.08;
        if (len < 0.38 || e.d < 0.95) len = 0;
        for (const lane of lanes) gems.push({ t: e.t, b: e.b, lane, len, beats: len / sec.spb, sec: si, star: -1 });
      });
    });
    gems.sort((a, b) => a.t - b.t || a.lane - b.lane);
    song.stars.forEach(([a, b], k) =>
      gems.forEach((g) => {
        if (g.t >= a && g.t < b) g.star = k;
      }),
    );
    return gems;
  }

  return { compile, chart, LEVELS, GUIDE, guideText, StrumError, rng, SCALES, KINDS };
})();
