import type { GuildId } from './guilds.data';
import { dot } from './night-scene';
import type { Painting, Stroke } from './painting';
import { Strokes, fade, fill, flat, glow, line, oval, put, tilt } from './painting-props';

/** What somebody looks like, from the shoulders up. */
interface Face {
  /** The colour behind them. */
  behind: string;
  skin: string;
  hair: string;
  style: 'short' | 'bun' | 'long' | 'plaits' | 'curls' | 'sides' | 'ring' | 'none';
  coat: string;
  hat?: 'straw' | 'cap' | 'scarf' | 'hood' | 'floppy' | 'wide' | 'band';
  hatColour?: string;
  glasses?: boolean;
  /** One glass, for looking at very small things. */
  loupe?: boolean;
  beard?: boolean;
  moustache?: boolean;
  freckles?: boolean;
  /** The lines around the eyes of somebody who has laughed for years. */
  old?: boolean;
  mouth?: 'smile' | 'grin' | 'flat' | 'worried';
  /** Something they always have with them. It goes on top. */
  extra?: Stroke[];
}

/** Hair that is behind the head. */
const BACK: Partial<Record<Face['style'], string>> = {
  bun: dot(32, 5, 7),
  long: 'M13 50C10 20 15 5 32 5s22 15 19 45c-4 3-9 1-10-3H23c-1 4-6 6-10 3z',
};
const FRINGE = 'M16.5 28C14 12 23 6 32 6s18 6 15.5 22c-2-8-7-13-14-14.5C27 15 19 19 16.5 28z';
/** Hair that falls over the forehead, or grows on the sides. */
const FRONT: Record<Face['style'], string> = {
  short:
    'M16.5 27C13 10 23 4 34 5.5 46 6 50 15 47.5 27c-1.5-5-4-8-7-10-7 3-14 2.5-19 .5-2.5 2.5-4 5.5-5 9.5z',
  bun: FRINGE,
  long: FRINGE,
  plaits: FRINGE,
  curls: '',
  sides: 'M17 32c-4-3-4-11 0-14 0 5 0 10 1.5 14zM47 32c4-3 4-11 0-14 0 5 0 10-1.5 14z',
  ring: 'M16 30C13 19 18 14 21.5 15c6-3.5 15-3.5 21 0C46 14 51 19 48 30c-1.5-5-3-8-6-10-6-2.5-14-2.5-20 0-3 2-4.5 5-6 10z',
  none: '',
};
const CURLS = [
  [18, 25],
  [16.5, 18],
  [20, 11],
  [27, 7],
  [34, 6],
  [41, 9],
  [46, 15],
  [47, 22],
  [26, 13],
  [34, 12],
  [40, 15],
];

const HATS: Record<NonNullable<Face['hat']>, (colour: string) => Strokes[]> = {
  straw: (colour) => [
    fill(colour, oval(32, 16, 26, 5.5)),
    fade(colour, '#8a5f2c', 'M19 15C19-1 45-1 45 15q-13 5-26 0z'),
    fill('#a8483c', 'M19 12q13 5 26 0v4q-13 5-26 0z'),
    line('#fff3cf', 0.6, 'M8 15q24 9 48 0M22 8q10 3 20 0', 0.5),
  ],
  cap: (colour) => [
    fill(colour, 'M15 21C13 5 24 1 33 2s17 6 16 19q-17-6-34 0z'),
    fill('#000', 'M15 21q17-6 34 0l6 3q-3 2.5-8 .500-14-4-28 0-4 1-4-3.5z', 0.35),
    fill('#fff', 'M19 15C19 8 25 4 31 4c-5 3-8 7-9 11z', 0.2),
  ],
  scarf: (colour) => [
    fill(colour, 'M13 34C10 9 22 2 32 2s22 7 19 32c-3-10-8-17-19-18-11 1-16 8-19 18z'),
    fill('#fff', 'M17 22C17 12 23 6 30 5c-5 4-8 9-9 14z', 0.22),
    fill(
      '#fff',
      dot(28, 9, 1) +
        dot(36, 8, 1) +
        dot(42, 13, 1) +
        dot(22, 14, 1) +
        dot(46, 21, 1) +
        dot(18, 24, 1),
      0.7,
    ),
    fill(colour, 'M28 46l-8 8 9-2 3-4 3 4 9 2-8-8q-4 3-8 0z'),
  ],
  hood: (colour) => [
    fade(
      colour,
      '#1b2233',
      'M11 54C6 18 16 1 32 1s26 17 21 53c-6 3-10-2-10-6 5-9 5-32-11-33-16 1-16 24-11 33 0 4-4 9-10 6z',
    ),
    line('#fff', 0.8, 'M12 46C10 18 18 3 32 3', 0.3),
  ],
  floppy: (colour) => [
    fill(colour, 'M17 18C7 14 11 1 23 4c5-6 19-5 22 1 9 1 8 12 2 13z'),
    fill('#000', 'M17 18q15-5 30 0v3.5q-15-5-30 0z', 0.16),
    line('#000', 0.7, 'M24 6q-1 5 1 9M34 3q-1 6 0 11M43 7q0 4-1 8', 0.16),
  ],
  wide: (colour) => [
    fade(colour, '#1d1a26', 'M17 16C21-2 27-5 34-4c6 2 10 8 13 20z'),
    fill(colour, 'M1 19q12-8 31-7t31 7q-14 5-31 3.5T1 19z'),
    fill('#d9a83c', 'M17.5 13q14 5 28.5 0l1 3.5q-15 5-30.5 0z'),
  ],
  band: (colour) => [fill(colour, 'M16 21q16-7 32 0v4.5q-16-7-32 0z')],
};

