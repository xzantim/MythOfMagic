import type { SeatId } from './divinity.data';
import { lodge } from './hill-props';
import { SEAT_DRAWINGS } from './lodge-drawings.data';
import { PLACES } from './lodge-paintings.data';
import { dot } from './night-scene';
import type { Painting } from './painting';
import {
  Strokes,
  candle,
  fade,
  fill,
  firs,
  flat,
  glow,
  grass,
  hills,
  line,
  moon,
  oval,
  put,
  sky,
  stars,
} from './painting-props';

/** The shrine of a god from close by, with a flame in their colour. It is about 50 wide and 80 high. */
const shrine = (tint: string): Strokes => [
  fill('#000', oval(2, 1, 34, 4), 0.4),
  glow(tint, 0, -34, 96, 0.55, 78),
  // The steps and the walls.
  fade('#8f8794', '#4b4658', 'M-30-6h60v7h-60z'),
  fade('#a79fa8', '#625c6e', 'M-25-12h50v6h-50z'),
  fade('#a39aa3', '#575164', 'M-20-52h40v40h-40z'),
  line(
    '#3a3548',
    0.7,
    'M-20-42h7M13-42h7M-20-32h7M13-32h7M-20-22h7M13-22h7M-16-52v10M16-42v10M-16-32v10M16-22v10',
    0.6,
  ),
  fill('#fff', 'M-20-52h2.500v40H-20z', 0.2),
  // The niche with the flame.
  fade('#1a1424', '#2b1f2e', 'M-12-12v-20a12 12 0 0 1 24 0v20z'),
  glow(tint, 0, -26, 30, 0.95),
  fade('#fff3d0', tint, 'M0-42q9 9 6 18-2 5-6 5t-6-5q-3-9 6-18z'),
  fill('#fffaf0', 'M0-31q4 5 2.500 8.500-1 2-2.500 2t-2.500-2q-1.500-3.500 2.500-8.500z'),
  fade('#8a5b38', '#4a2e20', 'M-7-18.500h14l-2 6.500H-5z'),
  // The roof, with a little moss on it.
  fade('#6d5a78', '#352b49', 'M-29-50L0-78l29 28-3 3h-52z'),
  line('#fff', 0.9, 'M-28.500-50.500L0-78l28.500 27.500', 0.25),
  line('#241d34', 0.7, 'M-20-57h40M-12-65h24', 0.5),
  fill('#7a9a5f', 'M-24-50q4-4 9-3 3-4 8 0l-2 3zM8-60q5-1 7 4l-6 0z', 0.75),
  fill(tint, dot(0, -60, 2.6)),
];

/** What each god has left beside it. Those of the lodge have a place in that room, so they move from there. */
const from = (x: number, y: number, size: number, seat: SeatId): Strokes =>
  put(238 - x * size, 142 - y * size, size, PLACES[seat]());
const GIFTS: Record<SeatId, () => Strokes> = {
  breath: () => from(79, 106, 1.9, 'breath'),
  shadow: () => from(46, 151, 1.1, 'shadow'),
  names: () => from(209, 106, 2.1, 'names'),
  hearth: () => [
    // A loaf that has risen, and a kettle.
    put(
      226,
      143,
      1,
      fill('#000', oval(0, 0, 20, 2.6), 0.35),
      fade('#e9b06a', '#9a5a2c', 'M-19 0q-4-15 9-17 10-3 20 0 13 2 9 17z'),
      line('#ffe0a8', 1.6, 'M-9-14l4 6M0-15.500l4 6M9-14l4 6', 0.8),
    ),
    put(
      264,
      144,
      2,
      fill('#000', oval(0, 0, 8, 1.4), 0.35),
      fade('#d99a5a', '#7a4a2c', 'M-6 0C-8-8-4-10 0-10S8-8 6 0zM5-5l6-4 1 1-6 6z'),
      line('#3a241c', 1.1, 'M-4-9q4-7 8 0'),
      line('#fff', 1.1, 'M12-10q3-4 0-8t2-7', 0.35),
    ),
  ],
  weather: () => from(232, 158, 1.5, 'weather'),
  bones: () => from(296, 157, 1.7, 'bones'),
  // Only the finger post, because the map hangs on a wall.
  doors: () => put(238 - 20 * 1.3, 142 - 157 * 1.3, 1.3, (PLACES.doors() as Strokes[])[1]),
  sleep: () => from(150, 157, 1.6, 'sleep'),
  name: () => [
    put(222, 143, 1.5, candle()),
    put(240, 146, 2, candle()),
    put(258, 143, 1.3, candle()),
    glow('#ffd98a', 240, 122, 70, 0.4, 50),
  ],
};

const painting = (seat: SeatId): Painting => {
  const { tint } = SEAT_DRAWINGS[seat];
  return {
    strokes: flat([
      sky('#141b4a', '#8a6a9a'),
      stars(46, 11, 84),
      moon(286, 26, 11),
      hills(96, 14, 3, '#4d4f82', '#6d6590'),
      // The lodge on its hill, where the page comes from.
      fade('#3d4270', '#2a2c50', 'M0 116Q52 62 120 100t200 8v52H0z'),
      put(58, 90, 0.5, lodge()),
      firs(0, 320, 119, 18, '#28304f', 5),
      fade('#39445a', '#1c2338', 'M0 122q90-10 170-4t150-4v46H0z'),
      line('#c9b48f', 5, 'M64 92q14 14 40 20t30 22', 0.22),
      glow(tint, 160, 138, 190, 0.35, 40),
      put(160, 141, 1.35, shrine(tint)),
      GIFTS[seat](),
      grass(0, 320, 161, 7, '#141b2c', 7),
    ]),
    lights: [
      { x: 160, y: 104, size: 60, colour: tint, isFixed: true },
      { x: 96, y: 126, size: 10 },
      { x: 288, y: 108, size: 12 },
    ],
  };
};

/** The picture above the page that each god has written, by their seat. */
export const GOD_PAINTINGS: Record<string, () => Painting> = Object.fromEntries(
  Object.keys(GIFTS).map((seat) => [seat, () => painting(seat as SeatId)]),
);
