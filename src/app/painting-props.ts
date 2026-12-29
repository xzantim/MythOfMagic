import { dot } from './night-scene';
import { HEIGHT, Stroke, WIDTH } from './painting';

/**
 * What the paintings are made of: skies, hills, houses, rooms and people. Every function returns the
 * strokes of one thing. A thing stands on the point 0, 0 of a small grid of its own, and `put` moves
 * it to its place in the picture. A grown person is about 42 high there.
 */

// The simplest strokes.

export const fill = (colour: string, d: string, opacity?: number): Stroke => ({
  colour,
  d,
  opacity,
});
/** A shape that changes from one colour at the top to another at the bottom. */
export const fade = (colour: string, to: string, d: string, opacity?: number): Stroke => ({
  colour,
  to,
  d,
  opacity,
});
export const line = (colour: string, width: number, d: string, opacity?: number): Stroke => ({
  colour,
  line: width,
  d,
  opacity,
});
export const oval = (x: number, y: number, rx: number, ry: number): string =>
  `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0 ${rx} ${ry} 0 1 0-${rx * 2} 0z`;
/** Light around a point, or mist if it is wide and pale. */
export const glow = (
  colour: string,
  x: number,
  y: number,
  rx: number,
  opacity = 1,
  ry = rx,
): Stroke => ({ colour, soft: true, d: oval(x, y, rx, ry), opacity });

/** One stroke, or a list with more strokes and lists in it. */
export type Strokes = Stroke | Strokes[];
export const flat = (things: Strokes[]): Stroke[] =>
  things.flatMap((thing) => (Array.isArray(thing) ? flat(thing) : [thing]));

/** Moves things to a place, and makes them larger or smaller. A size below 0 turns them round. */
export function put(x: number, y: number, size: number, ...things: Strokes[]): Stroke[] {
  const at = `translate(${round(x)} ${round(y)}) scale(${size} ${Math.abs(size)})`;
  return flat(things).map((stroke) => ({ ...stroke, at: stroke.at ? `${at} ${stroke.at}` : at }));
}
/** Leans things to one side, in degrees. */
export const tilt = (degrees: number, ...things: Strokes[]): Stroke[] =>
  flat(things).map((stroke) => ({ ...stroke, at: `rotate(${degrees}) ${stroke.at ?? ''}` }));

export const round = (value: number): number => Math.round(value * 10) / 10;

