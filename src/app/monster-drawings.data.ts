import type { MonsterId } from './delve-fight.data';
import { DEEP_DRAWINGS } from './monster-drawings-deep.data';
import type { Drawing } from './picture-paint';
import { disc, eyes, hairs, leaf, shag } from './picture-shapes';

/** A link of a chain, as a closed line, seen from the front or from the side. */
const link = (x: number, y: number, isSide = false): string =>
  isSide
    ? `M${x} ${y - 3.4}v6.8`
    : `M${x - 2.6} ${y - 1.6}a2.6 2.6 0 0 1 5.2 0v3.2a2.6 2.6 0 0 1-5.2 0z`;

/** The links of a chain along some points: every other one is seen from the side. */
const links = (points: [number, number][], isSide: boolean): string =>
  points
    .filter((_, index) => index % 2 === (isSide ? 1 : 0))
    .map(([x, y]) => link(x, y, isSide))
    .join('');

const LEFT: [number, number][] = [
  [14.5, 44.5],
  [9.5, 44],
  [5.5, 40.5],
  [3.5, 35.5],
  [3.5, 30],
  [5.5, 25],
  [9, 21],
];
const RIGHT = LEFT.map(([x, y]): [number, number] => [48 - x, y]);
const HANGING: [number, number][] = [
  [19, 41.5],
  [24, 43],
  [29, 41.5],
];
const CHAINS = [LEFT, RIGHT, HANGING];

/**
 * What waits on the Long Stair: the things that Isaura Carrow practised on. A large one is the same
 * drawing in another colour and size, so each of them needs only one.
 */
