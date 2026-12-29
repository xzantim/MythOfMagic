import type { Drawing } from './picture-paint';
import { disc, hairs, leaf, petals } from './picture-shapes';

/** What the monsters on the Long Stair leave behind when nobody washes it off. */
export const LAMPBLACK_DRAWING: Drawing = {
  tint: '#3b4460',
  finish: 'stone',
  parts: [
    ['dark', disc(24, 42, 18, 3.5)],
    ['tint', 'M6 41q3-9 9-11 2-9 9-10 6 1 9 9 7 3 9 12-9 4-18 4T6 41z'],
    ['light fine', 'M17 30q3-7 7-8M10 39q2-5 6-7'],
    ['gold', disc(29, 33, 1) + disc(19, 37, 0.9) + disc(34, 39, 0.8)],
    ['haze', 'M24 18q-6-5-1-9t0-8q7 4 3 9t-2 8z'],
  ],
};

/** Small round things in a row: rivets, pearls and drops of wax. */
const beads = (size: number, ...points: [number, number][]): string =>
  points.map(([x, y]) => disc(x, y, size)).join('');

/** The trophies, by the floor where the first of each comes from. */
export const TROPHY_DRAWINGS: Record<number, Drawing> = {
  // One link, as tall as a loaf, with moss on it and the water still dripping off.
  10: {
    tint: '#8b9fb8',
    finish: 'metal',
    isLarge: true,
    parts: [
      ['shard faint', disc(24, 44, 20, 3.4)],
      ['light fine', 'M9 44.500q15 4 30 0M15 42.500q9-2 18 0'],
      [
        'tint',
        'M24 2c10 0 16 7 16 16v11c0 9-6 16-16 16S8 38 8 29V18C8 9 14 2 24 2zm0 9c-5 0-7.5 3-7.5 7.500v10c0 4.5 2.5 7.5 7.5 7.500s7.5-3 7.5-7.500v-10C31.5 14 29 11 24 11z',
      ],
      ['gold', 'M7 19.500h10.500v8.500H7zM30.5 19.500H41v8.500H30.500z'],
      ['gold-dark cut', 'M9 22h6.500M9 25.500h6.500M32.5 22H39M32.5 25.500H39', 0.9],
      ['light fine', 'M11 17.500Q11 5.5 23 4.500M33.5 31q-1 7-8 8.5'],
      ['clay faint', disc(34, 11, 3, 4) + disc(14, 35, 3.5, 3) + disc(27, 41, 4, 2)],
      ['grass', disc(12, 37.5, 3.2, 2.2) + disc(15.5, 40.5, 3, 2) + disc(10.5, 34, 1.7, 1.5)],
      ['grass', disc(36, 9, 2.2, 1.5) + disc(33, 6.5, 1.9, 1.3)],
      ['shard', 'M24 11.500q2.6 4 0 5.6-2.6-1.6 0-5.600zM31 45.200q1.5 1.7 0 2.6-1.5-.9 0-2.600z'],
      ['shine', disc(13.5, 11, 1.6, 2.6)],
    ],
  },
  // It hangs on a stand of its own, so that nobody blows it by accident.
  20: {
    tint: '#eab54a',
    finish: 'metal',
    isLarge: true,
    parts: [
      ['wood-dark', disc(24, 44, 17, 3.5)],
      ['wood', 'M9 41h30l2 4H7z'],
      ['weave', 'M35 15Q47 13 44 5T31 3Q21 6 28 13', 2.2],
      ['weave-dark', 'M44 5q3 6-1 10', 1.5],
      ['dye', 'M40.5 14l5 1-2 7-2-2.5-2.5 1.800z'],
      ['tint', 'M4 16.500h28.500a12.5 12.5 0 1 1-12.5 12.500v-3.500H4z'],
      ['soot', 'M16.5 16.500h6.500v5.500h-6.500z'],
      ['dark', disc(32.5, 29, 7.5)],
      ['light', disc(32.5, 29, 5.6)],
      ['tint', petals(32.5, 29, 5, 5, 1.7)],
      ['ruby', disc(32.5, 29, 1.6)],
      ['dark fine', 'M6 19.500h9M6 22.500h9M25 19q12-1 17 8'],
      ['gold-dark cut', 'M23.5 25q1-4 5-6M41.5 33q-2 5-7 6', 0.7],
      ['tint', 'M30.5 9.500h5.500v7.500h-5.500zM31 6a2.5 2.5 0 1 1 4.5 2.5'],
      ['shine', 'M5.5 17.600h10v1.300h-10zM24 17.600h8q-4 .6-8 1.300z'],
    ],
  },
  // The bow is a small rose window, because a key to nothing has time to be pretty.
  30: {
    tint: '#d9a851',
    finish: 'metal',
    isLarge: true,
    parts: [
      ['weave-dark', 'M4 41q20-7 40 0l-1 5.500q-19 2.5-38 0z'],
      ['weave', 'M6 39.500q18-6 36 0l-1 4.500q-17 2-34 0z'],
      ['gold fine', 'M8 42.500q16 2 32 0'],
      ['tint', 'M21.5 21h5v23h-5zM26 31h9.500v4H33v2.500h3V42H26z'],
      ['dark', disc(24, 11.5, 11)],
      ['tint', petals(24, 11.5, 6, 11.5, 3.6)],
      ['soot', petals(24, 11.5, 6, 7.5, 1.7, 30)],
      ['ruby', petals(24, 11.5, 6, 5.5, 1, 30)],
      ['gold', disc(24, 11.5, 3.2)],
      ['crystal', disc(24, 11.5, 2)],
      ['tint', 'M19 20h10v3.200H19zM20 25h8v2h-8z'],
      ['dark fine', 'M19.5 21.600h9M22.8 29v14M28 33h6M28 39.500h6'],
      ['gold', beads(1.3, [24, 0.6], [14.4, 6], [33.6, 6], [14.4, 17], [33.6, 17])],
      ['shine', 'M22.3 28h.9v14h-.9z' + disc(20, 6.5, 1.3)],
    ],
  },
  // The view in it is the gallery at night, with one lamp lit.
  40: {
    tint: '#dba84a',
    finish: 'metal',
    isLarge: true,
    parts: [
      ['dark', 'M4 5h40v41H4z'],
      ['tint', 'M3 3h40v41H3z'],
      ['gold-dark', 'M8 8h30v31H8z'],
      ['tint', 'M9.5 9.500h27v28h-27z'],
      ['plan', 'M12 12h22v23H12z'],
      ['dusk', 'M12 28q5-6 9-3 4-6 13-2v12H12z'],
      ['soot', 'M12 32q8-4 13-1 5-3 9-1v5H12z'],
      ['light', disc(28.5, 17, 3)],
      ['light', beads(0.5, [15, 15], [19, 18.5], [22, 14], [32, 23], [16.5, 22])],
      ['amber', 'M18 27.500h2.500v3.500H18z'],
      ['tint', petals(3.5, 3.5, 8, 5, 1.6) + petals(42.5, 3.5, 8, 5, 1.6)],
      ['tint', petals(3.5, 43.5, 8, 5, 1.6) + petals(42.5, 43.5, 8, 5, 1.6)],
      ['ruby', beads(1.5, [3.5, 3.5], [42.5, 3.5], [3.5, 43.5], [42.5, 43.5])],
      [
        'tint',
        leaf(23, 4.5, 9, 2.3, -78) +
          leaf(23, 4.5, 9, 2.3, 78) +
          leaf(23, 42.5, 9, 2.3, -102) +
          leaf(23, 42.5, 9, 2.3, 102),
      ],
      ['gold', beads(2.1, [23, 4.5], [23, 42.5], [5.5, 23.5], [40.5, 23.5])],
      ['glint', 'M12 12h8L12 24zM22 12h3L12 31v-4z'],
    ],
  },
  // The runes that she wrote last are still warm on the slate.
  50: {
    tint: '#f1efe6',
    finish: 'stone',
    isLarge: true,
    parts: [
      ['wood-dark', 'M1 32.500q22-9 46-1.500l-3.5 14.500q-20 4-39.5 0z'],
      ['stone-dark', 'M3.5 33.500q20-7.5 41-1.500l-3 11.500q-18 3.5-35.5 0z'],
      ['shard', 'M9 41l3.5-6 3 4.500M20 42v-6l4 3.500v-5M29 40.500l2-5M34 40q4-6 7-1.5', 1.3],
      ['gold', 'M14 30.500h12.500l-1 3h-12z'],
      ['tint', 'M12.5 30L27 4.500l10.5 6L23 36q-7 1.5-10.5-6z'],
      ['light', 'M27 4.500q7.5-.5 10.5 6-7.5 1-10.5-6z'],
      ['weave', 'M17.5 21.500l10.5 6-2.5 4.4-10.5-6z'],
      ['gold fine', 'M18 22.500l9.5 5.400M15.5 26.500l9.5 5.4'],
      ['iron fine', 'M24 14l4-7M27.5 18.500l5-9M30 20l2-3.5'],
      ['tint', beads(0.9, [8, 31.5], [6, 36], [33, 32.5], [37, 34.5], [29.5, 34])],
      ['light', beads(0.7, [38, 5], [41, 9], [35, 2], [42.5, 3.5])],
      ['shine', 'M15.5 28.500L27.5 7.500l1.5.900L17 29.500z'],
    ],
  },
  // It never quite falls. There is a small sea in it, and the weather changes.
  60: {
    tint: '#4fb0e6',
    finish: 'glass',
    isLarge: true,
    parts: [
      ['haze', disc(24, 21, 23)],
      ['gold-dark', disc(24, 43.5, 15, 3)],
      ['gold', 'M12 39.500h24l2 4H10z'],
      ['gold', 'M15 40q-6-6-4-15M33 40q6-6 4-15', 1.9],
      ['gold', beads(1.9, [11, 24], [37, 24])],
      ['tint', 'M24 0c1 9 14 15 14 26 0 8-6 13.5-14 13.500S10 34 10 26C10 15 23 9 24 0z'],
      ['plan', 'M11 28q6-3.5 13 0t13.5-1q-1 11-13.5 11.500Q12 38 11 28z'],
      ['plan-line', 'M13 30.500q5-2.5 10 0t11-.5M15 34q4-2 8 0t8-.5', 0.8],
      ['paper', 'M22 20.500v7h6.500zM20.8 22.500v5h-3.600z'],
      ['wood', 'M16.5 28h13l-2.5 3.200h-8z'],
      ['light', 'M17 15.500q-4.5 5.5-4 10.5.3 2 1.5 3-1.5-7.5 2.5-13.500z'],
      ['shine', disc(31, 20, 1.5, 2.4) + disc(28.8, 14.5, 0.9) + disc(20.5, 12, 0.8, 1.6)],
    ],
  },
  // Plaited straw with a red ribbon. The star is the straw that he kept for best.
  70: {
    tint: '#e6bf5e',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['dye-dark', 'M11 0h11l6 20-8.5 4zM37 0H26l-6 20 8.5 4z'],
      ['dye', 'M13 0h7l5 19-4.5 2.500zM35 0h-7l-5 19 4.5 2.500z'],
      ['gold', 'M10.5 0h27v3.500h-27z'],
      ['wood-dark', disc(24.5, 32, 15.5)],
      ['tint', petals(24, 31.5, 24, 16, 1.8)],
      ['wood', disc(24, 31.5, 12)],
      ['tint fine', hairs(24, 31.5, 12, 12, 4, 7, 40)],
      ['tint', disc(24, 31.5, 10.5)],
      ['linen-dark cut', 'M15 27q9-4.5 18 0M14 31.500q10-4.5 20 0M15 36q9-4.5 18 0', 0.7],
      ['weave', beads(1.3, [24, 20.5], [34.5, 28], [30.5, 40.5], [17.5, 40.5], [13.5, 28])],
      ['gold', 'M24 22l3 6.4 7 .9-5.2 4.8 1.3 6.9-6.1-3.4-6.1 3.4 1.3-6.9-5.2-4.8 7-.9z'],
      ['light', 'M24 22l3 6.400L24 32zM14 29.300l7-.9L24 32zM17.9 41l1.3-6.900L24 32z'],
      ['ruby', disc(24, 32, 1.7)],
    ],
  },
  // It lives on a cushion of moss, behind good thick glass.
  80: {
    tint: '#86cfc2',
    finish: 'glass',
    isLarge: true,
    parts: [
      ['haze', disc(24, 28, 20)],
      ['dark', disc(24, 45, 16, 2.5)],
      ['tint', 'M11 12h26q5 5 5 12v14q0 8-8 8H14q-8 0-8-8V24q0-7 5-12z'],
      ['grass', 'M8 38q4-5 9-3 6-3.5 13 0 6-2 10 3v2q0 4.5-6 4.500H14q-6 0-6-4.500z'],
      ['paper', 'M17 23q7-6 14 0 2 6.5-1.5 12.500L27.5 41 24 34.5 20.5 41l-2-5.500Q15 29.5 17 23z'],
      ['light', 'M19 23.500q3-3 5.5-2.5-4 2.5-4 9-2.5-3-1.5-6.500z'],
      ['paper-dark cut', 'M24 24.500v6.500M20.5 25.500q1 3 .5 5.5', 0.6],
      ['amber', disc(28, 26, 1.5)],
      ['wood-dark', 'M9.5 8h29v5h-29z'],
      [
        'weave',
        'M10 2.500h28l3.5 10.500q-3-2-5 .5-2.5-2.5-5 0-2.5-2.5-5 0-2.5-2.5-5 0-2.5-2.5-5 0-2.5-2.5-5 0-2-2.5-5-.5z',
      ],
      ['gold', 'M9 9.500q15 3 30 0', 1.5],
      ['paper', 'M35 10l6 5-4 5.5-5-5z'],
      ['ink fine', 'M35.5 13.500l2.5 2.500M34.5 15l2 2'],
      ['glint', 'M9.5 22q-2 9 0 18l3 2q-2-11 0-21z'],
      ['shine', 'M36.5 22.500h1.700v7h-1.700zM36.5 32h1.700v2.500h-1.700z'],
    ],
  },
  // Marble, with gold where it was mended once. The tag is brass, and well polished by a nose.
  90: {
    tint: '#e3e7ee',
    finish: 'stone',
    isLarge: true,
    parts: [
      ['weave-dark', 'M1 34q23-9 46 0l-2 9q-21 6-42 0z'],
      ['weave', 'M3 32.500q21-7.5 42 0l-2 7.500q-19 5-38 0z'],
      ['dark', disc(24, 21, 21, 14.5)],
      [
        'tint',
        'M24 4c13 0 21 6.5 21 15.500S37 35 24 35 3 28.5 3 19.5 11 4 24 4zm0 8c-9 0-14 2.7-14 7s5 8 14 8 14-3.7 14-8-5-7-14-7z',
      ],
      ['gold', 'M7 11.500l4 3-1.5 3 3.5 2M40.5 11l-3 3 1.5 2.5-3 1.500M14 32l1-3.5 3-.5', 0.9],
      [
        'iron fine',
        'M19 6q-3 2-1 5M30 5.500q2 2 0 5M5.5 23q3 1 5 0M42.5 24q-3 .5-5 0M31 33.500q0-2 3-3.5',
      ],
      ['steel', beads(1.5, [9.5, 27.5], [15.5, 30.7], [32.5, 30.7], [38.5, 27.5])],
      ['steel', disc(24, 31.5, 2.8)],
      ['gold', disc(24, 39.5, 7.5)],
      ['gold-dark cut', 'M20 38h8M21 41.500h6', 0.9],
      ['light', disc(24, 35, 1.2)],
      ['shine', 'M7 16q3-7 13-9.5-9 4-11 10z'],
    ],
  },
  // Her page and yours, in a frame of light.
  100: {
    tint: '#f3e7c4',
    finish: 'soft',
    isLarge: true,
    parts: [
      ['haze', disc(24, 24, 24)],
      ['light', petals(24, 24, 16, 24, 1.5)],
      ['gold-dark', 'M8 3h32v42H8z'],
      ['gold', 'M7 2h32v42H7z'],
      ['paper-dark', 'M10.5 5.500h25v35h-25z'],
      ['tint', 'M11.5 6.500q12 1.5 23 0v33q-12-1.5-23 0z'],
      ['ink fine', 'M14.5 11h17M14.5 14.500h15M14.5 18h17M14.5 21.500h9'],
      ['weave', 'M14.5 27q4-3.5 7 0t7 0q2-1.5 3.5-.5M14.5 32q3-3 6 0t6 0', 1.1],
      ['tint', 'M37 30.500l4.5 3-9 13-4-1.5-.5-3.500z'],
      [
        'gold',
        petals(7.5, 2.5, 6, 4, 1.5) + petals(38.5, 2.5, 6, 4, 1.5) + petals(7.5, 43.5, 6, 4, 1.5),
      ],
      ['glaze', petals(17, 38.5, 9, 5, 2) + disc(17, 38.5, 3.7)],
      ['ruby', 'M17 35.800l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z'],
      ['shine', 'M12.5 8q5 .6 9 .6l-9 12z'],
    ],
  },
};

/** Two branches around a trophy that the player won with empty hands. */
const BRANCH = [8, 26, 44, 62, 80, 98, 116].flatMap((degrees) =>
  [-1, 1].map((side) => {
    const angle = ((180 - degrees) * Math.PI) / 180;
    const [x, y] = [24 + side * 19 * Math.sin(angle), 24 - 19 * Math.cos(angle)];
    const along = side * (180 - degrees) - side * 90;
    return [leaf(x, y, 7.5, 2.2, along + side * 28), leaf(x, y, 7, 2, along - side * 32)];
  }),
);
export const LAUREL_DRAWING: Drawing = {
  tint: '#6fae62',
  finish: 'soft',
  isLarge: true,
  parts: [
    ['wood', 'M24 43.500Q5 41 5 23M24 43.500Q43 41 43 23', 1],
    ['tint', BRANCH.map(([first]) => first).join('')],
    ['light', BRANCH.map(([, second]) => second).join('')],
    ['ruby', beads(1.3, [7, 33], [41, 33], [12, 39.5], [36, 39.5], [5.5, 26], [42.5, 26])],
    ['dye', 'M18.5 41.500l5.5 2 5.5-2v5l-5.5-2-5.5 2z'],
  ],
};
