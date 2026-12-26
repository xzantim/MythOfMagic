import type { Drawing } from './picture-paint';
import { disc, leaf, petals, veins } from './picture-shapes';

/** Plants that a new player doesn't have yet. The others are in pictures.data.ts. */
export const PLANT_DRAWINGS = {
  // It climbs up a post, and holds on with its tendrils.
  vine: [
    ['wood', 'M22 5h4v42h-4z'],
    ['bark hair', 'M23.5 6v40'],
    ['dark line', 'M14 46c12-2 18-8 10-13s-12-9 1-13 10-9 0-14'],
    [
      'dark',
      leaf(31, 38, 13, 5.5, 55) +
        leaf(17, 27, 13, 5.5, -62) +
        leaf(31, 17, 12, 5, 48) +
        leaf(17, 45, 10, 4, -70),
    ],
    [
      'tint',
      leaf(28, 32, 14, 6, 82) +
        leaf(16, 25, 13, 5.5, -118) +
        leaf(33, 15, 13, 5.5, 98) +
        leaf(24, 7, 14, 5.5, -48) +
        leaf(24, 40, 13, 5, -88),
    ],
    [
      'light fine',
      veins(28, 32, 14, 6, 82) +
        veins(16, 25, 13, 5.5, -118) +
        veins(33, 15, 13, 5.5, 98) +
        veins(24, 7, 14, 5.5, -48) +
        veins(24, 40, 13, 5, -88),
    ],
    [
      'tint fine',
      'M25 6c4-5 9-4 8 0s-6 2-4-1M34 25c5-1 8 2 6 4s-5-1-2-2M14 19c-5-1-8-5-5-7s5 2 2 3',
    ],
  ],

  // Petals round and round, and thorns on the stem.
  rose: [
    ['leaf line', 'M24 47c1-8-1-13 0-19'],
    ['leaf', leaf(24, 42, 17, 5.5, 62, -2) + leaf(24, 38, 16, 5.5, -62, 2)],
    ['stem fine', veins(24, 42, 17, 5.5, 62, -2) + veins(24, 38, 16, 5.5, -62, 2)],
    ['leaf', 'M24 34l4-2-4-1zM24 44l-4-1.5 4-1.5z' + petals(24, 24, 5, 14, 2.5, 180)],
    ['dark', 'M9 12c-3 9 2 19 15 20 13-1 18-11 15-20-3-4-9-3-12-1-3-3-9-3-12 0-2-2-5-1-6 1z'],
    [
      'tint',
      'M9 14c5-1 9 3 11 8s-1 9 0 10C11 30 6 23 9 14zM39 14c-5-1-9 3-11 8s1 9 0 10c9-2 14-9 11-18z',
    ],
    ['tint', 'M14 9c0-5 5-8 10-8s10 3 10 8c2 8-2 17-10 18C16 26 12 17 14 9z'],
    ['dark', 'M16 10c2-5 14-5 16 0-1 8-3 12-8 12S17 18 16 10z'],
    ['tint', 'M17 12c4 2 5-3 9-2 3 1 2 4-1 4 4 1 5-1 7-3 0 6-3 10-8 10s-7-4-7-9z'],
    [
      'light fine',
      'M19 9c2-3 8-3 10 0s-3 7-6 5 0-5 2-4M14.5 11c-1 7 3 13 9 15M33.5 11c1 7-3 13-9 15M10 16c-1 6 2 11 7 14M38 16c1 6-2 11-7 14',
    ],
  ],

  // Three wide petals above, and a lip below.
  orchid: [
    ['leaf line', 'M21 47c-1-9 6-12 4-24'],
    ['leaf', leaf(20, 46, 24, 4, -48, 5) + leaf(21, 46, 23, 4, 60, -5)],
    ['stem fine', veins(20, 46, 24, 4, -48, 5) + veins(21, 46, 23, 4, 60, -5)],
    ['dark', leaf(24, 18, 19, 5, 0) + leaf(24, 18, 19, 5, 128) + leaf(24, 18, 19, 5, -128)],
    ['tint', 'M24 18C14 4 3 7 4 16s12 9 20 2zM24 18C34 4 45 7 44 16s-12 9-20 2z'],
    [
      'light fine',
      'M22 17Q14 11 7 14M22 18q-7 0-13 2M26 17q8-6 15-3M26 18q7 0 13 2M24 15V3M29 24l7 6M19 24l-7 6',
    ],
    ['light', 'M19 18c-2 6 0 9 2 11 2 3 4 3 6 0 2-2 4-5 2-11q-5 4-10 0z'],
    ['tint', 'M21.5 21c0 4 1 6 2.5 7 1.5-1 2.5-3 2.5-7q-2.5 2-5 0z'],
    ['gold', disc(24, 17, 2.6)],
    ['night', disc(23, 24, 0.5) + disc(25, 24, 0.5) + disc(24, 26, 0.5)],
  ],

  // A flower like a cup, with rain in it.
  goblet: [
    ['leaf line', 'M24 47V28'],
    ['leaf', leaf(24, 46, 24, 4.5, -36, 4) + leaf(24, 46, 24, 4.5, 36, -4)],
    ['stem fine', veins(24, 46, 24, 4.5, -36, 4) + veins(24, 46, 24, 4.5, 36, -4)],
    ['dark', leaf(24, 28, 27, 7, -14) + leaf(24, 28, 27, 7, 14)],
    ['ink', disc(24, 14, 12, 4)],
    ['light', disc(24, 14.6, 9.5, 2.4)],
    ['tint', leaf(24, 32, 29, 7, -30, 5) + leaf(24, 32, 29, 7, 30, -5)],
    ['tint', leaf(24, 33, 20, 9.5, 0)],
    [
      'light fine',
      veins(24, 32, 27, 7, -30, 5) +
        veins(24, 32, 27, 7, 30, -5) +
        'M24 32V16M20 30q-2-5 0-11M28 30q2-5 0-11',
    ],
    ['leaf', leaf(24, 34, 9, 3, -50) + leaf(24, 34, 9, 3, 50)],
  ],
} satisfies Record<string, Drawing['parts']>;
