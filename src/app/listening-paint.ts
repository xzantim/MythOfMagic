import { DARK_STONE, DARK_WOOD, LAMP, Painted } from './listening-drawings.data';
import { Scene, dot, dots } from './night-scene';

/*
 * The colours and shapes that all the rooms of the Listening Temple are painted with. The grid is the
 * one of night-scene.ts, with more sky above it: from -56 to 110, and the ground is at 86.
 */

export const NETTLE = '#4c7a55';
export const COAT = '#8c4a3c';
export const UMBRELLA = '#3f6f86';
export const SHADOW = '#0b131d';
export const PAPER = '#e9dfc4';
export const STRAW = '#c2a45c';
export const IRON = '#59636d';
export const FROST = '#dcecf4';
export const NIGHT = '#101a3a';

export type Point = [number, number];
export type Choices = Record<string, string>;

export const box = (x: number, y: number, wide: number, high: number): string =>
  `M${x} ${y}h${wide}v${high}h-${wide}z`;
/** The same shape a few times, each time a step further. */
export const repeat = (count: number, shape: (index: number) => string): string =>
  Array.from({ length: count }, (_, index) => shape(index)).join('');
export const ellipse = (x: number, y: number, wide: number, high: number): string =>
  `M${x - wide} ${y}a${wide} ${high} 0 1 0 ${wide * 2} 0 ${wide} ${high} 0 1 0-${wide * 2} 0z`;

/** El on a wall. She has hands from the reading lamps on, and a face, from the side, from the loft on. */
export const elAt = (x: number, foot: number, finished: number): Painted[] => [
  [
    SHADOW,
    `M${x - 6} ${foot}l2-26q-1-6 2-8-2-6 2-8 4-1 4 4l-1 4q4 2 3 8l3 26z` +
      dot(x + 0.5, foot - 42.5, 2),
  ],
  ...(finished >= 43
    ? ([[SHADOW, `M${x + 4} ${foot - 30}l7 5 3-1 .5 1.200-3.500 2-8.500-4z`]] as Painted[])
    : []),
  ...(finished >= 67 && finished < 84
    ? ([[SHADOW, `M${x + 2} ${foot - 40}l2.200 1.200-1.800 1z`]] as Painted[])
    : []),
  // From the fifth door on she looks at the player.
  ...(finished >= 84
    ? ([
        ['#6b7894', dot(x, foot - 39.4, 1.9)],
        [SHADOW, dots(0.35, [x - 0.8, foot - 39.7], [x + 0.8, foot - 39.7])],
      ] as Painted[])
    : []),
];

export const lampStand = (x: number, y: number): Painted[] => [
  [DARK_WOOD, box(x - 0.6, y - 16, 1.2, 16) + box(x - 3, y - 1, 6, 1)],
  [LAMP, box(x - 2.5, y - 23, 5, 7)],
];
export const lightOf = (x: number, y: number): Point => [x, y - 19.5];

/** The walls and the floor of a room that has a roof. */
export const indoors = (tints: Painted[], lights: Point[], floor: string, size = 2.6): Scene => ({
  body: 'M-400-60h1160v150h-1160z',
  tints: [[floor, 'M-400 84h1160v40h-1160z'], [DARK_STONE, 'M-400 83h1160v1.500h-1160z'], ...tints],
  light: dots(size, ...lights),
  above: 56,
  front: 10,
  isMoonless: true,
  isIndoors: true,
});
