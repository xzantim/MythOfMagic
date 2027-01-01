import type { EndingId } from './endings.data';
import type { KeepsakeLook } from './keepsake.data';
import { BURNT_STICK, greatTree, keepsake, youngTree } from './keepsake-props';
import { starless } from './hill-props';
import { openingPainting } from './introduction.data';
import { Light, Painting, Stroke } from './painting';
import {
  LOOKS,
  Strokes,
  age,
  bottle,
  candle,
  cloud,
  dabs,
  dice,
  fade,
  fill,
  fire,
  firs,
  flat,
  glow,
  grass,
  hills,
  house,
  lay,
  lampPost,
  leaves,
  lantern,
  line,
  maker,
  mist,
  motes,
  moon,
  onPage,
  openBook,
  oval,
  person,
  put,
  rings,
  room,
  round,
  script,
  sheet,
  sky,
  smallBook,
  stars,
  stove,
  table,
  tilt,
  tree,
  unwriter,
  whisper,
  writing,
} from './painting-props';
import { dot } from './night-scene';

/*
 * An illustration for every chapter of the story, by its title. Each shows what happens in the
 * chapter: chapter-art.spec.ts checks that every chapter has one. The strokes are in the order that
 * they are painted, so what is far away comes first. Each is a function, so that the game only works
 * out the one that the player looks at.
 */

const paint = (things: Strokes[], ...lights: Light[]): Painting => ({
  strokes: flat(things),
  lights,
});
const wisp = (x: number, y: number, size = 20): Light => ({ x, y, size });

/** A clear night over the hills, which many chapters start from. */
const night = (seed: number, moonAt: [number, number] | null = [62, 34]): Strokes[] => [
  sky('#0b1430', '#4a5f9e'),
  glow('#ffb98a', 160, 118, 220, 0.4, 46),
  stars(46, seed),
  moonAt ? moon(moonAt[0], moonAt[1], 11) : [],
  hills(88, 16, seed, '#4a5488', '#6d6c9c'),
  mist(108, '#ffd9c0', 0.3),
  hills(102, 11, seed + 3, '#2c3a62', '#42507c'),
];

/** Grass on a round roof of turf, by the middle of its foot, with a few flowers in it. */
const turf = (x: number, y: number, wide: number, high: number, seed: number): Strokes[] => {
  const at = (a: number, b: number): [number, number, number] => {
    const angle = Math.PI * a;
    const out = 0.25 + 0.7 * Math.sqrt(b);
    return [
      x - Math.cos(angle) * wide * out,
      y - Math.sin(angle) * high * out,
      -90 + (a - 0.5) * 120,
    ];
  };
  const blades = (colour: string, opacity: number, count: number, n: number) =>
    dabs(colour, opacity, count, seed + n, (a, b) => {
      const [atX, atY, lean] = at(a, b);
      return [atX, atY, 5 + b * 4, 0.7, lean, 0.6];
    });
  return [
    blades('#12281e', 0.4, 170, 1),
    blades('#a8d88c', 0.3, 130, 2),
    blades('#dcf0b0', 0.28, 60, 3),
    dabs('#fff3d6', 0.8, 14, seed + 4, (a, b) => [at(a, b)[0], at(a, b)[1], 1.5, 0.8]),
  ];
};

/** A table top close by, for pictures of what lies on it. */
const tableTop = (y = 112): Strokes[] => [
  fade('#8a5b38', '#3e2519', `M0 ${y}H320V160H0z`),
  fill('#ffe2b0', `M0 ${y}H320v1.4H0z`, 0.5),
  dabs('#2a1610', 0.2, 40, 3, (a, b) => [
    a * 320,
    y + 3 + b * (156 - y),
    40 + b * 60,
    0.7 + b * 0.6,
    (a - 0.5) * 2,
  ]),
  dabs('#ffd9a0', 0.08, 30, 5, (a, b) => [
    b * 320,
    y + 3 + a * (156 - y),
    30 + a * 60,
    0.6 + a * 0.6,
    (b - 0.5) * 2,
  ]),
  line(
    '#2a1610',
    0.5,
    `M58 ${y + 22}q5-3 10 0t-10 0M226 ${y + 35}q6-3 12 0t-12 0M50 ${y + 22}q13-8 26 0t-26 0`,
    0.45,
  ),
  line(
    '#3b2317',
    0.9,
    `M0 ${y + 12}q80-3 160 0t160 0M0 ${y + 27}q90 3 180 0t140 1M0 ${y + 40}h320`,
    0.5,
  ),
];

/** The three tools that the player wakes. The first two hang from a hook at 0 0. */
const hammerOnWall = (): Strokes => [
  fill('#a8733f', 'M-1.500 0h3v24h-3z'),
  fade('#c4cfd8', '#7d8b98', 'M-9 24H9v7H-9z'),
];
const spindleOnWall = (): Strokes => [
  fill('#a8733f', 'M-1 0h2v32h-2z'),
  fade('#d9786a', '#8f453f', 'M0 5c6 4 8 11 6 17H-6C-8 16-6 9 0 5z'),
  fill('#7a4f24', 'M-8 22H8v3H-8z'),
];
/** The plane stands on 0 0. */
const planeAtWork = (): Strokes => [
  fade('#dfe6ee', '#8794a2', 'M-3-7L3-19h5L4-7z'),
  fade('#8a5b38', '#4a2f1f', 'M9-7c-1-5 1-7 0-10 5-1 7 2 6 5l-1 5z'),
  fill('#8a5b38', dot(-11, -9, 3)),
  fade('#d49a58', '#8f5c30', 'M-17-8h35v7h-35z'),
  fill('#aab6c2', 'M-18-1.500h37V0h-37z'),
];

/** The tiles on a roof, by where its foot and its ridge begin and end. */
const roofTiles = (
  left: number,
  from: number,
  to: number,
  right: number,
  top: number,
  foot: number,
) => {
  const rows = Math.round((foot - top) / 5);
  let d = '';
  for (let row = 1; row <= rows; row++) {
    const y = (at: number) => round(top + ((foot - top) * at) / rows);
    const start = from + ((left - from) * row) / rows;
    const end = to + ((right - to) * row) / rows;
    if (row < rows) d += `M${round(start)} ${y(row)}H${round(end)}`;
    for (let x = start + (row % 2 ? 7 : 11); x < end - 6; x += 8)
      d += `M${round(x)} ${y(row)}V${y(row - 1)}`;
  }
  return line('#2a1014', 0.6, d, 0.3);
};

/** A circle of 1 around the middle, which `lay` can put on a page. */
const ROUND =
  'M1 0C1 0.55 0.55 1 0 1C-0.55 1 -1 0.55 -1 0C-1 -0.55 -0.55 -1 0 -1C0.55 -1 1 -0.55 1 0';

/** The outline of the page with the four candles. */
const CANDLE_PAGE =
  'M38 13Q70 11 102 12.5T168 10.500 226 11 282 8Q281 34 284 60T284 104 287 146Q250 148.500 214 146.500T138 149 80 147.500 32 150Q35 120 34 92T37 46z';

/** The page in the margin of which somebody has written, to the right of the fold. */
const MARGIN_PAGE = sheet([112, 5], [296, 0], [304, 160], [110, 160]);

const lying = (x: number, y: number, r: number): string => oval(x, y, r, round(r * 0.3));

/** A thistle that is asleep. It glows a little, and leans the way it dreams. */
const thistle = (lean: number): Strokes[] =>
  tilt(
    lean,
    line('#4a7a5a', 2, 'M0 0C-1-10 1-18 0-26'),
    fill('#5a9068', 'M0-4l-13-5 4-1-6-6 9 3-2-5zM0-8l13-6-4-1 6-6-9 3 2-5z'),
    glow('#ff8fd0', 0, -34, 17, 0.6),
    fill(
      '#a83f8c',
      [-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]
        .map(
          (x) =>
            `M${round(x * 0.4 - 1.2)}-32Q${round(x * 0.9 - 1.4)}-42 ${round(x * 1.25)} ${round(-52 + x * x * 0.1)}Q${round(x * 0.9 + 1.4)}-42 ${round(x * 0.4 + 1.2)}-32z`,
        )
        .join(''),
    ),
    fill(
      '#e878c4',
      [-8, -6, -4, -2, 0, 2, 4, 6, 8]
        .map(
          (x) =>
            `M${round(x * 0.4 - 1)}-32Q${round(x * 0.9 - 1.1)}-41 ${round(x * 1.15)} ${round(-50 + x * x * 0.1)}Q${round(x * 0.9 + 1)}-41 ${round(x * 0.4 + 1)}-32z`,
        )
        .join(''),
    ),
    line(
      '#ffd4f0',
      0.5,
      'M-7-44Q-4-38-2.500-33M-4.500-47Q-3-39-1.500-33M-1.500-49Q-1-40-.5-33M1.500-49Q1-40 .5-33M4.500-47Q3-39 1.500-33M7-44Q4-38 2.500-33',
      0.75,
    ),
    fade('#7a9c6a', '#3a4a48', 'M-7-33H7q0 9-7 9t-7-9z'),
    line(
      '#c4e0a8',
      0.45,
      'M-6.500-32l2.700 3 2.600-3 2.400 3 2.600-3 2.500 3M-5-28.500l2.400 2.500 2.600-2.700 2.600 2.700 2.200-2.300',
      0.5,
    ),
  );

/** A flower from before the first morning, which turns to watch who goes by. */
const wakeflower = (): Strokes[] => [
  line('#5f8a78', 1.8, 'M0 0C-2-9 2-16 0-24'),
  fill('#7fae94', 'M0-5q-10 0-12-7 9-1 12 7zM0-9q9 0 11-7-8-1-11 7z'),
  glow('#fff3d0', 0, -29, 16, 0.7),
  fill(
    '#ffc09a',
    [0, 1, 2, 3, 4, 5]
      .map((n) => dot(round(7 * Math.cos(n * 1.047)), round(-29 + 7 * Math.sin(n * 1.047)), 4))
      .join(''),
  ),
  fill('#ffe6c8', dot(0, -29, 4.6)),
  fill('#c9683a', dot(0, -29, 2)),
];

const hen = (): Strokes[] => [
  fill('#000', oval(0, 0, 12, 2), 0.25),
  line('#d98a2b', 1.3, 'M-2-6V0M3-6V0'),
  fade(
    '#f6ead6',
    '#c9a07a',
    'M-13-20c2 6 8 4 11 0 2-5 3-8 7-8s6 4 5 9c0 8-4 14-11 14S-13-12-13-20z',
  ),
  fill('#c9574a', 'M4-28q-1-4 2-4 2-2 3 0 3-1 2 4zM10-22q2 3 0 5-2-2 0-5z'),
  fill('#e6a93c', 'M10-26l5 2-5 2z'),
  fill('#1d1516', dot(7.5, -25, 0.8)),
];

/**
 * A way out into another landscape: a whole picture, squeezed until it's as narrow as the door. The
 * wall goes on top of it, with holes where the doors are.
 */
/** The hand in the first painting that something drips from: its back and one long finger, and its thumb. */
const POINTING =
  'M48-49C38-49 27-44 20-35 14-28 8-19 4-10 2-6-1-3.500-1.500-1-1.500 2 2.500 2.800 4.500 0 8-5 12-12 17-19 19.500-22.500 22-24 25-24 34-19 46-18 59-25z';
const THUMB =
  'M50-34C41-35 33-31 27-25 23-21 19-16.500 17.500-13 16.800-9.500 20.500-8 23-10 27-14.500 33-19 42-21z';

const throughDoor = (x: number, view: Strokes[]): Stroke[] =>
  flat(view).map((stroke) => ({
    ...stroke,
    at: `translate(${x - 48} 48) scale(0.3 0.62) ${stroke.at ?? ''}`,
  }));

/** The gate of the workshop, on the first morning of a telling. `gone` is how much light is missing. */
const gateAt = (top: string, bottom: string, gone: number): Strokes[] => [
  sky(top, bottom),
  gone > 0 ? stars(gone * 3, 21, 40) : [],
  glow('#ffe0b0', 250, 96, 190, 0.7 - gone * 0.03, 60),
  hills(94, 10, 6, '#6a78a0', '#a894a4'),
  hills(110, 7, 11, '#5a7a68', '#4a6458'),
  fade('#6f8f60', '#26382f', 'M0 124Q150 114 320 126V160H0z'),
  put(48, 130, 1.45, house('#7a5542', '#43303c')),
  fade('#d9bc90', '#94785a', 'M150 160Q196 140 320 134v12q-60 2-96 14z', 0.8),
  // The wall, and the gate that stands open.
  fade('#6b4a34', '#33231a', 'M236 112h5v34h-5zM166 114h5v30h-5z'),
  line('#5b3e2a', 2, 'M241 120h79M241 130h79M262 116v22M286 116v22M310 116v22'),
  grass(0, 140, 160, 8, '#1a2a24', 5),
];

/** The hill at noon, in the days when the sun hardly rises any more. */
const darkDay = (seed: number): Strokes[] => [
  sky('#26326a', '#d9946c'),
  stars(22, seed, 44),
  glow('#ffcf98', 262, 102, 170, 0.7, 40),
  hills(98, 9, seed, '#5a5a88', '#8f7086'),
  hills(114, 6, seed + 3, '#46527a', '#5f6478'),
  fade('#4a6a52', '#18262a', 'M0 128Q160 114 320 128V160H0z'),
];

/** A yard between high walls, on one of those days. */
const yard = (top: string, bottom: string): Strokes[] => [
  sky(top, bottom),
  stars(14, 6, 36),
  fade('#5a4a5c', '#33283a', 'M0 52H320V130H0z'),
  line('#1f1826', 0.8, 'M0 64H320M0 78H320M30 52v12M90 52v12M150 52v12M210 52v12M270 52v12', 0.5),
  fade('#8a7a74', '#3f3640', 'M0 128H320V160H0z'),
];

/** Something for each place in so many rows. */
const rowsOf = (
  rows: number,
  count: number,
  make: (row: number, n: number) => Strokes,
): Strokes[] =>
  Array.from({ length: rows }, (_, row) =>
    Array.from({ length: count }, (_, n) => make(row, n)),
  ).flat();

const cup = (): Strokes[] => [
  fill('#000', oval(0, 0, 6, 1.4), 0.3),
  line('#c9d4e0', 1.2, 'M4-6q5 0 3 3-1 1.500-3.500 1'),
  fade('#f2f5f8', '#a4b0c0', 'M-4.500-8h9l-1 8h-7z'),
];

/** It hasn't risen. */
const loaf = (): Strokes[] => [
  fill('#000', oval(0, 0.5, 12, 2), 0.3),
  fade('#e0a860', '#8f5c30', 'M-11 0q-2-5 5-5.500H6q7 .5 5 5.500z'),
  line('#f6d49a', 0.8, 'M-5-4l2 2.500M0-4.400l2 2.700M5-4l2 2.500', 0.8),
];

/** The surveyor, however many of her there are. */
const PERRIN = { ...LOOKS.farmer, coat: '#4f7a8a', dark: '#2f4f5e', long: true, isInCoat: true };

export const CHAPTER_PAINTINGS: Record<
  string,
  (look?: KeepsakeLook, ending?: EndingId | null) => Painting
