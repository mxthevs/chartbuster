// @ts-check
// Strum Lang, a small language that describes a song and its note charts. This file is the only way in.
//   source text -> parser -> statements -> interpreter -> a song: timed events -> chart -> notes for the player
import { chart } from './chart.js';
import { StrumError } from './error.js';
import { GUIDE, guideText } from './guide.js';
import { compile } from './interpreter.js';
import { LEVELS } from './levels.js';
import { KINDS, SCALES } from './music.js';
import { rng } from './random.js';

export const Strum = { compile, chart, LEVELS, GUIDE, guideText, StrumError, rng, SCALES, KINDS };
