import type { GuildId } from './guilds.data';
import { dot } from './night-scene';
import type { Painting, Stroke } from './painting';
import { Strokes, dabs, fade, fill, flat, glow, line, oval, put, tilt } from './painting-props';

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
    line(
      '#fff3cf',
      0.45,
      'M8 15q24 9 48 0M10 17.500q22 6.500 44 0M7 17q3 2.500 8 3.500M22 8q10 3 20 0M23.500 5q8.500 2 17 0M20.500 10.500q11.500 4 23 0',
      0.6,
    ),
    line(
      '#7a5420',
      0.45,
      'M8 16.300q24 8.500 48 0M12 19q20 5 40 0M22.500 6.500q9.500 2.500 19 0M21 9.300q11 3.500 22 0M27 1.500q-3 5-3 9.500M32 1v11M37 1.500q3 5 3 9.500M9 13.500l5 6M16 12.500l3 8M55 13.500l-5 6M48 12.500l-3 8',
      0.5,
    ),
    line('#e8a090', 0.4, 'M19.500 13q12.500 4.500 25 0', 0.5),
  ],
  cap: (colour) => [
    fill(colour, 'M15 21C13 5 24 1 33 2s17 6 16 19q-17-6-34 0z'),
    fill('#000', 'M15 21q17-6 34 0l6 3q-3 2.5-8 .500-14-4-28 0-4 1-4-3.5z', 0.35),
    line('#000', 0.6, 'M33 2q-1 8 0 15.500M33 2q-9 4-12 16M33 2q9 4 12 15.500', 0.3),
    line('#fff', 0.4, 'M32.300 2.500q-1 8 0 14.500M16 19.300q16-5.500 32 0', 0.28),
    fill('#fff', 'M19 15C19 8 25 4 31 4c-5 3-8 7-9 11z', 0.2),
  ],
  scarf: (colour) => [
    fill(colour, 'M13 34C10 9 22 2 32 2s22 7 19 32c-3-10-8-17-19-18-11 1-16 8-19 18z'),
    fill(
      '#000',
      'M13 34C12 22 15 12 21 6c-3 8-4 14-3 18-2 3-3.500 6-5 10zM51 34c1-12-2-22-8-28 3 8 4 14 3 18 2 3 3.500 6 5 10zM28 46l-6 7 7-3zM36 46l6 7-7-3z',
      0.2,
    ),
    line('#000', 0.5, 'M32 3q-9 4-14 17M32 3q9 4 14 17M30 5q-2 5-3 11M34 5q2 5 3 11', 0.2),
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
    line(
      '#000',
      0.8,
      'M15 46C14 24 20 7 32 5M49 46C50 24 44 7 32 5M19 14q-4 8-4 18M45 14q4 8 4 18',
      0.25,
    ),
    line('#fff', 0.8, 'M12 46C10 18 18 3 32 3', 0.3),
    line('#e8d3a0', 0.5, 'M21.500 44C16 34 17 16 32 15.300 47 16 48 34 42.500 44', 0.5),
  ],
  floppy: (colour) => [
    fill(colour, 'M17 18C7 14 11 1 23 4c5-6 19-5 22 1 9 1 8 12 2 13z'),
    fill('#000', 'M17 18q15-5 30 0v3.5q-15-5-30 0z', 0.16),
    line('#fff', 0.6, 'M19 7q-3 4 0 8M29 3q-3 5-1 11M39 4q-2 5 0 10', 0.4),
    line('#000', 0.7, 'M24 6q-1 5 1 9M34 3q-1 6 0 11M43 7q0 4-1 8', 0.16),
  ],
  wide: (colour) => [
    fade(colour, '#1d1a26', 'M17 16C21-2 27-5 34-4c6 2 10 8 13 20z'),
    fill(colour, 'M1 19q12-8 31-7t31 7q-14 5-31 3.5T1 19z'),
    line(
      '#fff',
      0.45,
      'M3 18.500q11-6 29-5.500 18-.5 29 5.500M24 1q-4 6-5.500 12M31-3q-3 8-3 16',
      0.25,
    ),
    line('#000', 0.5, 'M4 20q28 5.500 56 0M37-2.500q4 7 6.500 16M33-3.500q1 8 2 17', 0.3),
    fill('#d9a83c', 'M17.5 13q14 5 28.5 0l1 3.5q-15 5-30.5 0z'),
  ],
  band: (colour) => [fill(colour, 'M16 21q16-7 32 0v4.5q-16-7-32 0z')],
};

