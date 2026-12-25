// @ts-check
// The oud on the posters, seen from the front: a pear-shaped body, three rosettes, a neck without frets and a pegbox
// that bends back.

const INK = '#1a0d0f';
const WOOD = '#5a2e1a';
const BODY =
  'M133 168 C130 212 54 244 48 330 C44 396 94 438 150 438 C206 438 256 396 252 330 C246 244 170 212 167 168Z';
const NECK = 'M137 40H163L168 196Q150 222 132 196Z';
const PEGBOX = 'M134 44L136 24Q142 14 156 18L246 48Q254 53 249 60Q245 65 237 63L164 44Z';
const MOON = '<path d="M230 161A172 172 0 0 0 38 389A250 250 0 0 1 230 161Z" fill="#f7e6bf"/>';
/** From back to front. */
const FLAMES = [
  {
    color: '#f0640f',
    path:
      'M8 560C-14 440 40 380 26 292C70 326 78 368 84 392C86 300 122 250 98 164' +
      'C160 206 178 268 184 302C198 222 244 190 234 104C292 166 304 250 292 312' +
      'C314 282 326 250 318 214C364 268 384 350 372 412C390 392 394 370 392 346' +
      'C424 430 404 520 396 560Z',
  },
  {
    color: '#ff9d1c',
    path:
      'M48 560C24 470 84 430 74 344C110 378 118 410 122 434C126 350 162 320 144 232' +
      'C192 286 208 332 208 374C224 310 260 280 250 200C296 266 304 340 290 394' +
      'C312 372 324 350 322 314C356 388 354 480 338 560Z',
  },
  {
    color: '#ffd943',
    path:
      'M100 560C74 490 122 450 116 390C144 424 150 450 154 474C158 410 190 380 178 300' +
      'C216 346 228 400 228 446C240 400 266 370 260 306C292 374 302 440 284 486' +
      'C302 472 308 450 308 424C326 490 312 540 300 560Z',
  },
];
/** Where each spark is, and its size. */
const SPARKS = [
  [46, 250, 4],
  [78, 196, 3],
  [128, 120, 4],
  [206, 92, 3],
  [330, 176, 4],
  [362, 238, 3],
  [300, 120, 3],
  [62, 148, 2.5],
  [176, 150, 2.5],
  [350, 130, 2.5],
  [24, 330, 3],
  [262, 84, 2.5],
];

/**
 * The gradient and the outline that drawOud() refers to.
 *
 * @param {number} id
 * @param {boolean} burning
 */
export function oudDefinitions(id, burning) {
  const [light, dark] = burning ? ['#a34a22', '#3d120c'] : ['#f2b766', '#c9762f'];
  return (
    `<radialGradient id="o${id}" cx=".4" cy=".55" r=".65"><stop stop-color="${light}"/>` +
    `<stop offset="1" stop-color="${dark}"/></radialGradient><clipPath id="b${id}"><path d="${BODY}"/></clipPath>`
  );
}

/**
 * @param {number} id Different for each poster on the page.
 * @param {boolean} burning
 */
