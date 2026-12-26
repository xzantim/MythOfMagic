import type { Tier } from './game.data';
import type { Drawing } from './picture-paint';
import { crystal, disc, leaf, petals, shag } from './picture-shapes';

/**
 * The towers that a player builds after the first one, in the order of the tiers. Each looks like
 * its note in TOWER_LINES, in upgrade-notes.data.ts. The first one is in pictures.data.ts.
 */

type Parts = Drawing['parts'];

/** A door or a window with a round top. The point is the middle of its foot. */
const arch = (x: number, y: number, wide: number, high: number): string =>
  `M${x - wide / 2} ${y}v${wide / 2 - high}a${wide / 2} ${wide / 2} 0 0 1 ${wide} 0v${high - wide / 2}z`;

const box = (x: number, y: number, wide: number, high: number): string =>
  `M${x} ${y}h${wide}v${high}h${-wide}z`;

/** The joints between the stones of a wall. */
function joints(x: number, y: number, wide: number, high: number): string {
  let lines = '';
  for (let row = 0; row * 5 < high - 1; row++) {
    if (row) lines += `M${x} ${y + row * 5}h${wide}`;
    for (let at = x + (row % 2 ? 4 : 7); at < x + wide - 1; at += 7) {
      lines += `M${at} ${y + row * 5}v${Math.min(5, high - row * 5)}`;
    }
  }
  return lines;
}

/** A straight wall of grey stone, with its left side in the light. */
const wall = (x: number, y: number, wide: number, high: number): Parts => [
  ['iron', box(x, y, wide, high)],
  ['steel', box(x, y, Math.round(wide * 0.55), high)],
  ['night hair', joints(x, y, wide, high)],
];

const door = (x: number, y: number, wide = 9, high = 11): Parts => [
  ['bark', arch(x, y, wide, high)],
  [
    'wood fine',
    `M${x} ${y}v${1 - high}M${x - wide / 4} ${y}v${3 - high}M${x + wide / 4} ${y}v${3 - high}`,
  ],
  ['gold', disc(x + wide / 4, y - high * 0.4, 0.8)],
];

/** Windows with a light in them. */
const windows = (places: [x: number, y: number][], wide = 4, high = 6): Parts => [
  ['gold', places.map(([x, y]) => arch(x, y, wide, high)).join('')],
  [
    'bark hair',
    places.map(([x, y]) => `M${x} ${y}v${-high}M${x - wide / 2} ${y - high / 2}h${wide}`).join(''),
  ],
];

/** A pointed roof. */
const roof = (x: number, y: number, wide: number, high: number): Parts => [
  ['dark', `M${x} ${y - high}L${x + wide / 2} ${y}h${-wide}z`],
  ['tint', `M${x} ${y - high}L${x + wide * 0.12} ${y}H${x - wide / 2}z`],
  [
    'light hair',
    `M${x - wide * 0.17} ${y - high * 0.66}h${wide * 0.34}M${x - wide * 0.33} ${y - high * 0.33}h${wide * 0.66}`,
  ],
  ['gold', disc(x, y - high, 1.4)],
];

/** A round roof with a point. */
const dome = (x: number, y: number, wide: number, high: number): Parts => [
  [
    'dark',
    `M${x - wide / 2} ${y}C${x - wide * 0.62} ${y - high * 0.6} ${x - 1} ${y - high * 0.7} ${x} ${y - high}c1 ${high * 0.3} ${wide * 0.62} ${high * 0.4} ${wide / 2} ${high}z`,
  ],
  [
    'tint',
    `M${x - wide / 2} ${y}C${x - wide * 0.62} ${y - high * 0.6} ${x - 1} ${y - high * 0.7} ${x} ${y - high}q${-wide * 0.1} ${high * 0.6} ${wide * 0.06} ${high}z`,
  ],
  ['gold', disc(x, y - high, 1.2)],
];

/** Small stars with four points. */
const stars = (places: [x: number, y: number, far: number][]): string =>
  places.map(([x, y, far]) => petals(x, y, 4, far, far * 0.34)).join('');

const grass: Parts = [['leaf', 'M1 44q23-3.5 46 0v3H1z']];