/** The outline of the face. */
const HEAD =
  'M18 22C18 12 24 8 32 8s14 4 14 14c0 3.500 0 6.500-.6 9.500C44 38 39 43.700 32 43.900 25 43.700 20 38 18.600 31.500 18 28.500 18 25.500 18 22z';

/** The two lips, and the line between them. */
const MOUTHS: Record<NonNullable<Face['mouth']>, [lips: string, line: string]> = {
  smile: [
    'M26.500 36.300q3-.9 5.500-.2 2.500-.7 5.500.2-2 3.300-5.500 3.300t-5.500-3.300z',
    'M25.700 36q6.300 3.600 12.600 0',
  ],
  grin: [
    'M25.600 35.500q6.400-1.500 12.800 0-1.400 5.500-6.400 5.500t-6.400-5.500z',
    'M25 35.200q.6.600 1 .6M39 35.200q-.6.6-1 .6',
  ],
  flat: [
    'M27.500 37.200q2.500-1.100 4.500-.4 2-.7 4.500.4-2 1.900-4.500 1.900t-4.500-1.900z',
    'M27 37.300q5 .7 10 0',
  ],
  worried: [
    'M27.500 38.300q2.500-1.800 4.500-1.300 2-.5 4.500 1.300-2 1.400-4.500 1.300t-4.500-1.300z',
    'M27 38.800q5-2.600 10 0',
  ],
};

/** Hairs that follow the shape of the head, from the parting down. */
const STRANDS =
  'M26 9q-6 4-8 13M29 7.500q-7 3-10.500 10M31 7q-5 2-9 7M35 7q6 2 9.500 8M38 8q6 4 8 12M41 10q4 4 5.500 11M33 7.500q1 3 0 6';

const EYES = ['#5a3a24', '#3f5f4a', '#40627f', '#6b4a24', '#4a3a30'];

