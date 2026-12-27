import { SEAT_COLOURS } from './seat-colours.data';
import type { BookProgress, SeatId } from './divinity.data';
import { dot, dots } from './night-scene';
import type { Drawing } from './picture';

/*
 * The small drawings of the lodge, on the same grid of 48 by 48 as those in pictures.data.ts. They
 * have a file of their own because that one is in the first download, and this one comes with the
 * lodge.
 */

/** Divinity itself: a small flame with everybody's light around it. */
export const DIVINITY: Drawing = {
  tint: '#f4bd58',
  parts: [
    [
      'dark line',
      'M24 2v5M24 41v5M2 24h5M41 24h5M8.500 8.500l3.500 3.500M36 36l3.500 3.500M39.500 8.500L36 12M12 36l-3.500 3.500',
    ],
    ['tint line', 'M24 38.500a14.500 14.500 0 1 0 0-29 14.500 14.500 0 0 0 0 29z'],
    [
      'tint',
      'M24 12c7 6 9 10 8 15-1 5-4 7.500-8 7.500S17 32 16 27c-.5-3 1-5 3-7 .5 2 1.500 3 2.500 3 1.500-3 2-7 2.500-11z',
    ],
    ['light', 'M24 21c4 4 5 6 4.500 8.500S26 33 24 33s-4-1.500-4.500-4 1.500-4 4.500-8.500z'],
  ],
};

/** A book that has been passed on, closed and with a ribbon. */
export const pastBook = (index: number): Drawing => ({
  tint: ['#c9574a', '#5f8fd0', '#6fae7a', '#d9a04a', '#a07ad0', '#4faea8', '#d97f9f'][index % 7],
  parts: [
    ['dark', 'M10 6h25c3 0 5 2 5 5v32H13c-4 0-6-2-6-5V10c0-3 1-4 3-4z'],
    ['paper', 'M12 35h26v6H13c-4 0-4-6-1-6z'],
    ['tint', 'M11 4h27v31H13c-3 0-5 1-6 3V9c0-3 1-5 4-5z'],
    ['dark', 'M11 4h2v31c-3 0-5 1-6 3V9c0-3 1-5 4-5z'],
    ['gold line', 'M25.500 26a7 7 0 1 0 0-14 7 7 0 0 0 0 14z'],
    ['light', dot(25.5, 19, 2.6)],
    ['shine', 'M15 6h21v1.500H15z'],
    ['gold', 'M30 35h5v11l-2.500-2.500L30 46z'],
  ],
});

/** A closed seal of wax, with a ring for each circle that it holds back. */
export const WAX_SEAL: Drawing = {
  tint: '#8f7a66',
  parts: [
    [
      'dark',
      'M24 3c4 0 6 3 10 4s7 3 8 7-1 6 0 10 1 8-2 11-6 3-9 6-7 3-10 2-6-1-9-4-6-4-7-9 1-6 1-10-1-8 3-11 5-1 8-3 4-3 7-3z',
    ],
    [
      'tint',
      'M24 6c4 0 5 3 9 4s5 3 6 6-1 5 0 8 0 6-2 8-5 3-8 5-5 3-8 2-5-1-7-3-5-4-6-7 1-5 1-9-1-6 2-9 5-1 7-2 3-3 6-3z',
    ],
    ['dark line', 'M24 35a11 11 0 1 0 0-22 11 11 0 0 0 0 22zM24 18v12M19 21l10 6M29 21l-10 6'],
    ['shine', 'M14 14c2-3 5-4 8-5-2 2-5 4-8 5z'],
  ],
};

/** What makes a god strong. */
export const SCORE_DRAWINGS: Record<keyof BookProgress, Drawing> = {
  woken: {
    tint: '#f4bd58',
    parts: [
      ['dark line', 'M4 33h40M9 40h30'],
      ['tint', 'M10 33a14 14 0 0 1 28 0z'],
      ['light', 'M16 33a8 8 0 0 1 16 0z'],
      ['tint line', 'M24 6v7M6.500 15l5 5M41.500 15l-5 5'],
    ],
  },
  dreams: {
    tint: '#8f86d8',
    parts: [
      ['dark', 'M8 44C6 22 10 5 24 5s18 17 16 39l-5-4-5 4-6-4-6 4-5-4z'],
      ['tint', 'M11 40C9 20 13 8 24 8s15 12 13 32l-3-2-4 3-6-4-6 4-4-3z'],
      ['paper', dots(4.2, [18, 22], [30, 22])],
      ['night', dots(2, [19, 23], [31, 23])],
      ['dark line', 'M20 32q4-3 8 0'],
    ],
  },
  feats: {
    tint: '#e08a5a',
    parts: [
      ['bark line', 'M11 45V4'],
      ['dark', 'M11 6c10-4 16 5 30 0v22c-14 5-20-4-30 0z'],
      ['tint', 'M11 6c8-3 13 2 21 2v21c-8-1-13-4-21-1z'],
      ['light', 'M24 11l2 5 5 .5-4 3.500 1.500 5L24 22l-4.500 3 1.500-5-4-3.500 5-.5z'],
    ],
  },
  ruins: {
    tint: '#c9b18a',
    parts: [
      ['dark', 'M3 40h42v5H3zM6 14L24 3l18 11v4H6z'],
      ['tint', 'M9 18h6v22H9zM21 18h6v22h-6zM33 24l6 3v13h-6z'],
      ['light', 'M9 18h2v22H9zM21 18h2v22h-2zM6 14L24 3l2 1.500L10 14z'],
      ['leaf', 'M30 40c0-8 4-12 10-13-1 6-3 11-10 13z'],
    ],
  },
  guilds: {
    tint: '#6f9fd8',
    parts: [
      ['dark', 'M24 3l18 5v15c0 11-7 18-18 23C13 41 6 34 6 23V8z'],
      ['tint', 'M24 7l14 4v12c0 9-5 14-14 18z'],
      ['light', 'M24 7L10 11v12c0 9 5 14 14 18z'],
      ['gold', 'M24 13l3 7h7l-5.500 5 2 7.500L24 28l-6.500 4.500 2-7.500L14 20h7z'],
    ],
  },
};

