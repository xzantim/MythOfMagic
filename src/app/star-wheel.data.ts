import { SECTIONS } from './shaping.data';

/**
 * The star chart from the sky behind the game (sky-chart.svg), taken apart, so that each of its
 * sections can light up. The numbers are the same as there: 600 wide, with the middle at 300.
 */
export const MIDDLE = 300;
const TURN = 360 / SECTIONS;
/** The ring with the constellations lies between these two. A tap also counts on the dial outside. */
const INNER = 170;
const OUTER = 248;
const EDGE = 292;
/** The pearls that count the pattern lie on this ring. */
export const PEARLS_AT = 118;

export interface Star {
  x: number;
  y: number;
  size: number;
}

export interface Section {
  /** From 0. */
  id: number;
  name: string;
  /** Its own colour, so that nobody has to go by the place alone. */
  light: string;
  /** What lights up, and what the player can tap. */
  glow: string;
  tap: string;
  /** The light that falls on it from the sun in the middle. */
  beam: string;
  lines: string;
  stars: Star[];
  /** The middle of it, where the ripple starts. */
  at: { x: number; y: number };
  number: { x: number; y: number };
}

/** A point at a distance from the middle. The angle is in degrees, clockwise from the top. */
export function pointAt(angle: number, radius: number): { x: number; y: number } {
  const turn = (angle * Math.PI) / 180;
  const round = (value: number) => Math.round(value * 10) / 10;
  return {
    x: round(MIDDLE + radius * Math.sin(turn)),
    y: round(MIDDLE - radius * Math.cos(turn)),
  };
}

const spot = (angle: number, radius: number): string => {
  const { x, y } = pointAt(angle, radius);
  return `${x} ${y}`;
};

/** A piece of a ring, from one angle to another. */
const ring = (from: number, to: number, inner: number, outer: number): string =>
  `M${spot(from, outer)}A${outer} ${outer} 0 0 1 ${spot(to, outer)}` +
  `L${spot(to, inner)}A${inner} ${inner} 0 0 0 ${spot(from, inner)}Z`;

/** Lines that point away from the middle. */
const rays = (count: number, from: number, to: (index: number) => number): string =>
  Array.from({ length: count }, (_, index) => {
    const angle = (index * 360) / count;
    return `M${spot(angle, from)}L${spot(angle, to(index))}`;
  }).join('');

export const DIAL = rays(180, 284, (index) => (index % 5 === 0 ? 268 : 276));
export const DIVIDERS = rays(SECTIONS, OUTER, () => INNER);
export const SUN_RAYS = rays(18, 26, (index) => (index % 3 === 0 ? 62 : 42));

type Point = [x: number, y: number, size: number];
const CONSTELLATIONS: { name: string; light: string; points: Point[] }[] = [
  {
    name: 'The Ladle',
    light: '#ffd166',
    points: [
      [324.4, 70.8, 2.2],
      [348.3, 79.5, 3],
      [375.1, 82.7, 3],
      [404.6, 98.5, 3],
      [421.2, 120.7, 1.8],
    ],
  },
  {
    name: 'The Heron',
    light: '#ff9f6e',
    points: [
      [437.7, 156.3, 1.8],
      [481.8, 163.4, 1.8],
      [461.9, 211.9, 1.8],
      [518.8, 211.4, 2.2],
      [508.1, 240.2, 2.2],
    ],
  },
  {
    name: 'The Gate',
    light: '#ff8fa3',
    points: [
      [527.2, 274.9, 1.8],
      [483.6, 311.7, 3],
      [511.7, 340.5, 2.2],
      [490.7, 361.1, 2.2],
    ],
  },
  {
    name: 'The Needle',
    light: '#e79bff',
    points: [
      [472, 422.3, 2.2],
      [453.6, 443.2, 1.8],
      [435.3, 457.5, 1.8],
      [422.6, 503.9, 1.8],
    ],
  },
  {
    name: 'The Bridge',
    light: '#b3a1ff',
    points: [
      [359.4, 513.5, 1.8],
      [327.6, 492.9, 3],
      [297.4, 485.9, 3],
      [269.6, 502.2, 1.8],
    ],
  },
  {
    name: 'The Boat',
    light: '#86b6ff',
    points: [
      [225.8, 470.3, 1.8],
      [184.4, 487.6, 3],
      [153.9, 482.7, 2.2],
      [148.8, 435.5, 2.2],
      [131.2, 417.3, 3],
    ],
  },
  {
    name: 'The Fox',
    light: '#6fd6f5',
    points: [
      [96.7, 397.8, 2.2],
      [122.3, 357.8, 1.8],
      [67.1, 337.8, 3],
      [111.7, 310.7, 2.2],
    ],
  },
  {
    name: 'The Key',
    light: '#74e6bd',
    points: [
      [123.5, 253.1, 3],
      [107.4, 218.1, 1.8],
      [133.3, 203.6, 2.2],
      [113.9, 153, 1.8],
    ],
  },
  {
    name: 'The Stair',
    light: '#c4ea7a',
    points: [
      [171.4, 123.9, 3],
      [202.4, 119.1, 1.8],
      [237.2, 113.2, 2.2],
      [248.6, 78.9, 1.8],
      [276.3, 69.7, 3],
    ],
  },
];

export const WHEEL: Section[] = CONSTELLATIONS.map(({ name, light, points }, id) => {
  const from = id * TURN;
  const to = from + TURN;
  return {
    id,
    name,
    light,
    glow: ring(from + 0.6, to - 0.6, INNER + 2, OUTER - 2),
    tap: ring(from, to, INNER - 14, EDGE),
    beam: `M${spot(from + 14, 22)}L${spot(from + 2, INNER)}A${INNER} ${INNER} 0 0 1 ${spot(to - 2, INNER)}L${spot(to - 14, 22)}Z`,
    lines: `M${points.map(([x, y]) => `${x} ${y}`).join('L')}`,
    stars: points.map(([x, y, size]) => ({ x, y, size })),
    at: pointAt(from + TURN / 2, (INNER + OUTER) / 2),
    number: pointAt(from + TURN / 2, 258),
  };
});

/** Loose stars in the corners of the picture and between the rings. */
export const LOOSE_STARS: (Star & { wait: number })[] = Array.from({ length: 46 }, (_, index) => ({
  // Multiples of the golden angle never line up, so they look scattered, and are the same each time.
  ...pointAt(index * 137.508, 60 + ((index * 83) % 350)),
  size: 0.6 + ((index * 7) % 5) * 0.22,
  wait: (index * 0.73) % 6,
}));