/** One person, on a grid of 64 by 64. The light comes from the left. */
function bust({ mouth = 'smile', ...face }: Face): Strokes[] {
  const { skin, hair, style, coat, hat } = face;
  const dark = '#1d1016';
  const warm = '#5a1a24';
  // The same person always has the same eyes.
  const iris = EYES[(parseInt(skin.slice(3), 16) + parseInt(hair.slice(3), 16)) % EYES.length];
  const eye = (x: number, way: number): Strokes[] => [
    fill(warm, oval(x, 27.2, 4.3, 2.8), 0.16),
    fill(
      '#fbf3e6',
      `M${x - 3.3} 27.900Q${x - 0.3} 24.500 ${x + 3.3} 27.700Q${x} 30.300 ${x - 3.3} 27.900z`,
    ),
    fill(
      '#3a1a24',
      `M${x - 3.3} 27.900Q${x - 0.3} 24.500 ${x + 3.3} 27.700Q${x} 26.200 ${x - 3.3} 27.900z`,
      0.28,
    ),
    fill(iris, dot(x, 27.5, 1.75)),
    line(dark, 0.35, dot(x, 27.5, 1.7), 0.6),
    fill(dark, dot(x, 27.5, 0.85)),
    fill('#fff', dot(x - 0.6, 26.8, 0.5) + dot(x + 0.7, 28.2, 0.22)),
    line(dark, 0.85, `M${x - 3.4} 27.900Q${x - 0.3} 24.400 ${x + 3.4} 27.700`),
    line(dark, 0.5, `M${x + way * 3.2} 27.700l${way * 1.1}-.9`),
    line(
      warm,
      0.35,
      `M${x - 2.6} 28.800Q${x} 30.500 ${x + 2.6} 28.700M${x - 3} 25.400Q${x} 23.300 ${x + 3} 25.300`,
      0.45,
    ),
  ];
  const brow = (x: number, way: number) =>
    mouth === 'worried'
      ? `M${x + way * 3.6} 24.200Q${x + way} 22 ${x - way * 3} 21.200Q${x + way} 21.200 ${x + way * 3.6} 24.200z`
      : `M${x - way * 3.2} 23.300Q${x + way} 20.600 ${x + way * 4} 23.300Q${x + way} 21.900 ${x - way * 3} 24.100z`;
  return [
    style in BACK
      ? [
          fill(hair, BACK[style]!),
          fill('#000', BACK[style]!, 0.18),
          style === 'long'
            ? line(
                '#fff',
                0.45,
                'M14 46q-1.500-14 2-26M16.500 48q-1-10 .5-18M49.500 46q1.500-14-2-26M47 48q1-10-.5-18',
                0.18,
              )
            : line('#fff', 0.45, 'M27 5q3-4.500 8-3M28 8q4-4.500 9-2', 0.25),
        ]
      : [],
    // Two plaits, tied at the end.
    style === 'plaits'
      ? [13, 51].map((x) => [
          [32, 38, 44, 50].map((y) => {
            const at = x + (32 - x) * 0.04 * ((y - 32) / 6);
            return [
              fill(hair, oval(at, y, 4, 4.2)),
              line(
                '#000',
                0.6,
                `M${at - 3.5} ${y - 1}q3.500 3.500 3.500 5M${at + 3.5} ${y - 1}q-3.500 3.500-3.500 5`,
                0.3,
              ),
              line('#fff', 0.4, `M${at - 2.5} ${y - 2}q2 1.500 2.500 3.500`, 0.28),
            ];
          }),
          fill('#e06a5a', oval(x + (32 - x) * 0.12, 54, 3, 1.8)),
          fill(hair, `M${x - 1} 55l-1 6h8l-3-6z`),
        ])
      : [],
    // The coat: its folds, the weave of it, and a collar.
    fade(coat, '#141a26', 'M4 66C5 51 16 47 26 45h12c10 2 21 6 22 21z'),
    dabs('#000', 0.16, 46, 3, (a, b) => [8 + a * 48, 50 + b * 15, 4 + b * 4, 0.35, 70 + a * 40]),
    dabs('#fff', 0.1, 40, 5, (a, b) => [8 + a * 44, 50 + b * 15, 4 + a * 4, 0.3, 65 + b * 40]),
    fill(
      '#000',
      'M15 52q3 6 2 14h2q1-8-4-14zM49 52q-3 6-2 14h-2q-1-8 4-14zM26 52q1 7 0 14h1.500q1-8-1.500-14zM40 51q-2 7 0 15h1.500q-2-8-1.500-15z',
      0.2,
    ),
    fill('#fff', 'M4 66C5 51 16 47 26 45l1.500.8C17 49 8 54 6.500 66z', 0.24),
    fill(skin, 'M27 34h10v12q-5 6-10 0z'),
    fill(warm, 'M27 38q5 5.500 10 0v6.500q-5 4-10-1.500z', 0.36),
    fill('#f4ecda', 'M25 45l7 8 7-8-2-2q-5 5.500-10 0z', 0.88),
    fill(
      '#fff',
      'M24.500 44.500l7.500 9-3.500 1.500-6.500-8.500zM39.500 44.500l-7.500 9 3.500 1.500 6.500-8.500z',
      0.14,
    ),
    line(
      '#000',
      0.45,
      'M24.500 44.500l7.500 9 7.500-9M22 46.500l6.500 8.500M42 46.500l-6.500 8.500',
      0.3,
    ),
    // The ears, and the head with a real jaw.
    fill(skin, oval(17.8, 28.3, 2.6, 3.6) + oval(46.2, 28.3, 2.6, 3.6)),
    line(warm, 0.55, 'M17 26.500q-1.500 1.500.2 3.800M47 26.500q1.500 1.500-.2 3.800', 0.4),
    fill(skin, HEAD),
    glow('#fff0d0', 25, 19, 13, 0.32),
    fill(
      warm,
      'M39 10.500c4.500 2.500 7.200 6.500 7.200 12.500 0 9-4.500 20-14.200 20.700 7-4 10.500-10.500 10.300-18.700C42.200 19 41.500 14 39 10.500z',
      0.2,
    ),
    fill(
      warm,
      'M18.500 30q1.500 8 7 11.500 6 4 12.500.5 6-3.500 7.500-11.500-.5 11-13.500 13.200Q20 42 18.500 30z',
      0.13,
    ),
    glow('#e8503f', 22.8, 33, 5.5, 0.34),
    glow('#e8503f', 41.2, 33, 5.5, 0.34),
    fill('#fff', oval(22.6, 31.2, 1.9, 0.9), 0.14),
    face.freckles
      ? fill(
          '#8a4a2c',
          [
            [22, 31.5],
            [24.5, 32.7],
            [21.5, 33.8],
            [23.3, 34.2],
            [42, 31.5],
            [39.5, 32.7],
            [42.5, 33.8],
            [40.6, 34.2],
            [31, 30.8],
            [33.2, 31.2],
          ]
            .map(([x, y]) => dot(x, y, 0.42))
            .join(''),
          0.6,
        )
      : [],
    face.old
      ? line(
          warm,
          0.5,
          'M20.800 29.500l-2 .9M21 31l-1.800 1.500M43.200 29.500l2 .9M43 31l1.800 1.500M27.500 15.500q4.500-1 9 0M26.800 18q5.200-1.200 10.400 0M24.300 34q-1.500 2.500-.6 4.700M39.700 34q1.500 2.500.6 4.700M23.500 31q2.500 1.300 4.800.2M40.500 31q-2.500 1.300-4.800.2',
          0.42,
        )
      : [],
    face.beard
      ? [
          fill(
            hair,
            'M17.800 26c-.6 14 4.200 23.500 14.200 23.500S46.800 40 46.200 26c-1.700 6-4.700 7.500-7.700 7q-6.500-2.800-13 0c-3 .5-6-1-7.700-7z',
          ),
          line(
            '#000',
            0.45,
            'M20 33q1 8 5 13M23 35q1 7 5 13M27 40q1 5 3 9M44 33q-1 8-5 13M41 35q-1 7-5 13M37 40q-1 5-3 9M32 42v7',
            0.25,
          ),
          line(
            '#fff',
            0.45,
            'M19 31q1 8 4 13M24.500 37q1 6 4 10M34 43q0 3-.5 6M42.500 35q-1 6-4 10',
            0.2,
          ),
        ]
      : [],
    eye(26.2, -1),
    eye(37.8, 1),
    fill(style === 'none' || face.old ? '#a39a94' : hair, brow(26.2, -1) + brow(37.8, 1)),
    // The nose, with light down the front of it.
    fill(
      warm,
      'M33.500 25c.6 3 1.800 5 2 7-1 1.500-2.500 1.500-3.500 1 1.500-2 1.700-5 1.500-8z',
      0.2,
    ),
    line(warm, 0.6, 'M29.300 32.300q-.6 1.300.8 1.400 1.900.9 3.800 0 1.400-.1.800-1.400', 0.55),
    fill(warm, oval(30.7, 33.6, 0.6, 0.35) + oval(33.3, 33.6, 0.6, 0.35), 0.5),
    fill('#fff', 'M31.500 24.500q.8 3.500.4 7.300-1.300-3.500-.4-7.300z', 0.3),
    fill('#fff', dot(31.6, 32, 0.6), 0.4),
    face.moustache
      ? [
          fill(
            hair,
            'M21.500 36c2-4 7.500-4.700 10.500-1.900 3-2.800 8.500-2.100 10.500 1.900-3.500 2-7.300 1.500-10.500-.5-3.200 2-7 2.500-10.500.5z',
          ),
          line(
            '#000',
            0.4,
            'M31 34.800q-4-1-8 1M33 34.800q4-1 8 1M30.500 35.500q-3 0-6 1M33.500 35.500q3 0 6 1',
            0.25,
          ),
        ]
      : [],
    fill('#a83f3a', MOUTHS[mouth][0], mouth === 'grin' ? 1 : 0.5),
    mouth === 'grin'
      ? [
          fill('#5a1a22', 'M26.500 35.900q5.500-1 11 0-1.300 4.100-5.500 4.100t-5.500-4.100z'),
          fill(
            '#fff8ec',
            'M26.800 35.900q5.200-.9 10.400 0-.4 1.500-1 2-4.200.7-8.400 0-.6-.5-1-2z',
          ),
        ]
      : [],
    line('#5a1a22', 0.6, MOUTHS[mouth][1], 0.8),
    fill('#fff', oval(31.3, 38.9, 1.6, 0.4), mouth === 'grin' ? 0 : 0.22),
    style === 'curls'
      ? [
          fill(hair, CURLS.map(([x, y]) => dot(x, y, 5)).join('')),
          line(
            '#000',
            0.55,
            CURLS.map(
              ([x, y]) =>
                `M${x - 2.5} ${y + 2}q-1.500-4 2-4.500 3.500 0 2.500 3-1.500 1.800-2.500.3`,
            ).join(''),
            0.35,
          ),
          line(
            '#fff',
            0.5,
            CURLS.map(([x, y]) => `M${x - 3.5} ${y - 0.5}q.8-3.200 4-3.200`).join(''),
            0.24,
          ),
        ]
      : [
          fill(hair, FRONT[style]),
          FRONT[style] && style !== 'sides'
            ? [
                line('#000', 0.45, STRANDS, 0.3),
                { ...line('#fff', 0.45, STRANDS, 0.26), at: 'translate(.9 .5)' },
              ]
            : [],
          style === 'sides'
            ? line(
                '#8a8480',
                0.45,
                'M15.500 20q-1.500 5 1 10M48.500 20q1.500 5-1 10M16.800 19q-1 5 .7 11M47.200 19q1 5-.7 11',
                0.6,
              )
            : [],
        ],
    // What the hair or the hat keeps the light from.
    style === 'none' || style === 'sides'
      ? []
      : fill(warm, 'M19 24Q22 17 32 16.500T45 24Q42 19.500 32 18.700T19 24z', 0.16),
    hat ? HATS[hat](face.hatColour ?? '#6b4524') : [],
    face.glasses
      ? [
          fill('#dff0ff', dot(26, 27.5, 5) + dot(38, 27.5, 5), 0.16),
          fill(
            '#fff',
            'M22.500 26q1-2.500 3.500-3l-2.500 6q-1.200-1.200-1-3zM34.500 26q1-2.500 3.500-3l-2.500 6q-1.200-1.200-1-3z',
            0.4,
          ),
          line(
            '#4a3216',
            1.3,
            dot(26, 27.7, 5) + dot(38, 27.7, 5) + 'M31 27.200q1-1 2 0M21 27.200l-4-1M43 27.200l4-1',
            0.6,
          ),
          line(
            '#e2bc62',
            0.8,
            dot(26, 27.5, 5) + dot(38, 27.5, 5) + 'M31 27q1-1 2 0M21 27l-4-1M43 27l4-1',
          ),
        ]
      : [],
    face.loupe
      ? [
          fill('#2a2430', dot(38, 27.5, 5.8)),
          line('#c9a24c', 1, dot(38, 27.5, 5)),
          fade('#cfeaff', '#4f86b0', dot(38, 27.5, 4)),
          line('#fff', 0.5, dot(38.5, 28, 2.3), 0.5),
          fill('#fff', dot(36.6, 26, 1.1)),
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
    glow('#ffe3b0', 14, 12, 46, 0.55),
    // Painted quickly, with a wide brush.
    dabs('#fff', 0.07, 26, 5, (a, b) => [a * 64, b * 60, 14 + b * 16, 1.5 + a * 2, -35 + a * 30]),
    dabs('#0a1020', 0.12, 26, 9, (a, b) => [
      b * 64,
      a * 64,
      14 + a * 16,
      1.5 + b * 2,
      -30 + b * 30,
    ]),
    dabs('#ffe3b0', 0.09, 14, 12, (a, b) => [a * 40, b * 34, 8 + b * 10, 1 + a, -40 + b * 40]),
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
  line(
    '#9aa0b0',
    0.6,
    'M-6-6q3 3 7 2M-7-2q4 3 9 2M-6 2q4 2 9 1.500M-3-9q2 2 5 1.500M1-25q-2 5 0 10',
    0.55,
  ),
  fill('#000', 'M3-22c0 8 6 13 5 26H3c1-10-3-16 0-26z', 0.12),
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