/** Numbers from 0 to 1 that look random, but are the same each time. */
export function dice(seed: number): () => number {
  let state = seed * 7919 + 17;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
const many = <T>(count: number, make: (index: number) => T): T[] =>
  Array.from({ length: count }, (_, index) => make(index));

const PAGE = `M0 0H${WIDTH}V${HEIGHT}H0z`;

// The sky.

/** One touch of the brush: pointed at both ends, and a little bent. */
function dab(x: number, y: number, long: number, wide: number, degrees = 0, bend = 0): string {
  const angle = (degrees * Math.PI) / 180;
  const at = (along: number, side: number) =>
    `${round(x + Math.cos(angle) * along - Math.sin(angle) * side)} ${round(y + Math.sin(angle) * along + Math.cos(angle) * side)}`;
  return `M${at(-long / 2, 0)}Q${at(0, bend - wide)} ${at(long / 2, 0)}Q${at(0, bend + wide)} ${at(-long / 2, 0)}z`;
}

/** Many touches of the brush in one colour. `place` says where each one goes, from two dice. */
export function dabs(
  colour: string,
  opacity: number,
  count: number,
  seed: number,
  place: (
    a: number,
    b: number,
  ) => [x: number, y: number, long: number, wide: number, degrees?: number, bend?: number],
): Stroke {
  const roll = dice(seed);
  return fill(colour, many(count, () => dab(...place(roll(), roll()))).join(''), opacity);
}

/** The sky, painted with a wide brush, so that it isn't the same everywhere. */
export const sky = (top: string, bottom: string): Stroke[] => [
  fade(top, bottom, PAGE),
  ...[1, 2, 3].flatMap((n) => [
    dabs('#ffffff', 0.022, 14, n * 5, (a, b) => [
      a * WIDTH,
      20 + b * 110,
      70 + a * 90,
      3 + b * 6,
      (b - 0.5) * 9,
      (a - 0.5) * 9,
    ]),
    dabs('#050a20', 0.045, 12, n * 7, (a, b) => [
      b * WIDTH,
      a * 90,
      80 + b * 90,
      4 + a * 7,
      (a - 0.6) * 9,
      (b - 0.5) * 9,
    ]),
  ]),
  dabs('#ffe3c2', 0.05, 16, 11, (a, b) => [
    a * WIDTH,
    74 + b * 34,
    50 + b * 70,
    2 + a * 3,
    (a - 0.5) * 5,
  ]),
];

export function stars(count: number, seed: number, low = 80): Stroke[] {
  const roll = dice(seed);
  const at = (size: number) => dot(round(roll() * WIDTH), round(roll() * low), size);
  const bright = many(Math.ceil(count / 9), () => [roll() * WIDTH, roll() * low * 0.85]);
  const lean = seed % 2 ? 1 : -1;
  // The river of stars, from one side of the sky to the other.
  const river = (a: number) => [a * WIDTH, low * 0.5 + lean * (a - 0.5) * low * 0.75];
  return [
    ...many(6, (n) => {
      const [x, y] = river((n + 0.5) / 6);
      return {
        ...glow(n % 2 ? '#a9b8ff' : '#e2b9f0', 0, 0, 52, 0.13, 13),
        at: `translate(${round(x)} ${round(y)}) rotate(${lean * 14})`,
      };
    }),
    fill(
      '#fff',
      many(count * 3, () => {
        const [x, y] = river(roll());
        return dot(round(x), round(y + (roll() + roll() - 1) * low * 0.24), 0.25);
      }).join(''),
      0.5,
    ),
    fill('#cfdcff', many(count, () => at(0.4)).join(''), 0.6),
    fill('#fff2d6', many(Math.ceil(count / 4), () => at(0.7)).join(''), 0.85),
    // The brightest ones have rays.
    ...bright.map(([x, y]) => glow('#cfe0ff', round(x), round(y), 4.5, 0.5)),
    fill(
      '#fff',
      bright
        .map(
          ([x, y]) => dab(x, y, 5.5, 0.4) + dab(x, y, 5.5, 0.4, 90) + dot(round(x), round(y), 0.6),
        )
        .join(''),
      0.9,
    ),
  ];
}

export const moon = (x: number, y: number, r: number): Stroke[] => [
  glow('#ffe9bd', x, y, r * 6.5, 0.35),
  glow('#ffe9bd', x, y, r * 3, 0.55),
  line('#ffe9bd', 0.7, dot(x, y, r * 2.6), 0.08),
  fade('#fffdf4', '#efd3a0', dot(x, y, r)),
  // The seas on it, and the craters, with light on the edge of each.
  ...put(
    x,
    y,
    r / 10,
    fill(
      '#c9a878',
      'M-6-3C-5-7-1-8 1-6S0-3-1-1-5 1-6-3zM2 1c2-2 6-1 6 1s-3 5-5 4-3-3-1-5zM-5 3c2-1 4 0 4 2S-2 8-4 7-7 4-5 3z',
      0.42,
    ),
    fill(
      '#b8925f',
      dot(-3, -4, 1.3) + dot(4.5, 3, 1.1) + dot(5, -4, 1.2) + dot(-3, 5, 0.8) + dot(0.5, 7.5, 0.7),
      0.35,
    ),
    line(
      '#fff',
      0.35,
      'M4-5a1.300 1.300 0 0 1 1.800-.3M-4-5.200a1.500 1.500 0 0 1 2-.3M3.700 2a1.300 1.300 0 0 1 1.500-.3',
      0.8,
    ),
    // The side that turns away.
    fill('#8a6a8c', 'M5-8.600A10 10 0 1 1-6.500 7.600 11.500 11.500 0 0 0 5-8.600z', 0.22),
  ),
];

/** The same colour, but nothing of it is left: for things that fade away. */
export const gone = (colour: string): string =>
  `#${colour.length === 4 ? colour.slice(1).replace(/./g, '$&$&') : colour.slice(1)}00`;

/** A cloud that is bright on top and has no edge underneath. */
export const cloud = (
  x: number,
  y: number,
  size: number,
  colour: string,
  opacity = 0.5,
): Stroke[] =>
  put(
    x,
    y,
    size,
    glow(colour, 0, 3, 52, opacity * 0.45, 13),
    fade(
      colour,
      gone(colour),
      'M-46 9C-48 3-39-1-32 0-33-7-25-10-19-7-16-14-7-15-2-10 3-17 13-15 15-8 21-12 29-8 29-2 37-4 47 2 46 9z',
      opacity,
    ),
    fade(
      colour,
      gone(colour),
      'M-28 10c-1-6 6-10 12-7 2-6 11-8 16-3 5-4 12-2 13 3 6-2 11 2 10 7z',
      opacity * 0.6,
    ),
    // Light on every curl, and wisps that trail behind.
    fade(
      '#ffffff',
      '#ffffff00',
      'M-32 0C-33-7-25-10-19-7-16-14-7-15-2-10 3-17 13-15 15-8 21-12 29-8 29-2 22-6 17-4 14-1 10-9 3-10-1-4-6-10-13-9-16-2-21-5-28-5-32 0z',
      opacity * 0.42,
    ),
    line(
      '#ffffff',
      0.7,
      'M-19-7q4-1 6 2M-2-10q5-1 7 3M15-8q5 0 6 4M-32 0q5-2 8 1M-12 2q4-4 9-1M8 1q4-3 8 0',
      opacity * 0.2,
    ),
    fill(
      colour,
      dab(-44, 11, 40, 1.3) + dab(38, 12, 46, 1.2) + dab(4, 14, 56, 1.1) + dab(-20, -13, 22, 0.7),
      opacity * 0.4,
    ),
  );

// The land.

/** A row of hills across the picture. They are lighter at the foot, where the mist lies. */
export function hills(y: number, height: number, seed: number, top: string, foot = top): Stroke[] {
  const heightAt = (x: number) =>
    y -
    height *
      (0.5 * Math.sin(x / 47 + seed * 1.7) +
        0.32 * Math.sin(x / 23 + seed * 3.1) +
        0.18 * Math.sin(x / 11 + seed));
  const tops = many(33, (index) => `${index * 10} ${round(heightAt(index * 10))}`);
  // Touches of the brush that follow the slope: the further down, the wider.
  const slope = (light: boolean, n: number) =>
    dabs(
      light ? '#ffffff' : '#040818',
      light ? 0.035 : 0.075,
      26,
      seed * 3 + n + (light ? 40 : 0),
      (a, b) => {
        const x = a * WIDTH;
        const lean = (Math.atan2(heightAt(x + 6) - heightAt(x - 6), 12) * 180) / Math.PI;
        const down = 2 + b * b * 44;
        return [
          x,
          heightAt(x) + down,
          14 + b * 34,
          1 + b * 2.5,
          lean * (1 - b * 0.7) + (light ? 6 : -6),
          1.5,
        ];
      },
    );
  return [
    fade(top, foot, `M0 ${HEIGHT}L${tops.join(' ')}V${HEIGHT}z`),
    slope(false, 1),
    slope(true, 1),
    slope(false, 2),
    slope(true, 2),
    // The last light on the ridge.
    line('#fff3d6', 0.9, `M${tops.join('L')}`, 0.13),
  ];
}

export const mist = (y: number, colour = '#ffe9c9', opacity = 0.3): Stroke =>
  glow(colour, WIDTH / 2, y, 260, opacity, 22);

/** Firs in a row, each a little different, with ragged branches and the light on one side. */
export function firs(
  from: number,
  to: number,
  y: number,
  height: number,
  colour: string,
  seed = 1,
): Stroke[] {
  const roll = dice(seed);
  let all = '';
  let lit = '';
  for (let x = from; x < to; x += height * (0.3 + roll() * 0.4)) {
    const h = height * (0.6 + roll() * 0.55);
    const foot = y + roll() * 2;
    const tip = foot - h;
    const rows = 5;
    const side = (way: number, wide: number) =>
      many(rows, (n) => {
        const at = (n + 1) / rows;
        const out = h * wide * at * (0.85 + roll() * 0.3);
        return `${round(x + way * out)} ${round(tip + h * at * 0.94 + h * 0.04)}L${round(x + way * out * 0.45)} ${round(tip + h * at * 0.9)}`;
      });
    const right = side(1, 0.27);
    const left = side(-1, 0.27);
    all +=
      `M${round(x)} ${round(tip)}L${right.join('L')}L${round(x)} ${round(foot)}L` +
      left
        .reverse()
        .map((pair) => pair.split('L').reverse().join('L'))
        .join('L') +
      'z' +
      `M${round(x - h * 0.02)} ${round(foot - 1)}h${round(h * 0.04)}V${round(foot + h * 0.06)}h${round(-h * 0.04)}z`;
    lit += many(4, (n) => {
      const at = (n + 1) / rows;
      return dab(
        x - h * 0.11 * at,
        tip + h * (at * 0.92 - 0.03),
        h * 0.2 * at + 0.5,
        h * 0.018,
        -32,
      );
    }).join('');
  }
  return [fill(colour, all), fill('#cfe0ff', lit, 0.13)];
}

/** Grass along a line, which hides where things meet the ground. It grows in tufts. */
export function grass(
  from: number,
  to: number,
  y: number,
  height: number,
  colour: string,
  seed = 1,
): Stroke[] {
  const roll = dice(seed);
  let d = '';
  let lit = '';
  for (let x = from; x < to; x += 1 + roll() * 2.2) {
    const tuft = 0.55 + 0.45 * Math.sin(x / 7 + seed) * Math.sin(x / 17 + seed * 2);
    const tall = height * tuft * (0.6 + roll() * 0.7);
    const lean = (roll() - 0.42) * height * 0.9;
    const wide = 0.45 + height * 0.045;
    const blade =
      `M${round(x - wide)} ${y}Q${round(x + lean * 0.1)} ${round(y - tall * 0.6)} ${round(x + lean)} ${round(y - tall)}` +
      `Q${round(x + lean * 0.3 + wide)} ${round(y - tall * 0.5)} ${round(x + wide)} ${y}z`;
    d += blade;
    if (roll() < 0.3) lit += blade;
  }
  return [fill(colour, d), fill('#d8efc0', lit, 0.1)];
}

/** Leaves around a point, each turned its own way. */
export const leaves = (
  colour: string,
  opacity: number,
  count: number,
  seed: number,
  x: number,
  y: number,
  rx: number,
  ry: number,
  size = 3.2,
): Stroke =>
  dabs(colour, opacity, count, seed, (a, b) => {
    const angle = a * Math.PI * 2;
    const out = Math.sqrt(b);
    return [
      x + Math.cos(angle) * rx * out,
      y + Math.sin(angle) * ry * out,
      size * (0.7 + b * 0.6),
      size * 0.36,
      a * 1700,
    ];
  });

/** A leafy tree: a trunk with bark, and leaves that are brighter where the light comes from. */
export const tree = (colour: string, light: string, bark = '#2a1f1c'): Stroke[] => [
  glow('#000', 0, 0, 22, 0.45, 4),
  fill(
    bark,
    'M-8 1.500C-3-1-2.700-13-3.200-26L3.200-26C2.700-14 3.500-3 9 1.500 5 .4 3.500.6 2 1.600.500.300-1 .3-2 1.500-4 .3-6 .5-8 1.500zM-1-18l-11-12 1.500-1L0-23zM1-17l11-13 1 1.500L2-12zM-.6-22L-4-37l1.500-.3L1-24z',
  ),
  line(
    '#000',
    0.5,
    'M-1.500-24c.5 9 0 18-3 24M1.300-24c-.4 8 .3 17 3.700 23M0-15q1.200 2 0 4.500',
    0.35,
  ),
  line('#fff', 0.5, 'M-2.500-25c.4 9 .2 18-2.500 24M-1.500-19l-9-10', 0.16),
  fill(
    colour,
    [
      [0, -42, 14],
      [-13, -33, 9.5],
      [13, -32, 10.5],
      [-18, -38, 6],
      [18, -39, 6.5],
      [-8, -51, 7.5],
      [8, -51, 8],
      [1, -29, 8],
    ]
      .map(([x, y, r]) => dot(x, y, r))
      .join(''),
  ),
  // The edge of the crown is all leaves.
  leaves(colour, 1, 90, 3, 0, -39, 26, 21, 5),
  leaves('#04100c', 0.3, 60, 5, 6, -30, 18, 9, 4.5),
  leaves(light, 0.35, 60, 7, -3, -43, 19, 13, 4),
  leaves(light, 0.6, 46, 9, -8, -47, 14, 10, 3.4),
  leaves('#fff6cf', 0.3, 20, 11, -10, -51, 10, 7, 2.6),
  leaves(light, 0.3, 14, 13, 13, -38, 9, 6, 3),
];

export const house = (wall: string, roof: string, light = '#ffd98a', open = false): Stroke[] => {
  const roll = dice(wall.length + parseInt(roof.slice(1, 5), 16));
  const slates = many(5, (row) => {
    const y = -25 + row * 2.4;
    const left = -8 - (row + 1) * 1.6;
    const right = 9 + (row + 1) * 1.4;
    const wide = 2.2;
    return many(Math.floor((right - left) / wide), (n) => ({
      d: `M${round(left + n * wide + (row % 2) * 0.8)} ${round(y)}h${wide - 0.2}v${round(2.3 + roll() * 0.5)}h-${wide - 0.2}z`,
      kind: roll(),
    }));
  }).flat();
  const some = (from: number, to: number) =>
    slates
      .filter(({ kind }) => kind >= from && kind < to)
      .map(({ d }) => d)
      .join('');
  return [
    glow('#000', 0, 0, 22, 0.5, 3.8),
    // Smoke from the chimney.
    line('#c9d3ea', 2.4, 'M8-33c-2-4 3-6 1-10s2-5 1-8', 0.07),
    line('#c9d3ea', 1.2, 'M8-33c-2-4 3-6 1-10s2-5 1-8', 0.1),
    fill(wall, 'M-13 0v-14h26V0z'),
    // Rough plaster, timber, and stones at the foot.
    dabs('#fff', 0.09, 16, 3, (a, b) => [-12 + a * 23, -12 + b * 9, 3.5, 0.5, (b - 0.5) * 30]),
    dabs('#000', 0.13, 16, 5, (a, b) => [-12 + a * 23, -12 + b * 9, 3, 0.5, (a - 0.5) * 30]),
    fill(
      '#2a1b14',
      'M-13-14h1.400V0H-13zM11.600-14H13V0h-1.400zM-13-13.800h26v1.200h-26zM2-13h1V0H2z',
      0.65,
    ),
    line(
      '#2a1b14',
      0.8,
      'M11.500-8.500L9.500-12.500M-11.500-2.500l2.500-3M-11.500-8l2-4.500',
      0.55,
    ),
    fill(
      '#8b8f9c',
      'M-12-2.200h2.800V0H-12zM-8.800-1.900h3.300V0h-3.300zM-5-2.300h2.600V0H-5zM-2-1.900H1.400V0H-2zM9.700-2.200H12V0H9.700z',
      0.45,
    ),
    fill('#000', 'M4 0v-14h9V0zM-13-14h26v2.600h-26z', 0.2),
    // The chimney.
    fill(roof, 'M6-31h4v9H6z'),
    line('#000', 0.35, 'M6-29h4M6-27h4M6-25h4M8-31v2M7-29v2M9-27v2', 0.4),
    fill('#000', 'M8.400-31H10v9H8.400zM5.500-31.700h5v1.500h-5z', 0.3),
    fill(roof, 'M-16-13L-8-25H9l7 12z'),
    fill('#fff', some(0, 0.22), 0.1),
    fill('#000', some(0.6, 1), 0.13),
    fill('#000', some(0.85, 1), 0.12),
    line('#000', 0.35, slates.map(({ d }) => d.replace(/v.*/, '')).join(''), 0.3),
    leaves('#6f9a58', 0.4, 9, 4, -9, -15.5, 5, 1.5, 1.6),
    line('#fff', 0.6, 'M-15.800-13.200L-7.900-25H9', 0.3),
    fill('#000', 'M-16-13.400h32v.9h-32z', 0.35),
    // The window, and its light on everything near it.
    glow(light, -5, -8, 14, 0.6),
    glow(light, -5, 0.5, 11, 0.4, 2),
    fill('#1b1412', 'M-8.900-11.900h7.800v7.900h-7.800z', 0.75),
    fade('#fff', light, 'M-8-11h6v6h-6z'),
    fill(light, 'M-8-11h6v6h-6z', 0.55),
    fill('#fff', 'M-8-11h2.200q.3 3-2.200 4.500zM-2-11h-2q0 3 2 4.500z', 0.35),
    line('#2a1b14', 0.6, 'M-5-11v6M-8-8h6'),
    fill('#6b4a30', 'M-9.200-4.500h8.400v1.300h-8.400z'),
    fill('#d9695a', dot(-7.5, -4.9, 0.7) + dot(-5.2, -5, 0.7) + dot(-3, -4.9, 0.7), 0.8),
    fill('#6f9a58', dot(-6.4, -4.7, 0.6) + dot(-4.1, -4.7, 0.6) + dot(-2, -4.7, 0.5), 0.8),
    // The door.
    fill('#0d0908', 'M3.400 0v-8q0-2.100 3.100-2.100T9.600-8v8z', 0.6),
    fill(open ? light : '#3b2418', 'M4 0v-8q0-1.500 2.500-1.500T9-8v8z'),
    line(open ? '#fff' : '#120a08', 0.35, 'M5.700-9v9M7.400-9v9', 0.5),
    fill('#e9b64c', dot(8.2, -4, 0.35)),
    line('#fff', 0.35, 'M4 0v-8q0-1.500 2.500-1.500T9-8v8', 0.25),
    fill('#8b8f9c', 'M3 0h7v.9H3z', 0.8),
    // Something climbs up the corner.
    leaves('#4f7a45', 0.85, 26, 6, -12.3, -6, 1.7, 7, 1.7),
    leaves('#8fbf72', 0.5, 10, 8, -12.6, -8, 1.3, 5, 1.3),
  ];
};

export const lantern = (colour = '#ffd98a'): Stroke[] => [
  glow(colour, 0, -4, 20, 0.75),
  line('#2a2018', 0.8, 'M-2.2-8q2.2-4 4.4 0'),
  fill('#33261c', 'M-3-8h6v1.4h-6zM-3-1.4h6V0h-6z'),
  fill('#fff1c9', 'M-2.4-6.6h4.8v5.2h-4.8z'),
  line('#33261c', 0.6, 'M0-6.6v5.2'),
];

export const lampPost = (colour = '#ffd98a'): Stroke[] => [
  fill('#171d27', 'M-.9 0v-38h1.8V0zM-3 0h6v-1.5h-6z'),
  line('#171d27', 1.2, 'M0-37q5-3 7 1'),
  ...put(7, -27, 1, lantern(colour)),
];

/** A circle on the floor, seen from the side. `count` rings are drawn, from the outside in. */
export function rings(
  x: number,
  y: number,
  rx: number,
  count: number,
  colour = '#ffd98a',
): Stroke[] {
  const flat = 0.3;
  const all = (from: number, to: number) =>
    many(to - from, (index) => {
      const r = rx * (1 - (index + from) * 0.1);
      return oval(x, y, round(r), round(r * flat));
    }).join('');
  return [
    glow(colour, x, y, rx * 1.4, 0.45, rx * 0.55),
    line(colour, 2.6, all(0, count), 0.22),
    line('#fff3d6', 0.9, all(0, count)),
  ];
}

// Indoors.

/** A room by lamplight, with a window on the night. The floor starts at 112. */
export const room = (windowAt: number | null = 250, wall = '#5a3d2e'): Stroke[] => [
  fade('#241819', wall, PAGE),
  // Boards, and the grain in them.
  line('#140c0d', 0.9, 'M0 21H320M0 38H320M0 56H320M0 75H320M0 94H320', 0.42),
  line('#ffe2b0', 0.5, 'M0 21.900H320M0 38.900H320M0 56.900H320M0 75.900H320M0 94.900H320', 0.07),
  line(
    '#140c0d',
    0.5,
    'M88 21v17M148 38v18M118 75v19M70 56v19M232 21v17M288 56v19M170 94v18M262 94v18M104 94v18' +
      'M60 29q20-2 34 0t26-1M108 47q18 2 40-.500M62 66q24-3 46 0M136 84q24 2 50-1M212 47q20-2 34 0M214 103q24 2 40-1M8 66q14 2 26 0M6 103q12-2 28 0M124 66q3-2 6 0t-6 0M224 84q3-1.800 6 0t-6 0',
    0.3,
  ),
  // No two boards are the same colour, and every one has its grain.
  ...[0, 1, 2, 3, 4, 5].flatMap((row) => {
    const top = [0, 21, 38, 56, 75, 94][row];
    const high = [21, 17, 18, 19, 19, 18][row];
    return [
      fill(
        row % 2 ? '#fff' : '#000',
        `M${(row * 97) % 200} ${top}h${70 + ((row * 41) % 60)}v${high}h-${70 + ((row * 41) % 60)}z`,
        row % 2 ? 0.025 : 0.09,
      ),
      dabs('#140c0d', 0.16, 14, row + 3, (a, b) => [
        a * WIDTH,
        top + 2 + b * (high - 4),
        24 + b * 40,
        0.5,
        (a - 0.5) * 1.5,
        0.6,
      ]),
      dabs('#ffd9a0', 0.055, 9, row + 20, (a, b) => [
        b * WIDTH,
        top + 2 + a * (high - 4),
        20 + a * 40,
        0.5,
        (b - 0.5) * 1.5,
        0.5,
      ]),
    ];
  }),
  // Dust on a spider's work, up in the corner.
  line(
    '#e8eeff',
    0.3,
    'M0 30Q12 22 14 10M0 22Q9 18 10 10M0 40Q18 30 22 10M0 10L16 26M0 10L8 32M0 10l24 8',
    0.16,
  ),
  // Posts, and the beam that they hold up.
  fade('#1b1213', '#2f201d', 'M42 9h9v103h-9zM196 9h9v103h-9z'),
  fill('#1b1213', 'M51 24l14-15h-14zM42 24L28 9h14zM205 24l14-15h-14zM196 24L182 9h14z'),
  fade('#120c0e', '#2a1c1b', 'M0 0h320v10H0z'),
  fill('#ffe2b0', 'M42 10h1v102h-1zM196 10h1v102h-1zM0 9.400h320v.8H0z', 0.13),
  ...(windowAt === null
    ? []
    : [
        glow('#7fa3e6', windowAt + 22, 48, 58, 0.34, 48),
        fade('#13204a', '#6485c2', `M${windowAt} 26h44v46h-44z`),
        glow('#ffe9bd', windowAt + 33, 38, 17, 0.5),
        fill(
          '#fff',
          dot(windowAt + 9, 36, 0.6) +
            dot(windowAt + 17, 45, 0.5) +
            dot(windowAt + 14, 31, 0.4) +
            dot(windowAt + 37, 55, 0.6),
        ),
        fill('#2a3a68', `M${windowAt} 66q9-6 17-2t14-2 13 1v9h-44z`, 0.8),
        fill(
          '#fff3d6',
          `M${windowAt + 32} 33a5.500 5.500 0 1 0 4.600 8.200 6.200 6.200 0 0 1-4.600-8.200z`,
        ),
        line('#1a1112', 3, `M${windowAt} 26h44v46h-44z`),
        line('#1a1112', 1.8, `M${windowAt + 22} 26v46M${windowAt} 49h44`),
        line(
          '#a9c4f5',
          0.6,
          `M${windowAt + 1.6} 71V27.600M${windowAt + 23} 48V27.600M${windowAt + 1.6} 49.900h41M${windowAt + 23} 71V50`,
          0.4,
        ),
        fade('#5b3d2c', '#2a1a16', `M${windowAt - 4} 72.500h52v4h-52z`),
        fill('#cfdcff', `M${windowAt - 4} 72.500h52v.9h-52z`, 0.35),
        // The moon on the wall and on the floor, which fades on the way.
        fade('#a9c4f538', '#a9c4f500', `M${windowAt} 76h44l-34 84h-66z`),
      ]),
  fade('#634130', '#211413', 'M0 112H320V160H0z'),
  line(
    '#150b0c',
    0.8,
    'M0 119H320M0 128.500H320M0 141H320M0 155H320M40 112l-6 7M130 112l-2 7M222 112l3 7M290 112l6 7M80 119l-7 9.500M178 119v9.500M262 119l7 9.500M30 128.500l-11 12.500M128 128.500l-5 12.500M222 128.500l5 12.500M306 128.500l9 12.500M84 141l-10 14M176 141v14M268 141l9 14',
    0.55,
  ),
  dabs('#150b0c', 0.2, 34, 8, (a, b) => [
    a * WIDTH,
    114 + b * 44,
    18 + b * 34,
    0.5 + b * 0.3,
    (a - 0.5) * 2,
  ]),
  dabs('#ffd9a0', 0.07, 26, 9, (a, b) => [
    b * WIDTH,
    114 + a * 44,
    18 + a * 34,
    0.5 + a * 0.4,
    (b - 0.5) * 2,
  ]),
  fill(
    '#0d0708',
    many(26, (n) => dot((n * 53) % 320, [116, 126, 138, 152][n % 4], 0.5)).join(''),
    0.6,
  ),
  line('#ffe2b0', 0.5, 'M0 119.900H320M0 129.400H320M0 141.900H320', 0.09),
  fade('#00000066', '#00000000', 'M0 112H320v9H0z'),
  fill('#ffe2b0', 'M0 111.400H320v.7H0z', 0.22),
];

export const table = (width: number, colour = '#8a5b38'): Stroke[] => [
  glow('#000', 0, 0, width * 0.68, 0.6, 5),
  fade(
    '#4a2f1f',
    '#2a1912',
    `M${-width / 2 + 4} 0l1.500-23h4.500l-1.500 23zM${width / 2 - 4} 0l-1.500-23h-4.500l1.500 23z`,
  ),
  fill('#2a1912', `M${-width / 2 + 5}-21h${width - 10}v3.500h${10 - width}z`),
  fade(colour, '#5b3a25', `M${-width / 2}-26h${width}v5h${-width}z`),
  line(
    '#2a1912',
    0.4,
    `M${-width / 2 + 3}-23.400q${width * 0.2} 1 ${width * 0.42} 0t${width * 0.4} .3`,
    0.5,
  ),
  dabs('#2a1912', 0.28, Math.round(width / 6), 5, (a, b) => [
    (a - 0.5) * (width - 14),
    -24.3 + b * 2.6,
    9 + b * 8,
    0.3,
  ]),
  dabs('#ffe2b0', 0.16, Math.round(width / 9), 6, (a, b) => [
    (a - 0.5) * (width - 14),
    -24.3 + b * 2.6,
    8 + b * 8,
    0.3,
  ]),
  fill('#ffe2b0', `M${-width / 2}-26h${width}v1h${-width}z`, 0.5),
  // Where somebody once put down something hot.
  line('#2a1912', 0.4, oval(width * 0.22, -25.3, 3.4, 0.5), 0.35),
];

export const candle = (): Stroke[] => [
  glow('#ffc977', 0, -13, 28, 0.65),
  glow('#000', 0, 0, 8, 0.5, 2),
  fade('#d9c496', '#8a7448', 'M-4.500-.4q4.500 2 9 0L3-2.400h-6z'),
  fade('#fff6df', '#c9a878', 'M-1.800-2v-7.300q.6.700 1.200 0 .8 1.200 1.300.2.600.8 1.100-.1V-2z'),
  fill('#fff', 'M-1.300-2.500v-5.800h.7v5.800z', 0.6),
  fade('#ff7f32', '#ffc55c', 'M0-16.500c3 4.300 2.700 7 0 7s-3-2.700 0-7z'),
  fill('#fff6d0', 'M0-13.400c1.400 2 1.200 3.700 0 3.700s-1.400-1.700 0-3.700z'),
];

/** A fire of two logs. It is about 48 wide. */
/** A stove with a kettle on it, by the middle of its foot. The pipe goes up through any ceiling. */
export const stove = (): Stroke[] =>
  put(
    -272,
    -117,
    1,
    glow('#ffa85a', 272, 98, 90, 0.7, 64),
    fill('#15161c', 'M268-60h8v124h-8z'),
    fade('#4a5262', '#171a24', 'M250 64h44v48h-44z'),
    fill('#667184', 'M247 61h50v5h-50z'),
    fill('#ff9d3f', 'M258 76h28v20h-28z'),
    fill('#ffe08a', 'M262 96c0-9 6-8 9-16 4 7 11 8 11 16z'),
    line('#171a24', 1.5, 'M265 76v20M272 76v20M279 76v20'),
    fill('#171a24', 'M253 112h5v5h-5zM286 112h5v5h-5z'),
    // The kettle is always on.
    put(
      262,
      61,
      0.9,
      fade('#d99a5a', '#7a4a2c', 'M-6 0C-8-8-4-10 0-10S8-8 6 0zM5-5l6-4 1 1-6 6z'),
      line('#3a241c', 1.1, 'M-4-9q4-7 8 0'),
      line('#fff', 1.1, 'M12-10q3-4 0-8t2-7', 0.35),
    ),
  );

export const fire = (): Stroke[] => [
  fade(
    '#e0552a',
    '#ffa23f',
    'M-24 0C-29-8-20-13-21-22-13-16-12-11-8-25-1-18-1-11 3-21 10-14 8-9 15-19 22-11 22-5 22 0z',
  ),
  fade(
    '#ff9d3f',
    '#ffd873',
    'M-18 0C-21-6-14-9-15-15-9-11-9-7-5-16 0-11 0-6 4-13 9-8 8-5 13-11 17-6 17-3 17 0z',
  ),
  fill('#fff6cf', 'M-11 0c-2-4 2-5 2-8 4 3 4 5 6-1 3 3 3 5 5 2 3 3 3 4 4 7z'),
  fade('#4a2d1c', '#1f130f', 'M-24 1.500l20-4 1 2.600-20 3zM22 1.500l-20-4-1 2.600 20 3z'),
];

export const bottle = (colour?: string): Stroke[] => [
  glow('#000', 0.5, 0, 6.5, 0.55, 1.6),
  fade(
    '#ffffff50',
    '#ffffff18',
    'M-3.500-.4v-6.600q0-2 2.200-3v-4h2.600v4q2.200 1 2.200 3v6.600q-3.500.8-7 0z',
  ),
  ...(colour
    ? [
        fade(colour, '#160f1c', 'M-3.500-.4v-6.400q3.500 1 7 0v6.400q-3.500.8-7 0z'),
        fill(colour, oval(0, -6.8, 3.4, 0.8)),
        fill('#fff', oval(0, -6.8, 3.4, 0.8), 0.3),
      ]
    : []),
  fill('#fff', 'M-2.700-1.200v-5.600q0-1.200 1-1.900v7.500zM2.300-1.500v-4h.5v4z', 0.5),
  fill('#fff', 'M-1.300-14h2.600v.8h-2.600z', 0.5),
  fade('#cf9f68', '#8a5f38', 'M-1.500-16h3l-.2 2.400h-2.600z'),
];

// Pages, and what is written on them.

/** Finds the place for a point of something that is drawn flat, such as on a page that curves. */
export type Place = (x: number, y: number) => [number, number];
const fine = (value: number): number => Math.round(value * 100) / 100;

/** Joined-up letters as they look from too far away to read, one letter wide and one high. */
const LETTERS = [
  [0.1, -1.2, 0.5, -1.2, 0.5, -0.1, 0.5, 0.1, 0.7, 0, 0.8, -0.1],
  [0.7, -0.3, 0.6, -1, 0.35, -1, 0.05, -0.9, 0.1, 0.1, 0.8, -0.1],
  [0.2, -0.3, 0.3, -0.9, 0.3, -1, 0.2, -0.2, 0.3, 0.1, 0.7, -0.1],
  [0.6, -0.8, 0.7, -2.1, 0.4, -2.1, 0.15, -2, 0.2, 0.1, 0.7, -0.1],
  [0.2, -1.2, 0.7, -1, 0.5, 0.4, 0.4, 1.3, 0, 1.2, 0.8, -0.1],
];
/** A line of handwriting. `size` is how high a small letter is. */
export function script(
  x: number,
  y: number,
  width: number,
  size: number,
  seed: number,
  place: Place = (x, y) => [x, y],
): string {
  const roll = dice(seed);
  let d = '';
  const to = (atX: number, atY: number) => place(atX, atY).map(fine).join(' ');
  for (let at = x; at < x + width - size * 2; at += size * 0.9) {
    d += `M${to(at, y)}`;
    for (let left = 2 + Math.floor(roll() * 6); left > 0 && at < x + width; left--) {
      const pick = Math.floor(roll() * 7);
      const letter = LETTERS[pick % 5];
      const points: string[] = [];
      for (let n = 0; n < letter.length; n += 2) {
        points.push(
          to(at + (letter[n] * 1.1 - letter[n + 1] * 0.25) * size, y + letter[n + 1] * size),
        );
      }
      d += `C${points.join(' ')}`;
      at += letter[letter.length - 2] * 1.1 * size;
    }
  }
  return d;
}

/**
 * Where something lies on a page of the open book. Both pages are 100 wide and 100 high, and `side`
 * is -1 for the left one. The paper rises out of the middle and falls again towards the edge.
 */
export const onPage =
  (side: -1 | 1): Place =>
  (x, y) => {
    const out = side < 0 ? 1 - x / 100 : x / 100;
    const down = y / 100;
    const lift = 7.5 * Math.sin(Math.PI * Math.pow(Math.max(0, Math.min(1, out)), 0.55));
    return [side * out * (56 + 11 * down), -18 + 22 * down - lift - 2.5 * out * down];
  };
/** Part of a page of the open book, as a shape. */
export function pagePart(
  side: -1 | 1,
  left = 0,
  right = 100,
  top = 0,
  foot = 100,
  drop = 0,
): string {
  const place = onPage(side);
  const steps = 16;
  const edge = (y: number) =>
    many(steps + 1, (n) => {
      const [x, at] = place(left + ((right - left) * n) / steps, y);
      return `${fine(x)} ${fine(at + drop)}`;
    });
  return `M${edge(top).join('L')}L${edge(foot).reverse().join('L')}z`;
}
/** A sheet of paper, seen from any side, by its corners: 100 wide and 100 high. */
export const sheet =
  (...[a, b, c, d]: [number, number][]): Place =>
  (x, y) =>
    [0, 1].map((n) => {
      const top = a[n] + ((b[n] - a[n]) * x) / 100;
      const foot = d[n] + ((c[n] - d[n]) * x) / 100;
      return top + ((foot - top) * y) / 100;
    }) as [number, number];
/** Lays a drawing on something. In its path, every point needs to be two whole numbers or decimals. */
export const lay = (d: string, place: Place): string =>
  d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => place(+x, +y).map(fine).join(' '));