> = {
  'The last lit window': () => openingPainting(),

  'The book in the crate': () =>
    paint(
      [
        room(238),
        tableTop(),
        glow('#ffc977', 150, 100, 150, 0.45, 80),
        // The crate, with almanacs in it.
        put(
          52,
          122,
          1,
          fill('#000', oval(0, 2, 42, 5), 0.35),
          fill('#5f7fb8', 'M-26-44l20-5 4 22h-20z'),
          fill('#b5564a', 'M-2-47l18-2 1 24H0z'),
          fill('#6f9a58', 'M18-43l12 3-5 20H15z'),
          fill('#fff', 'M-20-40l10-2.5.8 4-10 2.5zM3-41l9-1 .3 4-9 1z', 0.5),
          fade('#a8733f', '#6b4524', 'M-36-30h72V2h-72z'),
          line('#4a2d18', 1.2, 'M-36-19.5h72M-36-9h72', 0.8),
          fade('#8a5a30', '#53341b', 'M-38-32h7V3h-7zM31-32h7V3h-7z'),
          fill('#ffe2b0', 'M-36-30h72v1h-72z', 0.4),
        ),
        // The first circle, in flour.
        line('#fff6e4', 2.6, lying(172, 138, 88), 0.5),
        line('#fffdf6', 1, lying(172, 138, 85), 0.8),
        put(
          172,
          130,
          1.02,
          openBook(),
          // The nine circles on the left page, and the list on the right.
          line(
            '#a5612c',
            0.5,
            [40, 35.5, 31, 26.5, 22, 17.5, 13, 8.5, 4]
              .map((r) => lay(ROUND, (x, y) => onPage(-1)(46 + x * r * 0.92, 52 + y * r)))
              .join(''),
            0.75,
          ),
          writing(1, '#5f452c', 16, 84, 9, 4),
          glow('#ffe9b0', 0, -12, 30, 0.8, 14),
        ),
        // What was spilled.
        fill(
          '#fff6e4',
          dot(70, 146, 0.8) +
            dot(264, 150, 0.9) +
            dot(92, 154, 0.6) +
            dot(248, 124, 0.6) +
            dot(80, 138, 0.5) +
            dot(272, 141, 0.6),
          0.6,
        ),
        put(286, 128, 1.5, candle()),
      ],
      wisp(172, 113, 34),
    ),

  'The first word': () =>
    paint(
      [
        room(26),
        // Herbs that hang up to dry.
        line('#2a1a14', 1.4, 'M84 12q70 7 146 0'),
        [108, 134, 176, 204].map((x, index) =>
          put(
            x,
            15,
            1,
            line('#4f7a45', 1.6, 'M0 0v9M0 8l-8 20M0 8l-4 24M0 8v25M0 8l5 23M0 8l9 18'),
            fill(
              index % 2 ? '#7fb069' : '#6a9d62',
              dot(-8, 28, 3) + dot(-4, 33, 3.4) + dot(0, 35, 3) + dot(5, 32, 3.4) + dot(9, 27, 3),
            ),
            line('#c9a566', 1.4, 'M-2 9h4'),
          ),
        ),
        tableTop(),
        glow('#8fb2ff', 150, 100, 130, 0.5, 56),
        put(
          160,
          138,
          1.42,
          openBook('#bcd0ff'),
          // Where the drops went in, the page is wet and full of light.
          glow('#5f8cff', -35, -7, 26, 0.75, 8),
          glow('#dce8ff', -40, -8, 13, 0.7, 5),
          // It almost says something. You know how this one starts.
          whisper(
            '#2c4fc4',
            0.95,
            lay(
              'M27 34C14 24 6 44 11 60C17 78 32 70 33 50C34 32 26 26 21 36C28 48 36 44 41 38C43 46 41 58 40 66C43 46 50 32 54 42C56 52 51 66 58 64C64 60 66 42 72 42C78 44 70 62 78 62C84 60 88 50 97 44',
              onPage(-1),
            ),
          ),
          fill(
            '#6f95ff',
            oval(-55, 0, 1.3, 0.6) + oval(-22, -2, 0.9, 0.4) + oval(-47, -14, 0.7, 0.3),
            0.8,
          ),
        ),
        // The rest of it comes off the paper before anybody can read it.
        whisper(
          '#a9c4ff',
          0.9,
          'M112 118C124 108 116 96 126 90C136 86 138 98 130 98C122 96 132 78 146 80C154 82 150 90 146 87C142 82 150 72 162 72',
          0.85,
        ),
        motes(124, 116, 52, 62, 30, '#9dbcff', 6),
        // The hand with the green fingers, and the drop that falls from it.
        put(
          184,
          78,
          1.15,
          fade(
            '#7d8ca3',
            '#3f4b62',
            'M46-50C60-66 90-84 130-100V-30C104-26 80-22 62-22 54-28 48-40 46-50z',
          ),
          line(
            '#2b3548',
            0.9,
            'M66-58C70-46 72-36 70-25M84-70C92-54 94-40 90-28M58-54Q62-42 60-32',
            0.35,
          ),
          fade(
            '#a3b1c5',
            '#5f6d84',
            'M44-49Q42-52 46-54 50-56 52-52 56-38 65-25 66-21 62-20 58-19 56-23 47-36 44-49z',
          ),
          // Three fingers, half curled, behind the one that points.
          ['M40-26C34-20 31-14 34-8', 'M33-28C25-21 21-13 24-5', 'M27-30C18-23 13-13 15-4'].map(
            (d, n) => [
              line('#6b4a34', 6.6 + n * 0.3, d, 0.55),
              { ...line('#c99a74', 5.8 + n * 0.3, d), to: '#93a368' },
            ],
          ),
          // The back of the hand, and that finger, in one piece.
          fade('#e6ba97', '#a3b476', POINTING),
          line('#6b4a34', 0.6, POINTING, 0.5),
          line('#fff', 1, 'M43-46.500C35-46 27-41.500 21-33.500 15-26 10-18 6-10', 0.28),
          line('#6b4a34', 0.5, 'M19-31.500q2 .3 3.200 2M9.500-17.500q1.800.2 2.800 1.500', 0.4),
          // The thumb lies in front.
          fade('#e6ba97', '#aeb981', THUMB),
          line('#6b4a34', 0.6, THUMB.replace(/z$/, ''), 0.5),
          line('#fff', 0.8, 'M40-31.500C33-29.500 26-23 21.500-16', 0.25),
          // Its nails.
          fill(
            '#f1e2c4',
            'M-.300-2.600q1.200-2.800 2.600-2.300 1 .8-.5 3.600-1.600.8-2.100-1.300zM18.800-11.500q1-2.300 2.300-1.900.9.8-.5 2.900-1.500.6-1.800-1z',
            0.7,
          ),
        ),
        glow('#8fb2ff', 183, 92, 20, 0.95),
        fade(
          '#f2f6ff',
          '#5f86f5',
          'M183 82c4 6 5.500 8 5.500 11a5.500 5.500 0 0 1-11 0c0-3 1.500-5 5.500-11z',
        ),
        fill('#fff', 'M181 90c-1.500 2-1.500 3-1 5 1.500-1 1.500-3 1-5z', 0.9),
      ],
      wisp(262, 104, 30),
    ),

  'Cloth, plank and bar': () =>
    paint(
      [
        room(250),
        // Tools on the wall, and a broom for the floor that has to be swept.
        line('#2a1a14', 2, 'M66 44h110'),
        put(84, 45, 1, fill('#a8733f', 'M-1.5 0h3v24h-3z'), fill('#93a2b0', 'M-9 24H9v7H-9z')),
        put(
          114,
          45,
          1,
          fade('#c4cfd8', '#7d8b98', 'M-6 8h12l-2 32h-8z'),
          fill('#a8733f', 'M-4 0h8v9h-8z'),
        ),
        put(146, 45, 1, line('#a8733f', 3, 'M0 0v16'), line('#93a2b0', 3, 'M-9 20q9-8 18 0')),
        tilt(
          9,
          put(
            226,
            88,
            1,
            line('#a8733f', 2.6, 'M0 0V-52'),
            fade('#e0b45c', '#8f6528', 'M-4-4h8l7 30H-11z'),
            line('#7a4f24', 1.4, 'M-5 1H5'),
          ),
        ),
        put(40, 126, 1.7, table(64)),
        tableTop(116),
        glow('#ffc977', 170, 100, 150, 0.4, 60),
        // Cloth.
        put(
          66,
          134,
          1.15,
          fill('#000', oval(4, 4, 46, 6), 0.3),
          fade('#4f8f77', '#2f5e54', 'M-34-12h56v14h-56z'),
          fill('#7fc4a4', oval(22, -5, 5, 7)),
          line('#2f5e54', 1, oval(22, -5, 3, 4.5)),
          fade('#d98a6a', '#9c4f42', 'M-28-27h50v14h-50z'),
          fill('#f2b79a', oval(22, -20, 5, 7)),
          line('#9c4f42', 1, oval(22, -20, 3, 4.5)),
          fade('#d98a6a', '#b0604e', 'M-28-13h26l3 17h-26z'),
          line('#ffd7bd', 0.8, 'M-23 1h20', 0.7),
        ),
        // Planks.
        put(
          164,
          138,
          1.1,
          fill('#000', oval(0, 3, 46, 5), 0.3),
          [0, 1, 2].flatMap((row) => [
            fade('#d9a566', '#a87440', `M${-40 + row * 3} ${-6 - row * 7}l72-3 7 3-72 4z`),
            fill('#8a5a30', `M${-33 + row * 3} ${-2 - row * 7}l72-4v5l-72 4z`),
            fill('#5f3d20', `M${-40 + row * 3} ${-6 - row * 7}l7 4v5l-7-4z`),
          ]),
          line('#8a5a30', 0.6, 'M-20-22.5l44-2M-12-20.5l34-1.7', 0.7),
        ),
        // Bars.
        put(
          262,
          138,
          1.1,
          fill('#000', oval(0, 3, 38, 5), 0.3),
          [
            [-18, 0],
            [14, 0],
            [-2, -11],
          ].flatMap(([x, y]) => [
            fade('#c98a5a', '#7a452c', `M${x - 15} ${y}l4-9h22l4 9z`),
            fill('#ffd9b0', `M${x - 11} ${y - 9}h22l-2-2h-18z`),
            fill('#fff', `M${x - 12} ${y - 1}l3-7h3l-3 7z`, 0.4),
          ]),
        ),
      ],
      wisp(130, 92, 26),
    ),

  'Under the washing': () =>
    paint(
      [
        // A windy morning.
        sky('#6fa6d6', '#f4e4c0'),
        glow('#fff3cf', 40, 62, 130, 0.9, 80),
        cloud(96, 30, 1.2, '#fff', 0.8),
        cloud(206, 20, 0.9, '#fff', 0.7),
        cloud(292, 34, 0.8, '#fff', 0.7),
        hills(98, 12, 5, '#8fb4b8', '#b4ccb0'),
        firs(0, 86, 112, 20, '#4f7f70', 4),
        hills(125, 3, 2, '#86b070', '#5c8c58'),
        // The kiln, the hump, and the way in.
        put(
          40,
          122,
          1.25,
          fade('#8a5a48', '#4d3238', 'M-17 0C-18-20-12-30-6-34h12C12-30 18-20 17 0z'),
          fill('#3a262c', 'M-6-40H6v7H-6z'),
          fill('#241820', 'M-6 0v-8a6 6 0 0 1 12 0v8z'),
          line('#3a262c', 0.8, 'M-16-10h32M-13-22h26', 0.6),
        ),
        fade('#86b468', '#3f7048', 'M66 126C82 74 130 58 168 60s82 22 92 66z'),
        fill(
          '#8fc48a',
          'M66 126C82 74 130 58 168 60c26 1.5 48 8 65 22-28-16-62-19-92-10-38 11-60 32-75 54z',
          0.35,
        ),
        turf(163, 126, 88, 62, 3),
        glow('#ffc261', 166, 108, 70, 0.75, 48),
        fill('#5d6675', 'M142 126V98q0-20 24-20t24 20v28h-9V99q0-12-15-12t-15 12v27z'),
        fade('#ffd98a', '#b06a34', 'M151 126V99q0-12 15-12t15 12v27z'),
        // The table inside has a circle burned into it, and the wisp on the wall is painted.
        line('#7a3f20', 0.9, oval(166, 113, 8, 2.5)),
        fill('#8a4d28', 'M154 116h24v2.5h-24zM156 118h2v8h-2zM174 118h2v8h-2z'),
        fill('#fff6d0', dot(172, 97, 2.2)),
        // The pole that sank in, and the washing.
        line('#3b2b26', 2.4, 'M216 84l8-34M292 126V62'),
        line('#d9cdb4', 0.8, 'M224 51q34 16 68 12'),
        fade('#fffaf0', '#c4c4cc', 'M234 55.500l15 4q3 11 11 19-8 3-16-2-9-9-10-21z'),
        fade('#e08a7a', '#a8606a', 'M253 60.500l12 2q2 9 9 16-7 2-13-2-7-7-8-16z'),
        fade('#a9c4e0', '#6d8fb8', 'M269 63l14 .500q2 12 11 21-9 3-16-2-8-8-9-19.500z'),
        // The wind that is pulling at it.
        line(
          '#fff',
          0.9,
          'M196 36q26-7 44 0t40-3M262 100q14-4 24 0t24-2M20 50q18-5 30 0t26-2',
          0.55,
        ),
        hills(134, 3, 9, '#76a45e', '#3c6a42'),
        put(112, 136, 1.05, maker({ arms: 'up' })),
        put(133, 101, 0.9, lantern()),
        grass(0, 320, 158, 12, '#2f5a38', 6),
      ],
      wisp(196, 122, 24),
    ),

  'Lights on the hill': () =>
    paint(
      [
        night(8, [250, 28]),
        hills(116, 7, 12, '#24345a', '#2c3c5c'),
        // The valley full of lanterns.
        (() => {
          const roll = dice(23);
          return Array.from({ length: 46 }, () => {
            const y = 100 + roll() * 34;
            return [round(roll() * 320), round(y), round(0.5 + (y - 96) / 26)];
          }).flatMap(([x, y, r]) => [
            glow('#ffbf66', x, y, r * 6, 0.65),
            fill('#fff0c0', dot(x, y, r)),
          ]);
        })(),
        put(150, 126, 0.55, house('#3b3f58', '#232843')),
        put(196, 121, 0.45, house('#3b3f58', '#232843')),
        put(226, 127, 0.6, house('#3b3f58', '#232843')),
        // The ridge, with everybody who is on the way up.
        fade('#2c4038', '#0c1618', 'M0 98C40 96 78 104 118 126s110 20 202 34H0z'),
        grass(4, 116, 104, 6, '#1b2b28', 4),
        put(214, 153, 0.62, person(LOOKS.farmer)),
        put(224, 145, 0.5, lantern()),
        put(182, 149, 0.72, person(LOOKS.weaver)),
        put(152, 143, 0.68, person(LOOKS.boy)),
        put(162, 131, 0.55, lantern()),
        put(38, 114, 1.25, maker({ arms: 'out' })),
        put(64, 87, 1.1, smallBook()),
        put(94, 121, 1.12, person(LOOKS.oldWoman, { arm: 'M-4-27q-6 2-10-2' })),
      ],
      wisp(80, 72, 26),
      wisp(20, 60, 16),
      wisp(120, 92, 14),
    ),

  'The neighbour’s bees': () =>
    paint(
      [
        night(11, [46, 28]),
        firs(236, 320, 112, 22, '#1d2a48', 5),
        hills(122, 4, 7, '#2f4a44', '#1b2f30'),
        // The turf house, with its door shut for the night.
        fade('#4f7a58', '#22392f', 'M52 130C66 98 104 86 138 87s70 14 80 43z'),
        fill(
          '#8fc48a',
          'M52 130C66 98 104 86 138 87c18 .5 34 4 47 10-26-8-52-8-78 0-28 8-42 19-55 33z',
          0.3,
        ),
        turf(136, 130, 78, 40, 5),
        fill('#5d6675', 'M118 130v-20q0-15 17-15t17 15v20h-6v-19q0-9-11-9t-11 9v19z'),
        fade('#5b3b28', '#2a1a16', 'M124 130v-19q0-9 11-9t11 9v19z'),
        // An empty hive, as big as a haystack.
        glow('#e0a83f', 150, 52, 110, 0.5, 74),
        put(
          150,
          90,
          1,
          fade(
            '#e9b95a',
            '#8a5a26',
            'M0-74C26-74 38-62 41-48 52-40 55-26 49-15 46-4 30 3 0 3S-46-4-49-15C-55-26-52-40-41-48-38-62-26-74 0-74z',
          ),
          line('#6f4418', 2, 'M-40-49Q0-37 40-49M-50-29Q0-15 50-29M-45-11Q0 3 45-11', 0.75),
          line(
            '#7a4a1c',
            0.6,
            Array.from({ length: 5 }, (_, n) =>
              [-68, -62, -56, -43, -37, -23, -17, -5]
                .map((y) => {
                  const w = y < -50 ? 26 : y < -30 ? 40 : 43;
                  const x = -w + (n * w) / 2.1;
                  return `M${round(x)} ${y}q6 3 12 3`;
                })
                .join(''),
            ).join(''),
            0.35,
          ),
          line('#ffe2a0', 1.2, 'M-33-60Q-14-69 6-69M-45-39Q-41-46-34-48M-50-21Q-50-27-47-31', 0.7),
          fill('#1a0f12', dot(0, -21, 11)),
          line('#6f4418', 1.6, dot(0, -21, 11)),
        ),
        // The hum, going round it.
        line(
          '#ffe2a0',
          0.9,
          'M84 42q-9 10-6 25M74 38q-13 14-9 34M216 42q9 10 6 25M226 38q13 14 9 34',
          0.55,
        ),
        hills(138, 4, 9, '#2a4436', '#101c1c'),
        // Hester’s lamp, a long way back, and somebody in their socks.
        put(28, 137, 0.62, house('#3b3f58', '#232843')),
        put(252, 150, 1.25, maker({ arms: 'up', back: true })),
        fill('#e8dcc4', oval(248, 151, 3.6, 1.6) + oval(257, 151, 3.6, 1.6)),
        grass(0, 320, 159, 10, '#0c1618', 7),
      ],
      wisp(284, 128, 22),
    ),

  'Something to sweep with': () =>
    paint(
      [
        room(null),
        // Outside it's still light. The table and the benches are out there, and so is the supper.
        fade('#7f9cc4', '#f4c48a', 'M256 32h52v80h-52z'),
        fade('#86a060', '#56784a', 'M256 98q26-5 52 0v14h-52z'),
        fade('#a8733f', '#6b4524', 'M256 88h14v3h-14zM264 91h3v14h-3z'),
        put(286, 112, 1.25, person(LOOKS.oldWoman, { arm: 'M-4-26q-5 5-11 3' })),
        fade('#e6ebf0', '#93a2b4', 'M260.500 80h12q-1 6-6 6t-6-6z'),
        line('#1f1415', 3.5, 'M256 113V32h52v81'),
        glow('#ffc977', 150, 92, 170, 0.4, 70),
        // Everything that stood on the floor is on the shelf, or out in the yard.
        fade('#a8733f', '#6b4524', 'M62 56h118v4H62z'),
        put(78, 56, 1, bottle('#7fbf6a')),
        put(94, 56, 0.9, bottle('#e0776a')),
        fade('#c98a5a', '#7a452c', 'M112 56v-11h16v11zM132 56v-7h12v7z'),
        put(162, 53, 1, smallBook()),
        // The clean part of the floor shines, and the dust is on its way out.
        fill(
          '#ffe2b0',
          'M86 116C140 112 214 114 250 122S238 154 172 155 60 146 58 134 68 118 86 116z',
          0.14,
        ),
        line('#ffe9c0', 0.8, 'M96 124h52M168 130h46M108 142h66M196 145h30', 0.4),
        fill('#8f8378', 'M34 150q7-9 15-5 8-6 14 2 7-1 8 4z', 0.9),
        fill('#c4b8a8', 'M38 148q6-5 11-2 7-4 11 2z', 0.6),
        line('#c4b8a8', 0.8, 'M72 144q6-4 5-9M78 149q8-2 9-8', 0.5),
        put(112, 148, 1.35, maker({ arms: 'out' })),
        // His grandmother’s broom, and the man who came with it.
        line('#a8733f', 2.8, 'M147 96L96 140'),
        fade('#e0b45c', '#8f6528', 'M99 134l6 7-20 15-12-13z'),
        line('#7a4f24', 1.4, 'M93 137l7 8'),
        put(196, 144, 1.3, person(LOOKS.farmer, { arm: 'M-4-27q-7 1-11-4' })),
      ],
      wisp(140, 22, 18),
      wisp(166, 26, 14),
      wisp(112, 20, 14),
    ),

  'A swept floor': () =>
    paint(
      [
        room(248),
        put(
          20,
          128,
          1.2,
          line('#a8733f', 2.6, 'M0 0L-7-70'),
          fade('#e0b45c', '#8f6528', 'M-5-14h8l8 18H-9z'),
        ),
        put(92, 116, 1.05, table(54)),
        put(84, 89, 1, smallBook()),
        // The curtains lean in.
        line('#2a1a14', 2.4, 'M236 18h70'),
        fill('#d9a860', dot(235, 18, 2.2) + dot(307, 18, 2.2)),
        [
          'M240 18C241 40 234 62 212 82C221 80 226 86 233 82C240 84 243 78 249 80C262 62 265 40 262 18z',
          'M282 18C283 42 279 60 264 78C271 77 275 83 281 79C287 82 291 76 297 78C306 60 306 40 304 18z',
        ].map((d) => fade('#c9675a', '#713539', d, 0.96)),
        line(
          '#4a1f26',
          1,
          'M246 20C246 42 240 62 223 82M252 20C253 42 248 64 235 81M257 20C259 42 254 64 243 81M288 20C288 42 283 62 272 79M294 20C295 42 291 62 283 79M299 20C301 42 297 62 290 78',
          0.45,
        ),
        line('#ffc9b4', 0.7, 'M242 20C243 41 236 62 216 81M284 20C285 42 281 60 267 77', 0.4),
        rings(168, 134, 82, 1),
        glow('#ffd98a', 168, 122, 90, 0.5, 50),
        put(168, 138, 1.5, maker({ pose: 'kneel', shine: 0.35 })),
        // The stick that drew the circle.
        put(204, 148, 1, keepsake(BURNT_STICK, 34, { lean: 74 })),
        line(
          '#fff3d6',
          0.8,
          'M58 142q16 3 26-1M262 146q-14 3-24 0M70 152q18 0 30-4M244 126q-10-3-18-1',
          0.35,
        ),
      ],
      wisp(88, 130, 22),
      wisp(112, 148, 22),
      wisp(224, 150, 22),
      wisp(250, 131, 22),
      wisp(206, 113, 18),
      wisp(126, 114, 18),
    ),

  'What the fire leaves': () =>
    paint(
      [
        room(null, '#4a3346'),
        tableTop(118),
        glow('#b98aff', 214, 90, 120, 0.55, 80),
        // The crucible over its fire.
        put(
          214,
          132,
          1.25,
          fill('#000', oval(0, 2, 40, 5), 0.35),
          glow('#ff8f4a', 0, -6, 46, 0.9, 22),
          fire(),
          line('#2a2430', 2.6, 'M-30 2L-20-32M30 2L20-32'),
          fade('#5d5468', '#2b2533', 'M-26-46h52c0 18-8 30-18 32H-8C-18-16-26-28-26-46z'),
          fill('#fff', 'M-24-44h5c0 14 4 22 11 28-9-3-16-12-16-28z', 0.18),
          fill('#7a7088', oval(0, -46, 28, 5)),
          fade('#ecd3ff', '#a566f0', oval(0, -46, 24, 3.6)),
          glow('#c79bff', 0, -52, 40, 0.8, 22),
          // What comes off it has no edge at the top.
          [
            ['M-17-48C-22-60-8-66-14-80C-4-74-5-62-8-56-6-52-8-49-8-48z', 0.55],
            ['M-6-48C-12-62 4-70-3-90C12-80 8-64 5-58 4-52 6-50 6-48z', 0.75],
            ['M7-48C4-58 14-64 11-76C20-70 20-58 16-53 16-50 17-49 17-48z', 0.55],
          ].map(([d, opacity]) => fade('#d9b8ff00', '#d9b8ff', d as string, opacity as number)),
          line(
            '#f3e6ff',
            0.7,
            'M-13-50C-17-60-7-66-11-76M1-50C-4-64 6-70 1-84M12-50C10-58 16-64 14-72',
            0.35,
          ),
        ),
        // The empty page, where letters and the marks of a knife come up.
        put(
          96,
          142,
          1.15,
          openBook('#ffcf9a'),
          writing(-1, '#8a4f2a', 14, 88, 8, 11, 0.2),
          writing(1, '#8a4f2a', 14, 88, 8, 23, 0.14),
          glow('#e0a0ff', -34, -9, 26, 0.5, 9),
          // One line has come nearly all the way back.
          whisper('#7a3f1c', 0.55, script(16, 52, 64, 9, 5, onPage(-1))),
          whisper('#9c3f2f', 0.5, script(22, 74, 40, 7, 9, onPage(-1)), 0.8),
          line(
            '#fffaf0',
            0.5,
            lay('M18 30L38 22M44 32L58 24M62 40L80 30M24 66L40 58M66 72L84 62', onPage(-1)) +
              lay('M18 24L40 34M48 26L66 38M22 52L38 62M54 56L78 68M30 78L52 88', onPage(1)),
            0.75,
          ),
          line(
            '#8a6a40',
            0.3,
            lay('M18 32L38 24M44 34L58 26M62 42L80 32M24 68L40 60M66 74L84 64', onPage(-1)) +
              lay('M18 26L40 36M48 28L66 40M22 54L38 64M54 58L78 70M30 80L52 90', onPage(1)),
            0.6,
          ),
        ),
        motes(64, 128, 34, 34, 16, '#d9a8ff', 3),
        fade('#ffe3f4', '#c06af0', 'M66 96c3 5 4 6 4 8.500a4 4 0 0 1-8 0c0-2.500 1-3.500 4-8.500z'),
        glow('#d9a0ff', 66, 104, 16, 0.8),
        put(26, 124, 1.2, bottle('#8f5fd0')),
        put(46, 122, 1, bottle('#5f8fd0')),
        put(292, 128, 1.3, bottle('#d06f8f')),
      ],
      wisp(150, 96, 24),
    ),

  'The kitchen shelf': () =>
    paint(
      [
        room(null),
        glow('#ffc977', 150, 84, 170, 0.5, 90),
        // Two hundred bottles, where the plates used to be.
        [44, 78, 112].flatMap((y, row) => {
          const roll = dice(row + 31);
          const colours = [
            '#e0776a',
            '#e6a94c',
            '#7fbf6a',
            '#58b0a8',
            '#6f8fe0',
            '#a878d8',
            '#d97fae',
            '#c9b06a',
          ];
          return [
            fill('#000', `M14 ${y}h226v6H14z`, 0.28),
            ...Array.from({ length: 18 }, (_, index) =>
              put(
                24 + index * 12.3,
                y,
                0.95 + roll() * 0.55,
                bottle(colours[Math.floor(roll() * 8)]),
              ),
            ),
            fade('#a8733f', '#6b4524', `M12 ${y}h230v4H12z`),
            fill('#ffe2b0', `M12 ${y}h230v.8H12z`, 0.5),
          ];
        }),
        fill('#6b4524', 'M10 22h5v96h-5zM239 22h5v96h-5z'),
        tableTop(130),
        // Labels.
        put(118, 146, 2.1, bottle('#f0b84a')),
        fill('#fff0cc', 'M112 134h12v7h-12z'),
        line('#8a5a30', 0.6, 'M114 136.5h8M114 138.5h6'),
        put(96, 148, 1.8, bottle('#7a9cf0')),
        fill('#fff0cc', 'M91 138h10v6H91z'),
        line('#8a5a30', 0.6, 'M93 140h6M93 142h4'),
        glow('#ffd98a', 146, 128, 44, 0.8),
        put(
          154,
          148,
          1.9,
          fade('#f4c45c', '#b0702c', 'M-3.5 0v-7q0-2 2.2-3v-4h2.6v4q2.2 1 2.2 3v7z'),
          fill('#fff', 'M-2.4-1v-6q0-1.2 1-2v8z', 0.5),
        ),
        put(276, 158, 1.7, maker({ arms: 'both' })),
      ],
      wisp(154, 112, 34),
    ),

  'Four small candles': () =>
    paint(
      [
        fade('#3a251d', '#1c1212', 'M0 0H320V160H0z'),
        tableTop(0),
        glow('#ffc977', 160, 78, 190, 0.5, 110),
        // One scraped page, close by, with what has come up on it.
        fill('#000', 'M42 20L286 14 292 154 34 157z', 0.3),
        fade('#f8ebca', '#cfae78', CANDLE_PAGE),
        age(CANDLE_PAGE),
        glow('#8a5a28', 268, 134, 26, 0.18, 18),
        glow('#8a5a28', 62, 26, 20, 0.14, 10),
        // The lines that were there before, which nobody can read.
        whisper(
          '#8a5a30',
          0.5,
          [22, 31, 40]
            .map((y, n) =>
              script(56 + n * 5, y, 200 - n * 12, 3.2, 40 + n, (x, y) => [x, y - (x - 56) * 0.02]),
            )
            .join(''),
          0.55,
        ),
        whisper(
          '#8a5a30',
          0.5,
          [128, 137]
            .map((y, n) =>
              script(60 + n * 8, y, 190 - n * 30, 3.2, 50 + n, (x, y) => [x, y - (x - 56) * 0.02]),
            )
            .join(''),
          0.5,
        ),
        line('#fff8e4', 0.8, 'M60 34l30-3M196 28l38-2M80 131l42-3M206 136l36-2M130 38l22-2', 0.6),
        line('#a07a48', 0.4, 'M60 35l30-3M196 29l38-2M80 132l42-3M206 137l36-2M130 39l22-2', 0.5),
        [70, 126, 184, 244].map((x, index) => [
          glow('#ffb85a', x, 62, 26, 0.55),
          line('#7a4a24', 1.3, `M${x - 4} 98V70h8v28zM${x - 9} 98h18M${x} 70v-4`),
          index === 3 ? [] : fill('#c9722e', `M${x} 50c5 7 4.5 14 0 14.5-4.5-.5-5-7.5 0-14.5z`),
        ]),
        // An hourglass, a field, a well, and a flame with an eye.
        line(
          '#7a4a24',
          1.2,
          'M46 74h12M46 98h12M48 74c0 8 8 8 8 12s-8 4-8 12M56 74c0 8-8 8-8 12s8 4 8 12',
        ),
        fill('#c9722e', 'M49.5 97q2.5-5 5 0z'),
        line(
          '#7a4a24',
          1,
          'M100 98q8-3 17-1M135 97q9-2 17 1M104 97V82M110 96V78M142 96V80M148 97V84M101 86l3 3 3-3M107 82l3 3 3-3M139 84l3 3 3-3M145 88l3 3 3-3',
        ),
        line(
          '#7a4a24',
          1.2,
          `${oval(206, 90, 9, 3)}M197 90v8q9 5 18 0v-8M198 88V74M214 88V74M195 76l11-8 11 8M206 72v11`,
        ),
        line('#7a4a24', 1.3, 'M244 46c9 9 8 19 0 20-8-1-9-11 0-20z'),
        line('#7a4a24', 1, 'M238.5 58q5.5-5 11 0-5.5 5-11 0z'),
        fill('#c9722e', dot(244, 58, 1.7)),
        // A note in a small hand, which was always there.
        whisper('#7a4a24', 0.7, script(104, 116, 118, 4.2, 8), 0.9),
        // The stub from the kitchen drawer, and a drop of essence.
        put(292, 142, 2.2, candle()),
        put(20, 140, 1.8, bottle('#8fd0c0')),
        glow('#8fd0c0', 20, 130, 26, 0.5),
      ],
      wisp(150, 22, 20),
    ),

  'The river at a walk': () =>
    paint(
      [
        sky('#6f9fc4', '#f0dcc0'),
        glow('#ffe2b0', 236, 66, 170, 0.7, 70),
        cloud(70, 28, 1, '#ffffff', 0.55),
        cloud(206, 22, 0.7, '#ffffff', 0.5),
        hills(78, 12, 4, '#7f9fb0', '#a3b8b4'),
        hills(92, 8, 9, '#6d947f', '#86a886'),
        put(268, 100, 0.6, house('#c9b08a', '#9c5a42', '#5a6b7a')),
        // The river, as smooth as glass.
        fade(
          '#a9c9d6',
          '#3f6f8a',
          'M222 97C198 102 246 108 212 118 168 130 100 132 52 160H270C254 142 288 128 260 116 242 108 248 101 230 97z',
        ),
        fill(
          '#f6ead0',
          'M225 99c-14 5 22 10-6 20-18 7-44 9-62 15 30-4 72-6 84-16 9-8-20-13-10-19z',
          0.45,
        ),
        line('#e6f1f2', 0.8, 'M170 134h32M196 142h46M128 146h30M226 124h26M150 154h50', 0.55),
        // The willows.
        fade(
          '#5b4634',
          '#33261d',
          'M68 119C73 104 71 88 66 70L74 66 78 74 84 66 88 69C82 84 82 104 90 119 82 116 76 116 68 119z',
        ),
        fill('#fff', 'M68 119C73 104 71 88 66 70l2.500-.5C73 88 75 104 71 118z', 0.14),
        // Its branches hang down as far as they like.
        (() => {
          const roll = dice(16);
          const strands = (count: number, width: number, low: number) =>
            Array.from({ length: count }, (_, n) => {
              const out = -1 + (2 * n) / (count - 1);
              const x = 79 + out * width;
              const top = 40 + 26 * out * out;
              const foot = low - 12 * roll() - 8 * Math.abs(out);
              return `M${round(79 + out * width * 0.45)} ${round(top - 6)}Q${round(x + out * 5)} ${round(top - 2)} ${round(x + out * 3 + roll() * 3)} ${round(foot)}`;
            }).join('');
          return [
            fade(
              '#7fa35c',
              '#4f7a42',
              'M36 78C32 48 56 33 79 33S126 48 122 78Q100 60 79 62T36 78z',
            ),
            line('#456f3c', 4, strands(26, 44, 106), 0.75),
            line('#6f9a52', 3, strands(24, 42, 100), 0.8),
            line('#9cc070', 2, strands(22, 38, 90), 0.75),
            fill('#d3e6a0', 'M46 58C52 42 66 36 84 36q-20 6-32 24z', 0.4),
            line('#cfe09a', 0.9, strands(18, 34, 84), 0.6),
          ];
        })(),
        fade('#86a860', '#3f6a3c', 'M0 114C54 112 122 120 108 134S66 146 52 160H0z'),
        fade('#86a860', '#3f6a3c', 'M320 104C288 108 268 120 276 131s-10 18-14 29h58z'),
        grass(0, 100, 150, 8, '#33582f', 5),
        // A page of old sums, and somebody who has to wait for it.
        put(
          186,
          137,
          1.5,
          fill('#24485c', oval(0, 2, 17, 2.4), 0.45),
          fade('#fffaf0', '#cfc4ac', 'M-15-6L-9 2H9L15-6 4-3 0-13-4-3z'),
          fill('#a89a7c', 'M0-13L4-3 0 0-4-3z', 0.45),
          line('#6d7fa0', 0.5, 'M-9-2h4M5-2h4M-7 0h3'),
        ),
        // Trout, hanging where they are.
        fill(
          '#2b5068',
          'M222 151q8-5 16 0l5-3v6l-5-3q-8 5-16 0zM140 151q6-4 12 0l4-2v5l-4-3q-6 4-12 0z',
          0.55,
        ),
        put(40, 146, 1.3, maker({ arms: 'out' })),
      ],
      wisp(66, 96, 20),
    ),

  'A line missing': () =>
    paint(
      [
        room(250),
        // The other stool isn’t quite where it was.
        put(
          282,
          146,
          1.2,
          fill('#3b2518', 'M-10 0l3-22h3L-6 0zM10 0L7-22H4L6 0z'),
          fade('#8a5b38', '#5b3a25', 'M-12-25h24v4h-24z'),
        ),
        tableTop(104),
        glow('#ffc977', 82, 84, 150, 0.55, 74),
        put(50, 126, 2.3, candle()),
        // Your own notebook. In one place the paper is thin, because a line was scraped out there.
        put(
          162,
          144,
          1.42,
          openBook('#ffe6ad', '#5a7396'),
          writing(-1, '#33486f', 12, 88, 9, 3, 0.7),
          line(
            '#33486f',
            0.34,
            [12, 21.5, 31]
              .map((y, n) => script(14, y, 74 - n * 4, 3.1, 60 + n, onPage(1)))
              .join(''),
            0.7,
          ),
          // Scraped thin.
          whisper('#ffffff', 5, lay('M12 45C30 43 60 47 92 44', onPage(1)), 0.8),
          line(
            '#9a8a68',
            0.25,
            lay(
              'M18 42L30 48M34 41L48 47M52 43L62 49M66 41L80 48M26 49L38 43M58 48L72 42',
              onPage(1),
            ),
            0.5,
          ),
          // It has been written in again, and this time it's still there.
          line('#33486f', 0.36, script(14, 44, 72, 3.1, 71, onPage(1)), 0.85),
          // The answer, in a small, neat hand.
          line('#a3501f', 0.42, script(18, 57, 40, 3, 15, onPage(1)), 0.95),
          glow('#ffb36a', 24, -8, 18, 0.35, 6),
        ),
        motes(200, 122, 26, 26, 12, '#ffc98a', 9),
        // The cup is clean. The plate is empty.
        put(
          284,
          134,
          1.4,
          fill('#000', oval(0, 1, 15, 3), 0.3),
          fade('#e6ebf0', '#93a2b4', 'M-9-13H9Q8 0 3 0h-6Q-8 0-9-13z'),
          line('#c4cfd8', 1.8, 'M8.5-10q7-1 6 4-1 4-7 3'),
          fill('#5f6d80', oval(0, -13, 9, 2)),
        ),
        put(
          34,
          152,
          1.3,
          fill('#b9c3cf', oval(0, 0, 18, 4)),
          fill('#e6ebf0', oval(0, -1, 18, 4)),
          fill('#c98f4a', dot(-5, -1, 0.9) + dot(4, 0, 0.7) + dot(1, -2, 0.6)),
        ),
      ],
      wisp(120, 74, 22),
    ),

  Noon: () =>
    paint([
      sky('#3f86c4', '#cfe6e2'),
      glow('#fff4c4', 160, 18, 150, 1, 110),
      fill('#fffbe6', dot(160, 20, 13)),
      [-58, -34, -12, 12, 34, 58].map((lean) =>
        fade('#fffbe04d', '#fffbe000', `M160 20L${160 + lean * 2 - 9} 122h18z`),
      ),
      cloud(58, 40, 1.1, '#ffffff', 0.7),
      cloud(262, 54, 0.9, '#ffffff', 0.6),
      cloud(228, 26, 0.6, '#ffffff', 0.5),
      hills(92, 12, 6, '#7fb0a4', '#a9cdb4'),
      hills(106, 9, 3, '#6da07c', '#83b37f'),
      put(286, 112, 0.7, house('#c9b08a', '#9c5a42', '#5a6b7a')),
      put(258, 112, 0.7, tree('#4f8a56', '#8fc070')),
      fade('#8fc06a', '#4c7f48', 'M0 122Q160 92 320 124V160H0z'),
      grass(0, 320, 158, 8, '#3f6f3f', 4),
      grass(20, 300, 128, 3, '#6da058', 8),
      fill('#fffbe0', lying(142, 134, 78), 0.28),
      line('#fff9dc', 2, lying(142, 134, 78)),
      line('#d9a83c', 0.8, lying(142, 134, 75)),
      put(128, 138, 1.2, maker({ arms: 'out' })),
      // The shadow is up, and off to the gate.
      put(
        214,
        138,
        1.2,
        fill('#2f4c4e', 'M-5-30C-9-25-11-10-12 0Q0 3 12 0C11-10 9-25 5-30z'),
        fill('#2f4c4e', 'M0-43C-7-42-9-35-7.5-28-3-25 3-25 7.5-28 9-35 7-42 0-43z'),
        line('#2f4c4e', 3.4, 'M4-25q8-1 11-8M-4-25q-8 4-9 9'),
      ),
      line('#8a5f38', 2.4, 'M262 140v-20M298 142v-22M262 124h36M262 131h36M264 138l32-16'),
      line('#8a5f38', 2, 'M298 126h22M298 134h22'),
    ]),

  'A spare pair of hands': () =>
    paint(
      [
        room(null, '#35272f'),
        // The hooks on the wall. One of them is empty.
        line('#2a1a14', 2.4, 'M176 36h112'),
        put(196, 38, 0.95, hammerOnWall()),
        put(228, 38, 0.95, spindleOnWall()),
        line('#93a2b0', 1.4, 'M260 36v5q0 3 3 2'),
        // The lamps are burning low, and all of them the same way.
        put(40, 62, 1.5, lantern('#b9723f')),
        line('#2a1a14', 1.4, 'M40 0v50'),
        put(150, 58, 1.3, lantern('#b9723f')),
        line('#2a1a14', 1.4, 'M150 0v47'),
        put(196, 142, 1.8, table(74)),
        // A long board, and the plane that nobody is holding.
        fade('#e2b475', '#9c6a38', 'M120 100h150v7H120z'),
        line('#7a4f24', 0.6, 'M126 103q30-2 62 0t74 0', 0.6),
        glow('#8fb2ff', 206, 92, 44, 0.7),
        put(206, 100, 1.3, planeAtWork()),
        line('#f1d3a0', 1.6, 'M184 95q-8-14-17-7t-1 11q7 2 7-5M168 99q-10 12-16 34t-12 14'),
        put(82, 150, 1.5, maker({ pose: 'kneel', shine: 0.15 })),
        // The curls on the floor.
        line('#f1d3a0', 1.4, 'M132 149q5-7 10-1t8 1M224 152q5-6 9 0M250 149q-5-6-9 0'),
      ],
      wisp(28, 148, 12),
      wisp(122, 152, 12),
      wisp(286, 150, 12),
    ),

  'The Unwriter': () =>
    paint(
      [
        room(null, '#33262a'),
        // The lamps burn low, so the light only goes so far.
        glow('#04070d', 160, 60, 260, 0.75, 110),
        glow('#ffc261', 96, 112, 108, 0.7, 72),
        put(60, 132, 2.1, table(40)),
        put(44, 80, 1.5, lantern('#e0903c')),
        put(120, 21, 1, line('#171d27', 1, 'M0 0v18')),
        put(120, 50, 1.2, lantern('#e0903c')),
        put(270, 21, 1, line('#171d27', 1, 'M0 0v12')),
        put(270, 44, 1.2, lantern('#c9742c')),
        put(128, 148, 1.35, maker({ arms: 'out' })),
        put(156, 118, 1.2, smallBook()),
        glow('#04070d', 214, 94, 74, 0.7, 74),
        // Someone is standing close behind, with a knife.
        put(206, 152, 1.85, unwriter(true)),
      ],
      wisp(100, 78, 16),
    ),

  'The second telling': () =>
    paint(
      [
        room(248),
        // The stove.
        glow('#ff9d3f', 92, 104, 90, 0.6, 60),
        put(92, 118, 1.35, stove()),
        // The burnt stick is the only thing that's left.
        put(150, 116, 1, keepsake(BURNT_STICK, 40, { lean: -9 })),
        // The two circles are in the floor already.
        rings(206, 142, 60, 2, '#ffb95c'),
        // Somebody moves up to make room.
        put(
          44,
          146,
          1,
          fade('#8a5b38', '#4a2d1c', 'M-24-14h72v4h-72z'),
          fill('#4a2d1c', 'M-20-10h4V0h-4zM40-10h4V0h-4z'),
        ),
        put(48, 138, 1.3, person(LOOKS.oldWoman, { sit: true, arm: 'M4-26q7 0 9-3' })),
        put(206, 146, 1.45, maker({ arms: 'up' })),
        line('#6b4524', 3.2, 'M236 150V70'),
        line('#c98f56', 1.4, 'M235.5 150V70'),
        line('#e9b64c', 2.2, 'M236 72c-9-3-9-15 0-17 9 2 9 14 0 17'),
        fill('#bfe3ff', dot(236, 63.5, 3.8)),
        glow('#9cc8ff', 236, 63, 20, 0.8),
      ],
      wisp(150, 78, 22),
    ),

  'A gap in the stars': () =>
    paint(
      [
        sky('#0a1230', '#46589a'),
        line('#a9bfff', 24, 'M-10 84Q90 20 200 -10', 0.06),
        stars(120, 27, 92),
        starless(232, 44, 58),
        // The Ladle and the Heron, the way that a child draws them in the air.
        line('#cfdcff', 0.6, 'M34 40l16-7 15 3 13 9 5 13 19 0 3-14-22 1', 0.5),
        line('#cfdcff', 0.6, 'M118 22l10 8-3 14 14 9 12-3M125 44l-5 15M139 53l1 14', 0.5),
        fill(
          '#fff8e0',
          [
            [34, 40],
            [50, 33],
            [65, 36],
            [78, 45],
            [83, 58],
            [102, 58],
            [105, 44],
            [118, 22],
            [128, 30],
            [125, 44],
            [139, 53],
            [151, 50],
            [120, 59],
            [140, 67],
          ]
            .map(([x, y]) => dot(x, y, 1.3))
            .join(''),
        ),
        hills(104, 10, 6, '#27335f', '#3c4c80'),
        mist(116, '#cfdcff', 0.25),
        firs(256, 320, 126, 16, '#141d3a', 6),
        fade('#3d5a52', '#101b1c', 'M0 128C70 112 190 114 320 132V160H0z'),
        // The blanket, and the flask.
        fade('#b5564a', '#6a2f3a', 'M92 143l74-3 18 13-104 3z'),
        line('#e8b48a', 1, 'M98 146l74-3M92 151l86-3', 0.7),
        put(122, 149, 1.35, maker({ pose: 'sit', back: true, shine: 0.3 })),
        // She has nothing to point at.
        put(154, 149, 1.2, person(LOOKS.child, { sit: true, back: true, arm: 'M4-22q8-5 13-12' })),
        put(186, 150, 1, bottle('#8fb0a0')),
        put(76, 151, 1, lantern()),
        grass(0, 320, 160, 9, '#0c1618', 6),
      ],
      wisp(100, 118, 14),
    ),

  'Even the ants': () =>
    paint(
      [
        sky('#e9c27a', '#f6e6b4'),
        glow('#fff8da', 250, 30, 130, 1, 90),
        // Down among the stems, where everything is large.
        [
          [20, 150, 0.6],
          [70, 130, 0.45],
          [128, 150, 0.4],
          [210, 140, 0.45],
          [262, 150, 0.6],
          [306, 120, 0.5],
        ].map(([x, h, o]) => line('#8fae62', 5, `M${x} 160q-8-${h / 2} 6-${h}`, o)),
        glow('#fffbe0', 160, 120, 200, 0.55, 60),
        // Whoever is doing the naming.
        put(178, 150, 2.9, maker({ pose: 'kneel' })),
        glow('#fffbe0', 178, 120, 90, 0.35, 60),
        fade('#8a6a42', '#4a3322', 'M0 134q80-8 160-3t160-3v32H0z'),
        line('#ffd98a', 2.4, 'M-10 148q170-44 340 0', 0.8),
        line('#fffbe6', 0.9, 'M-10 148q170-44 340 0'),
        // Thyme and plantain.
        put(
          58,
          140,
          1.5,
          line('#5f7f42', 1.4, 'M0 0C-2-20 2-34-2-50M-.5-12l-8-7M0-20l9-8M0-30l-8-7M0-38l7-6'),
          [
            [-9, -19, -30],
            [-5, -14, 20],
            [9, -28, 30],
            [5, -22, -20],
            [-8, -37, -30],
            [-4, -32, 20],
            [7, -44, 30],
            [0, -8, 60],
            [1, -26, -60],
            [-1, -43, 70],
          ].map(([x, y, turn]) =>
            put(
              x,
              y,
              1,
              tilt(
                turn,
                fade('#9cc070', '#557a3c', 'M-5 0Q0-4 5 0 0 3-5 0z'),
                line('#d3e6a0', 0.3, 'M-4 0H4', 0.7),
              ),
            ),
          ),
          Array.from({ length: 13 }, (_, n) => {
            const a = n * 2.4;
            const x = round(-2 + Math.sqrt(n) * 2 * Math.cos(a));
            const y = round(-54 + Math.sqrt(n) * 1.8 * Math.sin(a));
            return [
              fill(
                n % 3 ? '#c98ad0' : '#a868b8',
                dot(x - 0.9, y, 1.3) + dot(x + 0.9, y, 1.3) + dot(x, y - 1.1, 1.3),
              ),
              fill('#fbe6ff', dot(x, y - 0.3, 0.5)),
            ];
          }),
        ),
        put(
          268,
          140,
          1.5,
          fade(
            '#8fbf5f',
            '#4c7a3c',
            'M0 0C-26-6-34-26-30-46-12-38-2-22 0 0zM0 0C20-8 30-24 26-44 10-36 0-20 0 0z',
          ),
          line('#d3e6a0', 0.8, 'M0 0C-10-16-20-32-28-44M0 0C8-16 16-30 24-42'),
          line('#5f7f42', 1.6, 'M0 0V-48'),
          fill('#a8804c', oval(0, -54, 3, 8)),
        ),
        // Ants, all called Margaret.
        [
          [96, 143, 1.3],
          [128, 139, 1.25],
          [160, 138, 1.2],
          [190, 139, 1.15],
        ].map(([x, y, size]) =>
          put(
            x,
            y,
            size,
            line('#5a2418', 0.9, 'M-6-3l-4 4M-3-3l-1 5M0-3l3 5M6-7l3-5M7.5-6.5l5-3'),
            fill('#8f3f24', oval(-8, -5, 5, 3.3)),
            fill('#a84c2c', oval(-1, -4.5, 3, 2.2)),
            fill('#a84c2c', dot(5, -5.5, 2.9)),
            fill('#fff', oval(-9, -6.4, 2, 1), 0.4),
            fill('#1a0c08', dot(6, -6, 0.7)),
          ),
        ),
        // A beetle, and the button.
        put(
          214,
          128,
          1.3,
          line('#1c2a3a', 1, 'M-6 0l-4 3M0 1v4M6 0l4 3'),
          fade('#4f9fae', '#1f4a6a', 'M-10 0C-10-12 10-12 10 0z'),
          line('#14283c', 0.8, 'M0-9V0'),
          fill('#14283c', dot(11, -2, 3)),
          fill('#fff', 'M-7-3c1-3 3-4 5-5-1 2-2 4-5 5z', 0.6),
        ),
        put(
          120,
          151,
          1,
          fill('#000', oval(1, 2, 13, 4), 0.3),
          fade('#e06a5a', '#9c3a3a', oval(0, 0, 12, 4.5)),
          line('#ffb7a6', 0.7, oval(0, -0.5, 9.5, 3.2)),
          fill(
            '#4a1c1e',
            dot(-2.5, -1, 0.9) + dot(2.5, -1, 0.9) + dot(-2.5, 1, 0.9) + dot(2.5, 1, 0.9),
          ),
        ),
        grass(0, 320, 162, 9, '#5a7038', 11),
      ],
      wisp(232, 66, 26),
    ),

  'The first alphabet': () =>
    paint(
      [
        room(null, '#4b4258'),
        // The door, and who is in it.
        fade('#0d1428', '#2c3a62', 'M250 36h50v76h-50z'),
        fill('#fff', dot(260, 48, 0.8) + dot(291, 58, 0.7) + dot(286, 44, 0.6)),
        line('#1f1415', 3.5, 'M250 113V35h50v78'),
        put(275, 114, 1.38, unwriter()),
        tableTop(118),
        glow('#6fd8d0', 140, 88, 130, 0.5, 80),
        // The hammer, with a word on its head that is only there when it catches the light.
        put(
          120,
          143,
          1.25,
          glow('#000', 14, 1, 70, 0.75, 7),
          fade('#c98f56', '#5f3c22', 'M9-13Q36-12 58-9.500q8 1 8 4.500t-8 3.500Q36-1.500 9-3z'),
          line('#fff', 0.6, 'M11-12Q36-11 58-8.700', 0.3),
          line('#4a2d18', 0.5, 'M14-8q20-1 40 1M20-5.500q18 0 32 1', 0.4),
          fade('#8f9dab', '#3b4652', 'M-30-19l5-5V1l-5-3z'),
          fade('#d3dde6', '#5f6d7b', 'M-25-24H7Q12-24 12-19V-3Q12 1 7 1h-32z'),
          fade('#f2f7fb', '#b4c2cf', 'M-25-24H7q3 0 4.300 2.200H-25z'),
          fill('#fff', 'M-25-21.800h1V1h-1z', 0.4),
          glow('#7ff0e4', -7, -10, 24, 0.75, 14),
          line(
            '#c9fff6',
            0.7,
            'M-18-17V-4M-18-15L-12-12-18-8.500M-9-17V-4M-9-17L-4-13M-9-12L-4-8M2-17V-4M-1-14L5-8',
            0.45,
          ),
          whisper(
            '#e6fffb',
            1,
            'M-18-17V-4M-18-15L-12-12-18-8.500M-9-17V-4M-9-17L-4-13M-9-12L-4-8M2-17V-4M-1-14L5-8',
          ),
        ),
        motes(112, 122, 40, 60, 26, '#8ff5e8', 12),
        // The letters that aren't from any school. They don't stay to be read.
        [
          [54, 66, 1.45, 'M0-12V12M0-10L9-5 0 0', 0.8],
          [92, 42, 1.2, 'M-6-10V10M6-10V10M-6 0L6-4', 0.6],
          [136, 38, 1.6, 'M0-12V12M0-12L8-4M0-12L-8-4', 0.9],
          [182, 50, 1.2, 'M-6-10L6 10M6-10L-6 10', 0.65],
          [214, 80, 1.1, 'M0-12V12M0-2L8-9M0 5L8-2', 0.5],
          [74, 98, 0.95, 'M0-10L7 0 0 10-7 0z', 0.5],
        ].map(([x, y, size, d, opacity], n) => [
          put(
            x as number,
            y as number,
            size as number,
            glow('#6fe0d6', 0, 0, 24, (opacity as number) * 0.6),
            line('#b8f5ec', 0.9, d as string, (opacity as number) * 0.5),
            whisper('#ffffff', 1.5, d as string, opacity as number),
          ),
          motes(x as number, (y as number) + 6, 18, 26, 7, '#8ff5e8', n + 20),
        ]),
        put(28, 144, 1.2, smallBook()),
      ],
      { x: 150, y: 84, size: 24, colour: '#9ff5ea' },
    ),

  'Whose hand': () =>
    paint(
      [
        sky('#070b18', '#26345f'),
        stars(56, 17, 100),
        hills(108, 9, 7, '#131c36', '#1d294a'),
        // The first maker of all, as large as the dark.
        glow('#8fa8d8', 218, 64, 110, 0.3, 90),
        put(
          222,
          160,
          3.3,
          fade('#101830', '#060a15', 'M-5-39C-11-30-13-10-17 0H17C13-10 11-30 5-39z', 0.92),
          line(
            '#5f7bb5',
            0.4,
            'M-4-34C-7-22-9-10-11 0M1-32C1-20 0-10-1 0M5-33C8-21 10-10 11 0',
            0.18,
          ),
          fade(
            '#17213c',
            '#0b1122',
            'M0-53C-7-52-9-44-7.5-37-3-34 3-34 7.5-37 9-44 7-52 0-53z',
            0.95,
          ),
          fill('#02040a', 'M-.4-49c-4 .4-5.3 5-4.3 9.5 2.6 2 6 2 8.6 0 1-4.5-.3-9.1-4.3-9.5z'),
          line(
            '#a9bfec',
            0.35,
            'M-7.6-38c-1.2-8 1.6-14 7.6-14.8 6 .8 8.8 6.8 7.6 14.8M-5.5-38C-11-30-13-10-17 0',
            0.7,
          ),
          fill('#cfdcff', dot(-1.9, -43.5, 0.4) + dot(1.3, -43.5, 0.4)),
        ),
        fade('#1b2436', '#080c15', 'M0 132Q160 122 320 134V160H0z'),
        put(34, 140, 1.3, lampPost()),
        glow('#ffc261', 60, 140, 80, 0.4, 14),
        // Eight pages, one from each telling.
        [
          [134, 86, -18],
          [124, 62, -30],
          [136, 38, -12],
          [160, 22, 8],
          [110, 100, -40],
          [152, 60, 4],
          [104, 44, -24],
          [128, 16, -6],
        ].map(([x, y, turn], index) =>
          put(
            x,
            y,
            0.9,
            glow('#ffe6ad', 0, 0, 15, 0.55),
            tilt(
              turn,
              fade(
                '#fff3d6',
                '#dcc08c',
                'M-6-8Q0-9.500 6-8 5.300 0 6.300 8 0 6.700-6 8-5.300 0-6-8z',
                0.95 - index * 0.06,
              ),
              line(
                '#8a6a45',
                0.3,
                [-4.5, -2, 0.5, 3, 5.5]
                  .map((at, n) => script(-4.5, at, 9, 0.9, index * 5 + n))
                  .join(''),
                0.75,
              ),
            ),
          ),
        ),
        put(96, 144, 1.3, maker({ arms: 'up' })),
        put(122, 98, 1.3, smallBook()),
        grass(0, 320, 159, 8, '#05080f', 3),
      ],
      wisp(74, 88, 18),
    ),

  'What the others left': (look = BURNT_STICK) =>
    paint(
      [
        room(null),
        // The blueprints over the bench, all together for the first time.
        [70, 92, 114, 136, 158, 180, 212, 234].map((x, index) =>
          put(
            x,
            38 + (index % 3) * 3,
            1,
            tilt(
              (index % 3) * 4 - 4,
              fill('#000', 'M-7-8H9V13H-7z', 0.25),
              fade('#5a92d2', '#35639f', 'M-8-10H8L8.400 9 6 11.500-8 11z'),
              fill('#234672', 'M8.400 9L6 11.500 5.800 9.200z'),
              line(
                '#f2f7ff',
                0.7,
                [
                  'M-5-6h10v8H-5zM-5-2h10M0-6v8',
                  'M0-6l5 8H-5zM0-6v8',
                  `${oval(0, -2, 4.5, 4.5)}${oval(0, -2, 2, 2)}`,
                ][index % 3],
                0.75,
              ),
              line(
                '#dcebff',
                0.3,
                script(-6, 5.5, 12, 1, index + 3) + script(-6, 8.3, 10, 1, index + 30),
                0.6,
              ),
              fill('#d0503f', dot(0, -8.5, 1)),
            ),
          ),
        ),
        fade('#6b4930', '#2b1b16', 'M0 108H320V160H0z'),
        line('#1c1010', 0.9, 'M0 122H320M0 140H320', 0.5),
        glow('#ffc977', 150, 134, 150, 0.6, 40),
        // Horn spoons, lamps, seals, and the comb with a red hair.
        [52, 66, 80].map((x) =>
          put(
            x,
            142,
            1.15,
            fill('#d9a860', oval(0, -14, 3.5, 5)),
            fill('#8f6232', 'M-1-9h2V6h-2z'),
          ),
        ),
        [100, 122].map((x, index) =>
          put(
            x,
            143,
            1.25,
            fade(
              index ? '#cf7a4b' : '#8fae7a',
              '#5b3a2c',
              'M-9-6h14l5-3-3 6c-1 5-4 6-8 6s-7-3-8-9z',
            ),
            fill('#ffb45c', 'M8-14c2 3 2 5 0 5s-2-2 0-5z'),
            glow('#ffb45c', 8, -11, 10, 0.8),
          ),
        ),
        [150, 170].map((x, index) =>
          put(
            x,
            142,
            1.2,
            fade('#c9574a', '#7d2f33', dot(0, -5, 7)),
            line('#f0a090', 0.8, index ? oval(0, -5, 3.5, 3.5) : 'M-3-7l3 4 3-4M0-9v7'),
          ),
        ),
        put(
          200,
          140,
          1.3,
          fade('#e6d2a6', '#a88a5a', 'M-12-12h24v6h-24z'),
          line('#c9b183', 1.3, 'M-11-6v7M-8-6v7M-5-6v7M-2-6v7M1-6v7M4-6v7M7-6v7M10-6v7'),
          line('#d0402c', 0.8, 'M-6 0c6 6 10-8 18 2'),
        ),
        put(
          126,
          160,
          0.52,
          openBook(),
          writing(-1, '#6a5136', 14, 86, 7, 3),
          writing(1, '#6a5136', 14, 86, 7, 8),
        ),
        put(284, 119, 1, stove()),
        put(313, 120, 1, keepsake(look, 48, { lean: -4, shine: 0 })),
        // One of them is known to somebody.
        put(248, 150, 1.4, unwriter()),
        line('#141b2a', 5.6, 'M242 102q-10 6-20 6'),
        put(
          218,
          112,
          1.15,
          tilt(-50, fill('#e8bd78', oval(0, -14, 3.5, 5)), fill('#a87640', 'M-1-9h2V6h-2z')),
        ),
        put(20, 153, 1.3, maker({ pose: 'kneel' })),
      ],
      wisp(212, 92, 24),
    ),

  'The last evening': () =>
    paint([
      sky('#080c20', '#2f3560'),
      stars(44, 9, 96),
      // It leans over the whole valley.
      starless(176, 26, 104),
      hills(100, 12, 3, '#1b2140', '#262c50'),
      [
        [34, 118, 1.1],
        [84, 114, 0.9],
        [244, 115, 0.95],
        [292, 119, 1.1],
      ].map(([x, y, size]) => put(x, y, size, house('#4a4a62', '#2c2a40', '#1a1c30'))),
      fade('#2a3a3a', '#0b1214', 'M0 116Q160 108 320 118V160H0z'),
      // Earth has begun to lie against the doors.
      fade(
        '#5a4a42',
        '#2a2220',
        'M8 124q26-10 52 0zM64 119q20-8 42 0zM224 120q20-8 42 0zM266 125q26-10 52 0z',
      ),
      glow('#ffc977', 160, 142, 56, 0.55, 28),
      // The well, and the only one who is still awake.
      fill('#000', oval(160, 150, 34, 4), 0.35),
      fade('#7a7f94', '#34384c', 'M132 132h56v17q-28 7-56 0z'),
      fill('#a3a8bc', oval(160, 132, 28, 4.5)),
      fill('#0b0e18', oval(160, 132, 22, 3)),
      line('#23263a', 0.8, 'M132 140q28 7 56 0M146 136v8M160 138v7M174 136v8', 0.6),
      line('#4a3a30', 2.2, 'M134 131v-32M186 131v-32M130 99h60'),
      line('#8a7a60', 0.7, 'M160 99v18'),
      put(160, 134, 1.45, person(LOOKS.firstMaker, { sit: true, back: true })),
      put(178, 133, 0.9, lantern('#e0a04c')),
      grass(0, 320, 160, 8, '#070c0e', 3),
    ]),

  'Something like a cat': () =>
    paint(
      [
        sky('#0a1230', '#3b4a86'),
        stars(54, 21, 70),
        moon(272, 26, 9),
        hills(86, 10, 5, '#2c3866', '#3d4a7a'),
        // Every lamp in the village has come on.
        [
          [24, 118, 1.5, '#4d4664', '#2f2b4a'],
          [74, 112, 1.2, '#5a4c62', '#3a2f4c'],
          [112, 108, 0.95, '#4b4764', '#322e50'],
          [212, 108, 0.95, '#544a66', '#372f50'],
          [252, 112, 1.25, '#4a4866', '#2c2c4c'],
          [300, 119, 1.55, '#5a4a5c', '#3a2c44'],
        ].map(([x, y, size, wall, roof]) =>
          put(
            x as number,
            y as number,
            size as number,
            house(wall as string, roof as string, '#ffcf7a'),
          ),
        ),
        fade('#39405c', '#141a2c', 'M0 116Q160 106 320 117V160H0z'),
        fade(
          '#8a7a72',
          '#3a3440',
          'M150 109h14C176 122 210 142 236 160H76C108 142 138 122 150 109z',
          0.75,
        ),
        line(
          '#2a2636',
          0.8,
          'M144 116h28M132 124h54M118 133h84M102 144h118M128 124l-8 9M150 116l-4 8M170 116l5 8M156 124v9M184 133l8 11M140 133l-6 11M168 133l3 11',
          0.45,
        ),
        [
          [30, 126],
          [80, 119],
          [246, 119],
          [296, 127],
        ].map(([x, y]) => glow('#ffb95c', x, y, 30, 0.45, 7)),
        glow('#ffb95c', 160, 118, 74, 0.8, 60),
        glow('#ffd98a', 160, 146, 66, 0.55, 12),
        put(146, 146, 1.55, maker({ shine: 0.45 })),
        // Hester, who sat up as well, is on her way home.
        put(188, 147, -1.4, person(LOOKS.oldWoman, { arm: 'M4-26q7 0 10-3' })),
      ],
      wisp(130, 86, 16),
      wisp(190, 78, 14),
    ),

  'A thistle that dreams': () =>
    paint(
      [
        sky('#160f33', '#8a4f8c'),
        stars(48, 9, 80),
        glow('#ff9ac4', 160, 112, 220, 0.4, 40),
        hills(92, 10, 9, '#44306a', '#6b4482'),
        put(62, 114, 1.15, house('#5a4668', '#38284c')),
        put(98, 114, 0.8, tree('#33284e', '#5a4576', '#1f1730')),
        fade('#3b2a52', '#150f26', 'M0 112Q160 104 320 114V160H0z'),
        (() => {
          const roll = dice(5);
          return Array.from({ length: 30 }, (_, index) => {
            const y = 116 + index * 1.5;
            return put(8 + roll() * 304, y, 0.36 + (index / 30) * 0.75, thistle(roll() * 16 - 8));
          });
        })(),
        glow('#ffb95c', 92, 126, 64, 0.35, 40),
        put(84, 140, 1.2, maker({ arms: 'out' })),
        put(262, 140, 1.4, unwriter()),
        put(172, 164, 2.5, thistle(-4)),
        glow('#ff8fd0', 172, 92, 70, 0.55),
        // What it is dreaming, as far as anybody can see.
        whisper(
          '#ffd6f2',
          1.1,
          'M184 56C200 50 214 58 208 68C200 74 194 62 206 54C222 44 238 52 232 62C226 68 220 56 232 46C244 36 258 40 256 48C252 54 246 44 254 34C260 26 270 24 276 26',
          0.7,
        ),
        motes(214, 72, 60, 58, 34, '#ffb4e4', 4),
      ],
      { x: 60, y: 96, size: 12, colour: '#ff9ad8' },
      { x: 128, y: 104, size: 14, colour: '#ff9ad8' },
      { x: 226, y: 98, size: 12, colour: '#ff9ad8' },
      { x: 296, y: 112, size: 14, colour: '#ff9ad8' },
    ),

  'A word with the rain': () =>
    paint([
      sky('#1b2740', '#5f7488'),
      cloud(60, 26, 2.3, '#2c3a52', 0.95),
      cloud(170, 18, 2.7, '#26334a', 0.95),
      cloud(276, 28, 2.2, '#2f3e56', 0.95),
      cloud(120, 36, 1.7, '#3b4b64', 0.9),
      cloud(230, 40, 1.6, '#3b4b64', 0.9),
      hills(100, 10, 2, '#3a5064', '#57707a'),
      mist(110, '#cfe0e6', 0.4),
      line(
        '#a9c4d8',
        0.7,
        Array.from(
          { length: 60 },
          (_, n) => `M${(n * 53) % 320} ${46 + ((n * 17) % 22)}l-1.5 7`,
        ).join(''),
        0.45,
      ),
      fade('#4a6a54', '#1a2c2a', 'M0 130Q140 92 320 134V160H0z'),
      rings(138, 128, 58, 2),
      // It stopped halfway, with a small lamp in every drop.
      (() => {
        const roll = dice(41);
        return Array.from({ length: 58 }, () => {
          const x = round(roll() * 320);
          const y = round(58 + roll() * 72);
          const size = round(0.6 + roll() * 0.7);
          return [
            glow('#ffd98a', x, y, 6 * size, 0.7),
            fill(
              '#eaf6ff',
              `M${x} ${y - 4 * size}c${1.7 * size} ${3 * size} ${2.1 * size} ${3.4 * size} ${2.1 * size} ${4.6 * size}a${2.1 * size} ${2.1 * size} 0 0 1${-4.2 * size} 0c0${-1.2 * size} ${0.4 * size}${-1.6 * size} ${2.1 * size}${-4.6 * size}z`.replace(
                /(\d)-/g,
                '$1 -',
              ),
              0.9,
            ),
          ];
        });
      })(),
      put(272, 134, 1.45, tree('#2f4f46', '#5a8068')),
      put(278, 138, 1.25, unwriter()),
      put(138, 132, 1.45, maker({ arms: 'both', shine: 0.4 })),
      grass(0, 320, 159, 9, '#12201f', 5),
    ]),

  'Don’t tell me': () =>
    paint(
      [
        gateAt('#7f9cc8', '#f4d2a4', 0),
        put(196, 146, 1.45, person(LOOKS.oldWoman, { arm: 'M-4-27q-7-2-8-10' })),
        put(210, 121, 1.1, loaf()),
        put(112, 150, 1.45, maker({ arms: 'out' })),
        // The only cup.
        put(66, 145, 1.4, cup()),
      ],
      wisp(92, 92, 16),
    ),

  'The workshop at the end': () =>
    paint(
      [
        room(26),
        put(214, 122, 1.9, table(104, '#8f6038')),
        glow('#ffc977', 200, 84, 130, 0.55, 80),
        // The plank, the plane and what comes off it.
        fade('#e6b878', '#b07f48', 'M150 65h112v7H150z'),
        fill('#fff0cc', 'M150 65h112v1.4H150z', 0.7),
        put(
          220,
          65,
          1.2,
          fade('#8a5b38', '#53341b', 'M-14 0v-7h22l6 3v4z'),
          fill('#c4d0da', 'M-3-7l5-8 3 1.5-4 6.5z'),
          line('#6b4524', 3, 'M9-7q5-1 4-6'),
        ),
        line(
          '#e6b878',
          1.6,
          'M206 62c-5-8 6-11 5-4s-10 2-7-5M196 66c-5-6 3-10 4-4M176 123c-5-6 4-9 4-3s-8 1-5-4M190 128c-4-5 4-8 3-2M236 126c-5-6 4-9 4-3s-8 1-5-4M252 131c-4-5 4-8 3-2',
        ),
        put(258, 128, 1.55, unwriter()),
        line('#141b2a', 6, 'M250 72Q240 66 233 58'),
        line('#8fa8d8', 0.7, 'M249 69Q240 63 234 56', 0.5),
        line('#2a1a14', 2, 'M120 40h70'),
        put(
          132,
          41,
          0.9,
          fade('#c4cfd8', '#7d8b98', 'M-6 8h12l-2 28h-8z'),
          fill('#a8733f', 'M-4 0h8v9h-8z'),
        ),
        put(156, 41, 0.9, fill('#a8733f', 'M-1.5 0h3v24h-3z'), fill('#93a2b0', 'M-9 24H9v7H-9z')),
        put(178, 41, 0.9, line('#a8733f', 3, 'M0 0v14'), line('#93a2b0', 3, 'M-8 18q8-8 16 0')),
        put(110, 140, 1.5, maker({ arms: 'out' })),
        tilt(0, put(140, 112, 1, fade('#e0b070', '#a87440', 'M-6-22h9v44h-9z'))),
        put(
          30,
          142,
          1,
          fill('#a87440', 'M-20-3h50v4h-50zM-16-8h50v4h-50zM-20-13h46v4h-46z'),
          fill('#ffe2b0', 'M-20-3h50v1h-50zM-16-8h50v1h-50zM-20-13h46v1h-46z', 0.5),
        ),
      ],
      wisp(182, 44, 22),
    ),

  'What people keep': () =>
    paint([
      sky('#f2b56a', '#f7dfae'),
      glow('#fff3cf', 60, 40, 130, 0.9, 80),
      hills(74, 9, 4, '#c99a86', '#d9b494'),
      put(26, 104, 1.5, house('#d9b88a', '#a8573f', '#7a5a4a')),
      put(292, 104, 1.6, house('#cda882', '#8f4c42', '#7a5a4a')),
      put(160, 96, 1.05, house('#d3b48c', '#9a5f4a', '#7a5a4a')),
      put(126, 97, 0.7, tree('#6f8f52', '#a9bf6a')),
      fade('#d9b98a', '#8a6548', 'M0 104H320V160H0z'),
      line(
        '#8a6548',
        0.8,
        'M0 116h320M0 130h320M0 146h320M40 104l-10 12M110 104l-6 12M210 104l5 12M280 104l12 12M70 116l-10 14M160 116v14M250 116l9 14',
        0.35,
      ),
      // Two stalls.
      [
        [72, '#c9574a', '#f4e4c4'],
        [252, '#4f8a86', '#f4e4c4'],
      ].map(([x, one, two]) =>
        put(
          x as number,
          124,
          1.3,
          line('#6b4524', 1.8, 'M-24 0v-46M24 0v-46'),
          fade('#a8733f', '#6b4524', 'M-28-18h56V0h-56z'),
          fill('#ffe2b0', 'M-28-18h56v1.5h-56z', 0.6),
          fill('#7fae5a', dot(-20, -21, 3.5) + dot(-13, -21, 3.5) + dot(-16.5, -26, 3.5)),
          fill('#e08a3c', dot(-3, -21, 3.5) + dot(4, -21, 3.5) + dot(0.5, -26, 3.5)),
          fill('#c9574a', dot(14, -21, 3.5) + dot(21, -21, 3.5) + dot(17.5, -26, 3.5)),
          [0, 1, 2, 3, 4, 5].map((n) =>
            fill(
              n % 2 ? (two as string) : (one as string),
              `M${-30 + n * 10}-46l${n < 3 ? 2 : -0}-10h9l1 10q-5 6-10 0z`,
            ),
          ),
          fill('#fff', 'M-28-56h56v2h-56z', 0.25),
        ),
      ),
      // The child tells it, and the old woman knows better.
      put(
        160,
        148,
        1,
        fade('#b9824a', '#6b4524', 'M-11-20H11Q17-10 11 0H-11Q-17-10-11-20z'),
        fill('#d9a868', oval(0, -20, 11, 2.2)),
        line('#53341b', 0.8, 'M-5-18.2Q-8-9-5 0M5-18.2Q8-9 5 0', 0.7),
        line('#4b525c', 1.6, 'M-13-15.4Q0-12.4 13-15.4M-13-4.5Q0-1.5 13-4.5'),
      ),
      put(160, 129, 1.05, person(LOOKS.child, { arm: 'M4-27q8-3 10-11' })),
      put(200, 152, 1.35, person(LOOKS.oldWoman, { arm: 'M-4-27q-8-2-10-9' })),
      put(118, 154, 1.3, maker({ back: true })),
      put(88, 156, 1.25, person(LOOKS.farmer)),
      put(234, 157, 1.25, person(LOOKS.boy)),
      put(44, 158, 1.3, person(LOOKS.weaver)),
      put(272, 159, 1.3, person(LOOKS.smith)),
    ]),

  'Market day': () =>
    paint([
      sky('#5a5a78', '#c9a884'),
      glow('#10121f', 250, 0, 190, 0.75, 90),
      hills(74, 9, 4, '#7f7080', '#94868c'),
      put(26, 104, 1.5, house('#a8927a', '#7a4438', '#5a4a4a')),
      put(292, 104, 1.6, house('#a08a72', '#6b3c3a', '#5a4a4a')),
      put(164, 96, 1.05, house('#a48e78', '#74483e', '#5a4a4a')),
      fade('#a88e6e', '#5a4636', 'M0 104H320V160H0z'),
      line(
        '#5a4636',
        0.8,
        'M0 116h320M0 130h320M0 146h320M40 104l-10 12M110 104l-6 12M210 104l5 12M280 104l12 12M70 116l-10 14M160 116v14M250 116l9 14',
        0.4,
      ),
      // The lantern over the baker’s door. Its flame lies on its side.
      line('#2a1f1c', 1.6, 'M50 62h16'),
      put(
        66,
        80,
        1.6,
        fill('#33261c', 'M-4-10h8v1.500h-8zM-4-1.500h8V0h-8z'),
        fill('#fff1c9', 'M-3.300-8.500h6.600v7h-6.600z', 0.35),
        glow('#ffb85a', 4, -4, 18, 0.7),
        fill('#ffb84a', 'M-2-2.500q1-3 5-3 6-.5 11-3-4 6-10 6.500-4 .5-6-.5z'),
      ),
      put(
        214,
        122,
        1.25,
        line('#53341b', 1.8, 'M-24 0v-46M24 0v-46'),
        fade('#8a6038', '#53341b', 'M-28-18h56V0h-56z'),
        fill(
          '#e8dcc4',
          dot(-18, -20, 2.6) + dot(-11, -20, 2.6) + dot(-4, -20, 2.6) + dot(3, -20, 2.6),
        ),
        [0, 1, 2, 3, 4, 5].map((n) =>
          fill(n % 2 ? '#d9cab0' : '#8f4a44', `M${-30 + n * 10}-46l2-10h9l1 10q-5 6-10 0z`),
        ),
      ),
      // They aren't asleep. They're only so heavy.
      put(196, 148, 1.2, person(LOOKS.weaver, { sit: true, asleep: true })),
      put(242, 150, 1.2, person(LOOKS.farmer, { sit: true, asleep: true })),
      put(276, 154, 1.2, person(LOOKS.boy, { sit: true, asleep: true })),
      put(86, 152, 1.25, person(LOOKS.oldWoman, { sit: true, asleep: true })),
      // The buns.
      fade('#8a6a4a', '#53341b', 'M44 151l24-3 6 5-26 3z'),
      fill('#d99a4a', oval(40, 156, 4, 2.4) + oval(56, 150, 4, 2.4) + oval(70, 158, 4, 2.4)),
      put(142, 154, 1.45, maker({ arms: 'both', shine: 0.5 })),
    ]),

  Floorboards: () =>
    paint(
      [
        room(248),
        put(76, 122, 1.75, table(76)),
        // The bench puts out a leaf.
        line('#5f8f4c', 1.6, 'M110 77c0-6 4-8 3-15'),
        [[113, 62, -70, 1.3]].map(([x, y, turn, size]) =>
          put(
            x,
            y,
            size,
            tilt(
              turn,
              fade('#a5d987', '#4f8f4a', 'M0 0C3-6 9-6 13 0 9 5 3 5 0 0z'),
              line('#e0f5c4', 0.4, 'M1 0H11', 0.7),
            ),
          ),
        ),
        put(76, 77, 1, smallBook()),
        // Two boards have gone through.
        fill('#0c0709', 'M196 136l26-3 8 5 16-3-3 12-20 3-9-4-16 3z'),
        line('#8a5b38', 1.8, 'M196 136l10 4M222 133l3 6M246 135l-9 5M243 147l-8-4M199 149l9-5'),
        glow('#8fe0a0', 120, 142, 120, 0.35, 26),
        // Moss and violets in every footprint.
        [
          [222, 143, 1],
          [186, 151, 1.05],
          [160, 139, 0.95],
          [124, 150, 1.05],
          [98, 138, 0.95],
          [62, 150, 1.05],
          [36, 139, 0.95],
        ].map(([x, y, size], index) =>
          put(
            x,
            y,
            size,
            index
              ? [
                  fill('#2f5a36', oval(0, 0, 13, 4.2)),
                  fill('#6fae58', oval(-1, -1, 10.5, 3)),
                  grass(-11, 11, 1, 6, '#7fbf5f', index),
                  fill(
                    '#a88af0',
                    dot(-6, -6, 1.7) +
                      dot(-3.5, -6.5, 1.7) +
                      dot(-4.8, -4.5, 1.7) +
                      dot(4, -7.5, 1.7) +
                      dot(6.5, -7, 1.7) +
                      dot(5.2, -5.3, 1.7),
                  ),
                  fill('#ffe08a', dot(-4.8, -5.8, 0.8) + dot(5.2, -6.6, 0.8)),
                ]
              : [],
          ),
        ),
        rings(272, 140, 44, 2, '#a9e8a0'),
        put(276, 146, 1.55, maker({ shine: 0.4 })),
      ],
      wisp(168, 104, 22),
      { x: 206, y: 120, size: 12, colour: '#a9f0a0' },
    ),

  'A knot in an apron': () =>
    paint(
      [
        gateAt('#6f8cc0', '#eec09a', 4),
        // The corner of the apron, and nothing in it.
        put(196, 146, 1.6, person(LOOKS.oldWoman, { arm: 'M4-26q7 3 9 9' })),
        fade('#fff6e4', '#d9c4a4', 'M196 118l19-9 3 7-14 20z'),
        put(128, 150, 1.5, maker({ back: true })),
        put(286, 148, 1.2, person(LOOKS.farmer)),
      ],
      wisp(92, 88, 16),
      wisp(76, 98, 12),
    ),

  'The eight': () =>
    paint(
      [
        sky('#0a1026', '#141f44'),
        // Eight valleys, like sheets in a drawer. Everybody in them is asleep.
        Array.from({ length: 8 }, (_, n) => {
          const y = 62 + n * 12.5;
          const cold = [
            '#5a6fa8',
            '#51659e',
            '#485b93',
            '#3f5187',
            '#37477a',
            '#2f3d6c',
            '#27345e',
            '#202b50',
          ][n];
          return [
            hills(y, 5, n * 2.3 + 1, cold, '#141c3a'),
            line(
              '#c4d6ff',
              0.7,
              hills(y, 5, n * 2.3 + 1, cold)[0]
                .d.replace(/^M0 160L/, 'M')
                .replace(/V160z$/, ''),
              0.55 - n * 0.04,
            ),
            put(
              40 + ((n * 83) % 250),
              y + 7,
              0.42,
              fill('#141c38', 'M-13 0v-14h26V0zM-16-13L-8-25H9l7 12z'),
              fill('#8fa8e8', 'M-8-11h6v6h-6z', 0.55),
            ),
            put(
              76 + ((n * 137) % 220),
              y + 7,
              0.34,
              fill('#141c38', 'M-13 0v-14h26V0zM-16-13L-8-25H9l7 12z'),
              fill('#8fa8e8', 'M-8-11h6v6h-6z', 0.55),
            ),
          ];
        }),
        // They breathe in their sleep, slowly, and all together.
        Array.from({ length: 8 }, (_, n) => {
          const [x, y] = [22 + n * 39.5, 148 - (n % 2) * 7];
          return [
            glow('#a9c4ff', x, y - 4, 20, 0.45),
            whisper('#dce8ff', 0.9, `M${x - 7} ${y + 4}q7 1 8-5t6-6q5 0 4 4-1.500 3-4 1.500`, 0.75),
            fill('#eef4ff', dot(x + 3, y - 12, 0.8) + dot(x - 3, y - 7, 0.5), 0.8),
          ];
        }),
        // The valley that is awake, on top of them all.
        glow('#ffbf66', 160, 48, 170, 0.5, 30),
        stars(30, 6, 36),
        fade('#4a5a48', '#26323a', 'M0 54Q80 44 160 50T320 48V60Q240 58 160 61T0 65z'),
        put(236, 53, 0.55, house('#6a5560', '#42334a')),
        put(262, 52, 0.45, house('#6a5560', '#42334a')),
        put(212, 54, 0.45, tree('#3b5548', '#6a8a64')),
        put(120, 58, 0.92, maker({ pose: 'kneel', shine: 0.3 })),
        put(156, 57, 0.95, unwriter()),
      ],
      wisp(96, 40, 14),
    ),

  Mythwood: (look = BURNT_STICK) =>
    paint(
      [
        sky('#14243f', '#b98a5a'),
        stars(40, 12, 60),
        glow('#ffdf9a', 160, 70, 190, 0.85, 90),
        hills(108, 9, 8, '#5a6a6a', '#8a8468'),
        mist(116, '#ffe6b0', 0.5),
        fade('#5f7a48', '#1f3028', 'M0 128Q160 112 320 128V160H0z'),
        // One ring for every time that anyone began with "Once".
        [58, 44, 31, 19].map((r, n) =>
          line('#fff0c0', 0.8, oval(166, 48, r * 1.7, r), 0.16 + n * 0.07),
        ),
        fade(
          '#8a6fb4',
          '#2f2446',
          'M146 138C152 116 150 96 146 74 138 62 122 58 108 44l5-3c14 10 26 14 36 20L148 26h6l6 32c8-14 12-26 24-38l5 3c-8 14-14 28-18 40 12-8 24-10 36-20l3 4c-12 12-26 18-36 28-2 22 0 42 8 65z',
        ),
        fill('#ffdf9a', 'M150 136c4-20 4-42 0-62l3-2c4 20 5 44 1 66z', 0.4),
        line('#2f2446', 1, 'M160 132c2-18 2-36-1-54M168 130c0-16-1-30 0-46', 0.6),
        (() => {
          const roll = dice(27);
          const boughs = [
            [108, 38, 24],
            [142, 20, 27],
            [184, 16, 28],
            [216, 38, 23],
            [164, 34, 22],
            [84, 52, 13],
            [238, 54, 12],
          ];
          // Every bough is a heap of small clouds of leaves, and each layer is nearer to the light.
          return ['#3a2c66', '#5c479a', '#7f66c4', '#a68ee6', '#d3c2ff'].map((colour, n) =>
            fill(
              colour,
              boughs
                .flatMap(([x, y, r]) =>
                  Array.from({ length: 11 }, (_, index) => {
                    const a = index * 2.4 + n;
                    const far = r * 0.78 * Math.sqrt(index / 11) * (1 - n * 0.1);
                    return dot(
                      round(x - n * 2 + far * Math.cos(a)),
                      round(y - n * 2.3 + far * Math.sin(a)),
                      round(r * (0.4 - n * 0.065) * (0.8 + roll() * 0.4)),
                    );
                  }),
                )
                .join(''),
              [1, 1, 0.9, 0.7, 0.55][n],
            ),
          );
        })(),
        ...['#443474', '#b9a2f2', '#e9deff'].map((colour, n) =>
          dabs(colour, [0.45, 0.6, 0.6][n], [130, 120, 60][n], 31 + n, (a, b) => {
            const [x, y, r] = (
              [
                [108, 38, 26],
                [142, 20, 28],
                [184, 16, 29],
                [216, 38, 24],
                [164, 34, 24],
                [84, 52, 14],
                [238, 54, 13],
              ] as const
            )[Math.floor(a * 6.99)];
            const angle = a * 900;
            const out = r * Math.sqrt(b);
            return [
              x + Math.cos(angle) * out - n * 2,
              y + Math.sin(angle) * out + 4 - n * 5,
              5.5 - n,
              1.8 - n * 0.3,
              a * 2300,
            ];
          }),
        ),
        dabs('#1f120c', 0.35, 40, 9, (a, b) => [
          149 + a * 24,
          66 + b * 66,
          10 + b * 12,
          0.5,
          86 + a * 8,
        ]),
        dabs('#ffd9a0', 0.2, 20, 10, (a, b) => [
          149 + a * 14,
          66 + b * 66,
          8 + b * 12,
          0.4,
          88 + a * 6,
        ]),
        fill(
          '#ffe9a8',
          dot(96, 78, 1.3) +
            dot(228, 84, 1.2) +
            dot(122, 92, 1) +
            dot(206, 100, 1.3) +
            dot(250, 104, 1) +
            dot(82, 108, 1.2),
        ),
        put(188, 143, 1, keepsake(look, 50, { lean: -14, shine: 0 })),
        put(124, 142, 1.35, maker({ pose: 'sit' })),
        put(
          150,
          142,
          1,
          fill('#c9574a', 'M-9 0q9-4 18 0l-2 2H-7z'),
          fill('#f0d9a8', oval(-2, -2.5, 4, 2)),
          fill('#c9574a', dot(4, -3, 2)),
        ),
        grass(0, 320, 159, 10, '#16241f', 5),
      ],
      wisp(70, 84, 18),
      wisp(260, 76, 20),
      wisp(196, 118, 14),
    ),

  'The light in the trench': () =>
    paint(
      [
        sky('#22264f', '#e08a5a'),
        stars(20, 4, 40),
        glow('#ffb07a', 160, 88, 220, 0.7, 36),
        hills(88, 9, 11, '#5a4468', '#8a5a66'),
        firs(210, 318, 98, 18, '#3a2e4a', 8),
        firs(4, 70, 98, 16, '#3a2e4a', 9),
        fade('#6b5344', '#33262a', 'M0 100Q160 92 320 101V160H0z'),
        // The light has nearly gone by the time you get there.
        glow('#ffd98a', 160, 112, 90, 0.35, 34),
        // The trench, in steps, with the last of the light on its walls.
        fade('#4a352c', '#8a5a3a', 'M70 108H250L226 160H94z'),
        fade('#8a6040', '#c98a4c', 'M88 118H232L212 160H108z'),
        fade('#4a3228', '#a8743f', 'M106 130H214L200 160H120z'),
        glow('#ffe0a0', 160, 158, 46, 0.6, 14),
        line('#fff0c0', 0.9, 'M70 108H250M88 118H232', 0.55),
        fill('#cf7a4b', 'M94 113h9l-1 5h-7z'),
        fill('#b4c2cd', 'M214 112h8v6h-8z'),
        fill('#cf7a4b', dot(222, 126, 3)),
        [58, 86].map((x) => line('#a87440', 1.6, `M${x} 96L${x + 14} 128`)),
        line('#a87440', 1.2, 'M61 102l28 0M65 111h28M69 120h28'),
        put(38, 118, 1.25, person(LOOKS.farmer, { arm: 'M4-27q8 0 10-6' })),
        line('#8a5b38', 2, 'M52 122V72'),
        fill('#93a2b0', 'M48 118h8v8q-4 4-8 0z'),
        put(284, 118, 1.25, person(LOOKS.smith)),
        put(306, 121, 1.2, person(LOOKS.boy)),
        line('#8a5b38', 2, 'M295 124V84'),
        fill('#93a2b0', 'M291 118h8v8q-4 4-8 0z'),
        put(22, 128, 1.15, person(LOOKS.oldWoman)),
        put(254, 136, 1.25, maker({ arms: 'both' })),
      ],
      wisp(150, 86, 22),
      wisp(176, 60, 14),
      wisp(134, 48, 12),
    ),

  'Ten past three': () =>
    paint([
      room(238, '#33303f'),
      glow('#04070d', 268, 50, 130, 0.45, 70),
      // The clock on the wall.
      fade('#8a6548', '#4a3224', dot(152, 52, 13)),
      fill('#f4e8cc', dot(152, 52, 10.5)),
      line('#3a2a20', 1.3, 'M152 52l6.300 1'),
      line('#3a2a20', 0.9, 'M152 52l7.400-4.500'),
      fill('#3a2a20', dot(152, 52, 1.1)),
      glow('#ffc977', 116, 116, 110, 0.6, 62),
      // The bed. He has turned his face to the window.
      fill('#000', oval(206, 151, 72, 5), 0.4),
      fade('#8a5b38', '#3e2519', 'M136 104h6v46h-6zM268 92h7v58h-7z'),
      fade('#6b4530', '#3a241a', 'M140 134h130v11H140z'),
      fade('#e6e2dc', '#a9a6b4', 'M226 118q20-8 42 0v14h-42z'),
      fade('#5a7a9c', '#2f4463', 'M142 134q4-16 32-17 34-4 58 4l2 14z'),
      line('#8fb0cc', 0.8, 'M150 132q8-10 26-11M172 133q12-11 34-10M200 134q10-9 26-8', 0.5),
      put(
        242,
        119,
        1.5,
        fill('#d9a886', oval(0, 0, 6, 5.4)),
        fill('#d9a886', 'M5-1.500l3.200 1.700-3 1.300z'),
        fill('#b9b2a8', 'M-6 0C-7-6-2-7 1-5.600-2-4-3-1-3.500 3-5 3-6 2-6 0z'),
        line('#5a3a2c', 0.7, 'M1.600-1q1.200.9 2.400 0'),
      ),
      // Somebody sits up with him.
      put(110, 152, 1.45, maker({ pose: 'sit', arms: 'out', shine: 0.4 })),
      put(78, 140, 1, table(26)),
      put(78, 113, 1.3, lantern()),
    ]),

  'More than two sides': () =>
    paint(
      [
        // Three ways out, and the maker takes them all.
        [
          [
            62,
            [
              sky('#3f86c4', '#dcebd0'),
              hills(104, 12, 3, '#6da07c', '#8fbf74'),
              hills(128, 6, 5, '#8fc06a', '#5a8f4c'),
              cloud(170, 50, 1, '#fff', 0.7),
            ],
          ],
          [
            160,
            [
              // The same afternoon, wherever they are.
              sky('#3f86c4', '#dcebd0'),
              cloud(120, 40, 0.8, '#fff', 0.7),
              hills(108, 9, 6, '#7fb0a4', '#a9cdb4'),
              put(88, 134, 1.7, house('#c9b08a', '#9c5a42', '#5a6b7a')),
              hills(134, 3, 2, '#8fc06a', '#4c7f48'),
            ],
          ],
          [
            258,
            [
              sky('#3f86c4', '#dcebd0'),
              cloud(200, 56, 0.9, '#fff', 0.7),
              fade('#8fc4dc', '#2f6a94', 'M0 104H320V160H0z'),
              line('#ffe9c4', 1.2, 'M120 110h50M134 118h60M110 128h44M150 140h50', 0.6),
              fade('#8a5b38', '#53341b', 'M150 132h90v5h-90zM160 137h4v23h-4zM196 137h4v23h-4z'),
            ],
          ],
        ].map(([x, view]) => throughDoor(x as number, view as Strokes[])),
        // The wall runs round the picture one way and round the doors the other, which leaves them open.
        fade(
          '#1d1744',
          '#352a68',
          `M0 0H320V160H0z${[62, 160, 258].map((x) => `M${x - 30} 150H${x + 30}V84a30 30 0 0 0-60 0z`).join('')}`,
        ),
        stars(60, 15, 150),
        [62, 160, 258].map((x) => [
          line('#b4a4ff', 5, `M${x - 30} 150V84a30 30 0 0 1 60 0v66`, 0.3),
          line('#efe9ff', 1.4, `M${x - 30} 150V84a30 30 0 0 1 60 0v66`),
        ]),
        fade('#2a2352', '#0f0b22', 'M0 146Q160 138 320 146V160H0z'),
        [62, 160, 258].map((x) => glow('#cfc4ff', x, 150, 46, 0.6, 8)),
        put(62, 146, 1.2, maker({ back: true })),
        put(160, 148, 1.3, maker({ shine: 0.3 })),
        put(252, 146, 1.15, maker({ arms: 'out' })),
        put(284, 146, 1.1, person(LOOKS.farmer, { arm: 'M-4-27q-7 1-10 1' })),
        fill('#f0d9a8', 'M264 113h9l-1 4h-8z'),
      ],
      { x: 110, y: 60, size: 16, colour: '#c4b4ff' },
      { x: 210, y: 52, size: 18, colour: '#c4b4ff' },
    ),

  'Halfway up the hill': () =>
    paint(
      [
        sky('#3f5590', '#f0a884'),
        stars(18, 9, 40),
        glow('#ffd0a0', 40, 104, 170, 0.8, 50),
        hills(104, 9, 4, '#4f5a84', '#7a6c88'),
        // The hill, with the workshop at the top and the way up.
        fade('#5f7f5a', '#1c2c2c', 'M0 150C70 146 130 128 190 96s90-26 130-26v90H0z'),
        fade(
          '#d9b888',
          '#8a6c52',
          'M20 160C90 146 128 134 158 118s70-30 104-40l8 2c-30 12-60 26-88 42s-74 30-108 38z',
          0.85,
        ),
        put(278, 80, 0.95, house('#6b4a3a', '#3a2b3c')),
        put(142, 131, 1.5, person(LOOKS.oldWoman, { arm: 'M4-27q8 0 9-8' })),
        put(160, 107, 0.8, lantern()),
        grass(0, 150, 160, 9, '#14201f', 6),
        grass(196, 320, 158, 10, '#14201f', 8),
      ],
      wisp(246, 60, 14),
    ),

  'The missing chapter': () =>
    paint(
      [
        sky('#6f9cc4', '#f7d9ae'),
        glow('#fff3cf', 250, 84, 130, 1, 70),
        hills(90, 11, 7, '#8f9cb4', '#c9b8ae'),
        mist(100, '#fff3dc', 0.6),
        firs(170, 300, 106, 18, '#6f8a88', 6),
        fade('#8fae7a', '#4c6f50', 'M0 110Q160 100 320 108V160H0z'),
        // The river that she came up from.
        fade('#e6f0f0', '#7faac0', 'M320 116C268 118 236 122 226 130s16 16 60 30h34z'),
        line('#fff', 1, 'M262 126h22M276 136h26M296 147h18M244 131h12', 0.75),
        // The kitchen door, and the porridge.
        fade('#c9a878', '#8a6a4c', 'M0 40h104v96H0z'),
        fade('#9c5a42', '#6f3d32', 'M0 22h94l22 24H0z'),
        roofTiles(-20, 0, 94, 116, 22, 46),
        fill('#fff', 'M0 22h94l1.5 1.6H0z', 0.4),
        line('#7a5a40', 0.8, 'M0 62h40M0 84h40M0 108h40M88 72h16M88 98h16', 0.5),
        fade('#5a3420', '#a86a38', 'M46 136V72q0-6 6-6h28q6 0 6 6v64z'),
        glow('#ffb95c', 66, 104, 42, 0.8, 46),
        fill('#a9c9d9', 'M14 62h20v20H14z'),
        line('#6b4524', 1.8, 'M14 62h20v20H14zM24 62v20M14 72h20'),
        put(66, 138, 1.5, person(LOOKS.firstMaker, { arm: 'M4-27q8 1 13 1' })),
        fade('#4a5563', '#262d38', 'M88 98h22q0 9-11 9t-11-9z'),
        line('#262d38', 2, 'M86 99L78 97'),
        fill('#f0dfb6', oval(99, 98, 10, 2)),
        line('#8a94a0', 1.6, 'M96 94q-4-6 0-10t0-10M103 94q-4-6 0-10t0-10', 0.7),
        put(204, 142, 1.45, person(LOOKS.sister, { arm: 'M-4-27q-8 0-11-8' })),
        fill(
          '#a9d3e6',
          dot(192, 148, 1.5) + dot(214, 149, 1.3) + dot(222, 145, 1) + dot(230, 142, 1.2),
          0.9,
        ),
        put(142, 146, 1.35, maker()),
        grass(108, 320, 159, 8, '#3b5a40', 8),
      ],
      wisp(120, 74, 16),
    ),

  'Nine lamps': () =>
    paint([
      sky('#0d1230', '#5a4a86'),
      stars(50, 13, 70),
      glow('#ffcf8a', 160, 110, 230, 0.7, 60),
      hills(96, 9, 3, '#3a3a6a', '#5a4f80'),
      hills(110, 6, 8, '#2f3a58', '#46506a'),
      fade('#3a4a48', '#121a22', 'M0 124Q160 112 320 124V160H0z'),
      // The valleys open into one another.
      [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => {
        const x = 160 + n * 34;
        const y = 116 + n * n * 1.3;
        const size = 1.05 + Math.abs(n) * 0.09;
        return [
          glow('#ffc977', x, y - 34 * size, 34, 0.75),
          put(
            x,
            y,
            size,
            fill('#6a559c', 'M-10 0v-34q0-10 10-10t10 10V0H7v-33q0-7-7-7t-7 7V0z'),
            fade(
              [
                '#4f6a9c',
                '#7a5a8f',
                '#5a8a86',
                '#8a6a4c',
                '#c98a4c',
                '#6f8a4c',
                '#4c7a9c',
                '#8f5a6a',
                '#5a5a9c',
              ][n + 4],
              '#ffd9a0',
              'M-7 0v-33q0-7 7-7t7 7V0z',
            ),
            fill('#fff', 'M-10 0v-34q0-10 10-10-9 1-9 10V0z', 0.3),
          ),
          put(x, y - 44 * size, 1, lantern()),
          n % 2
            ? put(
                x,
                y + 1,
                0.62,
                person([LOOKS.weaver, LOOKS.farmer, LOOKS.boy, LOOKS.smith][(n + 3) / 2]),
              )
            : [],
        ];
      }),
      put(132, 154, 1.15, maker({ back: true, shine: 0.35 })),
      put(188, 154, 1.15, person(LOOKS.firstMaker, { back: true })),
      grass(0, 320, 160, 8, '#0c1219', 4),
    ]),

  'Moonwell Pass': () =>
    paint(
      [
        sky('#0c1838', '#5a6ea8'),
        stars(18, 12, 60),
        glow('#c4dcff', 176, 70, 150, 0.6, 90),
        // Clouds, because the moon isn't up there.
        cloud(60, 24, 1.3, '#8a9cc8', 0.5),
        cloud(170, 14, 1.5, '#8a9cc8', 0.4),
        cloud(276, 26, 1.1, '#8a9cc8', 0.5),
        // The two white peaks.
        fade('#7486b4', '#33426e', 'M-20 134L24 74 40 82 84 24 112 62 122 56 158 134z'),
        fade('#6c7eac', '#2f3d68', 'M190 134L222 72 232 78 262 18 292 66 304 60 344 134z'),
        fill(
          '#1d2950',
          'M84 24L112 62 122 56 158 134H116L96 84zM262 18L292 66 304 60 344 134H300L272 80z',
          0.4,
        ),
        fade(
          '#ffffff',
          '#b9c9ea',
          'M84 24L112 62 104 66 98 58 92 72 84 56 74 68 68 58 56 64zM262 18L292 66 282 68 274 56 268 74 258 58 250 66 244 56z',
        ),
        fill(
          '#6f86bc',
          'M84 24L112 62 104 66 98 58 92 72zM262 18L292 66 282 68 274 56 268 74z',
          0.35,
        ),
        fade(
          '#e6eefc',
          '#8fa3cc',
          'M24 74L40 82 34 90 26 86 18 92 12 90zM222 72L232 78 226 88 220 84 214 88z',
          0.9,
        ),
        mist(118, '#cfe0ff', 0.4),
        // Snow on the pass, and a bare ring round the well where everything grows.
        fade('#e2ebfa', '#8398c4', 'M0 126Q60 112 176 118T320 122V160H0z'),
        fade('#6f9a68', '#2f5240', oval(180, 142, 104, 19)),
        dabs('#cfe6a8', 0.35, 70, 6, (a, b) => {
          const angle = a * Math.PI * 2;
          return [
            180 + Math.cos(angle) * 100 * Math.sqrt(b),
            142 + Math.sin(angle) * 17 * Math.sqrt(b),
            4,
            0.7,
            -80 + a * 30,
          ];
        }),
        // The light of the moon, out of the water.
        fade('#dceaff00', '#dceaff88', 'M152 118L126 0H234L208 118z'),
        fade('#f4f9ff00', '#f4f9ff99', 'M162 118L150 20H210L198 118z'),
        fade('#a9b4cc', '#4a5678', 'M146 118v20q34 13 68 0v-20z'),
        line(
          '#38425f',
          0.8,
          'M146 126q34 13 68 0M146 133q34 13 68 0M160 124v7M180 127v7M200 124v7M170 133v8M190 133v8',
          0.7,
        ),
        fade('#d3dcec', '#8c98b4', oval(180, 118, 37, 9)),
        fill('#14305c', oval(180, 118, 29, 6.2)),
        glow('#ffffff', 180, 118, 34, 0.9, 10),
        fill('#fffbe8', oval(180, 118.5, 12, 3.4)),
        fill('#d9d3b8', oval(176, 118, 2.4, 0.7) + oval(184, 119.4, 1.7, 0.5), 0.8),
        ['M166 110c-8-12 6-20-2-36', 'M180 108c6-14-6-24 2-42', 'M195 110c8-12-6-22 2-34'].map(
          (d) => whisper('#e6f0ff', 1.5, d, 0.7),
        ),
        motes(180, 66, 60, 80, 34, '#e6f0ff', 5),
        // Herbs of every kind.
        [
          [92, 146, '#cfd4f2'],
          [106, 137, '#e2743c'],
          [112, 151, '#f5d75a'],
          [128, 143, '#d777c4'],
          [138, 154, '#a9c8ff'],
          [158, 151, '#f0f4ff'],
          [180, 156, '#e2743c'],
          [202, 151, '#cfd4f2'],
          [222, 154, '#f5d75a'],
          [230, 141, '#d777c4'],
          [246, 150, '#a9c8ff'],
          [256, 138, '#f0f4ff'],
          [268, 146, '#e2743c'],
        ].map(([x, y, colour], n) =>
          put(
            x as number,
            y as number,
            1.1 + (n % 3) * 0.18,
            line(
              '#24482f',
              0.9,
              'M0 0q-1-5 0-10M0-2q-4-2-5-6M0-2q4-2 5-6M0-1q-5 0-8-3M0-1q5 0 8-3',
            ),
            fill('#7fb878', 'M0-3q-5-1-7-4 6-1 7 4zM0-3q5-1 7-4-6-1-7 4z'),
            fill(
              colour as string,
              dot(0, -11, 1.9) + dot(-5, -8.5, 1.5) + dot(5, -8.5, 1.5) + dot(-2.4, -9.6, 1.2),
            ),
            fill('#fff', dot(-0.6, -11.6, 0.6), 0.7),
          ),
        ),
        put(60, 150, 1.35, maker({ arms: 'out', shine: 0.5 })),
      ],
      wisp(92, 104, 18),
    ),

  'A night of yours': () =>
    paint(
      [
        sky('#070c22', '#3a4f94'),
        line('#a9bfff', 26, 'M-10 70Q120 10 330 40', 0.06),
        line('#cfdcff', 11, 'M-10 68Q120 12 330 36', 0.08),
        stars(150, 19, 104),
        moon(214, 48, 25),
        hills(112, 9, 6, '#26356a', '#3a4a80'),
        mist(122, '#cfdcff', 0.35),
        firs(236, 320, 124, 20, '#141f40', 7),
        firs(0, 44, 124, 26, '#141f40', 3),
        // The wall behind the workshop.
        fade('#4a5470', '#1f2638', 'M0 128H320V160H0z'),
        line(
          '#161c2c',
          1,
          'M0 138h320M0 149h320M24 128v10M66 128v10M108 128v10M150 128v10M192 128v10M234 128v10M276 128v10M44 138v11M88 138v11M130 138v11M172 138v11M214 138v11M256 138v11M298 138v11',
          0.6,
        ),
        fill('#cfdcff', 'M0 128H320v1.2H0z', 0.4),
        put(112, 130, 1.5, maker({ pose: 'sit', back: true, shine: 0.45 })),
        put(158, 130, 1.45, person(LOOKS.firstMaker, { sit: true, back: true })),
        put(134, 128, 0.85, lantern()),
      ],
      wisp(60, 92, 18),
      wisp(268, 104, 14),
    ),

  'How Hester tells it': () =>
    paint(
      [
        gateAt('#6a80b4', '#f0b48c', 6),
        fade('#7a7f94', '#3a4056', 'M20 128H172V156H20z'),
        line(
          '#2a3044',
          1,
          'M20 141h152M44 128v13M82 128v13M120 128v13M62 141v15M102 141v15M142 141v15',
          0.6,
        ),
        fill('#ffe0d0', 'M20 128H172v1.300H20z', 0.4),
        put(52, 130, 1.4, person(LOOKS.firstMaker, { sit: true })),
        put(84, 130, 1.4, person(LOOKS.sister, { sit: true })),
        put(134, 130, 1.4, maker({ pose: 'sit' })),
        // As big as a haystack.
        put(222, 148, 1.6, person(LOOKS.oldWoman, { arm: 'M4-27q9-4 12-14M-4-27q-9-4-12-14' })),
        line('#ffe2a0', 1, 'M190 72q32-26 64 0M184 84q-4 6-3 13M260 84q4 6 3 13', 0.6),
      ],
      wisp(110, 82, 14),
    ),

  'Whose dream it is': () =>
    paint(
      [
        sky('#0a1430', '#1f3a5a'),
        glow('#a9d0ff', 178, 70, 170, 0.6, 100),
        // A cave of roots, with somebody enormous in it.
        fill('#060b18', 'M0 0H320V14C280 26 262 10 236 22S190 14 164 20 110 12 84 24 34 18 0 34z'),
        fill('#060b18', 'M0 0V160H26C10 120 34 80 16 52 8 40 20 30 36 18L30 0z'),
        fill('#060b18', 'M320 0V160h-22c14-40-10-80 8-114z'),
        line(
          '#0d1730',
          3,
          'M60 18q4 18-4 30M120 14q-4 16 4 26M206 16q6 14 0 26M262 14q-4 20 6 34M90 18q2 10 8 14',
        ),
        put(
          184,
          154,
          3.3,
          glow('#a9c8ff', 0, -20, 34, 0.35, 30),
          fade(
            '#c4dcff',
            '#3f5f94',
            'M-6-27C-11-24-17-23-20-18-23-13-24-6-26 0H26C24-6 23-13 20-18 17-23 11-24 6-27 3-28-3-28-6-27z',
            0.5,
          ),
          line(
            '#dcebff',
            0.35,
            'M-12-22C-15-16-16-8-17-1M-5-24C-7-17-8-9-8.500-3M5-24C7-17 8-9 8.500-3M12-22C15-16 16-8 17-1M-19-17C-14-13-12-8-11-4M19-17C14-13 12-8 11-4',
            0.28,
          ),
          line(
            '#eaf3ff',
            0.3,
            'M-6-27C-11-24-17-23-20-18-23-13-24-6-26 0M6-27C11-24 17-23 20-18 23-13 24-6 26 0',
            0.6,
          ),
          // The blanket, round their shoulders, as far as it will reach.
          fade(
            '#d08464',
            '#8a4a48',
            'M-6.500-27.300C-11-24.500-17-23.500-20.500-18.500-19-14-14-14.500-10-13-4-10.500 4-10.500 10-13 14-14.500 19-14 20.500-18.500 17-23.500 11-24.500 6.500-27.300 3-24.500-3-24.500-6.500-27.300z',
          ),
          line(
            '#f0b48a',
            0.4,
            'M-19-17.500C-12-19-6-15 0-15S12-19 19-17.500M-14-22.300C-9-22 0-18.500 14-22.300M-14-23Q-15-18-13-14.300M-8-26Q-9-18-6.500-12.300M0-25V-11.300M8-26Q9-18 6.500-12.300M14-23Q15-18 13-14.300',
            0.65,
          ),
          // The head nods a little, for somebody who has promised to stay awake.
          put(
            1,
            0.5,
            1,
            tilt(
              3,
              fade(
                '#d3e4ff',
                '#7fa3dc',
                'M.6-43.600C-7-42.500-9.300-35-8.300-27.400-3-24 3-24 8.300-27.400 9.300-35 7.500-42 .6-43.600z',
                0.62,
              ),
              line(
                '#f4f9ff',
                0.3,
                'M-8.300-27.400C-9.300-35-7-42.500.6-43.600 7.500-42 9.300-35 8.300-27.400',
                0.7,
              ),
              fill(
                '#24406e',
                'M-.4-40.300c-4.800.4-6.500 5.700-5.300 11 3.200 2.400 7.400 2.400 10.600 0C6.100-34.500 4.500-39.900-.4-40.300z',
                0.3,
              ),
              fade(
                '#f4f9ff',
                '#a9c6f2',
                'M-.4-39.500C-4.200-39.200-5.400-35.500-4.900-32.300-4.300-29.300-2.400-27.300-.4-27.200 1.700-27.300 3.600-29.300 4.200-32.300 4.700-35.500 3.300-39.200-.4-39.500z',
                0.8,
              ),
              glow('#ffffff', -1.6, -36, 5, 0.5, 4),
              // A round and friendly face, that is only very tired.
              glow('#f0a8b8', -3.1, -31.4, 1.7, 0.4),
              glow('#f0a8b8', 2.5, -31.4, 1.7, 0.4),
              line(
                '#34568c',
                0.38,
                'M-3.500-33.400q1.100 1 2.200 0M.7-33.400q1.100 1 2.200 0M-1.200-30q.9.700 1.800 0',
                0.75,
              ),
              line('#34568c', 0.25, 'M-3.300-35.300q.9-.6 1.900-.3M.8-35.600q1-.3 1.900.3', 0.35),
              line('#34568c', 0.25, 'M-.6-31.800q.3.300.6 0', 0.4),
            ),
          ),
        ),
        // Mana comes off them like steam.
        [
          'M132 84c-8-12 6-20-2-34',
          'M150 28c-6-8 4-12 0-20',
          'M224 28c6-8-4-12 0-20',
          'M242 80c8-12-6-20 2-36',
          'M266 110c8-10-4-18 4-30',
          'M104 112c-8-10 4-18-4-30',
        ].map((d) => whisper('#c4dcff', 1.4, d, 0.8)),
        motes(184, 60, 170, 60, 30, '#a9d0ff', 2),
        fill('#0b1220', 'M0 154Q160 146 320 154V160H0z'),
        put(92, 156, 0.95, maker({ arms: 'up', shine: 0.35 })),
      ],
      { x: 128, y: 44, size: 16, colour: '#a9d0ff' },
      { x: 248, y: 40, size: 18, colour: '#a9d0ff' },
      { x: 268, y: 74, size: 13, colour: '#a9d0ff' },
      { x: 100, y: 76, size: 14, colour: '#a9d0ff' },
      wisp(62, 118, 20),
    ),

  Practice: () =>
    paint([
      sky('#6fa8d0', '#f0e2b8'),
      glow('#fff6d4', 70, 40, 130, 0.9, 80),
      cloud(238, 34, 1.2, '#fff', 0.75),
      cloud(292, 58, 0.8, '#fff', 0.6),
      hills(98, 11, 9, '#8fb0a0', '#b4c99a'),
      fade('#9cc070', '#4f7f48', 'M0 122Q160 112 320 122V160H0z'),
      fill('#000', oval(134, 140, 66, 5), 0.2),
      // One barn, held up for an hour without using their hands.
      put(
        134,
        84,
        2.35,
        fade('#b5503f', '#7a3230', 'M-26 0v-18L-14-30h28l12 12V0z'),
        fade('#6f4a3a', '#4a2f2a', 'M-29-16L-15-32h30l14 16-2 2L13-29.5h-26L-27-14z'),
        fade('#f0dfc0', '#c9ac80', 'M-8 0v-14H8V0z'),
        line('#7a3230', 1, 'M-8 0L8-14M8 0L-8-14M0-14V0M-8-14H8V0H-8z'),
        fill('#3a2420', 'M-3.5-24h7v5h-7z'),
        dabs('#3a1418', 0.25, 34, 4, (a, b) => [-25 + a * 50, -3 - b * 15, 4 + b * 6, 0.35, 90]),
        dabs('#ffb0a0', 0.16, 24, 5, (a, b) => [-25 + a * 50, -3 - b * 15, 4 + b * 6, 0.3, 90]),
        line(
          '#2a1512',
          0.35,
          'M-27-15.500L-14.500-30H14.500L27-15.500M-25.500-17l1.500 1M-22.500-20.500l1.500 1M-19.500-24l1.500 1M-16.500-27.500l1.500 1M25.500-17l-1.500 1M22.500-20.500l-1.500 1M19.500-24l-1.500 1M16.500-27.500l-1.500 1',
          0.5,
        ),
        line('#8f3c34', 0.6, 'M-22 0v-20M-16 0v-24M-12 0v-20M12 0v-20M16 0v-24M22 0v-20', 0.8),
      ),
      fill('#8a6a45', 'M76 84h116l-5 5-7-1-8 5-9-5-12 4-10-4-13 5-10-5-9 4-9-4-8 3-9-3z'),
      glow('#ffe9a8', 134, 92, 46, 0.6, 12),
      put(134, 145, 1.25, maker({ shine: 0.5 })),
      // The one who asks the questions, and the hen.
      put(228, 146, 1.08, person(LOOKS.child, { arm: 'M-4-27q-6 2-9-1' })),
      fill('#fff6dc', 'M208 108h9v13h-9z'),
      line(
        '#6a5136',
        0.35,
        [111, 113.5, 116, 118.5].map((y, n) => script(209.3, y, 7.5, 0.9, n + 4)).join(''),
        0.8,
      ),
      put(256, 150, 1.25, person(LOOKS.oldWoman)),
      put(286, 152, 1.35, person(LOOKS.sister)),
      put(52, 148, 1.1, hen()),
      grass(0, 320, 159, 7, '#3f6a3e', 9),
    ]),

  'The bottom of the trench': () =>
    paint(
      [
        // Down through every valley there has been.
        fade('#1a2340', '#3a3a5a', 'M0 0H320V14H0z'),
        stars(10, 2, 10),
        [
          '#5a7a4c',
          '#7a5f42',
          '#6a5240',
          '#74563a',
          '#5c4638',
          '#665038',
          '#4f3d34',
          '#56423a',
          '#433430',
        ].map((colour, n) => [
          fade(colour, '#2a2024', `M0 ${12 + n * 11}q60-${3 + (n % 3)} 120 0t100 1 100-1V160H0z`),
          line('#ffe2b0', 0.7, `M0 ${12 + n * 11}q60-${3 + (n % 3)} 120 0t100 1 100-1`, 0.28),
        ]),
        [
          [30, 38, '#cf7a4b'],
          [292, 50, '#8494a3'],
          [52, 72, '#e6d2a6'],
          [274, 84, '#cf7a4b'],
          [22, 96, '#8494a3'],
          [300, 104, '#e6d2a6'],
          [66, 50, '#8494a3'],
          [256, 32, '#e6d2a6'],
        ].map(([x, y, colour], n) =>
          put(
            x as number,
            y as number,
            0.9,
            fill(colour as string, n % 2 ? 'M-7-3h14v6H-7z' : 'M-6-5h12l-2 9h-8z'),
            fill('#fff', n % 2 ? 'M-7-3h14v1.5H-7z' : 'M-6-5h12l-.5 2h-11z', 0.35),
          ),
        ),
        // The shaft.
        fade('#1c1620', '#3b2a26', 'M92 0H228L236 160H84z'),
        glow('#ffc261', 160, 122, 90, 0.95, 66),
        line('#6b4a34', 2.2, 'M92 0L84 160M228 0L236 160'),
        [24, 52, 80, 106].map((y) => line('#8a6040', 2.6, `M91 ${y}h138`, 0.35)),
        line('#a87440', 1.8, 'M106 0V132M118 0V132'),
        line(
          '#a87440',
          1.4,
          Array.from({ length: 14 }, (_, n) => `M106 ${4 + n * 9.5}h12`).join(''),
        ),
        line('#c9b183', 0.8, 'M164 0V58'),
        put(164, 70, 1.3, lantern()),
        // A swept floor, all nine circles, and two small dents.
        fade('#a8845a', '#5a4030', 'M84 134H236V160H84z'),
        rings(170, 147, 62, 9),
        fill('#3a281e', oval(164, 147, 3.5, 1.5) + oval(175, 147, 3.5, 1.5)),
        // Soot, where somebody drew the first circle with a burnt stick.
        fill('#17110f', 'M222 151.500q5-2 9 .5 3 .5 1 1.500-5 1.500-9 0-3-.5-1-2z', 0.75),
        put(128, 152, 1.25, maker({ pose: 'kneel' })),
        put(204, 154, 1.15, person(LOOKS.firstMaker, { arm: 'M-4-27q-6-2-8-8' })),
        put(194, 116, 0.8, lantern()),
      ],
      wisp(150, 104, 18),
    ),

  'The north window': () =>
    paint(
      [
        room(null, '#3a2e38'),
        // The window, and nothing in it.
        fade('#0d1330', '#2c3866', 'M176 20h84v76h-84z'),
        fill(
          '#fff',
          [
            [184, 28],
            [190, 60],
            [250, 86],
            [188, 84],
            [254, 30],
          ]
            .map(([x, y]) => dot(x, y, 0.8))
            .join(''),
        ),
        starless(220, 50, 27),
        fill('#1c2748', 'M176 88q20-8 42-3t42-4v15h-84z'),
        line('#1a1112', 3.6, 'M176 20h84v76h-84z'),
        line('#1a1112', 2.2, 'M218 20v76M176 58h84'),
        fade('#6b4a34', '#2a1a16', 'M168 97h100v5H168z'),
        fill('#ffe2b0', 'M168 97h100v1H168z', 0.5),
        // The curtain is open for the first time.
        line('#2a1a14', 2.6, 'M160 14h118'),
        fill('#d9a860', dot(159, 14, 2.4) + dot(279, 14, 2.4)),
        fade('#5a6a94', '#2a3354', 'M162 14h20q4 40-4 96h-18q6-50 2-96z'),
        fade('#5a6a94', '#2a3354', 'M256 14h20q-3 46 4 96h-20q-6-52-4-96z'),
        line(
          '#1c2340',
          1,
          'M168 16q4 46-2 92M175 16q4 44-3 92M263 16q-2 46 4 92M270 16q-2 46 4 92',
          0.5,
        ),
        glow('#ffd98a', 206, 88, 84, 0.75, 60),
        put(206, 97, 1.9, lantern()),
        put(150, 152, 1.6, person(LOOKS.firstMaker, { back: true, arm: 'M4-27q9-3 13-11' })),
        put(96, 154, 1.5, maker({ back: true, shine: 0.45 })),
        // A second one is ready for the next window.
        put(52, 146, 1.15, table(44)),
        put(42, 116, 1.2, lantern()),
        put(62, 116, 1.2, lantern()),
      ],
      wisp(118, 90, 16),
    ),

  'The hook by the window': () =>
    paint(
      [
        room(null, '#3a2e38'),
        // The north window, with nothing in it.
        fade('#0d1330', '#2c3866', 'M206 18h76v66h-76z'),
        starless(246, 46, 27),
        line('#1a1112', 3.4, 'M206 18h76v66h-76z'),
        line('#1a1112', 2, 'M244 18v66M206 50h76'),
        fade('#6b4a34', '#2a1a16', 'M198 85h92v5h-92z'),
        // The plane is back on its hook.
        line('#93a2b0', 1.4, 'M176 34v6q0 3 3 2'),
        put(177, 62, 1, tilt(-90, planeAtWork())),
        glow('#ffd98a', 110, 78, 120, 0.55, 70),
        put(116, 136, 1.7, table(70)),
        put(74, 96, 1.6, lantern()),
        fade('#e2b475', '#9c6a38', 'M92 91h74v6H92z'),
        put(140, 152, 1.5, maker({ back: true, shine: 0.3 })),
        // The dust under the bench stops in a straight line.
        fill('#c9b79a', 'M40 149h52v5H34z', 0.9),
        fill('#fff', 'M40 149h52v.900H39z', 0.4),
        put(30, 150, 1.15, person(LOOKS.child, { arm: 'M4-26q7 1 10 6' })),
        line('#a8733f', 2.2, 'M46 98L58 148'),
        fade('#e0b45c', '#8f6528', 'M54 138h8l5 14H52z'),
      ],
      wisp(112, 72, 14),
    ),

  'The Circle of the Name': () =>
    paint(
      [
        sky('#0a0a26', '#2a1f52'),
        stars(60, 23, 150),
        glow('#ffd98a', 160, 104, 210, 0.95, 120),
        // All nine, from the first to the last.
        Array.from({ length: 9 }, (_, n) => {
          const r = 156 - n * 15.5;
          return [
            line('#ffcf7a', 3.4, lying(160, 118, r), 0.22),
            line(n === 8 ? '#fff' : '#ffeab8', n === 8 ? 1.6 : 1, lying(160, 118, r), 0.95),
          ];
        }),
        line(
          '#fff0c4',
          0.8,
          Array.from({ length: 24 }, (_, n) => {
            const a = (n * Math.PI) / 12;
            return `M${round(160 + 34 * Math.cos(a))} ${round(118 + 10 * Math.sin(a))}L${round(160 + 152 * Math.cos(a))} ${round(118 + 45 * Math.sin(a))}`;
          }).join(''),
          0.16,
        ),
        fade('#fff3cc10', '#fff3cc66', 'M138 118L118 0H202L182 118z'),
        fade('#fff9e618', '#fff9e677', 'M148 118L138 0H182L172 118z'),
        // The name, in no letters that anybody could read here.
        whisper('#fffdf2', 1.3, script(112, 136, 104, 5.4, 12)),
        put(160, 120, 1.5, maker({ arms: 'both', shine: 0.7 })),
        put(286, 150, 1.3, person(LOOKS.firstMaker, { back: true })),
        // It's everybody's now.
        motes(160, 112, 90, 100, 60, '#ffe2a0', 7),
        // The list comes up, black and sharp.
        put(40, 142, 1.6, smallBook()),
      ],
      wisp(96, 66, 20),
      wisp(222, 60, 22),
      wisp(60, 96, 14),
      wisp(262, 100, 16),
    ),

  'Door to door': () =>
    paint(
      [
        night(17, null),
        fade('#33405c', '#131a2a', 'M0 118Q160 108 320 118V160H0z'),
        // Every door that she has been to is open.
        [
          [40, 126, 1.25],
          [104, 124, 1.1],
          [160, 122, 0.95],
          [208, 121, 0.8],
        ].map(([x, y, size]) => put(x, y, size, house('#5a4a58', '#2a2540', '#ffd98a', true))),
        put(252, 121, 0.7, house('#3b3f58', '#232843')),
        fade('#a89484', '#4a4450', 'M0 160C80 136 180 130 300 124l4 3c-90 12-150 20-190 33z', 0.75),
        put(248, 134, 1, person(LOOKS.oldWoman, { back: true, arm: 'M4-27q6 1 8 8' })),
        put(260, 120, 0.8, lantern()),
        put(76, 138, 1.05, person(LOOKS.weaver, { arm: 'M4-27q7-3 9-10' })),
        put(126, 153, 1.4, maker({ back: true, shine: 0.45 })),
      ],
      wisp(150, 98, 14),
    ),

  'Good advice': () =>
    paint(
      [
        room(236),
        glow('#ffc977', 160, 92, 130, 0.75, 80),
        put(82, 150, 1.7, person(LOOKS.oldWoman, { sit: true, arm: 'M4-26q9 2 15-1' })),
        put(
          240,
          150,
          1.7,
          maker({ pose: 'sit', shine: 0.35, arms: 'out' }).map((stroke) => ({
            ...stroke,
            at: `scale(-1 1) ${stroke.at ?? ''}`,
          })),
        ),
        put(160, 152, 1.75, table(70)),
        put(160, 106.5, 1.2, lantern()),
        [
          [128, '#d98a6a'],
          [192, '#7f9cd0'],
        ].map(([x, colour]) =>
          put(
            x as number,
            106.5,
            1.05,
            fade(colour as string, '#6a3f3a', 'M-6-9H6c0 6-2 9-4 9h-4c-2 0-4-3-4-9z'),
            line(colour as string, 1.3, 'M6-7q5 0 3.5 3.5T4-2'),
            line('#fff', 1.2, 'M-2-12q-3-4 0-7t0-7M2.5-12q-3-4 0-7t0-7', 0.45),
          ),
        ),
        put(146, 108, 1, fill('#e6ebf0', oval(0, -1, 8, 2)), fill('#c98a4c', 'M-5-2q5-6 10 0z')),
        put(34, 112, 1.05, table(44)),
        put(24, 85, 1, bottle('#7fbf6a')),
        put(36, 85, 1.1, bottle('#e6a94c')),
        put(47, 85, 0.9, bottle('#d97fae')),
      ],
      wisp(126, 34, 18),
      wisp(208, 40, 16),
    ),

  'The first things': () =>
    paint(
      [
        sky('#142a52', '#f0b0a0'),
        stars(36, 28, 60),
        glow('#fff0d8', 236, 96, 190, 0.95, 70),
        fill('#fff', 'M236 40l1.6 9 9 1.6-9 1.6-1.6 9-1.6-9-9-1.6 9-1.6z'),
        glow('#fff', 236, 50, 26, 0.9),
        hills(100, 9, 4, '#6a6a98', '#c49aa4'),
        mist(112, '#fff0dc', 0.6),
        fade('#7a9c8c', '#26403f', 'M0 116Q160 104 320 116V160H0z'),
        (() => {
          const roll = dice(14);
          return Array.from({ length: 34 }, (_, index) =>
            put(6 + roll() * 308, 118 + index * 1.2, 0.4 + (index / 34) * 0.72, wakeflower()),
          );
        })(),
        // The firstwood, which has one ring, and a primordium.
        put(74, 134, 1.15, tree('#c99a48', '#f7dc9c', '#b08a4e')),
        glow('#fffbe0', 74, 88, 54, 0.6),
        put(
          272,
          146,
          1.5,
          fill('#000', oval(0, 1, 16, 3), 0.25),
          fade('#ffd9b8', '#c25f34', 'M-14 0l-3-10 7-12 11-4 11 7 4 12-4 7z'),
          fill('#fff', 'M-17-10l7-12 4 11-6 11h-2zM1-26l11 7-9 6z', 0.45),
          glow('#ffc49a', 0, -12, 30, 0.7),
        ),
        put(168, 146, 1.4, maker({ shine: 0.6, arms: 'out' })),
        [
          [122, 158, 1.35],
          [212, 160, 1.45],
          [40, 161, 1.5],
          [300, 162, 1.3],
        ].map(([x, y, size]) => put(x, y, size, wakeflower())),
      ],
      { x: 130, y: 98, size: 16, colour: '#fff3d0' },
      { x: 206, y: 92, size: 14, colour: '#fff3d0' },
      { x: 108, y: 112, size: 12, colour: '#fff3d0' },
    ),

  'Nine valleys lend a hand': () =>
    paint(
      [
        sky('#3a4a86', '#f0a878'),
        stars(16, 5, 34),
        glow('#ffd9a0', 250, 84, 190, 0.85, 60),
        hills(92, 10, 5, '#7a6a98', '#c08a94'),
        hills(110, 8, 9, '#5a5f7c', '#7a7080'),
        // Up from the bridge, past the workshop and on to the top.
        fade('#e6cfc4', '#7f90b4', 'M216 160c10-14 34-22 104-24v24z'),
        fade(
          '#5f7a58',
          '#1f2f30',
          'M0 66C50 68 90 88 140 112s110 22 180 24v2c-70 0-96 10-108 22H0z',
        ),
        fade(
          '#c9a878',
          '#7a6050',
          'M30 69C76 80 112 106 160 122s90 12 160 15l-1 6c-70-2-116 0-166-14S78 90 22 72z',
          0.8,
        ),
        put(
          286,
          143,
          1,
          fade('#a89a94', '#5f5560', 'M-32 2v-8q32-16 64 0v8H20q-20-16-40 0z'),
          line('#d9c9c0', 1, 'M-32-7q32-16 64 0', 0.7),
        ),
        [
          [286, 128, 0.78, LOOKS.boy, 'log'],
          [256, 134, 0.85, LOOKS.weaver, 'cloth'],
          [226, 135, 0.92, LOOKS.smith, 'bar'],
          [194, 132, 0.98, LOOKS.sister, 'basket'],
          [162, 126, 1.02, LOOKS.farmer, 'log'],
          [130, 114, 0.95, LOOKS.child, 'cloth'],
          [98, 100, 1.06, LOOKS.oldWoman, 'basket'],
        ].map(([x, y, size, look, load]) =>
          put(
            x as number,
            y as number,
            -(size as number),
            person(look as typeof LOOKS.boy, { arm: 'M4-27q5-4 6-13M-4-27q-5-4-6-13' }),
            put(
              0,
              -43,
              1,
              load === 'log'
                ? [
                    fade('#a8733f', '#6b4524', 'M-18-6h34v6h-34z'),
                    fill('#f0c890', oval(16, -3, 2.2, 3)),
                  ]
                : load === 'cloth'
                  ? [
                      fade('#d98a6a', '#9c4f42', 'M-13-7h24v7h-24z'),
                      fill('#f2b79a', oval(11, -3.5, 2.2, 3.5)),
                    ]
                  : load === 'bar'
                    ? fade('#e6d2a6', '#a88a5a', 'M-12 0l3-7H9l3 7z')
                    : [
                        fade('#b9824a', '#6b4524', 'M-11-7h22l-3 7H-8z'),
                        fill('#c9574a', dot(-6, -8, 3) + dot(1, -9, 3)),
                        fill('#7fae5a', dot(6, -8, 3)),
                      ],
            ),
          ),
        ),
        put(52, 80, 1.25, maker({ shine: 0.6, arms: 'out' })),
        grass(0, 210, 160, 9, '#16221f', 6),
      ],
      wisp(24, 34, 18),
      wisp(92, 42, 14),
    ),

  'The night before': (look = BURNT_STICK) =>
    paint(
      [
        sky('#101a44', '#c98a94'),
        stars(44, 31, 70),
        glow('#ffd0b0', 260, 108, 170, 0.85, 44),
        hills(100, 9, 7, '#4a4a80', '#8a6a8c'),
        hills(114, 6, 3, '#36406a', '#54507a'),
        fade('#3f5450', '#141d24', 'M0 126Q100 104 200 122T320 128V160H0z'),
        rings(84, 134, 74, 3),
        // The nine gifts, and the first of them is the cloth that the others stand on.
        fade('#c98a9a', '#6f4460', 'M18 136Q84 116 150 136 130 153 84 154 38 153 18 136z', 0.9),
        line('#ffe2c4', 0.8, 'M24 136Q84 120 144 136 126 150 84 151 42 150 24 136z', 0.6),
        // A door with no house.
        put(
          84,
          130,
          1.3,
          fill('#000', oval(0, 0, 14, 2), 0.3),
          fade('#a87440', '#5b3a25', 'M-10 0v-30q0-8 10-8t10 8V0z'),
          fade('#7a4f6a', '#4a2f4a', 'M-7 0v-29q0-6 7-6t7 6V0z'),
          line('#33203a', 0.7, 'M-2.4 0v-34M2.4 0v-34', 0.6),
          fill('#ffd98a', dot(4.6, -16, 1.2)),
        ),
        // A lamp with no wick.
        put(116, 130, 2.4, lantern()),
        // A fire that isn’t lit.
        put(
          50,
          132,
          1.2,
          fill('#000', oval(0, 0, 14, 2), 0.3),
          line('#5b3a25', 3, 'M-11 0L3-22M11 0L-3-22M-5 0L1-24M5 0L-1-24'),
          line('#a87440', 1.2, 'M-11.6-1L2-22M10.4-1L-3-22M-5.5-1L.5-24'),
        ),
        // A meal for a stranger, who has eaten it all.
        fill('#eef2f6', oval(36, 141, 8, 2.4)),
        line('#b4c0cc', 0.5, oval(36, 140.8, 5, 1.4)),
        put(48, 144, 1, fill('#cfe6f2', 'M-2.5-8h5l-.8 5h-3.4zM-.5-3h1v3h-1zM-2 0h4v.8h-4z', 0.9)),
        // A step up, with a word cut into it.
        put(
          84,
          148,
          1,
          fade('#b9c0cc', '#6b7488', 'M-14 0v-5l3-3h22l3 3v5z'),
          line('#3a4258', 0.7, 'M-7-1v-3l2 1.5M0-1v-3M-1.5-3.5h3M6-1l1.5-3L9-1'),
        ),
        // All that ever grew, stood, and lay still. The ground has drunk it, so the bottles are empty.
        put(112, 146, 1.2, bottle()),
        put(122, 144, 1.2, bottle()),
        put(132, 141, 1.2, bottle()),
        // Three on the wall.
        fade('#5a5f78', '#2a3044', 'M186 126H320V152H186z'),
        line(
          '#1f2436',
          1,
          'M186 138h134M206 126v12M236 126v12M266 126v12M296 126v12M220 138v14M250 138v14M280 138v14',
          0.6,
        ),
        fill('#ffe0d0', 'M186 126H320v1.2H186z', 0.4),
        put(214, 128, 1.4, maker({ pose: 'sit', shine: 0.6 })),
        put(234, 127, 1, keepsake(look, 48, { lean: 6, shine: 0.45 })),
        put(254, 128, 1.35, person(LOOKS.firstMaker, { sit: true })),
        put(274, 128, 1.25, tilt(-13, person(LOOKS.sister, { sit: true }))),
        line('#5a86b8', 0.8, 'M268 108q2 1 3.5 0', 0),
      ],
      wisp(150, 98, 18),
      wisp(178, 74, 12),
    ),

  'Forgotten what?': () =>
    paint(
      [
        room(null, '#33283a'),
        // Nine in the morning.
        fade('#0b1024', '#1c2648', 'M206 22h72v66h-72z'),
        stars(8, 7, 50).map((stroke) => ({ ...stroke, at: 'translate(208 24) scale(0.21 0.9)' })),
        line('#1a1112', 3.4, 'M206 22h72v66h-72z'),
        line('#1a1112', 2, 'M242 22v66M206 55h72'),
        glow('#ffd98a', 160, 128, 150, 0.7, 70),
        // The table ought to be here.
        put(160, 146, 1.7, lantern()),
        put(136, 150, 1.6, loaf()),
        put(100, 150, 1.6, maker({ pose: 'sit', shine: 0.6 })),
        put(216, 150, 1.7, person(LOOKS.oldWoman, { sit: true, arm: 'M-4-16q-7 2-9 7' })),
        // The corner of an apron, with a knot in it.
        fade('#fff6e4', '#d9c4a4', 'M206 132l-9 3 1 5 9-1zM197 134l-7-3 1 8 6 1z'),
        fill('#fff6e4', dot(197.5, 137, 3)),
      ],
      wisp(60, 40, 14),
    ),

  'A proper letter': () =>
    paint(
      [
        yard('#5a6690', '#d9a08c'),
        // The looms, all in one row, and the cloth that runs through them.
        fade('#a85a6a', '#5b3a5c', 'M0 92H320V130H0z'),
        fill('#2a2348', 'M112 92h96v38h-96z'),
        rowsOf(3, 8, (row, n) => [
          glow('#ffcf7a', 122 + n * 11, 103 + row * 9, 5, 0.6),
          fill('#ffe6a8', dot(122 + n * 11, 103 + row * 9, 1.2)),
        ]),
        [16, 104, 216, 304].map((x) => [
          fade('#8a5b38', '#4a2f1f', `M${x - 4} 66h8v76h-8z`),
          fill('#c98a5a', `M${x - 4} 66h2v76h-2z`, 0.5),
        ]),
        fade('#a8733f', '#6b4524', 'M0 78H320v5H0z'),
        line(
          '#ffe2c4',
          0.4,
          Array.from({ length: 52 }, (_, n) => `M${4 + n * 6.2} 83v9`).join(''),
          0.6,
        ),
        put(
          64,
          154,
          1.5,
          person({ ...LOOKS.weaver, coat: '#7d5a94', dark: '#523a66' }, { arm: 'M4-27q7-2 11 0' }),
        ),
        put(182, 154, 1.45, person(LOOKS.boy, { back: true, arm: 'M4-27q7-3 9-9' })),
        put(252, 156, 1.45, maker({ shine: 0.6 })),
      ],
      wisp(280, 40, 14),
    ),

  'Which side is the front': () =>
    paint(
      [
        darkDay(12),
        put(
          160,
          140,
          2.1,
          fill('#000', oval(0, 0, 14, 2), 0.3),
          fade('#a87440', '#5b3a25', 'M-11 0v-38h22V0z'),
          fade('#7a4f6a', '#4a2f4a', 'M-8 0v-35H8V0z'),
          line('#33203a', 0.7, 'M-2.700 0v-35M2.700 0v-35', 0.6),
          fill('#ffd98a', dot(5, -17, 1.2)),
        ),
        // The wind through the keyhole.
        line('#dce8ff', 0.8, 'M172 106q18-8 34-2t30-4M174 112q16 0 26 5t26 1', 0.5),
        [
          [30, 134, 0.95],
          [58, 142, 1.1],
          [92, 150, 1.25],
          [228, 150, 1.25],
          [262, 142, 1.1],
          [292, 134, 0.95],
        ].map(([x, y, size]) =>
          put(x, y, x < 160 ? size : -size, person(PERRIN, { arm: 'M4-27q7-2 10-6' })),
        ),
        put(196, 152, -1.35, person(PERRIN, { arm: 'M4-27q8-3 12-6' })),
        grass(0, 320, 160, 8, '#10191c', 5),
      ],
      wisp(120, 60, 14),
    ),

  'Moved, that it be raised': () =>
    paint(
      [
        darkDay(20),
        // The mill.
        put(42, 124, 1.5, house('#6b5a4a', '#3a3040')),
        line('#4a3426', 3, dot(74, 112, 16)),
        line('#4a3426', 1.6, 'M58 112h32M74 96v32M63 101l22 22M85 101l-22 22'),
        // The lamp is on its way up.
        line('#d9c4a4', 0.9, 'M196 34L96 140M196 34L118 146M202 34L296 138M202 34L276 146'),
        glow('#ffd98a', 198, 70, 90, 0.6),
        tilt(0, put(198, 128, 8.6, lantern())),
        put(
          198,
          146,
          2,
          person({ ...LOOKS.farmer, style: 'short' }, { arm: 'M4-27q8-6 8-16M-4-27q-8-6-8-16' }),
        ),
        [
          [92, 146, LOOKS.weaver],
          [112, 152, LOOKS.boy],
          [136, 156, LOOKS.sister],
          [262, 156, LOOKS.farmer],
          [284, 152, LOOKS.smith],
          [304, 146, LOOKS.oldWoman],
        ].map(([x, y, look]) =>
          put(
            x as number,
            y as number,
            (x as number) < 198 ? 1 : -1,
            person(look as typeof LOOKS.boy, { arm: 'M4-27q7-5 9-12' }),
          ),
        ),
        grass(0, 320, 160, 7, '#10191c', 7),
      ],
      wisp(140, 40, 14),
    ),

  'Have you got a minute?': () =>
    paint(
      [
        room(258, '#5f4030'),
        glow('#ffc977', 150, 82, 150, 0.6, 70),
        put(70, 154, 1.7, person({ ...LOOKS.sister, hair: '#b8452a' }, { arm: 'M4-27q7 2 11 1' })),
        put(232, 154, 1.7, person(LOOKS.boy, { arm: 'M-4-27q-7 2-11 1' })),
        put(152, 148, 1.5, table(94)),
        // The pie, the potatoes that are done, and the others.
        fill('#000', oval(118, 107, 22, 4), 0.3),
        fade('#e6ebf0', '#8a98a8', 'M92 102h52l-6 7H98z'),
        fade('#e9b56a', '#a8683a', 'M94 102q24-14 48 0z'),
        line('#8a5230', 0.8, 'M108 99l5-3M116 98l4-3M125 99l4-3'),
        put(154, 106, 1.5, candle()),
        [
          [178, 105],
          [186, 105],
          [194, 105],
          [182, 100],
          [190, 100],
          [186, 95],
        ].map(([x, y]) => [
          fade('#c9a06a', '#7f5a36', oval(x, y, 4.6, 3.4)),
          fill('#fff', oval(x - 1.4, y - 1.2, 1.6, 0.9), 0.25),
        ]),
        line('#d9b888', 1.4, 'M206 108q5 5 1 10t3 9M214 108q-4 6 0 11'),
      ],
      wisp(40, 34, 14),
    ),

  'It was fine': () =>
    paint(
      [
        darkDay(24),
        // As high as a barn, with one log that's a little crooked.
        rowsOf(8, 9, (row, n) => {
          if (n >= 9 - row) return [];
          const x = 104 + row * 8 + n * 16;
          const y = 138 - row * 13;
          return [
            fade('#8a5b38', '#3e2519', dot(x, y, 7.6)),
            fill('#e2b475', dot(x - 0.5, y - 0.5, 5.4)),
            line('#a8733f', 0.6, dot(x - 0.5, y - 0.5, 3.6) + dot(x - 0.5, y - 0.5, 1.7)),
          ];
        }),
        put(76, 141, 1, tilt(-9, fade('#a8733f', '#6b4524', 'M0-4h30v8H0z'))),
        // The cat has the last word.
        put(
          169,
          40,
          1.2,
          fill('#15131c', 'M-6 0q-3-9 2-13l-1-5 3 2h3l3-2v6q5 5 2 12z'),
          line('#15131c', 1.8, 'M5-1q8 0 8-8'),
          fill('#ffd98a', dot(-1.2, -13, 0.6) + dot(1.8, -13, 0.6)),
        ),
        put(
          54,
          152,
          1.5,
          person(
            { ...LOOKS.firstMaker, coat: '#a8674a', dark: '#6b3d30' },
            { arm: 'M4-27q3 6 7 5' },
          ),
        ),
        put(276, 154, 1.45, maker({ shine: 0.6 })),
        put(256, 150, 1.4, cup()),
        grass(0, 320, 160, 7, '#10191c', 3),
      ],
      wisp(230, 50, 14),
    ),

  'How high a step is': () =>
    paint(
      [
        darkDay(28),
        put(
          48,
          44,
          0.7,
          fill('#000', oval(160, 148, 78, 7), 0.35),
          fade('#d3dae4', '#97a2b4', 'M96 112l14-13h104l12 13z'),
          fade('#a4aebd', '#5a6478', 'M94 112h134v35H94z'),
          dabs('#3a4258', 0.18, 30, 6, (a, b) => [98 + a * 124, 116 + b * 28, 8 + b * 8, 0.8]),
          // The word on the top.
          line('#ffd98a', 1.3, 'M136 108v-6l5 3M154 108v-6M150 101.500h8M170 108l3-6 3 6', 0.9),
          // The horse on the side.
          line(
            '#2f374a',
            1.5,
            'M118 142v-10q0-3 4-3h12l5-7 2-3 1 4 5 4-2 3-4-1-3 5v8M123 142v-7M134 142v-6M118 131q-4 1-4 6',
          ),
        ),
        put(
          84,
          154,
          1.7,
          person({ ...LOOKS.farmer, coat: '#7a7f94', dark: '#4a4f66' }, { arm: 'M4-27q8 2 12 7' }),
        ),
        put(174, 118, 1.1, person(LOOKS.boy, { arm: 'M4-27q6-3 8-9' })),
        put(248, 156, 1.5, maker({ shine: 0.6 })),
        grass(0, 90, 160, 8, '#10191c', 4),
        grass(232, 320, 160, 8, '#10191c', 9),
      ],
      wisp(230, 60, 14),
    ),

  'One leaf of sage': () =>
    paint(
      [
        darkDay(32),
        glow('#a8e08c', 160, 146, 150, 0.6, 26),
        grass(60, 260, 152, 12, '#6fae62', 5),
        grass(90, 230, 156, 9, '#a4d884', 8),
        // Somebody has planted it all the same.
        put(
          160,
          146,
          1.5,
          fade('#6b4a34', '#2f2018', oval(0, 2, 13, 4)),
          line('#8fa88a', 1.3, 'M0 1q-1-7 0-12'),
          fade('#c4d4bc', '#8aa488', 'M0-8q-8-6-3-16 9 5 3 16z'),
          line('#eef6e8', 0.5, 'M0-9q-1-6-2.500-11', 0.8),
        ),
        put(196, 152, 1.35, person(LOOKS.child, { sit: true, arm: 'M-4-16q-8 3-12 8' })),
        put(110, 154, 1.5, maker({ pose: 'kneel', shine: 0.6 })),
        put(72, 152, 1.3, bottle('#7fbf6a')),
        put(58, 154, 1.4, bottle()),
        put(46, 151, 1.3, bottle()),
        grass(0, 320, 161, 6, '#1c3a28', 3),
      ],
      wisp(230, 80, 14),
      wisp(90, 70, 12),
    ),

  'The night we’ve got': () =>
    paint(
      [
        sky('#0d1430', '#4a5a8c'),
        cloud(90, 40, 1.5, '#8a96bc'),
        cloud(230, 30, 1.8, '#8a96bc'),
        hills(100, 9, 6, '#2c3a62', '#42507c'),
        fade('#2f4a44', '#101c1c', 'M0 124Q160 112 320 124V160H0z'),
        put(50, 134, 1.5, tree('#4f7a58', '#8fc48a')),
        put(286, 132, 1.35, tree('#5a7a4c', '#a4c87a')),
        // The leaves are moving, and nothing else is.
        leaves('#a8d88c', 0.8, 34, 9, 166, 84, 110, 26),
        put(
          142,
          152,
          1.6,
          person(
            { ...LOOKS.firstMaker, coat: '#5a5a9c', dark: '#34345f' },
            { arm: 'M-4-27q-7 3-11 9' },
          ),
        ),
        put(120, 132, 1.3, bottle('#7fbf6a')),
        glow('#a8e08c', 116, 148, 40, 0.7, 12),
        put(
          188,
          152,
          1.6,
          person({ ...LOOKS.weaver, coat: '#4f8a5a', dark: '#2f5a3e' }, { arm: 'M4-26q-4 5-8 4' }),
        ),
        put(234, 154, 1.45, maker({ shine: 0.6 })),
        grass(0, 320, 160, 8, '#0c1618', 4),
      ],
      wisp(166, 70, 14),
    ),

  'The butter knife': () =>
    paint(
      [
        tableTop(56),
        fade('#241819', '#5a3d2e', 'M0 0H320V56H0z'),
        glow('#ffc977', 160, 60, 200, 0.55, 90),
        // Notched from one end to the other.
        fill('#000', 'M70 118L226 92l4 10L74 130z', 0.25),
        put(
          70,
          112,
          1,
          tilt(
            -9,
            fade('#e6ecf2', '#8f9daa', 'M58-9H140q22 2 30 13-20 5-34 5H58z'),
            fill(
              '#5a3d2e',
              [66, 78, 88, 100, 109, 121, 133, 144]
                .map((x) => `M${x} 9.500l2.500-5 2.500 5z`)
                .join(''),
            ),
            fill('#fff', 'M58-9H140q14 1 22 6-60-4-104-3z', 0.6),
            fade('#c9875a', '#7a452c', 'M0-8H56v16H0q-6-8 0-16z'),
            fill('#ffe2b0', 'M0-8H56v2H-1z', 0.5),
            fill('#e6ecf2', dot(14, 0, 1.8) + dot(40, 0, 1.8)),
          ),
        ),
        // There's butter on it.
        fade('#ffeaa0', '#e9bf5a', 'M206 78q10-6 20-2 6 6-2 10-12 4-20 0z'),
        // A pair of grey gloves, with nothing to do up any more.
        [250, 284].map((x, n) =>
          put(
            x,
            142,
            1.2,
            tilt(
              n ? 12 : -8,
              fade(
                '#9aa2b0',
                '#5a6274',
                'M-9 0v-18l-7-9 3-3 6 6v-20h4v16l1-18h4v18l2-16h4v17l2-12h4l-1 20-3 19z',
              ),
              line('#3f4658', 0.7, 'M-9-5H10M-2-24v6M3-24v6', 0.6),
            ),
          ),
        ),
        [
          [116, 146],
          [134, 142],
          [150, 148],
          [168, 142],
        ].map(([x, y]) => [
          fill('#000', oval(x + 1, y + 1.5, 6, 2.6), 0.3),
          fade('#d9c08a', '#8a6c3c', oval(x, y, 5.6, 3)),
          fill('#4a3820', oval(x - 1.4, y, 0.7, 0.5) + oval(x + 1.4, y, 0.7, 0.5)),
        ]),
        put(38, 98, 2.4, loaf()),
      ],
      wisp(280, 28, 14),
    ),

  'The Waking': (look = BURNT_STICK) =>
    paint(
      [
        sky('#4a78c0', '#ffe0a0'),
        glow('#fff6d0', 160, 92, 240, 1, 130),
        fill(
          '#fff3c4',
          Array.from({ length: 13 }, (_, n) => {
            const a = Math.PI + (n * Math.PI) / 12;
            return `M160 92L${round(160 + 260 * Math.cos(a - 0.045))} ${round(92 + 260 * Math.sin(a - 0.045))}L${round(160 + 260 * Math.cos(a + 0.045))} ${round(92 + 260 * Math.sin(a + 0.045))}z`;
          }).join(''),
          0.3,
        ),
        fill('#fffdf0', dot(160, 88, 25)),
        cloud(56, 34, 1.2, '#fff3dc', 0.75),
        cloud(268, 28, 1.4, '#fff3dc', 0.75),
        cloud(226, 54, 0.7, '#ffe6c4', 0.7),
        line('#5a6a94', 1, 'M96 46q4-4 7 0 3-4 7 0M112 36q3-3 5 0 3-3 5 0M206 34q3-3 6 0 3-3 6 0'),
        // Nine valleys, one behind the other.
        [
          '#f0bf9a',
          '#dcae98',
          '#c4a294',
          '#a99c8c',
          '#8f9c80',
          '#7a9c74',
          '#669668',
          '#528a5a',
          '#437a50',
        ].map((colour, n) => hills(92 + n * 5.5, 7 - n * 0.3, n * 1.9 + 2, colour)),
        [
          [40, 112, 0.42],
          [84, 122, 0.5],
          [236, 114, 0.42],
          [286, 124, 0.55],
          [206, 128, 0.5],
        ].map(([x, y, size]) => [
          put(x, y, size, house('#f0dcb4', '#b5654c')),
          line('#fff', 1, `M${x + 3} ${y - 14}q-3-4 0-7t0-6`, 0.6),
        ]),
        line('#ffe9b0', 2.6, 'M320 122c-40 2-60 6-70 12s-10 14-30 26', 0.85),
        // The workshop step, and two boots.
        fade('#6fae5a', '#2f5f3c', 'M0 140Q100 128 200 142T320 148V160H0z'),
        fade('#c9a878', '#8a6a4c', 'M0 74h52v72H0z'),
        fade('#b5604a', '#7a3f38', 'M0 58h48l18 20H0z'),
        roofTiles(-20, 0, 48, 66, 58, 78),
        fill('#fff', 'M0 58h48l1.5 1.6H0z', 0.5),
        fade('#6b4226', '#8a5b38', 'M14 146v-46q0-5 5-5h16q5 0 5 5v46z'),
        fade('#cfc4b4', '#8a8078', 'M4 144h88v9H4z'),
        fill('#fff', 'M4 144h88v1.3H4z', 0.6),
        glow('#fff0b8', 74, 116, 80, 0.8),
        put(72, 146, 1.45, maker({ pose: 'sit', shine: 0.8 })),
        put(47, 145, 1, keepsake(look, 62, { lean: -7, shine: 0.9 })),
        put(104, 151, 1, fade('#7a4f30', '#4a2d1c', 'M-5-11h6v7l5 2v3H-5zM7-9h6v6l5 2v3H7z')),
        put(142, 154, 1.15, person(LOOKS.child, { arm: 'M-4-27q-6-3-8-10' })),
        grass(110, 320, 160, 8, '#2f5a38', 5),
      ],
      { x: 52, y: 92, size: 12, colour: '#fff3c0' },
      { x: 118, y: 84, size: 14, colour: '#fff3c0' },
    ),

  'The child with the book': () =>
    paint(
      [
        sky('#5a9cd4', '#e6f0d4'),
        glow('#fff9dc', 262, 26, 130, 1, 80),
        fill('#fffbe6', dot(262, 24, 11)),
        cloud(70, 36, 1.3, '#fff', 0.85),
        cloud(176, 24, 0.9, '#fff', 0.7),
        hills(98, 12, 5, '#8fb8c0', '#b9d3b4'),
        hills(116, 8, 2, '#84b088', '#a0c48a'),
        put(36, 122, 0.55, house('#f0dcb4', '#b5654c')),
        put(60, 125, 0.5, house('#f0dcb4', '#9a5f4a')),
        put(268, 122, 0.6, tree('#5a9058', '#9cc878')),
        fade('#9ccc6a', '#4f8a4c', 'M0 152C70 146 90 108 160 106s90 40 160 46v8H0z'),
        glow('#ffe9a8', 160, 98, 70, 0.7, 40),
        put(
          150,
          122,
          0.8,
          openBook(),
          writing(-1, '#7a5a38', 14, 86, 7, 2, 0.7),
          writing(1, '#7a5a38', 14, 50, 4, 5, 0.7),
        ),
        put(204, 122, 1.55, person(LOOKS.child, { sit: true, arm: 'M-4-27q-7 3-12 6' })),
        tilt(
          0,
          put(
            182,
            92,
            1,
            tilt(
              35,
              fill('#f0b84a', 'M-1.5-16h3V0h-3z'),
              fill('#2b1c1a', 'M-1.5 0h3L0 4z'),
              fill('#e08a8a', 'M-1.5-18h3v2.5h-3z'),
            ),
          ),
        ),
        // Something in the air is listening.
        whisper(
          '#ffffff',
          1.3,
          'M150 108C132 100 126 84 112 78C96 72 82 84 94 92C108 96 108 70 92 62C78 56 66 62 60 70',
          0.8,
        ),
        whisper(
          '#ffffff',
          1.2,
          'M178 102C196 92 200 70 216 60C230 52 246 58 240 68C232 74 226 60 240 50C250 44 262 48 270 54',
          0.7,
        ),
        motes(136, 108, 80, 60, 26, '#fff0b8', 5),
        grass(20, 300, 160, 10, '#3f7540', 3),
        fill(
          '#fff',
          dot(66, 146, 1.7) +
            dot(88, 138, 1.5) +
            dot(250, 142, 1.7) +
            dot(276, 150, 1.7) +
            dot(110, 128, 1.3),
        ),
        fill('#f0c84a', dot(66, 146, 0.7) + dot(250, 142, 0.7) + dot(276, 150, 0.7)),
      ],
      { x: 112, y: 62, size: 18, colour: '#fff3c0' },
      { x: 236, y: 58, size: 14, colour: '#fff3c0' },
    ),

  'Borrowed tools': () =>
    paint(
      [
        sky('#243a6a', '#e6a87a'),
        stars(18, 7, 36),
        hills(92, 8, 4, '#5a6088', '#94808c'),
        firs(214, 320, 108, 24, '#4a4c6a', 6),
        fade('#6a7f5a', '#26352f', 'M0 116H320V160H0z'),
        fade('#d0ac7c', '#8a6848', 'M22 34H206V132H22z'),
        fade('#94523f', '#613230', 'M6 40L36 4H192l30 36z'),
        roofTiles(6, 36, 192, 222, 4, 34),
        fill('#fff', 'M36 4H192l1 1.6H35z', 0.35),
        line(
          '#7d5c40',
          0.9,
          'M22 58h40M22 80h40M22 104h40M140 58h66M140 104h66M50 58v22M170 104v28M190 58v-18M40 104v28',
          0.45,
        ),
        fade('#9cc4d6', '#ffd98a', 'M158 64h30v28h-30z'),
        line('#6b4524', 2.4, 'M158 64h30v28h-30zM173 64v28M158 78h30'),
        glow('#ffd98a', 173, 80, 40, 0.6),
        fade('#5a3420', '#b5743c', 'M66 132V78q0-8 8-8h42q8 0 8 8v54z'),
        glow('#ffb95c', 95, 106, 60, 0.8),
        fill('#7a5a44', 'M60 132V70q0-6 6-6h58q6 0 6 6v62h-5V72q0-3-3-3H69q-3 0-3 3v60z'),
        // The carving over the door. Its nose is wrong.
        put(
          95,
          60,
          1,
          fade('#c98f56', '#7d5230', 'M-25 2q0-28 25-28t25 28z'),
          line('#5b3a20', 1.2, 'M-25 2q0-28 25-28t25 28z'),
          fill('#e6b87c', 'M-10 1c0-8 3-11 6-12h8c3 1 6 4 6 12z'),
          fill('#e6b87c', dot(0, -15, 5.5)),
          fill('#c08548', 'M.5-16.5l6.5 3.5-6.5 1z'),
          fill('#5b3a20', dot(-2, -16.5, 0.7) + dot(2, -16.5, 0.7)),
          fill('#fff0cc', 'M-7-6L0-4l7-2v5L0 1l-7-2z'),
          line('#5b3a20', 0.6, 'M0-4V1'),
        ),
        // The boy, the chisel, and the first maker.
        put(108, 140, 1.3, person(LOOKS.boy, { arm: 'M4-27q8 0 11-5' })),
        put(
          130,
          98,
          1.25,
          tilt(
            30,
            fade('#dce6ee', '#8d9aa6', 'M-2.5-20h5v16h-5z'),
            fade('#c9574a', '#8a3a34', 'M-2-4h4V8h-4z'),
          ),
        ),
        fill('#fff', 'M140 78l1 4 4 1-4 1-1 4-1-4-4-1 4-1z'),
        put(236, 146, 1.45, person(LOOKS.firstMaker, { sit: true, arm: 'M4-26q-1 7-6 9' })),
        put(236, 150, 1, fade('#8a7f78', '#4f4a50', 'M-22-4h44v9h-44z')),
        put(284, 146, 1.3, maker({ shine: 0.75 })).map((stroke) => ({
          ...stroke,
          opacity: (stroke.opacity ?? 1) * 0.6,
        })),
        put(196, 136, 1, fill('#a87440', 'M-10-4h20v4h-20zM-7-8h18v4h-18z')),
        grass(130, 320, 160, 8, '#1a2622', 7),
      ],
      wisp(262, 74, 18),
    ),

  'Two endings': () =>
    paint(
      [
        // The inn, late at night.
        room(258),
        glow('#ffc977', 160, 84, 170, 0.4, 76),
        fill('#000', 'M60 60h84v4H60z', 0.3),
        fade('#a8733f', '#6b4524', 'M58 56h88v4H58z'),
        [66, 78, 90, 102].map((x, n) =>
          put(x, 56, 0.85, bottle(['#e0776a', '#e6a94c', '#7fbf6a', '#6f8fe0'][n])),
        ),
        fade('#c98a5a', '#7a452c', 'M112 56v-8h8v8zM124 56v-8h8v8z'),
        put(200, 21, 1, line('#171d27', 1, 'M0 0v12')),
        put(200, 44, 1.2, lantern()),
        // The two of them, each with a book.
        glow('#ffc977', 160, 122, 90, 0.8, 50),
        put(160, 146, 1.35, table(66)),
        put(160, 111, 0.95, lantern()),
        put(142, 111, 1, smallBook()),
        put(178, 111, 1, smallBook()),
        put(106, 148, 1.35, person(LOOKS.weaver, { arm: 'M4-27q9-3 12-10' })),
        put(214, 148, -1.35, person(LOOKS.farmer, { arm: 'M4-27q9-3 12-10' })),
        put(80, 152, 1.2, person(LOOKS.smith)),
        put(242, 152, -1.2, person(LOOKS.oldWoman, { arm: 'M4-26q6 3 9 1' })),
      ],
      wisp(122, 84, 14),
      wisp(198, 80, 14),
    ),

  'The hand in the margin': () =>
    paint(
      [
        // The page itself, by lamplight.
        fade('#3b2519', '#1f130f', 'M0 0H320V160H0z'),
        glow('#ffc977', 230, 40, 220, 0.6, 150),
        fill('#000', 'M26 12L300 4l8 160H20z', 0.35),
        fade('#fdf2d3', '#d6ba84', 'M22 8Q90 3 160 5T296 0Q298 80 304 160H16Q22 80 22 8z'),
        age('M22 8Q90 3 160 5T296 0Q298 80 304 160M22 8Q22 80 16 160', 26),
        glow('#8a5a28', 280, 146, 30, 0.16, 20),
        line('#b9935c', 0.7, 'M112 5L110 160', 0.6),
        // The telling, too faded to follow.
        [0, 1, 2].map((part) =>
          line(
            '#6b4e32',
            0.55,
            Array.from({ length: 5 }, (_, n) =>
              script(
                9,
                9 + (part * 5 + n) * 6.2,
                84 - ((n * 7 + part * 5) % 4) * 3,
                1.35,
                part * 9 + n + 2,
                MARGIN_PAGE,
              ),
            ).join(''),
            0.5 - part * 0.09,
          ),
        ),
        // What she asked. The ink has sunk in, and it only comes back when a light goes by.
        glow('#7f9cf0', 66, 42, 46, 0.3, 26),
        whisper(
          '#2f4fa8',
          1.5,
          script(36, 36, 54, 7.5, 21, (x, y) => [x, y - x * 0.03]),
          0.95,
        ),
        whisper(
          '#2f4fa8',
          1.5,
          script(32, 56, 60, 7.5, 34, (x, y) => [x, y - x * 0.03]),
          0.8,
        ),
        // The answers that were crossed out, and the one that wasn't.
        line('#5b3a2a', 0.6, script(38, 80, 56, 3.6, 5) + script(40, 90, 40, 3.6, 17), 0.5),
        whisper('#b5483a', 1, 'M34 80C52 76 74 81 98 76M36 90C50 86 66 90 86 87'),
        whisper('#5b3a2a', 1, script(44, 112, 54, 5.6, 28), 0.95),
        motes(68, 104, 50, 96, 34, '#ffd98a', 15),
        // Somebody drew a wisp there in the morning, with a hat.
        glow('#ffd98a', 70, 140, 24, 0.9),
        line(
          '#c97a24',
          1.1,
          `${oval(70, 141, 8, 7.5)}M55 141.500l-4-.5M86 141l4 .4M57.500 131.500l-3-2.500M83 131l3-2.300M58.500 150l-3 2.500M82 151l3 1.800`,
          0.85,
        ),
        line('#c97a24', 0.6, 'M63.500 137.500q5-4.500 11-1.500M64 146q6 5 12.500.5', 0.4),
        line(
          '#3d5aa8',
          1.2,
          'M60 133.200q10 3.200 20-.4M64 133.500l-.5-9.500q6-1 12.600 0L76 133.300',
          0.85,
        ),
        line(
          '#3d5aa8',
          0.7,
          'M64.500 129l3 3.500M67 128.500l4 4.500M70.500 128.500l3.500 4.300M73.500 128.500l2.300 2.800',
          0.6,
        ),
        fill('#5b3a2a', dot(67, 140, 0.9) + dot(73, 140, 0.9)),
        line('#5b3a2a', 0.9, 'M67 143.500q3 2.500 6 0'),
        // The pen.
        glow('#5f3c1c', 214, 104, 70, 0.3, 46),
        put(
          238,
          128,
          1.5,
          tilt(
            -38,
            fade(
              '#f4f8ff',
              '#8fa8d8',
              'M1 0C-4-6-9-14-10-24L-7.500-25-11-29C-12-40-9-52-4-61L-1.500-60-2-65 6-77C13-66 16-54 15.500-43L12-41 15-37C14-24 9-10 3 0z',
            ),
            fill(
              '#5f7fb8',
              'M3-2C8-14 14-26 15-37L12-41 15.500-43C16-54 13-66 6-77 6-50 5-24 3-2z',
              0.22,
            ),
            line(
              '#7f9ad0',
              0.45,
              'M2-10L-6-18M2-17L-9-27M2.500-26L-10-36M3-35L-9-46M3.500-44L-7-54M4.500-54L-3-62M2.500-10L8-16M3-18L12-28M3-27L14-38M3.500-36L14-47M4-46L13.500-57M5-56L11-65',
              0.55,
            ),
            line('#f2ead6', 1.3, 'M2 6C1-24 3-50 6-75'),
            fade('#4a3426', '#140c0b', 'M.6-1h2.800L3.600 6 2 13 .4 6z'),
            line('#d9c9a4', 0.3, 'M2 5V11'),
          ),
        ),
      ],
      wisp(288, 30, 26),
    ),

  'What everybody knows': (look = BURNT_STICK, ending = null) =>
    paint(
      [
        sky('#131c4a', '#d98f7a'),
        stars(50, 33, 66),
        glow('#ffd0a0', 206, 104, 200, 0.75, 40),
        // The lamps come on, one valley after the next.
        ['#5a5688', '#50507e', '#464a74', '#3c4368', '#333c5c'].map((colour, n) => {
          const y = 86 + n * 9;
          const roll = dice(n + 60);
          return [
            hills(y, 7, n * 1.7 + 4, colour, '#2c3454'),
            Array.from({ length: 9 }, () => {
              const x = round(90 + roll() * 230);
              const at = round(y + 5 + roll() * 6);
              return [
                glow('#ffbf66', x, at, 5 + n * 1.6, 0.75),
                fill('#fff0c0', dot(x, at, 0.7 + n * 0.2)),
              ];
            }),
          ];
        }),
        fade('#3c5248', '#101a1e', 'M0 114C60 108 120 116 170 134s90 16 150 26H0z'),
        // What has become of the keepsake.
        ending === 'good' ? put(196, 146, 1.7, youngTree(look)) : [],
        ending === 'utopian' ? put(226, 150, 1.12, greatTree(look)) : [],
        // The bench, warm on one side.
        put(
          84,
          142,
          1.25,
          fade('#8a5b38', '#4a2d1c', 'M-42-14h84v4h-84zM-42-28h84v4h-84z'),
          fill('#4a2d1c', 'M-38-30h3V2h-3zM35-30h3V2h-3z'),
        ),
        glow('#ffd98a', 60, 112, 66, 0.75),
        put(
          60,
          142,
          1.35,
          person(
            { ...LOOKS.child, hair: '#e6e0da', style: 'bun', long: true },
            { sit: true, arm: 'M4-26q6 3 10 2' },
          ),
        ),
        put(104, 142, 1.35, person(LOOKS.firstMaker, { sit: true, arm: 'M-4-26q-7 0-9-3' })),
        put(
          84,
          106,
          0.85,
          fade('#7f9cd0', '#46536a', 'M-6-9H6c0 6-2 9-4 9h-4c-2 0-4-3-4-9z'),
          line('#7f9cd0', 1.3, 'M6-7q5 0 3.5 3.5T4-2'),
          line('#fff', 1.2, 'M-2-12q-3-4 0-7t0-7M2.5-12q-3-4 0-7t0-7', 0.5),
        ),
        put(
          28,
          152,
          0.4,
          openBook(),
          writing(-1, '#6a5136', 14, 86, 7, 3),
          writing(1, '#6a5136', 14, 60, 5, 8),
        ),
        grass(0, 230, 160, 10, '#0c1518', 5),
      ],
      wisp(60, 66, 24),
      wisp(132, 84, 14),
      wisp(28, 92, 14),
    ),
};