const MOUTHS = {
  smile: 'M27 36q5 4 10 0',
  grin: 'M26 35q6 7 12 0z',
  flat: 'M28 37h8',
  worried: 'M28 38q4-2.5 8 0',
};

/** One person, on a grid of 64 by 64. */
function bust({ mouth = 'smile', ...face }: Face): Strokes[] {
  const { skin, hair, style, coat, hat } = face;
  const dark = '#1d1516';
  return [
    style in BACK ? fill(hair, BACK[style]!) : [],
    // Two plaits, tied at the end.
    style === 'plaits'
      ? [13, 51].map((x) => [
          fill(
            hair,
            [32, 38, 44, 50]
              .map((y) => oval(x + (32 - x) * 0.04 * ((y - 32) / 6), y, 4, 4.2))
              .join(''),
          ),
          fill('#e06a5a', oval(x + (32 - x) * 0.12, 54, 3, 1.8)),
          fill(hair, `M${x - 1} 55l-1 6h8l-3-6z`),
        ])
      : [],
    fade(coat, '#141a26', 'M4 66C5 51 16 47 26 45h12c10 2 21 6 22 21z'),
    fill('#fff', 'M4 66C5 51 16 47 26 45l1.5.8C17 49 8 54 6.5 66z', 0.18),
    fill('#f4ecda', 'M25 45l7 8 7-8-2-2H27z', 0.85),
    fill(skin, 'M27 36h10v10q-5 6-10 0z'),
    fill('#000', 'M27 41q5 4 10 0v3q-5 4-10 1z', 0.18),
    fill(skin, dot(17.5, 28, 3)),
    fill(skin, dot(46.5, 28, 3)),
    fill(skin, 'M17.5 25C17.5 14 24 9 32 9s14.5 5 14.5 16c0 11-6 18-14.5 18S17.5 36 17.5 25z'),
    fill('#000', 'M38 10.5c6 2.5 8.5 7.5 8.5 14.5 0 11-6 18-14.5 18 9-5 11-20 6-32.5z', 0.1),
    glow('#e8604f', 23.5, 33, 5, 0.4),
    glow('#e8604f', 40.5, 33, 5, 0.4),
    face.freckles
      ? fill(
          '#8a4a2c',
          [
            [22, 31.5],
            [24.5, 33],
            [21.5, 34],
            [42, 31.5],
            [39.5, 33],
            [42.5, 34],
          ]
            .map(([x, y]) => dot(x, y, 0.5))
            .join(''),
          0.7,
        )
      : [],
    face.old
      ? line(
          dark,
          0.6,
          'M20 30l-2 1.2M20.5 31.5L19 33M44 30l2 1.2M43.5 31.5L45 33M28 15.5q4-1 8 0M27.5 18q4.5-1 9 0',
          0.4,
        )
      : [],
    face.beard
      ? fill(
          hair,
          'M17.5 27c0 14 5 22 14.5 22s14.5-8 14.5-22c-2 6-5 7-8 6q-6.5-2.5-13 0c-3 1-6 0-8-6z',
        )
      : [],
    fill(dark, dot(26.3, 27.5, 1.7)),
    fill(dark, dot(37.7, 27.5, 1.7)),
    fill('#fff', dot(26.9, 26.9, 0.55) + dot(38.3, 26.9, 0.55)),
    line(
      style === 'none' || face.old ? '#8a7a72' : hair,
      1.3,
      mouth === 'worried'
        ? 'M23.5 23.5q2.5-2 5-2M40.5 23.5q-2.5-2-5-2'
        : 'M23.5 22.5q3-1.8 5.5-.3M40.5 22.5q-3-1.8-5.5-.3',
    ),
    line('#000', 1, 'M32 28.5q2 3-.5 3.5', 0.28),
    face.moustache
      ? fill(hair, 'M22 35.5c2-4 7-4.5 10-2 3-2.5 8-2 10 2-3.5 2-7 1.5-10-.3-3 1.8-6.5 2.3-10 .3z')
      : [],
    mouth === 'grin'
      ? [fill('#6a2a2c', MOUTHS.grin), fill('#fff', 'M27.5 35.5h9l-1 1.4h-7z')]
      : line('#7a3a34', 1.3, MOUTHS[mouth]),
    style === 'curls'
      ? fill(hair, CURLS.map(([x, y]) => dot(x, y, 5)).join(''))
      : fill(hair, FRONT[style]),
    style === 'none' || style === 'curls'
      ? []
      : fill('#fff', 'M21 15c2-5 6-7 10-7-4 2-6 4-8 8z', 0.22),
    hat ? HATS[hat](face.hatColour ?? '#6b4524') : [],
    face.glasses
      ? [
          fill('#dff0ff', dot(26, 27.5, 5) + dot(38, 27.5, 5), 0.22),
          line(
            '#c9a24c',
            1,
            dot(26, 27.5, 5) + dot(38, 27.5, 5) + 'M31 27q1-1 2 0M21 27l-4-1M43 27l4-1',
          ),
        ]
      : [],
    face.loupe
      ? [
          fill('#2a2430', dot(38, 27.5, 5.5)),
          fill('#8fc4e6', dot(38, 27.5, 3.8)),
          fill('#fff', dot(36.8, 26.2, 1)),
          line('#2a2430', 1.2, 'M43 26l5-3M33 25l-16-3'),
        ]
      : [],
    face.extra ?? [],
  ];
}