export function drawOud(id, burning) {
  return [
    burning ? drawFire() : MOON,
    '<g transform="translate(188 314) rotate(24) scale(.8) translate(-150 -330)">',
    `<g transform="translate(-8 20)" fill="#0006"><path d="${BODY}"/><path d="${NECK}"/><path d="${PEGBOX}"/></g>`,
    drawPegs(),
    `<path d="${PEGBOX}" fill="#6b3820" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
    `<path d="M160 30L240 56" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
    drawBody(id),
    drawRosette(150, 282, 29),
    drawRosette(104, 338, 12),
    drawRosette(196, 338, 12),
    '<path d="M150 324C166 336 174 352 168 366Q150 378 132 366C126 352 134 336 150 324Z" ',
    `fill="#4a2012" stroke="${INK}" stroke-width="2"/>`,
    '<path d="M106 392Q98 380 90 388Q96 402 112 401H188Q204 402 210 388Q202 380 194 392L184 385H116Z" ',
    `fill="${WOOD}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
    `<path d="${NECK}" fill="#2b1512" stroke="${INK}" stroke-width="4"/>`,
    '<path d="M152 42H161L166 194Q160 206 152 210Z" fill="#fff" opacity=".09"/>',
    `<path d="M135 40H165V46H135Z" fill="#f3ead8" stroke="${INK}" stroke-width="2"/>`,
    `<path d="${strings()}" stroke="#fff6e2" stroke-width="1.1" fill="none"/></g>`,
  ].join('');
}

function drawFire() {
  const flames = FLAMES.map(({ color, path }) => `<path d="${path}" fill="${color}"/>`);
  const sparks = SPARKS.map(
    ([x, y, size]) =>
      `<path d="M${x} ${y - size * 2}L${x + size} ${y}L${x} ${y + size * 2}L${x - size} ${y}Z" fill="#ffd943"/>`,
  );
  return [...flames, ...sparks].join('');
}

/** @param {number} id */
function drawBody(id) {
  /** @type {(color: string, width: number) => string} */
  const edge = (color, width) => `<path d="${BODY}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
  return [
    `<path d="${BODY}" fill="url(#o${id})"/><g clip-path="url(#b${id})">`,
    '<path d="M150 150H270V450H150Q196 330 150 150Z" fill="#6b2a12" opacity=".2"/>',
    '<path d="M96 160V440M123 160V440M177 160V440M204 160V440" stroke="#8a4a1c" stroke-width="1.5" opacity=".35"/>',
    edge(INK, 22),
    edge('#f0d9a8', 16),
    edge(WOOD, 11),
    `</g>${edge(INK, 5)}`,
  ].join('');
}

/** Five pegs, each with a head on both sides of the pegbox. */
function drawPegs() {
  /** @type {(x: number, y: number) => string} */
  const head = (x, y) =>
    `<ellipse cx="${x}" cy="${y}" rx="4" ry="7" transform="rotate(18 ${x} ${y})" ` +
    `fill="${WOOD}" stroke="${INK}" stroke-width="2"/>`;
  return [0, 1, 2, 3, 4]
    .map((index) => {
      const x = 168 + index * 17;
      const y = 25 + index * 5.6;
      const pin = `M${x} ${y}l4.5-13M${x - 4} ${y + 20}l-4.5 13`;
      return `<path d="${pin}" stroke="${INK}" stroke-width="4"/>${head(x + 5.5, y - 17)}${head(x - 9.5, y + 37)}`;
    })
    .join('');
}

/** Five pairs, further apart at the bridge than at the nut. */
function strings() {
  return [-2, -1, 0, 1, 2]
    .flatMap((pair) =>
      [-1, 1].map((side) => `M${150 + pair * 4.4 + side * 0.8} 42L${150 + pair * 10 + side * 1.5} 388`),
    )
    .join('');
}

/**
 * A hole with a star of eight points.
 *
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 */
function drawRosette(x, y, radius) {
  const points = 8;
  const step = (2 * Math.PI) / points;
  const lines = Array.from({ length: points }, (_, index) => {
    /** @type {(reach: number, turn: number) => string} */
    const at = (reach, turn) => {
      const angle = index * step + turn;
      const across = x + Math.cos(angle) * radius * reach;
      const down = y + Math.sin(angle) * radius * reach;
      return `${across.toFixed(1)} ${down.toFixed(1)}`;
    };
    return `<path d="M${at(0.94, 0)}L${at(0.94, step * 3)}M${at(0.4, 0)}L${at(0.4, step)}"/>`;
  });
  return (
    `<circle cx="${x}" cy="${y}" r="${radius + 4}" fill="#f0d9a8" stroke="${INK}" stroke-width="2.5"/>` +
    `<circle cx="${x}" cy="${y}" r="${radius}" fill="${INK}"/>` +
    `<g fill="none" stroke="#e2b873" stroke-width="${radius > 20 ? 2 : 1.4}">${lines.join('')}</g>`
  );
}