/** Lines of handwriting on a page of the open book. */
export const writing = (
  side: -1 | 1,
  colour: string,
  from = 14,
  to = 86,
  rows = 7,
  seed = 1,
  opacity = 0.6,
): Stroke =>
  line(
    colour,
    0.34,
    many(rows, (n) => {
      const y = from + ((to - from) * n) / Math.max(1, rows - 1);
      const short = n === rows - 1 ? 30 : ((n * 13) % 4) * 2;
      return script(side < 0 ? 9 : 14, y, 77 - short, 3.1, seed + n * 7, onPage(side));
    }).join(''),
    opacity,
  );

/** The book, lying open towards the reader: large, for pictures of the book itself. */
export const openBook = (light = '#ffe6ad', cover = '#6b4030'): Stroke[] => {
  const both = (part: (side: -1 | 1) => string) => part(-1) + part(1);
  return [
    glow('#000', 0, 4, 90, 0.8, 11),
    // The cover, and the edges of all the pages under the one that is open.
    fade(
      cover,
      '#2f1a16',
      both((side) => pagePart(side, side < 0 ? -5 : 0, side < 0 ? 100 : 105, -4, 106, 4)),
    ),
    fade(
      '#a98a5c',
      '#7a5c38',
      both((side) => pagePart(side, side < 0 ? -1.5 : 0, side < 0 ? 100 : 101.5, 60, 101, 3)),
    ),
    fade(
      '#d9c092',
      '#b3925c',
      both((side) => pagePart(side, side < 0 ? -0.8 : 0, side < 0 ? 100 : 100.8, 60, 100.5, 1.8)),
    ),
    fade(
      '#e9d3a4',
      '#cdae78',
      both((side) => pagePart(side, 0, 100, 60, 100, 0.8)),
    ),
    // The two pages. The right one lies a little more in the shade.
    fade('#fff7de', '#ead2a0', pagePart(-1)),
    fade('#f8e9c4', '#dcc08a', pagePart(1)),
    // They are darker where they go down into the middle, and bright where they turn to the light.
    ...many(9, (n) =>
      fill('#6b4526', pagePart(-1, 97 - n * 3.2) + pagePart(1, 0, 3 + n * 3.2), 0.055),
    ),
    ...many(6, (n) =>
      fill(
        '#fff',
        pagePart(-1, 40 + n * 3, 76 - n * 2) + pagePart(1, 24 + n * 2, 60 - n * 3),
        0.07,
      ),
    ),
    glow(light, 0, -14, 64, 0.42, 26),
  ];
};

