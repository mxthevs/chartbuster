// @ts-check
// The poster of a song: rays in its colour, and an instrument in front of them. Everything is SVG text.
import { LANE_COLORS, shade } from '../../render/color.js';
import { drawOud, oudDefinitions } from './oud.js';

const INK = '#1a0d0f';
/** The outlines of three guitars: a flying V, an offset body and a single cut. */
const BODIES = [
  'M150 196 C132 196 126 214 121 232 L58 402 C52 420 66 430 84 424 L112 414 ' +
    'C124 410 130 400 134 388 L150 338 L166 388 C170 400 176 410 188 414 L216 424 ' +
    'C234 430 248 420 242 402 L179 232 C174 214 168 196 150 196Z',
  'M132 226 C122 204 104 172 88 180 C70 190 76 226 82 252 C88 278 60 306 58 346 ' +
    'C56 398 104 430 156 426 C214 422 246 388 240 338 C236 306 208 288 210 262 ' +
    'C212 240 226 222 214 210 C200 198 180 214 168 230Z',
  'M134 218 C108 196 76 212 78 246 C80 274 92 284 84 304 C70 324 52 336 54 368 ' +
    'C58 414 102 432 150 432 C198 432 242 414 246 368 C248 336 230 324 216 304 ' +
    'C208 288 222 272 226 254 C228 240 212 236 200 246 C186 258 172 252 166 226Z',
];
/** The art that shows an oud instead of a guitar, plain and on fire. */
const OUD = 3;
const BURNING_OUD = 4;

/**
 * @param {string} color Of the song, such as #a3122f.
 * @param {number} art 0 to 2 for a guitar, 3 for an oud, 4 for one on fire.
 * @param {number} id Different for each poster on the page.
 */
export function drawPoster(color, art, id) {
  const isOud = art >= OUD;
  const burning = art === BURNING_OUD;
  const fade = `<linearGradient id="f${id}" x1="0" x2="0" y1="0" y2="1">${fadeStops(color, burning)}</linearGradient>`;
  const definitions = isOud ? oudDefinitions(id, burning) : guitarDefinitions(BODIES[art], id);
  return [
    `<svg${isOud ? ' class="oud"' : ''} viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`,
    `<defs>${definitions}${fade}</defs>`,
    `<rect width="400" height="560" fill="${color}"/>`,
    `<path d="${rays()}" fill="${shade(color, 0.13)}"/>`,
    `<circle cx="200" cy="330" r="172" fill="${shade(color, -0.38)}"/>`,
    isOud ? drawOud(id, burning) : drawGuitar(BODIES[art], color, id),
    `<rect width="400" height="560" fill="url(#f${id})"/>`,
    '</svg>',
  ].join('');
}

/**
 * The poster gets darker towards the bottom, where the title is.
 *
 * @param {string} color
 * @param {boolean} burning
 */
function fadeStops(color, burning) {
  const clear = `stop-color="${color}" stop-opacity="0"`;
  const dark = `<stop offset="1" stop-color="${shade(color, -0.7)}"/>`;
  if (!burning) return `<stop offset="0.45" ${clear}/>${dark}`;
  const middle = `<stop offset=".68" stop-color="${shade(color, -0.72)}" stop-opacity=".78"/>`;
  return `<stop offset="0.4" ${clear}/>${middle}${dark}`;
}

/** Twelve rays from the middle of the instrument. */
function rays() {
  /** @type {(angle: number) => string} */
  const end = (angle) => `${200 + Math.cos(angle) * 900} ${330 + Math.sin(angle) * 900}`;
  return Array.from({ length: 12 }, (_, index) => {
    const angle = (index * Math.PI) / 6;
    return `M200 330L${end(angle)}L${end(angle + Math.PI / 12)}Z`;
  }).join('');
}

/**
 * @param {string} body
 * @param {number} id
 */
function guitarDefinitions(body, id) {
  return (
    `<linearGradient id="g${id}" x1="0" x2="1" y1="0" y2="1">` +
    '<stop stop-color="#fffdf6"/><stop offset="1" stop-color="#e9dcc4"/></linearGradient>' +
    `<clipPath id="c${id}"><path d="${body}"/></clipPath>`
  );
}

/**
 * @param {string} body
 * @param {string} color
 * @param {number} id
 */
function drawGuitar(body, color, id) {
  return [
    '<g transform="translate(64 -52) rotate(17 150 330) scale(1.05)">',
    `<g transform="translate(-16 16)" fill="#0005"><path d="${body}"/><path d="M134-140h32v400h-32z"/></g>`,
    `<path d="${body}" fill="url(#g${id})"/>`,
    `<g clip-path="url(#c${id})"><path d="M150 100H320V460H120Z" fill="${color}" opacity=".2"/>`,
    `<path d="M40 410Q150 370 260 410V460H40Z" fill="${color}" opacity=".28"/></g>`,
    `<path d="${body}" fill="none" stroke="${INK}" stroke-width="5"/>`,
    `<path d="${body}" fill="none" stroke="#fff" stroke-width="2" opacity=".8" clip-path="url(#c${id})"/>`,
    drawNeck(),
    drawPickup(268, 277),
    drawPickup(300, 309),
    `<rect x="126" y="332" width="48" height="11" rx="3" fill="#c8c8cf" stroke="${INK}" stroke-width="3"/>`,
    ...[138, 150, 162].map((x) => `<path d="M${x}-140V336" stroke="#f7f3ea" stroke-width="1.6"/>`),
    '</g>',
  ].join('');
}

function drawNeck() {
  const frets = Array.from(
    { length: 15 },
    (_, index) => `<path d="M134 ${206 - index * 21}h32" stroke="#d8cdb8" stroke-width="2"/>`,
  );
  const inlays = [164, 122, 80, 38].map((y) => `<circle cx="150" cy="${y - 5}" r="4" fill="#f3ead8"/>`);
  return [
    `<path d="M131-140h38v392h-38z" fill="${INK}"/><path d="M134-140h32v389h-32z" fill="#5a3522"/>`,
    '<path d="M155-140h11v389h-11z" fill="#3f2316"/>',
    ...frets,
    ...inlays,
  ].join('');
}

/**
 * With a dot in each of the first three lane colours.
 *
 * @param {number} top
 * @param {number} middle
 */
function drawPickup(top, middle) {
  const dots = LANE_COLORS.slice(0, 3).map(
    (color, index) => `<circle cx="${138 + index * 12}" cy="${middle}" r="3.4" fill="${color}"/>`,
  );
  return `<rect x="124" y="${top}" width="52" height="19" rx="4" fill="${INK}"/>${dots.join('')}`;
}
