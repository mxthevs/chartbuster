// @ts-check
// The looks that come with the game.
import { newLook } from './look.js';

/** @import {LookData} from '../types.js' */

/** @param {string} digits Of each colour, with spaces between them. */
const colors = (digits) => digits.split(' ').map((color) => '#' + color);

/** @type {{ name: string; why: string; look: LookData }[]} */
export const READY_MADE = [
  { name: 'Classic', why: 'The original look.', look: newLook() },
  {
    name: 'Bars',
    why: 'Flat blocks on a black neck, in the Rock Band style.',
    look: newLook({
      'lanes.three': colors('e8413c f4c430 3d8bff'),
      'lanes.five': colors('e8413c f4c430 3d8bff 36b35c ff8a1f'),
      'notes.shape': 'bar',
      'notes.rim': '#5c5c66',
      'neck.color': '#1c1c22',
      'neck.edge': '#a9a9b4',
      'neck.strings': '#55555f',
      'neck.frets': '#8c8c98',
      'power.color': '#f2d64b',
      'power.notes': 'same',
      'lanes.tint': 0.05,
    }),
  },
  {
    name: 'Easy to read',
    why: 'Colours chosen for colour blindness, a symbol on every note, and nothing moving behind.',
    look: newLook({
      'lanes.three': colors('009e73 e69f00 56b4e9'),
      'lanes.five': colors('009e73 e69f00 f0e442 56b4e9 cc79a7'),
      'labels.notes': 'shape',
      'lanes.tint': 0.15,
      'notes.trail': 1.5,
      'neck.color': '#15151a',
      'neck.strings': '#6d6d78',
      'neck.edge': '#ffffff',
      'background.scene': 'plain',
      'background.color': '#24242c',
      'power.color': '#ffffff',
      'power.notes': 'same',
      'effects.sparks': false,
    }),
  },
  {
    name: 'Chart',
    why: 'Nearly flat, with lane numbers. Good for learning a hard part.',
    look: newLook({
      'notes.shape': 'bar',
      'labels.notes': 'number',
      'neck.depth': 0.6,
      'neck.color': '#2b3340',
      'neck.strings': '#4c5868',
      'neck.frets': '#93a1b5',
      'neck.edge': '#93a1b5',
      'background.scene': 'plain',
      'background.color': '#161b23',
      'effects.sparks': false,
      'lanes.tint': 0.1,
    }),
  },
  {
    name: 'Glass',
    why: 'A see-through neck over the stage, with diamond notes.',
    look: newLook({
      'lanes.three': colors('ff4f8b ffd166 4cc9f0'),
      'lanes.five': colors('ff4f8b ff9f5a ffd166 4be3a5 4cc9f0'),
      'notes.shape': 'diamond',
      'notes.rim': '#e8dff0',
      'neck.color': '#2a1838',
      'neck.opacity': 0.55,
      'neck.depth': 3,
      'neck.edge': '#f3e9ff',
      'neck.strings': '#b9a6cc',
      'neck.frets': '#d9c9ea',
      'background.scene': 'stage',
      'power.color': '#b8ff5a',
    }),
  },
];