export const MONSTER_DRAWINGS: Record<MonsterId, Drawing> = {
  ...DEEP_DRAWINGS,
  // A well bucket that has got up and walks about.
  crab: {
    tint: '#a8733f',
    finish: 'wood',
    isLarge: true,
    parts: [
      ['bark', 'M13 34L5 37 3 44M14 38L8 41 8 46M35 34L43 37 45 44M34 38L40 41 40 46', 2.4],
      ['bark', 'M13 27Q5 26 5 18M35 27Q43 26 43 18', 3],
      ['tint', 'M5 20C-1 17-.5 8 4 5q-.5 5 2 6.5.5-4.5 4-6C13 10 11 18 5 20z'],
      ['tint', 'M43 20c6-3 5.5-12 1-15 .5 5-2 6.5-2 6.5-.5-4.5-4-6-4-6C35 10 37 18 43 20z'],
      ['iron', 'M18 17L16 8M30 17l2-9', 1.6],
      ['dark', 'M10 17q14-5 28 0l-3.5 25q-10.5 4-21 0z'],
      ['tint', 'M10 17h28l-3.5 25q-10.5 4-21 0z'],
      ['dark fine', 'M17 19l1.5 24M24 19v25M31 19l-1.5 24'],
      [
        'iron',
        'M10.7 21q13.3 4.5 26.6 0l-.5 3.5q-12.8 4.5-25.6 0zM12.7 35q11.3 4 22.6 0l-.5 3.5q-10.8 4-21.6 0z',
      ],
      ['night', disc(24, 17, 13.5, 3.4)],
      ['light fine', 'M10.5 17q13.5-6.8 27 0'],
      ...eyes(16, 32, 7.5, 2.9, 'gold', 0.5),
      ['night', 'M18 29q6-3 12 0-1 4-6 4t-6-4z'],
      ['paper', 'M19.5 28.6l1.5 2.2 1.3-2.7zM28.5 28.6L27 30.8l-1.3-2.7z'],
    ],
  },
  // One drop from the ceiling, that has been getting ready for four hundred years.
  drip: {
    tint: '#4f9fc4',
    finish: 'glass',
    isLarge: true,
    parts: [
      ['haze', disc(24, 28, 21, 19)],
      ['dark', 'M4 43q6-4 20-4t20 4q-8 4-20 4T4 43z'],
      ['tint', 'M24 2c1 9 14 17 14 28 0 8.5-6 14-14 14s-14-5.5-14-14C10 19 23 11 24 2z'],
      ['light', 'M15 26c1-5 4-8 6-11-1 5-3.5 8-3.5 13 0 3 .5 5 1.5 7-3-1.5-4.5-5-4-9z'],
      ...eyes(19, 30, 27, 3.3, 'light', 0.55),
      ['dark', 'M14.5 22.5l7 2.2-.3 1.3-7-1.8zM34.5 22.5l-7 2.2.3 1.3 7-1.8z'],
      ['night', 'M19 35.5q5.5-3 11 0-1.5 3.5-5.5 3.5T19 35.5z'],
      ['light', disc(7, 34, 1.8, 2.4) + disc(41.5, 30, 1.5, 2) + disc(39, 39, 1.2, 1.5)],
      ['shine', disc(17, 19.5, 0.9, 1.5) + disc(33.5, 36, 0.8)],
    ],
  },
  // The rope of a well, with something at the end of it.
  eel: {
    tint: '#b3935a',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['dark', disc(24, 42, 20, 4.5)],
      ['tint', 'M8 38c0-5 32-5 32 0s-32 6-32 0', 5.5],
      ['tint', 'M11 32c0-4.5 26-4.5 26 0s-26 5.5-26 0', 5.5],
      ['tint', 'M35 30c4-7-1-9-9-10S14 13 22 9', 6.5],
      [
        'dark hair',
        'M9 36l3 4M14 38.5l3 4M20 39.5l3 4M27 39.5l3 4M33 38l3 4M13 31l3 4M19 33l3 4M26 33l3 4M32 31l3 4M33 27l5 1M32 22.5l4-3M26 18l1 5M19 15l-3.5 3M17 11.5l-1-.5',
      ],
      ['tint', 'M17 9C17 3 26 1 33 4q8 3 10 6-5 5-13 5.5C22 16 17 14 17 9z'],
      ['dark', 'M28 11q8 1 15-1-5 5-13 5.5-4 0-7-1z'],
      ['paper', 'M31 11.3l1.2 2.7 1.2-2.7zM35 11.3l1 2.3 1.1-2.5zM39 10.9l.8 1.6.8-1.9z'],
      ['gold', disc(29, 7, 2.3)],
      ['night', disc(29.5, 7, 0.8, 1.8)],
      ['shine', disc(28.3, 6.2, 0.6)],
      ['light', 'M18 6Q12 2 9 4q3 0 5 3-4-1-6 1 4 0 6 2 2 0 4-1z'],
      ['paper fine', 'M41 12q3 2 5 1M40 13q2 3 4 4'],
    ],
  },
  // A dog-shaped heap of moss from the north side of a wall.
  hound: {
    tint: '#5f8a45',
    finish: 'fur',
    isLarge: true,
    parts: [
      ['dark', shag(33, 33, 11, 9, 40, 1.8, 3)],
      ['dark', 'M37 27Q46 24 45 14q-3 6-9 8z'],
      ['dark', shag(28, 43, 3, 4, 16, 1, 2) + shag(40, 43, 3, 4, 16, 1, 5)],
      ['tint', shag(30, 32, 11.5, 9.5, 44, 1.8, 7)],
      ['tint', shag(17.5, 38.5, 4, 8, 26, 1.2, 4) + shag(33, 43, 3.5, 4.5, 18, 1, 6)],
      ['light hair', hairs(31, 32, 10, 8, 4, 2, 5)],
      ['dark', 'M8 15Q2 8 5 3q6 2 9 9zM27 14q5-7 2-12-6 2-9 9z'],
      ['tint', shag(17, 21, 12, 11.5, 46, 1.8, 9)],
      ['light hair', hairs(17, 20, 10.5, 10, 4, 1.8, 8)],
      ['light', shag(16, 27.5, 6.5, 4.8, 26, 0.9, 2)],
      ...eyes(11.5, 22, 19, 2.5, 'gold', 0.5),
      ['night', 'M12.5 24.5q3.5-1.8 7 0-.5 2.6-3.5 3-3-.4-3.5-3z'],
      ['ink fine', 'M16 27.5v2q-2.5 2.5-5 .8M16 29.5q2.5 2.5 5 .8'],
      ['paper', 'M11.5 30.3l1 2.8 1.3-2.2zM20.5 30.3l-1 2.8-1.3-2.2z'],
      // Toadstools have been growing on its back for some time.
      ['paper', 'M33 24v-5h1.8v5zM38.5 26v-4h1.5v4z'],
      ['gold', 'M30.5 19.5q3.4-6.5 6.8 0zM36.5 22.3q2.7-5 5.4 0z'],
      ['leaf', leaf(26, 24, 6, 1.8, -20) + leaf(27, 24, 5, 1.6, 25)],
    ],
  },
  // Something that somebody shouted down the stairs once.
  echo: {
    tint: '#a99ad6',
    finish: 'glow',
    isLarge: true,
    parts: [
      ['haze', disc(24, 24, 23)],
      ['dark hair', disc(24, 24, 21.5, 22), 1],
      ['tint fine', disc(24, 24, 18, 19), 1.4],
      ['tint fine', disc(24, 24.5, 14.5, 16), 1.8],
      ['tint', 'M24 9c7.5 0 11.5 6 11.5 13.5S31 41 24 41 12.5 30 12.5 22.5 16.5 9 24 9z'],
      ['night', disc(19, 20.5, 2.6, 3.8) + disc(29, 20.5, 2.6, 3.8)],
      ['light', disc(19.3, 21, 0.9, 1.3) + disc(29.3, 21, 0.9, 1.3)],
      ['night', disc(24, 32, 4, 5.5)],
      ['dark', disc(24, 34, 2.5, 2.8)],
      ['dark fine', 'M15.5 15.5q3-2.5 6-.5M32.5 15.5q-3-2.5-6-.5'],
      ['light hair', 'M4 18q-1.5 6 0 12M44 18q1.5 6 0 12M7.5 14q-3 10 0 20M40.5 14q3 10 0 20'],
    ],
  },
  // It held the cup over the cistern. It is much longer than it needs to be.
  chain: {
    tint: '#8d99a8',
    finish: 'metal',
    isLarge: true,
    parts: [
      ['haze', disc(24, 24, 22)],
      ...CHAINS.map((each) => ['tint', links(each, true), 2] as Drawing['parts'][number]),
      ...CHAINS.map((each) => ['tint', links(each, false), 1.7] as Drawing['parts'][number]),
      ['iron', 'M15.5 16V11.5a8.5 8.5 0 0 1 17 0V16', 3.6],
      ['dark', 'M10.5 15.5h27l1.5 3V34q-1 5-15 6-14-1-15-6V18.5z'],
      ['tint', 'M11 15h26l1 2.5V33q-1 4.5-14 5.5Q11 37.5 10 33V17.5z'],
      ['bark', 'M13 34q-1-8 2-9 1 5 3 11zM36 18q-1 6-4 5-1-3 0-6z'],
      ['gold', disc(18, 22.5, 3) + disc(30, 22.5, 3)],
      ['night', disc(18, 22.5, 1, 2.4) + disc(30, 22.5, 1, 2.4)],
      ['dark', 'M13.5 17.5l8.5 3-.4 1.5-8.5-2.5zM34.5 17.5l-8.5 3 .4 1.5 8.5-2.5z'],
      ['night', disc(24, 28.5, 2) + 'M23 29.5h2l1.3 5.5h-4.6z'],
      ['iron', disc(13, 34, 1) + disc(35, 34, 1) + disc(13, 18, 0.9) + disc(35, 18, 0.9)],
      ['shine', disc(17.2, 21.5, 0.6) + disc(29.2, 21.5, 0.6)],
      // The cup is still on it.
      ['steel', 'M20.5 42h7l-1 5.5h-5z'],
    ],
  },
};