/** The usual round tower, without its roof. */
const tower: Parts = [
  ['iron', 'M13 18h22l3 28H10z'],
  ['steel', 'M13 18h13l-1 28H10z'],
  [
    'night hair',
    'M12.5 23h23M12 28h24M11.5 33h25M11 38h26M10.5 42h27M18 18v5M27 18v5M15 23v5M33 23v5M17 28v5M31 28v5M14 33v5M34 33v5M16 38v4M33 38v4',
  ],
  ['steel', 'M9 14h30v5H9z'],
  ['night hair', 'M9 16.5h30M15 14v5M22 14v5M29 14v5M35 14v5'],
];

const TOWERS: Parts[] = [
  // Rune spire: a rune on every stone.
  [
    ...roof(24, 15, 32, 15),
    ...tower,
    [
      'light fine',
      'M14.5 21v-2l1.5 1M20 22l2-3 1 3M30 19v3l2-2M13 27l2-3v3M19 24l2 3M26 24v3l2-2M35 24l-1 3M13.5 29l1 3 1.5-2M32.5 29v3l2-1M13 34l2 3M36 34l-2 3M12.5 39l1.5 2M35 39v2',
    ],
    ['light fine', 'M19.5 37V26M19.5 31l5-4M19.5 29l5 5M28 26v11M28 26l3.5 3-3.5 3'],
    ...door(24, 46, 8, 7),
  ],
  // Moon tower: the silver bowl on the roof, under the moon.
  [
    ['haze', disc(24, 6, 14)],
    ['light', 'M25-2a5.5 5.5 0 1 0 5.5 7.5A5 5 0 0 1 25-2z'],
    ...tower,
    ['iron', 'M20 14h8l-1.5-3h-5z'],
    ['steel', 'M8 8h32q-3 5.5-16 5.5T8 8z'],
    ['light', disc(24, 8, 16, 2)],
    ['tint', disc(24, 8.2, 12, 1.2)],
    ...windows([[24, 32]], 7, 9),
    ...door(24, 46),
  ],
  // Star observatory: the roof slides open at night.
  [
    ['dark', 'M9 15a15 14 0 0 1 30 0z'],
    ['tint', 'M9 15A15 14 0 0 1 24 1v14z'],
    ['night', 'M21 1.5q3-1 6 0V15h-6z'],
    ['gold', 'M22 14l8-13 4 2.5L26 15z'],
    ['light', 'M29.5 0.5l5 3-1 1.5-5-3z'],
    [
      'light',
      stars([
        [42, 4, 3.5],
        [6, 5, 3],
        [38, 10, 1.8],
      ]),
    ],
    ...tower,
    ...windows([[24, 32]], 7, 9),
    ...door(24, 46),
  ],
  // Crystal spire.
  [
    ['haze', disc(24, 24, 23)],
    ...crystal(38, 45, 9, 27, 3),
    ...crystal(10, 45, 9, 23, -3),
    ...crystal(24, 46, 17, 45),
    ...windows(
      [
        [24, 24],
        [24, 33],
      ],
      3.5,
      6,
    ),
    ...door(24, 46, 8, 9),
    ...grass,
  ],
  // Sun sanctum: a tower full of mirrors.
  [
    ['haze', disc(24, 9, 14)],
    ['gold', petals(24, 8, 10, 8.5, 1.6)],
    ['gold', disc(24, 8, 4.5)],
    ...tower,
    ['gold', 'M13.5 20h8v11h-8zM26.5 20h8v11h-8zM12.5 33h6v9h-6zM29.5 33h6v9h-6z'],
    ['light', 'M14.5 21h6v9h-6zM27.5 21h6v9h-6zM13.5 34h4v7h-4zM30.5 34h4v7h-4z'],
    ['shine', 'M15 29l5-7v3l-3 4zM28 29l5-7v3l-3 4z'],
    ...door(24, 46, 8, 10),
  ],
  // Astral citadel: the upper floors aren't in this world.
  [
    ['haze', disc(24, 12, 20)],
    ['night', 'M24 0l12 12h-2l1 14H13l1-14h-2z'],
    ['tint fine', 'M24 0l12 12H12zM14 12l-1 14M34 12l1 14M20 24v-6a4 4 0 0 1 8 0v6z'],
    [
      'light',
      stars([
        [24, 7, 3],
        [18, 16, 2],
        [31, 17, 2.5],
        [16, 22, 1.6],
        [30, 23, 1.6],
        [6, 8, 2.5],
        [42, 14, 2.5],
      ]),
    ],
    ['iron', 'M13 27l4-2 3 2 4-3 4 3 3-2 4 2 3 19H10z'],
    ['steel', 'M13 27l4-2 3 2 4-3 1 22H10z'],
    ['night hair', 'M12.5 31h23M12 36h24M11 41h26M18 27v4M28 27v4M16 31v5M32 31v5M14 36v5M34 36v5'],
    ...door(24, 46),
  ],
  // Void citadel: a gap in the stars.
  [
    ['haze', disc(24, 22, 23)],
    [
      'light',
      stars([
        [5, 6, 3],
        [43, 9, 3.5],
        [4, 24, 2],
        [45, 27, 2.2],
        [13, 3, 1.6],
        [36, 3, 2],
        [3, 37, 1.6],
        [41, 20, 1.5],
      ]),
    ],
    ['tint', 'M23 0l7 10v6h5v-4l3-5 3.5 5v34H6V12l3.5-5 3 5v4h4v-6z'],
    ['night', 'M23 2.5l5.5 8v7h8v-5l1.5-3 2 3v32H7.5v-32l2-3 1.5 3v5h7v-7z'],
    [
      'light',
      stars([
        [23, 14, 1.4],
        [14, 26, 1.2],
        [33, 24, 1.2],
        [27, 32, 1],
      ]),
    ],
    ['tint fine', arch(23.5, 45, 8, 10)],
  ],
  // Gloaming keep: the windows light up one after another.
  [
    ...wall(8, 14, 32, 32),
    ['steel', 'M6 14V7h5v3h4V7h5v3h8V7h5v3h4V7h5v7z'],
    ['dark', 'M8 15.5h32v1.5H8z'],
    ['tint', 'M22 7V0l8 2.5L23.5 5v2z'],
    ...windows(
      [
        [14, 25],
        [21, 25],
        [27, 25],
        [14, 35],
        [34, 35],
      ],
      4.5,
      6.5,
    ),
    ['night', arch(34, 25, 4.5, 6.5)],
    ...door(24, 46, 9, 10),
  ],
  // Celestial palace: ninety rooms, and wisps in most of them.
  [
    ...dome(8, 22, 12, 12),
    ...dome(40, 22, 12, 12),
    ...dome(24, 14, 19, 14),
    ...wall(2, 22, 12, 24),
    ...wall(34, 22, 12, 24),
    ...wall(14, 14, 20, 32),
    ...windows(
      [
        [8, 30],
        [40, 30],
        [19, 22],
        [24, 22],
        [29, 22],
        [8, 40],
        [40, 40],
        [19, 31],
        [24, 31],
        [29, 31],
      ],
      3,
      5,
    ),
    ...door(24, 46, 8, 10),
    [
      'light',
      stars([
        [4, 5, 2.5],
        [44, 5, 2.5],
      ]),
    ],
  ],
  // Dusk spire: it stores the last light of the day.
  [
    ['haze', disc(24, 30, 23)],
    ['gold', 'M6 40a18 18 0 0 1 36 0z'],
    ['gold fine', 'M3 30l4 2M45 30l-4 2M9 21l3 3M39 21l-3 3'],
    ...roof(24, 17, 18, 17),
    ['iron', 'M17 17h14l3 29H14z'],
    ['steel', 'M17 17h8v29H14z'],
    [
      'night hair',
      'M16.5 22h15M16 27h16M15.5 32h17M15 37h18M14.5 41h19M22 17v5M27 22v5M20 27v5M28 32v5',
    ],
    ...windows(
      [
        [24, 27],
        [24, 35],
      ],
      4,
      6,
    ),
    ...door(24, 46, 7, 8),
    ...grass,
  ],
  // Dream palace: it's different every morning.
  [
    ['haze', disc(24, 22, 23)],
    ...dome(10, 24, 13, 15),
    ...dome(38, 20, 13, 15),
    ...dome(24, 15, 18, 15),
    ...wall(5, 24, 10, 18),
    ...wall(33, 20, 10, 22),
    ...wall(16, 15, 16, 28),
    [
      'tint fine',
      'M20 26c0-5 8-5 8 0s-6 4-5 0 3-1 2 0M8 32c0-3 5-3 5 0s-4 2-3 0M36 30c0-3 5-3 5 0s-4 2-3 0',
    ],
    ...door(24, 42, 8, 10),
    [
      'paper',
      disc(8, 43, 7, 4) + disc(18, 45, 8, 3.5) + disc(30, 45, 8, 3.5) + disc(41, 43, 6.5, 4),
    ],
  ],
  // Hall of echoes.
  [
    ['tint', 'M3 20L24 6l21 14z'],
    ['dark', 'M24 6l21 14H27z'],
    ['light fine', disc(24, 15.5, 1.5) + 'M20 17.5a4.5 4.5 0 0 1 8 0M16.5 18a8 8 0 0 1 15 0'],
    ['night', 'M6 22h36v20H6z'],
    [
      'light fine',
      'M24 36a4 4 0 0 1 0-8 4 4 0 0 1 0 8zM24 39.5a7.5 7.5 0 0 1 0-15M24 24.5a7.5 7.5 0 0 1 0 15',
    ],
    ['steel', 'M4 20h40v3H4zM6 23h5v19H6zM13.5 23h4v19h-4zM30.5 23h4v19h-4zM37 23h5v19h-5z'],
    ['night hair', 'M8.5 24v17M15.5 24v17M32.5 24v17M39.5 24v17'],
    ['iron', 'M3 42h42v2H3zM1 44h46v3H1z'],
  ],
  // Riddle tower: the door asks the questions.
  [
    ...roof(24, 15, 32, 15),
    ...tower,
    ['bark', arch(24, 46, 18, 25)],
    ['wood', arch(24, 46, 15, 23)],
    ['bark hair', 'M20 45V25M24 45V24M28 45V25'],
    ['paper', disc(20, 30, 2.8, 2.2) + disc(28, 30, 2.8, 2.2)],
    ['night', disc(20.5, 30.2, 1.2) + disc(28.5, 30.2, 1.2)],
    ['bark fine', 'M17 27q3-2.5 6-0.5M25 26q3-1.5 6 0.5'],
    ['gold line', 'M20.5 36a3.7 3.7 0 1 0 7 0'],
    ['night', 'M22.5 44q1.5-1.5 3 0v2h-3z'],
  ],
  // Tower of the myth: a floor for every maker, and the newest at the top.
  [
    ['iron', box(7, 38, 34, 8) + box(13, 22, 22, 8)],
    ['steel', box(10, 30, 28, 8) + box(16, 14, 16, 8)],
    ['tint', box(18, 7, 12, 7)],
    [
      'night hair',
      joints(7, 38, 34, 8) + joints(10, 30, 28, 8) + joints(13, 22, 22, 8) + joints(16, 14, 16, 8),
    ],
    ['gold', 'M6 37h36v1.5H6zM9 29h30v1.5H9zM12 21h24v1.5H12zM15 13h18v1.5H15z'],
    ['wood', 'M16 7l8-5 8 5z'],
    ['bark fine', 'M24 2v-2'],
    ...windows(
      [
        [24, 13],
        [20, 20],
        [28, 20],
        [18, 28],
        [24, 28],
        [30, 28],
        [15, 36.5],
        [24, 36.5],
        [33, 36.5],
        [13, 45],
        [35, 45],
      ],
      3,
      4.5,
    ),
    ...door(24, 46, 7, 7),
  ],
  // Ink library: books on every floor, and a pen on the roof.
  [
    ['paper', leaf(27, 9, 13, 3.5, 32)],
    ['bark fine', 'M25 13L33-1'],
    ['dark', 'M15 14V9q0-2 3-2h2V5h8v2h2q3 0 3 2v5z'],
    ['tint', 'M16.5 13V9.5q0-1.5 2-1.5H29q1.5 0 1.5 1.5V13z'],
    ...tower,
    ['night', 'M14 20h20l1.5 16h-23z'],
    ['wood', 'M13 27.3h22v1.5H13zM12.5 35.5h23V37h-23z'],
    [
      'tint',
      box(15, 21.5, 2.5, 6) +
        box(21, 22, 2, 5.5) +
        box(28, 21, 3, 6.5) +
        box(16, 30, 3, 5.5) +
        box(24, 29.5, 2.5, 6) +
        box(30, 30.5, 2.5, 5),
    ],
    [
      'gold',
      box(17.5, 21, 2.5, 6.5) +
        box(25.5, 21.5, 2, 6) +
        box(21, 30, 2.5, 5.5) +
        box(33, 30, 1.8, 5.5),
    ],
    [
      'paper',
      box(23, 21.5, 2, 6) + box(31, 22, 2, 5.5) + box(13.8, 30, 2, 5.5) + box(27, 30.5, 2.5, 5),
    ],
    ...door(24, 46, 8, 8),
  ],
  // Hall of pages: an open book, with walls of paper.
  [
    ['dark', 'M2 9l22 5 22-5v34l-22 4-22-4z'],
    ['paper', 'M4 7q12-2 20 5v32q-8-5-20-4z'],
    ['paper', 'M44 7q-12-2-20 5v32q8-5 20-4z'],
    ['bark hair', 'M24 12v32'],
    [
      'ink fine',
      'M7.5 13q5-1 8 1M7.5 17q7-1 12 1.5M7.5 21q6-1 10 1M40.5 13q-5-1-8 1M40.5 17q-7-1-12 1.5M40.5 21q-6-1-10 1M7.5 35q4-0.5 7 0.5M40.5 35q-4-0.5-7 0.5',
    ],
    ...windows(
      [
        [11, 31],
        [37, 31],
      ],
      4,
      6,
    ),
    ...door(24, 46, 10, 14),
    ['tint', 'M30 9v11l2-1.5 2 2V8.2z'],
  ],
  // Hushed spire: nobody talks here, and the shutters are closed.
  [
    ['haze', disc(24, 18, 20)],
    ...roof(24, 18, 16, 18),
    ['steel', 'M18 18h12l2 28H16z'],
    ['light', 'M18 18h5l-1 28h-6z'],
    ['night hair', 'M17.7 24h12.6M17.3 30h13.4M17 36h14M16.5 41h15M24 18v6M21 24v6M27 30v6'],
    ['bark', arch(24, 29, 5, 8)],
    ['wood hair', 'M24 29v-8M22 24h4M22 26.5h4'],
    ...door(24, 46, 7, 8),
    ['paper', disc(8, 44, 8, 3) + disc(40, 44, 8, 3) + disc(16, 46, 8, 2.5) + disc(32, 46, 8, 2.5)],
  ],
  // Drifting keep: it's tied to a tree.
  [
    ...roof(18, 9, 11, 9),
    ...wall(9, 13, 24, 13),
    ['steel', 'M7 13V8h4v2h3V8h4v2h4V8h4v2h3V8h5v5z'],
    ...windows(
      [
        [15, 21],
        [27, 21],
      ],
      3.5,
      5,
    ),
    ...door(21, 26, 6, 8),
    ['leaf', 'M4 26q17-3 34 0l-2 3H6z'],
    ['iron', 'M6 28h30l-6 6-4-1-4 6-5-5-4 1z'],
    ['steel', 'M6 28h12l-1 6-4 1z'],
    ['paper fine', 'M33 28q9 3 9 14'],
    ['bark line', 'M42 46v-8'],
    ['leaf', shag(42, 35, 5, 4, 14, 1.5, 3)],
    ['paper', disc(9, 42, 7, 2.5) + disc(22, 44, 9, 2.5)],
  ],
  // Veiled tower: hard to see.
  [
    ['haze', disc(24, 24, 24)],
    ['light faint', 'M24 0l17 15h-2v4h-4l3 27H10l3-27H9v-4H7z'],
    [
      'tint fine',
      'M24 0l17 15H7zM9 15h30v4H9zM13 19l-3 27M35 19l3 27M18.5 46v-6a5.5 5.5 0 0 1 11 0v6M21 32v-5a3.5 3.5 0 0 1 7 0v5z',
    ],
    ['light', disc(24.5, 28, 1.5)],
    ['paper faint', 'M2 20q12-5 22 0t22-1M1 31q12-5 23 0t23-2M3 42q12-4 22 0t21-2', 3],
  ],
  // Palace of the dawn: the first place that the sun reaches.
  [
    ['haze', disc(24, 16, 22)],
    ['gold', petals(24, 18, 14, 18, 1.8)],
    ['gold', disc(24, 18, 11)],
    ...dome(24, 20, 15, 12),
    ...roof(7, 25, 11, 10),
    ...roof(41, 25, 11, 10),
    ...wall(3, 25, 8, 20),
    ...wall(37, 25, 8, 20),
    ...wall(11, 20, 26, 25),
    ...windows(
      [
        [7, 34],
        [41, 34],
        [17, 31],
        [24, 31],
        [31, 31],
      ],
      4,
      7,
    ),
    ...door(24, 45, 8, 9),
    ...grass,
  ],
  // Crowned citadel: the roof is a crown.
  [
    ['haze', disc(24, 8, 15)],
    ...tower,
    ['dark', 'M8 3l7 5 9-8 9 8 7-5-3 12H11z'],
    ['tint', 'M8 3l7 5 9-8v15H11z'],
    ['tint', 'M10 12h28v4H10z'],
    ['light', disc(8, 3, 1.8) + disc(24, 0.5, 2) + disc(40, 3, 1.8)],
    ['ink', disc(17, 14, 1.4) + disc(24, 14, 1.6) + disc(31, 14, 1.4)],
    ...windows([[24, 32]], 7, 9),
    ...door(24, 46),
  ],
  // Dawn observatory: one big window, turned to the sunrise.
  [
    ['haze', disc(38, 37, 10)],
    ['gold', petals(39, 37, 12, 8.5, 1.3)],
    ['gold', disc(39, 37, 5)],
    ['dark', 'M9 15a15 14 0 0 1 30 0z'],
    ['tint', 'M9 15A15 14 0 0 1 24 1v14z'],
    ['light hair', 'M16 3.5q-4 5-4 11M32 3.5q4 5 4 11M24 1v14'],
    ...tower,
    ['gold', disc(26, 28, 8)],
    ['light', disc(26, 28, 6.5)],
    ['gold fine', 'M26 21.5v13M19.5 28h13'],
    ...door(20, 46, 7, 8),
    ...grass,
  ],
  // Waking tower: every lamp is on.
  [
    ['haze', disc(24, 26, 24)],
    ...roof(24, 15, 32, 15),
    ...tower,
    ...windows(
      [
        [17, 26],
        [24, 26],
        [31, 26],
        [16, 35],
        [24, 35],
        [32, 35],
      ],
      4.5,
      6,
    ),
    ...door(24, 46, 8, 9),
    ['iron line', 'M4 46V34M44 46V34'],
    ['light', disc(4, 32, 2.6) + disc(44, 32, 2.6)],
  ],
  // Worldroot tower: it was planted, and it's still growing.
  [
    ['tint', shag(24, 10, 20, 9, 34, 2.5, 4)],
    ['dark', shag(15, 13, 10, 5, 20, 2, 6) + shag(34, 13, 10, 5, 20, 2, 7)],
    ['tint', shag(24, 9, 11, 6, 22, 2, 8)],
    [
      'bark',
      'M16 15q8 3 16 0c-1 9 0 17 3 21 3 3 7 4 11 9-5-2-8-2-11-1l1 3-6-3-6 4-6-4-6 3 1-3c-3-1-6-1-11 1 4-5 8-6 11-9 3-4 4-12 3-21z',
    ],
    ['wood', 'M18 17q3 1.5 6 1.5v26l-6-2-6 2 1-3-7 1c5-6 8-4 10-10s3-10 2-15.5z'],
    ['bark fine', 'M20 20q1 8-2 15M29 20q0 9 3 16'],
    ...windows([[24, 28]], 6, 8),
    ...door(24, 43, 7, 9),
  ],
  // Tower of true names: your own appears over the door.
  [
    ...roof(24, 15, 32, 15),
    ...tower,
    ...windows([[24, 28]], 5, 7),
    ['gold', 'M11 30h26v7H11z'],
    ['paper', 'M12.5 31.3h23v4.5h-23z'],
    ['ink fine', 'M15 35c1-4 2.5-4 2 0s2-3 3-1 1.5-2 2.5 0 2-3.5 3 0 2-2 3-0.5 2 0 4-1'],
    ...door(24, 47, 8, 9),
  ],
  // Morrow tower: it will be finished tomorrow.
  [
    ['tint fine', 'M24 0l17 14H7zM12 14v10M36 14v10'],
    ['iron', 'M13 25h4v-3h4v3h5v-5h4v4h5l3 22H10z'],
    ['steel', 'M13 25h4v-3h4v3h4v21H10z'],
    ['night hair', 'M12.5 29h23M12 34h24M11 39h26M18 25v4M28 25v4M15 29v5M32 29v5M14 34v5M34 34v5'],
    [
      'wood',
      'M4 10h2.5v36H4zM41.5 10H44v36h-2.5zM2 22h11v2H2zM35 22h11v2H35zM2 34h9v2H2zM37 34h9v2h-9z',
    ],
    ['bark fine', 'M5 34l6-10M43 34l-6-10M5 46l5-10M43 46l-5-10'],
    ['wood', 'M22 6h2v14h-2zM22 6h14v2H22z'],
    ['bark fine', 'M34.5 8v5'],
    ['steel', 'M31.5 13h6v4h-6z'],
    ...door(24, 46, 8, 10),
  ],
];

export const TOWER_DRAWINGS = Object.fromEntries(
  TOWERS.map((parts, index) => [`tower${index + 2}`, parts]),
) as Record<`tower${Exclude<Tier, 1>}`, Parts>;