/**
 * Ink or light that is almost a word. It is there in the middle and gone at both ends, so that you
 * think you can read it until you look.
 */
export const whisper = (colour: string, width: number, d: string, opacity = 1): Stroke[] => [
  { colour, soft: true, line: width * 5, d, opacity: opacity * 0.22 },
  { colour, soft: true, line: width * 2.2, d, opacity: opacity * 0.4 },
  { colour, soft: true, line: width, d, opacity },
];
/** The edge of old paper, which is browner the further out it is. The outline can stick out a bit. */
export const age = (d: string, width = 30, colour = '#a87d46'): Stroke[] =>
  many(10, (n) => line(colour, round((width * (n + 1)) / 10), d, 0.028));
/** What is left of a word: sparks that rise out of it, and are smaller and fainter further up. */
export function motes(
  x: number,
  y: number,
  width: number,
  height: number,
  count: number,
  colour: string,
  seed = 1,
): Stroke[] {
  const roll = dice(seed);
  return many(count, (n) => {
    const up = n / count;
    const spread = width * (0.5 + up * 0.7);
    const at = round(x + (roll() - 0.5) * spread + Math.sin(up * 6 + seed) * width * 0.12);
    const high = round(y - height * up - roll() * 4);
    const size = 0.25 + (1 - up) * 0.75 * roll() + 0.15;
    return [
      glow(colour, at, high, fine(size * 5), fine(0.6 * (1 - up * 0.7))),
      fill('#fff', dot(at, high, fine(size)), fine(0.95 - up * 0.65)),
    ];
  }).flat();
}