const portrait = (behind: string, ...people: Strokes[]): Painting => ({
  size: [64, 64],
  strokes: [
    fade(behind, '#101a28', 'M0 0H64V64H0z'),
    glow('#ffe3b0', 20, 16, 46, 0.5),
    ...flat(people),
  ],
});
/** One person, a little smaller than the frame, so that there is room for a hat. */
const one = (face: Face) => (): Painting => portrait(face.behind, put(3.2, 7.5, 0.9, bust(face)));
/** Several people close together, each with a place and a size. */
const together =
  (behind: string, ...people: [number, number, number, Omit<Face, 'behind'>][]) =>
  (): Painting =>
    portrait(
      behind,
      people.map(([x, y, size, face]) => put(x, y, size, bust({ behind, ...face }))),
    );

/** The light on a pole that a lamplighter carries. */
const SMALL_LAMP: Stroke[] = flat([
  line('#6b4524', 1.8, 'M55 66V34'),
  glow('#ffd98a', 55, 28, 13, 0.9),
  fill('#33261c', 'M51 22h8v2h-8zM51 33h8v2h-8zM54 18h2v4h-2z'),
  fill('#fff1c9', 'M52 24h6v9h-6z'),
]);
const GOOSE: Stroke[] = put(
  50,
  66,
  1,
  fill('#f4f1ea', 'M-9 4C-10-8-4-12-1-13c1-6-3-12 2-15 5-1 6 4 4 7 0 7 6 12 5 25z'),
  fill('#e6a03c', 'M5-26l6 2.5-6 1.5z'),
  fill('#1d1516', dot(3, -25, 0.8)),
);