/** A gold medal with what stands for a god on it. */
const medal = (tint: string, ...symbol: Drawing['parts']): Drawing => ({
  tint,
  parts: [
    ['dark', dot(24, 24, 22)],
    ['gold line', dot(24, 24, 20.5)],
    ['night', dot(24, 24, 18)],
    ...symbol,
    ['shine', 'M11 14c4-5 9-7 15-7-6 2-10 5-13 9z'],
  ],
});

/** The emblem of each seat in the lodge. */
export const SEAT_DRAWINGS: Record<SeatId, Drawing> = {
  // A breath of wind.
  breath: medal(SEAT_COLOURS.breath, [
    'tint line',
    'M10 20h17a4.500 4.500 0 1 0-4.500-4.500M9 26h24a4.500 4.500 0 1 1-4.500 4.500M13 32h9a3.500 3.500 0 1 1-3.500 3.500',
  ]),
  // Somebody, and the shadow that walks off without them.
  shadow: medal(
    SEAT_COLOURS.shadow,
    ['tint', `${dot(31, 18, 4.2)}M24 36c0-8 2.500-12 7-12s7 4 7 12z`],
    ['light', `${dot(19, 16, 4.6)}M11 36c0-9 3-14 8-14s8 5 8 14z`],
  ),
  // An open book with a word in it.
  names: medal(
    SEAT_COLOURS.names,
    ['tint', 'M9 15c6-2 11-1.500 15 1 4-2.500 9-3 15-1v19c-6-2-11-1.500-15 1-4-2.500-9-3-15-1z'],
    [
      'paper',
      'M11 14c5-1.500 9.500-1 13 1.500V32c-4-2-8.500-2.500-13-1zM37 14c-5-1.500-9.500-1-13 1.500V32c4-2 8.500-2.500 13-1z',
    ],
    ['ink line', 'M14 19q4-.8 7 .8M14 24q4-.8 7 .8M31 18v10M31 21l4-3M31 25l-4-3'],
  ),
  // The fire in the stove.
  hearth: medal(
    SEAT_COLOURS.hearth,
    [
      'tint',
      'M24 8c9 8 12 13 10.500 20C33 34 29 37 24 37s-9-3-10.500-9c-1-5 1-8 4-11 .7 3 2 4 3.500 4 2-4 3-8 3-13z',
    ],
    ['light', 'M24 21c5 5 6 8 5 11-.8 3-3 4.500-5 4.500s-4.200-1.500-5-4.500 1-6 5-11z'],
  ),
  // Sun and rain at once.
  weather: medal(
    SEAT_COLOURS.weather,
    ['gold', dot(31, 17, 6)],
    ['tint', 'M14 28a5.500 5.500 0 0 1 1-11 8 8 0 0 1 15 1.500 4.800 4.800 0 0 1 1 9.500z'],
    ['light line', 'M16 32l-2 4M23 32l-2 5M30 32l-2 4'],
  ),
  // Stones that stand on each other.
  bones: medal(
    SEAT_COLOURS.bones,
    ['tint', 'M10 37l1-6h26l1 6zM13 17l1-5h20l1 5z'],
    ['light', 'M14 31V17h5v14zM29 31V17h5v14z'],
  ),
  // A door that stands open, with light behind it.
  doors: medal(
    SEAT_COLOURS.doors,
    ['wood', 'M14 37V18a10 10 0 0 1 20 0v19z'],
    ['light', 'M17 37V18a7 7 0 0 1 14 0v19z'],
    ['tint', 'M17 37V18c0-3 1.500-5 3.500-6L27 16v24z'],
    ['gold', dot(24.5, 27, 1.2)],
  ),
  // The moon, with two stars.
  sleep: medal(
    SEAT_COLOURS.sleep,
    ['tint', 'M29 10a14.500 14.500 0 1 0 8 21A13 13 0 0 1 29 10z'],
    [
      'gold',
      'M34 13l1.200 3 3 1.200-3 1.200L34 21.500l-1.200-3.100-3-1.200 3-1.200zM29 23l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
    ],
  ),
  // A candle in a window, for somebody who needs it.
  name: medal(
    SEAT_COLOURS.name,
    ['paper', 'M20 24h8v12h-8z'],
    [
      'tint',
      'M24 9c4 4.500 5 7 4.300 9.500C27.700 21 26 22 24 22s-3.700-1-4.300-3.500C19 16 20 13.500 24 9z',
    ],
    [
      'light',
      'M24 15c1.500 2 2 3 1.700 4.200-.3 1-1 1.500-1.700 1.500s-1.400-.5-1.700-1.500c-.3-1.200.2-2.200 1.700-4.200z',
    ],
    ['tint line', 'M13 20l-3-1.500M35 20l3-1.500M15 12l-2.500-2.500M33 12l2.500-2.500'],
    ['gold', 'M15 36h18v2.500H15z'],
  ),
};