/** The book in somebody's hands. */
export const smallBook = (): Stroke[] => [
  glow('#ffe6ad', 0, 0, 14, 0.6),
  fade(
    '#6b4030',
    '#2f1a16',
    'M0 3.300Q-3 .8-7.300 1.200V-4.800Q-3-5.200 0-2.600 3-5.200 7.300-4.800V1.200Q3 .8 0 3.300z',
  ),
  fade('#fff6dc', '#ead2a0', 'M0 2.200Q-3-.3-6.500.1V-5.300Q-3-5.800 0-3.200z'),
  fade('#f3e0b4', '#d3b47e', 'M0 2.200Q3-.3 6.500.1V-5.300Q3-5.800 0-3.200z'),
  line(
    '#8a6a45',
    0.25,
    'M-5.500-3.900q2.200-.2 4.300 1M-5.500-2.600q2.200-.2 4.300 1M-5.500-1.300q2-.2 3.600.8M5.500-3.900q-2.200-.2-4.300 1M5.500-2.600q-2.200-.2-4.300 1',
    0.55,
  ),
];

// People.

const SHADOW = glow('#000', 0, 0.4, 19, 0.7, 4);

/** How the maker, who is the player, stands. */
interface MakerPose {
  pose?: 'stand' | 'kneel' | 'sit';
  /** Seen from behind, looking at what the picture is about. */
  back?: boolean;
  /** One arm up, or both held out in front. */
  arms?: 'up' | 'out' | 'both';
  /** The light that they give off, which grows with every circle. */
  shine?: number;
}