/** The portraits that somebody has looked at, so that each is only worked out once. */
const finished = new Map<() => Painting, Painting>();
export function portraitOf(paint: () => Painting): Painting {
  const before = finished.get(paint);
  if (before) return before;
  const painting = paint();
  finished.set(paint, painting);
  return painting;
}

/** Everyone who gives quests, by their id in quest-list.data.ts. */
export const PORTRAITS: Record<string, () => Painting> = {
  geese: one({
    behind: '#6f8a58',
    skin: '#e6b896',
    hair: '#d9d4cc',
    style: 'bun',
    hat: 'scarf',
    hatColour: '#5a86b8',
    coat: '#8a5a6a',
    old: true,
    extra: GOOSE,
  }),
  fence: one({
    behind: '#8a7a4c',
    skin: '#c98f68',
    hair: '#6b4a2c',
    style: 'short',
    hat: 'straw',
    hatColour: '#e0b45c',
    coat: '#5f7a4c',
    freckles: true,
    extra: [line('#c9a83c', 1.2, 'M36 37l12 5M46 40l4 1M47 41l2 3')],
  }),
  lamps: one({
    behind: '#8a5f3c',
    skin: '#d9a07a',
    hair: '#b5502c',
    style: 'long',
    hat: 'cap',
    hatColour: '#3f5a7a',
    coat: '#4a5f86',
    mouth: 'smile',
    extra: SMALL_LAMP,
  }),
  shelves: one({
    behind: '#7a5a48',
    skin: '#e8c4a4',
    hair: '#e6e2da',
    style: 'sides',
    glasses: true,
    moustache: true,
    old: true,
    coat: '#7a5f3c',
  }),
  tools: one({
    behind: '#5a7a94',
    skin: '#8f5a3c',
    hair: '#231815',
    style: 'curls',
    coat: '#c9803f',
    mouth: 'grin',
    hat: 'band',
    hatColour: '#c9574a',
    extra: put(
      52,
      58,
      1,
      tilt(24, fill('#a8733f', 'M-1.5 8V-14h3V8z'), fill('#b4c2cd', 'M-6-19H5l3 3-3 3H-6z')),
    ),
  }),
  well: together(
    '#4f8a86',
    [
      -7,
      14,
      0.8,
      { skin: '#c9946c', hair: '#3a241c', style: 'plaits', coat: '#c9574a', mouth: 'grin' },
    ],
    [
      23,
      10,
      0.86,
      { skin: '#c9946c', hair: '#3a241c', style: 'bun', coat: '#e0a840', mouth: 'flat' },
    ],
  ),
  cough: one({
    behind: '#5f7f8a',
    skin: '#6f4630',
    hair: '#1d1516',
    style: 'short',
    glasses: true,
    coat: '#e6ddcc',
    extra: [
      line('#46525f', 1.6, 'M24 47c-3 8 0 12 6 13M40 47c2 5 1 8 0 10'),
      fill('#b4c2cd', dot(31, 60.5, 2.6)),
      fill('#dff0ff', dot(31, 60.5, 1.4)),
    ],
  }),
  wheel: one({
    behind: '#a88a5a',
    skin: '#edc8a8',
    hair: '#c98a3c',
    style: 'short',
    hat: 'floppy',
    hatColour: '#f4eee0',
    coat: '#c4cfd8',
    mouth: 'worried',
    freckles: true,
    extra: [
      fill('#fff', dot(22, 38, 1.3) + dot(43, 20, 1.2) + dot(14, 56, 1.6) + dot(48, 58, 1.5), 0.8),
    ],
  }),
  wedding: one({
    behind: '#a8607a',
    skin: '#a86f4a',
    hair: '#2b1c1a',
    style: 'curls',
    coat: '#2f3f6a',
    mouth: 'grin',
    extra: put(
      46,
      55,
      1,
      line('#6fae58', 1.2, 'M0 0l2 7'),
      fill(
        '#fff6f0',
        dot(-2.6, -1, 2.4) + dot(2.6, -1, 2.4) + dot(0, -3.5, 2.4) + dot(0, 1.5, 2.4),
      ),
      fill('#f4bd58', dot(0, -1, 1.5)),
    ),
  }),
  kiln: one({
    behind: '#a85a3c',
    skin: '#d9a07a',
    hair: '#7a4428',
    style: 'short',
    beard: true,
    coat: '#8a6a4c',
    hat: 'band',
    hatColour: '#4f8a86',
    extra: [fill('#cf7a4b', 'M20 33l5-1.5.5 2-5 1.5zM42 17l4 1-.5 2-4-1z', 0.75)],
  }),
  kettle: one({
    behind: '#6a5f7a',
    skin: '#b9805a',
    hair: '#4a4550',
    style: 'long',
    hat: 'wide',
    hatColour: '#5f4a3a',
    coat: '#7a3f42',
    mouth: 'smile',
    loupe: true,
  }),
  signpost: one({
    behind: '#7a4c4a',
    skin: '#e2b893',
    hair: '#5a4a52',
    style: 'bun',
    coat: '#2b2733',
    mouth: 'smile',
    old: true,
    extra: [
      fade(
        '#8a5a94',
        '#4f3560',
        'M4 66C6 52 17 48 25 46l7 13 7-13c8 2 19 6 21 20h-8c-2-7-7-9-12-10l-8 10-8-10c-5 1-10 3-12 10z',
      ),
      fill('#e9b64c', dot(32, 58, 2.2)),
    ],
  }),
  harvest: together(
    '#8a8a4c',
    [
      -12,
      4,
      0.66,
      {
        skin: '#c98f68',
        hair: '#5a3a22',
        style: 'short',
        coat: '#5f7a4c',
        hat: 'straw',
        hatColour: '#e0b45c',
      },
    ],
    [
      32,
      6,
      0.66,
      { skin: '#7a4d36', hair: '#1d1516', style: 'curls', coat: '#5a86b8', mouth: 'grin' },
    ],
    [10, 22, 0.7, { skin: '#edc8a8', hair: '#e6e2da', style: 'bun', coat: '#a8574b', old: true }],
  ),
  clock: one({
    behind: '#5a6a8a',
    skin: '#e6bc9c',
    hair: '#6a5a50',
    style: 'short',
    loupe: true,
    moustache: true,
    coat: '#3f4a5f',
    mouth: 'flat',
    extra: [
      line('#e9b64c', 1, 'M20 56q8 6 18 2'),
      fill('#e9b64c', dot(39, 58, 3)),
      fill('#fff6dc', dot(39, 58, 2)),
    ],
  }),
  loom: one({
    behind: '#6a4f8a',
    skin: '#c98f68',
    hair: '#8f3f2a',
    style: 'plaits',
    coat: '#4f8f77',
    mouth: 'smile',
    extra: [
      fill('#e0a840', 'M21 47q11 9 22 0l2 5q-13 10-26 0z'),
      line('#c9574a', 1.3, 'M21.5 50.5q10.5 8 21 0', 1),
    ],
  }),
  pedlar: one({
    behind: '#5f7a6a',
    skin: '#9c6644',
    hair: '#3a2a24',
    style: 'short',
    beard: true,
    hat: 'wide',
    hatColour: '#4f7a5a',
    coat: '#6b4a2c',
    mouth: 'grin',
    extra: [line('#c9a24c', 2.2, 'M14 66l9-19M50 66l-9-19')],
  }),
  moon: one({
    behind: '#4a5a94',
    skin: '#8a563a',
    hair: '#1d1516',
    style: 'none',
    hat: 'scarf',
    hatColour: '#e6e2f0',
    coat: '#7a8fc4',
    mouth: 'smile',
    extra: [fill('#fff3d6', 'M55 8a8 8 0 1 0 5 13 9 9 0 0 1-5-13z')],
  }),
  market: one({
    behind: '#3f2f5a',
    skin: '#3a2c44',
    hair: '#1d1516',
    style: 'none',
    hat: 'hood',
    hatColour: '#5a3f7a',
    coat: '#3a2a52',
    mouth: 'smile',
    extra: [
      glow('#8ff0d0', 26, 27, 7, 0.9),
      glow('#8ff0d0', 38, 27, 7, 0.9),
      fill('#eafff8', dot(26, 27.5, 1.8) + dot(38, 27.5, 1.8)),
      fill('#e9b64c', dot(47, 34, 2)),
    ],
  }),
  cistern: together(
    '#3f6f8a',
    [
      -8,
      10,
      0.84,
      {
        skin: '#e8c4a4',
        hair: '#8a8f9c',
        style: 'sides',
        coat: '#46525f',
        glasses: true,
        mouth: 'flat',
        old: true,
      },
    ],
    [
      24,
      14,
      0.8,
      { skin: '#7a4d36', hair: '#2b1c1a', style: 'bun', coat: '#5a86b8', mouth: 'worried' },
    ],
  ),
  stars: one({
    behind: '#3f5a94',
    skin: '#d9a07a',
    hair: '#c9703a',
    style: 'plaits',
    freckles: true,
    coat: '#e0a840',
    mouth: 'grin',
    extra: [
      fill(
        '#ffe9a8',
        'M12 8l1.2 3.4 3.4 1.2-3.4 1.2L12 17l-1.2-3.2-3.4-1.2 3.4-1.2zM54 14l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z',
      ),
    ],
  }),
  post: one({
    behind: '#8a4a4a',
    skin: '#b9805a',
    hair: '#2b1c1a',
    style: 'long',
    hat: 'cap',
    hatColour: '#a8383a',
    coat: '#7a2f38',
    mouth: 'smile',
    extra: [
      fill('#e9b64c', 'M29 9h8v5h-8z'),
      line('#7a3f20', 0.7, 'M29 9l4 3 4-3'),
      line('#c9a24c', 2.4, 'M20 48l26 18'),
    ],
  }),
  books: one({
    behind: '#6a5a4c',
    skin: '#e2b893',
    hair: '#7a5a3c',
    style: 'ring',
    coat: '#6b4a34',
    mouth: 'smile',
    old: true,
    extra: [
      fade('#7a553c', '#3e2a20', 'M4 66C6 51 17 47 25 45q7 8 14 0c8 2 19 6 21 21H42l-10-8-10 8z'),
    ],
  }),
};

