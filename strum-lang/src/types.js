// @ts-check
// What the language hands to a game: the output of Strum.compile() and Strum.chart(). Only descriptions: nothing here
// runs. Times are in seconds from the start of the song, unless a name or a comment says beats.

/**
 * What an `inst` line says. The options are left out when the song does not set
 * them.
 *
 * @typedef {object} Instrument
 * @property {string} kind Such as guitar or drums. KINDS in music.js has them
 *   all.
 * @property {number} [vol]
 * @property {number} [pan] From -1, left, to 1, right.
 * @property {number} [drive]
 * @property {number} [tone]
 * @property {number} [verb]
 */

/**
 * One moment of music on one instrument: a note, a chord, or drums hit
 * together. It has `drums` on a drum kit, and `notes` on everything else.
 *
 * @typedef {object} SongEvent
 * @property {number} t When it starts.
 * @property {number} dur How long it sounds.
 * @property {number} b The beat it starts on, counted from its section.
 * @property {number} d Its length in beats.
 * @property {number} bpb Beats per bar.
 * @property {string} inst The name of its instrument, in Song.insts.
 * @property {number} sec The index of its section.
 * @property {number} vel How loud, where 1 is normal.
 * @property {boolean} [palm] Muted with the palm.
 * @property {boolean} [accent]
 * @property {number[]} [notes] MIDI numbers, low to high.
 * @property {string[]} [drums] Letters, such as k for the kick.
 */

/**
 * A step of a chart that the song writer wrote by hand.
 *
 * @typedef {object} HandNote
 * @property {number} t
 * @property {number} dur
 * @property {number} b As in SongEvent.
 * @property {number} d As in SongEvent.
 * @property {number} bpb
 * @property {number} sec
 * @property {number[]} lanes From 0 to 4.
 */

/**
 * @typedef {object} Section
 * @property {string} name
 * @property {number} line Where it is in the source.
 * @property {number} t
 * @property {number} end
 * @property {number} beats Its length in beats.
 * @property {number} bpb Beats per bar.
 * @property {number} spb Seconds per beat, on average.
 * @property {number} spb0 The same at its start.
 * @property {number} spb1 The same at its end.
 * @property {{ in: number; out: number }} ease Beats over which the chart
 *   builds up, and winds down.
 * @property {string | null} lead The instrument that the chart follows, or
 *   "none".
 * @property {boolean} hand Whether its chart was written by hand.
 * @property {number} density From 0 to 1.
 */

/**
 * What Strum.compile() makes of a source text.
 *
 * @typedef {object} Song
 * @property {string} title
 * @property {string} artist
 * @property {string} color Such as #a3122f.
 * @property {string} key Such as E minor.
 * @property {number} bpm The first tempo.
 * @property {number} length
 * @property {Record<string, Instrument>} insts By name.
 * @property {SongEvent[]} events In order of time.
 * @property {HandNote[]} hand In order of time.
 * @property {Section[]} sections
 * @property {{ t: number; bar: boolean }[]} beats Every beat, and whether a bar
 *   starts on it.
 * @property {[from: number, to: number][]} stars The star phrases.
 */

/**
 * One note for the player. A chart is a list of these in order of time, as
 * Strum.chart() returns it.
 *
 * @typedef {object} Gem
 * @property {number} t When to press.
 * @property {number} b The beat, counted from its section.
 * @property {number} lane From 0.
 * @property {number} len How long to hold, or 0.
 * @property {number} beats The same in beats.
 * @property {number} sec The index of its section.
 * @property {number} star The index of its star phrase, or -1.
 */

/** @typedef {0 | 1 | 2 | 3} Level Easy, Medium, Hard, Expert. */

export {};