/** The maker, in a grey robe. The hood hides the face, so that it can be anyone. */
export function maker({ pose = 'stand', back, arms, shine = 0 }: MakerPose = {}): Stroke[] {
  const down = pose === 'stand' ? 0 : pose === 'kneel' ? 12 : 11;
  const isUp = pose === 'stand';
  const [body, shade, folds] = isUp
    ? [
        'M-5-30C-8.500-25-10.500-11-12.500-.6-8 1.800-5 .6-2 1.600 2 2.300 8 1.600 12.500-.6 10.500-11 8.500-25 5-30z',
        'M3.500-30H5C8.500-25 10.500-11 12.500-.6 10.500.6 8 1.300 5.500 1.500 8.500-9 7.500-21 3.500-30z',
        'M-3.500-24C-5.500-16-6.500-8-7.500-1M-.5-22C-.5-14-1.200-6-1.500.6M3-23C4.200-14 4.500-6 4-.2',
      ]
    : [
        'M-5-19C-10.500-15.500-12.500-7-16-.6-9 1.900-4 .8 0 1.700 6 2.200 11 1.500 16-.6 12.500-7 10.500-15.500 5-19z',
        'M3.500-19H5C10.500-15.500 12.500-7 16-.6 13 .7 10 1.300 7.500 1.500 9.500-6 8-13 3.500-19z',
        'M-4-14C-7-9-8.500-5-10.500-.8M-.5-12C-1-7-1.500-3-2 .4M3.500-13C5.500-8 6-4 6-.2',
      ];
  const sleeve = (d: string, fold: string) => [
    fade('#8391a7', '#55637a', d),
    line('#2b3548', 1.4, fold, 0.18),
    line('#2b3548', 0.5, fold, 0.45),
    line('#e6eefb', 0.45, d.slice(0, d.indexOf('l')), 0.4),
  ];
  // A small hand, so that a sleeve doesn't end in nothing. It points along the arm.
  const hand = (x: number, y: number, degrees: number, way = 1): Stroke[] =>
    put(
      x,
      y,
      way,
      tilt(
        degrees,
        fade(
          '#e0b692',
          '#b98d6c',
          'M-1.800 1.500C-2.400-1-2-3.600 0-3.800 2-3.600 2.300-1 1.700 1.500z',
        ),
        fade(
          '#e0b692',
          '#b98d6c',
          'M-1.500 1C-3.200.3-3.600-1.300-2.900-1.900-2.100-2.200-1.600-1.200-1-.600z',
        ),
      ),
    );
  return [
    SHADOW,
    ...(shine ? [glow('#ffe3a0', 0, -20 + down / 2, 34 + shine * 22, Math.min(0.85, shine))] : []),
    ...(arms === 'both'
      ? [
          ...hand(-19.8, down - 39, 26, -1),
          ...sleeve(
            `M-4-${27 - down}C-10-${29 - down}-14-${33 - down}-17-${39.5 - down}l-5 2.500C-19-${30 - down}-13-${23 - down}-6-${19 - down}z`,
            `M-19.500-${37.5 - down}q4 9 11 14`,
          ),
        ]
      : []),
    fade('#9aa9be', '#455268', body),
    line('#2b3548', 0.8, folds, 0.12),
    ...(isUp ? drape(-27, 0.6, 4.2, 12, 7, 3) : drape(-17, 0.4, 5, 15, 8, 5)),
    fill('#1f2a40', shade, 0.42),
    // A worn hem with a line of stitches, and a patch that somebody sewed on with care.
    ...(isUp
      ? [
          line('#e8d3a0', 0.45, 'M-11.900-3.200Q-6-.8 0-1T11.900-3.200', 0.55),
          line('#1f2a40', 0.5, 'M-12.100-1.800Q-6 .6 0 .4T12.100-1.800', 0.4),
          fill('#6a5a86', 'M4.3-9.6L7.6-10.3 8.4-6.7 5-6z', 0.6),
          line(
            '#e8d3a0',
            0.3,
            'M4.7-9L4.9-8M5.1-7.300L5.200-6.500M5.600-6.500L6.600-6.700M7.300-6.900L7.900-7M7.700-8L7.500-9M7.300-9.800L6.300-9.600M5.600-9.500L4.800-9.300',
            0.75,
          ),
        ]
      : [line('#e8d3a0', 0.45, 'M-15-2.600Q-8 0 0-.4T15-2.600', 0.5)]),
    // The edge that the light catches, and a cord round the middle.
    line(
      '#e6eefb',
      0.6,
      isUp
        ? 'M-5.500-29C-8.700-24-10.500-11-12.200-1'
        : 'M-5.500-18.500C-10.500-15-12.500-7-15.500-1',
      0.35,
    ),
    ...(isUp
      ? [
          line('#2b3548', 1.3, 'M-8.600-16.500Q0-13.800 8.600-16.500', 0.5),
          line(
            '#8a6a3c',
            1.1,
            'M-8.700-16.800Q0-14.100 8.700-16.800M-2-15l-.8 6.300M-1-14.800l.6 5.300',
          ),
          line(
            '#e6cd94',
            0.55,
            'M-8.700-17.200Q0-14.500 8.700-17.200M-2.100-15.300l-.8 6M-1.100-15.100l.6 5',
          ),
          fill('#c9ab74', dot(-1.6, -15.2, 1) + dot(-2.9, -8.6, 0.7) + dot(-0.4, -9.3, 0.7)),
          // A pouch on the cord, with a sprig in it.
          fade(
            '#8a5f38',
            '#4a2f1f',
            'M4.600-15.800h3.600q1.200 3.400-1.200 4.300-2.800.3-2.800-2z',
          ),
          line('#e6cd94', 0.3, 'M4.700-14.500h3.700', 0.6),
          line('#7fb069', 0.5, 'M6-15.800l-.8-2.600M6.600-15.800l.6-2.400'),
        ]
      : []),
    ...(arms === 'up' || arms === 'both'
      ? [
          ...hand(19.8, down - 39, 26),
          ...sleeve(
            `M4-${27 - down}C10-${29 - down} 14-${33 - down} 17-${39.5 - down}l5 2.500C19-${30 - down} 13-${23 - down} 6-${19 - down}z`,
            `M19.500-${37.5 - down}q-4 9-11 14`,
          ),
        ]
      : arms === 'out'
        ? [
            ...hand(18, down - 20.8, 82),
            ...sleeve(
              `M2-${27 - down}C8-${26 - down} 13-${24 - down} 17-${23.5 - down}l1 5.500C12-${16 - down} 7-${15 - down} 2-${17.5 - down}z`,
              `M16-${21 - down}q-6 0-11-1`,
            ),
          ]
        : []),
    ...put(
      0,
      down,
      1,
      // The cape of the hood lies over the shoulders.
      fill(
        '#1f2a40',
        'M-8.200-27.500C-3-23.500 3-23.500 8.200-27.500L8.600-25C3-21-3-21-8.600-25z',
        0.35,
      ),
      ...many(3, (n) =>
        line(
          '#1f2a40',
          0.35,
          `M${-8.6 + n * 0.3} ${-25.3 - n * 0.9}C-3 ${-21.6 - n * 0.9} 3 ${-21.6 - n * 0.9} ${8.6 - n * 0.3} ${-25.3 - n * 0.9}`,
          0.14,
        ),
      ),
      fade(
        '#adbacd',
        '#5a6880',
        'M.6-43.600C-7-42.500-9.300-35-8.300-27.400-3-24 3-24 8.300-27.400 9.300-35 7.500-42 .6-43.600z',
      ),
      fill(
        '#1f2a40',
        'M1-43.500c6 1.500 8.200 8.300 7.300 16.100-1 .7-2 1.200-3.300 1.600C7.500-32 6.500-39 1-43.500z',
        0.45,
      ),
      // Soft creases in the hood, and the seam round the edge.
      fill(
        '#0c1428',
        'M-7-40C-9-35-8.500-31-7.500-27.500-7.200-31-7.300-36-7-40zM-4-42.500C-7-39-7.500-33-6.700-27-6-33-6-38-4-42.500zM5-41C7.500-37 7.500-31 6.500-26.500 8-30 8.300-37 5-41z',
        0.16,
      ),
      fill(
        '#fff',
        'M-2-43C-6-41-8-36-8-31-6.800-36-5-40-2-43zM-7.700-28.500C-3-25.500 1-25.300 4-26 0-24.700-4-25-7.700-28.500z',
        0.2,
      ),
      ...(back
        ? [
            line(
              '#2b3548',
              0.7,
              'M.5-43q-1.300 8 0 17M-4.500-39q-2 6-1.500 12M4.800-39.500q1.500 6 1 12.500',
              0.35,
            ),
            line('#e6eefb', 0.6, 'M-1-43C-7-41-9-35-8-28', 0.4),
          ]
        : [
            fill(
              '#3d4a62',
              'M-.4-40.300c-4.800.4-6.500 5.700-5.300 11 3.200 2.400 7.400 2.400 10.600 0C6.100-34.500 4.500-39.900-.4-40.300z',
            ),
            fade(
              '#04080f',
              '#101a2a',
              'M-.4-39c-3.900.4-5.300 5-4.300 9.300 2.600 2 6 2 8.600 0C4.900-34 3.500-38.600-.4-39z',
            ),
            line(
              '#e8d3a0',
              0.35,
              'M-6-28.500C-7.300-35-5.300-40.700-.4-41 4.500-40.700 6.200-35 5.500-28.700',
              0.5,
            ),
            line('#e6eefb', 0.6, 'M-5.700-29.500C-6.900-35-5-40-.4-40.300', 0.5),
            glow('#ffe2a0', -0.3, -33.5, 5, 0.45, 3),
            fill('#ffedc4', dot(-2, -33.5, 0.75) + dot(1.4, -33.5, 0.75)),
          ]),
    ),
  ];
}