/** Whoever speaks for each guild. */
export const GUILD_PORTRAITS: Record<GuildId, () => Painting> = {
  farmers: one({
    behind: '#5f8a4c',
    skin: '#e2ab88',
    hair: '#c9c2b8',
    style: 'bun',
    coat: '#a8574b',
    mouth: 'grin',
    old: true,
    extra: [
      fill('#f0e6d2', 'M20 50h24v16H20z'),
      line('#f0e6d2', 2.6, 'M22 52l4-6M42 52l-4-6'),
      line('#c9574a', 0.8, 'M20 57h24M20 61h24', 0.6),
    ],
  }),
  builders: one({
    behind: '#8a6a4c',
    skin: '#c98f68',
    hair: '#5a4438',
    style: 'short',
    beard: true,
    coat: '#c9803f',
    mouth: 'smile',
    extra: [
      line('#6b4524', 2, 'M46 9l9 14'),
      fill('#e9b64c', 'M45 7l3-1 8 13-3 1z'),
      fill('#f0c890', 'M53 20l3-1 .5 4z'),
    ],
  }),
  rangers: one({
    behind: '#3f6f58',
    skin: '#9c6644',
    hair: '#2b1c1a',
    style: 'long',
    hat: 'hood',
    hatColour: '#4f7a5a',
    coat: '#3f5a48',
    mouth: 'flat',
    extra: [
      line('#8fc48a', 1, 'M50 12q8-4 9-10'),
      fill('#6fae58', 'M50 12c0-6 5-9 11-10-1 6-5 10-11 10z'),
    ],
  }),
  mages: one({
    behind: '#5a4a94',
    skin: '#6f4630',
    hair: '#d9d4e0',
    style: 'long',
    beard: false,
    hat: 'wide',
    hatColour: '#4f4aa0',
    coat: '#5f4a9c',
    old: true,
    mouth: 'smile',
    extra: [fill('#ffe9a8', 'M35 2l1 2.6 2.6 1-2.6 1L35 9.2l-1-2.6-2.6-1 2.6-1z')],
  }),
  scholars: one({
    behind: '#4f7a8a',
    skin: '#e8c4a4',
    hair: '#a8683c',
    style: 'curls',
    glasses: true,
    coat: '#5a6b4c',
    mouth: 'grin',
    extra: [fill('#c9a24c', 'M26 46l6 5 6-5v8l-6-3-6 3z')],
  }),
};