/**
 * The folds of a long piece of cloth that hangs from `top` to `foot`, deep ones and the light
 * between them. It is as wide as it says at both ends, to each side of the middle.
 */
function drape(
  top: number,
  foot: number,
  wideTop: number,
  wideFoot: number,
  count = 7,
  seed = 1,
): Stroke[] {
  const roll = dice(seed);
  const fold = (along: number, from: number, wide: number) => {
    const y = top + (foot - top) * from;
    const start = along * (wideTop + (wideFoot - wideTop) * from);
    const end = along * wideFoot;
    const bend = along * (wideFoot - wideTop) * 0.12;
    return (
      `M${round(start)} ${round(y)}Q${round((start + end) / 2 - bend - wide * 0.3)} ${round((y + foot) / 2)} ${round(end - wide)} ${round(foot)}` +
      `H${round(end + wide)}Q${round((start + end) / 2 - bend + wide * 0.3)} ${round((y + foot) / 2)} ${round(start)} ${round(y)}z`
    );
  };
  const all = many(count, (n) => ((n + 0.5) / count) * 1.8 - 0.9 + (roll() - 0.5) * 0.08);
  const wide = wideFoot / count;
  return [
    fill('#0c1428', all.map((at) => fold(at, roll() * 0.35, wide * 0.5)).join(''), 0.2),
    fill(
      '#0c1428',
      all.map((at) => fold(at + 0.02, 0.2 + roll() * 0.4, wide * 0.22)).join(''),
      0.28,
    ),
    fill('#fff', all.map((at) => fold(at - 0.13, 0.1 + roll() * 0.4, wide * 0.2)).join(''), 0.15),
  ];
}

export interface Look {
  coat: string;
  dark: string;
  skin: string;
  hair: string;
  style: 'bun' | 'short' | 'long' | 'cap' | 'hat';
  /** A long skirt or coat instead of legs. */
  long?: boolean;
  /** Wears a coat with buttons, also with a bun. Everybody else with one wears an apron. */
  isInCoat?: boolean;
}

/** Everyone who comes back in the story. */
export const LOOKS = {
  oldWoman: {
    coat: '#a8574b',
    dark: '#6f3538',
    skin: '#e0b08c',
    hair: '#e9e4dc',
    style: 'bun',
    long: true,
  },
  child: { coat: '#e0a840', dark: '#a86f2b', skin: '#a8714e', hair: '#2b1c1a', style: 'long' },
  sister: {
    coat: '#4f8a86',
    dark: '#2f5a5e',
    skin: '#d9a886',
    hair: '#8f3f2a',
    style: 'long',
    long: true,
  },
  firstMaker: {
    coat: '#2f3850',
    dark: '#1a2033',
    skin: '#d9b59a',
    hair: '#8b8f9c',
    style: 'short',
    long: true,
  },
  farmer: { coat: '#6d8a4f', dark: '#465c36', skin: '#c98f68', hair: '#5a3a22', style: 'hat' },
  smith: { coat: '#7d5a94', dark: '#523a66', skin: '#7a4d36', hair: '#1d1516', style: 'cap' },
  weaver: {
    coat: '#c9803f',
    dark: '#8a5328',
    skin: '#e2b893',
    hair: '#c98a3c',
    style: 'bun',
    long: true,
  },
  boy: { coat: '#5a86b8', dark: '#395a82', skin: '#dcaa84', hair: '#a4602c', style: 'short' },
} satisfies Record<string, Look>;

const HAIR: Record<Look['style'], string> = {
  bun: 'M-5.2-35c-1-9 11.4-9 10.4 0-2-3.6-8.4-3.6-10.4 0zM-2.6-42.5a2.6 2.6 0 1 1 5.2 0 2.6 2.6 0 1 1-5.2 0z',
  short: 'M-5.3-34.5c-1.2-9.5 11.8-9.5 10.6 0-1.5-4-9-4.5-10.6 0z',
  long: 'M-5.2-36c-1-8.5 11.4-8.5 10.4 0l1.8 11.5c-2 .8-3 .5-3.6-.5L3-34c-2-2.4-4-2.4-6 0l-.4 9c-.6 1-1.6 1.3-3.6.5z',
  cap: 'M-5.4-35.5c-.6-8 11.4-8 10.8 0zM3-36.3l5.5.8-1 1.4-5-.4z',
  hat: 'M-10-36.5q10 3 20 0l-4.5-2.2c0-7-11-7-11 0z',
};

interface PersonPose {
  back?: boolean;
  /** The line that the arm in front follows. */
  arm?: string;
  sit?: boolean;
  asleep?: boolean;
}

/** Somebody from the valleys. */
export function person(look: Look, { back, arm, sit, asleep }: PersonPose = {}): Stroke[] {
  const { coat, dark, skin, hair, style, long, isInCoat } = look;
  const isInApron = style === 'bun' && !isInCoat;
  const down = sit ? 11 : 0;
  const body = sit
    ? 'M-5-19C-9-14-9-5-9 0H10C10-6 9-14 5-19 2-20.5-2-20.5-5-19z'
    : long
      ? 'M-5-30C-8-24-10-9-10.5-1Q0 1.5 10.5-1C10-9 8-24 5-30 2-31.5-2-31.5-5-30z'
      : 'M-5-30C-8-26-8.5-17-8.5-10H8.5C8.5-17 8-26 5-30 2-31.5-2-31.5-5-30z';
  // The side that is away from the light, and the edge that is towards it.
  const [shade, rim] = sit
    ? ['M3-19.800L5-19C9-14 10-6 10 0H6C7-7 6.500-14 3-19.800z', 'M-5-19C-9-14-9-5-9-.5']
    : long
      ? [
          'M3-30.800L5-30C8-24 10-9 10.500-1L6.500-.2C7.500-10 6.500-23 3-30.800z',
          'M-5-30C-8-24-10-9-10.400-1.300',
        ]
      : [
          'M3-30.800L5-30C8-26 8.500-17 8.500-10H5.300C6-18 5.500-25 3-30.800z',
          'M-5-30C-8-26-8.500-17-8.500-10.300',
        ];
  // A sleeve ends in a hand, so the path has to say where that is: M x y q cx cy x y.
  const sleeves = (path: string): Stroke[] => {
    const hands = [...path.matchAll(/M([^q]*)q([^M]*)/g)].map(([, from, bend]) => {
      const [x, y] = numbers(from);
      const [, , toX, toY] = numbers(bend);
      return dot(round(x + toX), round(y + toY), 1.7);
    });
    return [
      fill(skin, hands.join('')),
      line('#000', 3.7, path, 0.16),
      line(coat, 3.3, path),
      { ...line(dark, 1.3, path, 0.35), at: 'translate(.3 .9)' },
      line('#fff', 0.7, path, 0.16),
      fill(skin, hands.join('')),
    ];
  };
  // An arm that does nothing hangs down, or lies in the lap of somebody who sits.
  const busy: number[] = [...(arm ?? '').matchAll(/M(-?)/g)].map(([, sign]) => (sign ? -1 : 1));
  const idle = [-1, 1]
    .filter((side) => !busy.includes(side) && !(sit && back))
    .map((side) =>
      sit
        ? `M${side * 5.5}-25q${side * 4} 6 ${side * -2.5} 9.500`
        : `M${side * 5.2}-26.500q${side * 4} 5 ${side * (long ? 4.6 : 3.8)} 12.500`,
    )
    .join('');
  const folds = sit
    ? 'M-3-13Q-5-7-5-1M1-13Q1.500-7 1.500-1M5-12Q6.500-6 6.500-1'
    : long
      ? 'M-3-20C-5-13-6-6-6.200-.4M.5-19C.3-12 0-6 0 0M4-20C5.500-13 6.300-6 6.500-.5'
      : 'M-3.500-19Q-4.700-15-4.800-10.500M3.500-19Q4.700-15 4.800-10.500';
  return [
    SHADOW,
    ...(sit || long
      ? []
      : [
          fade('#3a3440', '#1d1a22', 'M-5.200-11H-.6L-1-1.500h-3.900zM.6-11h4.600L4.900-1.500H1z'),
          fill('#120f14', 'M-6.300.4q0-2.200 2-2.400h3.300V.4zM.9.4V-2h3.300q2 .2 2.200 2.400z'),
        ]),
    // Long hair falls behind the shoulders.
    ...(style === 'long'
      ? put(
          0,
          down,
          1,
          fill(
            hair,
            'M-5.400-36C-6.500-31-8-28-7.300-23.500q7.300 2 14.600 0C8-28 6.500-31 5.400-36z',
          ),
        )
      : []),
    fade(coat, dark, body),
    line('#000', 0.6, folds, 0.08),
    ...(sit
      ? drape(-17, -0.4, 4, 8.5, 5, 4)
      : long
        ? drape(-29, -0.6, 4, 9.8, 6, 6)
        : drape(-29, -10.6, 4, 7.8, 5, 8)),
    fill('#000', shade, 0.15),
    // Buttons, a scarf, and a stitched hem.
    ...(back || style === 'hat' || isInApron
      ? []
      : [fill('#ffe2b0', dot(0, -26, 0.45) + dot(0, -23, 0.45) + dot(0, -20, 0.45), 0.75)]),
    ...(long && !sit
      ? [
          line('#ffe2b0', 0.4, 'M-9.900-3.300Q0-.900 9.900-3.300', 0.4),
          line(
            '#ffe2b0',
            0.35,
            'M-9.600-4.600l1.300 1.700 1.300-1.500 1.400 1.800 1.400-1.700 1.400 1.800 1.400-1.700 1.400 1.800 1.400-1.700 1.400 1.800 1.400-1.900 1.400 1.600 1.300-1.700 1.200 1.300',
            0.22,
          ),
        ]
      : []),
    // An apron for the ones who came straight from the kitchen.
    ...(isInApron && !back && !sit
      ? [
          fade(
            '#f4ead2',
            '#b8a582',
            'M-3.600-17.300Q0-16.300 3.600-17.300L6-4.500Q0-3-6-4.500z',
            0.85,
          ),
          line(
            '#8a7448',
            0.35,
            'M-1.500-16.500C-2-12-2.500-8-3-4.200M1.500-16.500C2-12 2.500-8 3-4.200',
            0.4,
          ),
        ]
      : []),
    line('#fff', 0.5, rim, 0.28),
    ...(sit
      ? []
      : [
          line(
            dark,
            1.2,
            long ? 'M-7.300-18.500Q0-16.300 7.300-18.500' : 'M-8-17.500Q0-15.500 8-17.500',
          ),
        ]),
    ...(idle ? put(0, down, 1, sleeves(idle)) : []),
    ...put(
      0,
      down,
      1,
      fade(skin, dark, 'M-1.800-32h3.600v2.500q-1.800 1.600-3.600 0z'),
      fill(coat, 'M-4.200-30.300Q0-26.600 4.200-30.300L3.300-28Q0-25.600-3.300-28z'),
      fill('#fff', 'M-4.200-30.300Q0-26.600 4.200-30.300L3.300-28Q0-25.600-3.300-28z', 0.16),
      fill(skin, `M-4.500-36c0-6 9-6 9 0 0 3.400-1.700 5.800-4.500 5.800S-4.500-32.600-4.500-36z`),
      ...(back
        ? [
            fill(hair, dot(0, -35.6, 5.1)),
            line('#000', 0.4, 'M-2-39q-1 3-.5 7M1.500-39q1 3 .5 7', 0.2),
          ]
        : [
            fill(
              '#000',
              'M2.500-39.500c2.700 1.600 2.600 6.500-.8 8.800Q3.300-35 2.500-39.500z',
              0.12,
            ),
            fill('#d9543f', dot(-2.7, -33.3, 1.1) + dot(2.5, -33.3, 1.1), 0.24),
            ...(asleep
              ? [line('#1d1516', 0.45, 'M-2.500-35q.8.8 1.600 0M.8-35q.8.8 1.600 0')]
              : [
                  fill('#1d1516', oval(-1.7, -35, 0.5, 0.65) + oval(1.6, -35, 0.5, 0.65)),
                  fill('#fff', dot(-1.9, -35.25, 0.17) + dot(1.4, -35.25, 0.17)),
                ]),
            line(hair, 0.4, 'M-2.500-36.500q.8-.5 1.500-.1M1-36.600q.8-.4 1.500.1', 0.8),
            line('#5a2a22', 0.35, 'M-.2-34.700q-.6 1.100.3 1.200', 0.5),
            line('#5a2a22', 0.4, 'M-1.100-32.500q1.100.8 2.100 0', 0.75),
            fill('#fff', 'M-3.700-37.500q-.8 2.400 0 4.400.4-2.300 1.300-4.600z', 0.18),
          ]),
      fill(hair, HAIR[style]),
      ...(style === 'hat'
        ? [
            line('#d8b06a', 0.9, 'M-5.300-38.300Q0-36.600 5.300-38.300', 0.8),
            line(
              '#fff',
              0.35,
              'M-9.500-36.700q9.500 2.700 19 0M-3-42.500l-1 4M0-43.800v5M3-42.500l1 4',
              0.16,
            ),
          ]
        : style === 'cap'
          ? [line('#fff', 0.35, 'M0-41.500v5M-3-40.500q-1 2-1 4M3-40.500q1 2 1 4', 0.2)]
          : [
              line(
                '#fff',
                0.35,
                'M-4.500-37q.5-3 3-4M-2.500-37.500q.6-2.400 2.500-3.500M4.500-37q-.5-3-3-4M2.500-37.500q-.6-2.400-2-3.300',
                0.28,
              ),
            ]),
      fill('#fff', 'M-3.900-38.300q1.200-2.500 3.700-2.700-2 1.200-2.700 3.300z', 0.25),
      ...(arm ? sleeves(arm) : []),
    ),
  ];
}

/** Splits the numbers in part of a path, which often stand together without a space. */
const numbers = (text: string): number[] => (text.match(/-?(\d+\.?\d*|\.\d+)/g) ?? []).map(Number);

/** The Unwriter: a gap in the lamplight, the shape of somebody tall. */
export const unwriter = (knife = false): Stroke[] => [
  SHADOW,
  fade(
    '#1a2336',
    '#03060b',
    'M-5-39C-10-30-10.500-11-13 0-11 1.500-10-.6-8 1.200-6 2.600-5 .6-3 1.900-1 2.900 1 .9 3 2 5 2.700 6 .4 8 1.300 10 1.700 11 .4 13 0 10.500-11 10-30 5-39z',
  ),
  ...drape(-36, 1, 4.5, 12.5, 8, 9),
  // It frays at the edge, where it isn't quite there.
  dabs('#03060b', 0.8, 26, 4, (a, b) => [-13 + a * 26, 0.5 + b * 2, 3 + b * 3, 0.5, 60 + a * 60]),
  dabs('#5f7bb5', 0.16, 12, 6, (a, b) => [-12 + a * 24, -4 - b * 30, 5 + b * 5, 0.3, 80 + a * 20]),
  line('#5f7bb5', 0.6, 'M-3-33C-5-22-6-11-7-1M1-31C1-20 0-10 .3 0M4.500-32C6-22 6.500-11 7-1', 0.2),
  fade(
    '#26324a',
    '#080d17',
    'M.4-53.500C-7-52.300-9.500-44-8.200-36.500-3-33 3-33 8.200-36.500 9.500-44 7.500-52 .4-53.500z',
  ),
  fill(
    '#010204',
    'M-.4-49.500c-4.200.4-5.600 5.300-4.500 10 2.700 2.200 6.300 2.200 9 0C5.200-44.200 3.800-49.100-.4-49.500z',
  ),
  line(
    '#9db5e6',
    0.6,
    'M-8.200-37C-9.300-45-6.500-52 .2-53.300M-5.400-38C-10-30-10.500-11-12.800-.3M-5-39.500C-6-44-4.500-49-.4-49.500',
    0.55,
  ),
  ...(knife
    ? [
        line('#1a2336', 4, 'M-5-34q-6 4-10 5'),
        line('#9db5e6', 0.5, 'M-5-36q-6 4-10 5', 0.5),
        // A grey glove.
        fade(
          '#a9b0bd',
          '#5f6675',
          'M-12.500-31.800q-3-1.600-4.600.4-1 2 .4 3.400 2.200 1 4.800-.8z',
        ),
        fade('#f4f8ff', '#8fa3c2', 'M-15-30.500l-9-7 1.500-1 9 5.500z'),
      ]
    : []),
];

/** A wisp's light on whatever is under it. The wisp itself is one of the painting's lights. */
export const wispLight = (x: number, y: number): Stroke => glow('#ffd98a', x, y, 26, 0.35);
