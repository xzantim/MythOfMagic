import {
  DARK_STONE,
  DARK_WOOD,
  LAMP,
  LIT_STONE,
  Painted,
  STONE,
  WOOD,
} from './listening-drawings.data';
import {
  COAT,
  UMBRELLA,
  SHADOW,
  PAPER,
  STRAW,
  IRON,
  FROST,
  NIGHT,
  Point,
  Choices,
  box,
  repeat,
  ellipse,
  elAt,
  lampStand,
  lightOf,
  indoors,
  NETTLE,
} from './listening-paint';
import { Scene, dot, dots } from './night-scene';

/* The last four rooms of the Listening Temple: the Undercroft, the Crossing, the Night Ward and the Round Room. */

const EARTH = '#3d3129';
const GLOW = '#9ff0dc';
const PLAYER_FACE = '#e8c9a0';

/** The player, with their feet here. */
const playerAt = (x: number, foot: number): Painted[] => [
  [COAT, `M${x - 4} ${foot}l2-11h4l2 11z`],
  [PLAYER_FACE, dot(x, foot - 13.4, 2.1)],
];

/** Letters that are too far away to read: a long line for a long motto. */
const LETTERS: Record<string, number> = { in: 6, ask: 13, knock: 25 };
export const mottoAt = (x: number, y: number, motto: string): string => {
  const count = LETTERS[motto] ?? 0;
  return repeat(count, (i) =>
    (i * 5) % 7 === 4
      ? ''
      : box(x + (i - count / 2) * 2.4, y - (i % 3 ? 2.4 : 3.2), 1.3, i % 3 ? 2.4 : 3.2),
  );
};

function undercroftScene(finished: number, choices: Choices): Scene {
  const has = (stage: number) => finished >= stage;
  const strokes: Painted[] = [];
  const add = (...more: Painted[]) => strokes.push(...more);
  const lights: Point[] = [];

  add([EARTH, 'M-400-60h1160v146h-1160z']);
  add([
    '#4a3c32',
    repeat(40, (i) => dot(-60 + ((i * 71) % 440), -48 + ((i * 37) % 126), 1 + (i % 3))),
  ]);
  // The stairs, on the right.
  add([
    has(68) ? STONE : '#54463b',
    'M760-60V86H236l0-10h14v-12h14v-12h14v-12h14v-12h14v-12h14v-12h14v-12h14v-22z',
  ]);
  if (has(68)) add([LIT_STONE, repeat(8, (i) => box(236 + i * 14, 75 - i * 12, 14, 1.6))]);
  else
    add(
      [STONE, 'M214 86l8-14 14 4 10-12 16 6 12-8 16 24z'],
      [DARK_STONE, 'M226 86l6-8 12 2 6 6zM252 86l10-9 8 9z'],
    );
  // The earth over the oldest valley, on the left. It ends in a fold.
  add(['#6d5c4a', 'M-400 20H52q8 0 8 7t-8 7H-400z']);
  if (has(72)) {
    add(
      ['#85725c', 'M-400 20H52q8 0 8 7t-8 7H8v-3h43q5 0 5-4t-5-4H-400z'],
      ['#5a4b3c', box(8, 34, 44, 1)],
    );
  }
  // The old boards, and the nine rings of light above them.
  if (has(74)) {
    add(
      [WOOD, box(84, -36, 120, 5)],
      [DARK_WOOD, repeat(9, (i) => box(96 + i * 12, -36, 0.8, 5)) + box(84, -31, 120, 1)],
    );
    add(['#ffdf9544', repeat(9, (i) => `M${90 + i * 13}-30h1.400l3 58h-7z`)]);
    add([LAMP, repeat(9, (i) => box(90 + i * 13, -31, 1.4, 1.4))]);
  } else {
    add(['#54463b', 'M84-36h120l-8 8-20-3-26 6-24-5-30 4z']);
  }
  // Whoever knelt there, as an outline.
  const kneeling = 'M132 84q-2-14 4-22-3-7 3-10 6-1 7 5l-1 4q8 3 9 12l8 3v3l-10-1 1 6z';
  // Only its edge is drawn, so the wall shows inside it.
  if (has(74))
    add(
      [PAPER, kneeling],
      [
        EARTH,
        'M133.300 83q-2-13 4-21-3-6 2.500-8.600 4.500-.6 5.400 4l-1.200 4.600q8 2.500 9 12.500l7 2.500v.4l-9.500-1 1 6.600z',
      ],
    );
  else if (has(73)) add([PAPER, 'M132 84q-2-14 4-22l1 .5q-5 8-3.700 21.500z']);
  if (has(69))
    add(
      [
        WOOD,
        [70, 118, 176, 222].map((x) => box(x - 2.5, -30, 5, 116)).join('') + box(60, -31, 172, 4),
      ],
      [
        DARK_WOOD,
        [70, 118, 176, 222].map((x) => `M${x - 12}-27h3l9 10v4zM${x + 12}-27h-3l-9 10v4z`).join(''),
      ],
    );
  if (has(75))
    add(
      [STONE, [22, 92, 204].map((x) => box(x - 6, -34, 12, 120)).join('')],
      [
        LIT_STONE,
        [22, 92, 204]
          .map((x) => box(x - 9, -36, 18, 5) + box(x - 9, 80, 18, 6) + box(x - 6, -31, 2.5, 111))
          .join(''),
      ],
      ['#5f8fd0', dots(1.3, [106, 81], [109, 79], [112, 82])],
      [NETTLE, box(105.7, 82, 0.6, 5) + box(108.7, 80, 0.6, 7) + box(111.7, 83, 0.6, 4)],
    );
  if (has(70))
    add([
      '#b0713f',
      repeat(20, (i) => `M${36 + Math.floor(i / 5) * 9} ${83 - (i % 5) * 2.6}h7l-1.500 3h-4z`),
    ]);
  if (has(71))
    add([STRAW, 'M184 88q-2-12 4-15l-1-3h8l-1 3q6 3 4 15z'], ['#85725c', ellipse(204, 88, 6, 2)]);
  if (has(73)) {
    add(...lampStand(168, 90));
    lights.push(lightOf(168, 90));
  }
  const trowel = 'l1.600 0 .4 4 2 1-1.500 7-1.700 2-1.700-2-1.500-7 2-1z';
  if (choices['trowel'] === 'back') add([FROST, `M150-44${trowel}`]);
  if (choices['trowel'] === 'wall')
    add([DARK_WOOD, dot(166, 54, 0.8)], [FROST, `M165 55${trowel}`]);
  if (choices['trowel'] === 'light')
    add(
      [FROST, `M178 74${trowel}`],
      [SHADOW, 'M226 40l2 0 .6 5 2.600 1.200-2 9-2.200 2.600-2.200-2.600-2-9 2.600-1.200z'],
    );
  if (has(76)) {
    for (const x of [46, 140, 236]) {
      add([IRON, box(x - 0.5, -26, 1, 12)], [LAMP, box(x - 2.5, -14, 5, 7)]);
      lights.push([x, -10.5]);
    }
  }
  // She doesn't come further than the stairs, until the lamp is there. After the fold she's gone.
  if (finished !== 76) add(...elAt(has(73) ? 214 : 268, has(73) ? 84 : 50, finished));
  add(...playerAt(112, 104));
  return indoors(strokes, lights, '#2c231d');
}

function crossingScene(finished: number, choices: Choices): Scene {
  const has = (stage: number) => finished >= stage;
  const strokes: Painted[] = [];
  const add = (...more: Painted[]) => strokes.push(...more);
  const lights: Point[] = [];

  add([DARK_STONE, repeat(20, (i) => box(-400, -50 + i * 9, 1160, 0.5))]);
  add([LIT_STONE, box(-400, -18, 1160, 2)], [DARK_STONE, box(-400, -16, 1160, 1)]);
  // The four doors, with a road behind each: at night, at dawn, in the snow and in the evening.
  const doors = [16, 70, 206, 260];
  const skies = ['#1b2a5a', '#d98f6a', '#a9bccb', '#6a4c78'];
  const lands = ['#1f3a34', '#5b6b3c', '#e4edf2', '#3a3a5c'];
  const arch = (x: number, inset: number) =>
    `M${x + inset} 84V${34 + inset}q0-${22 - inset} ${22 - inset}-${22 - inset}t${22 - inset} ${22 - inset}V84z`;
  add([STONE, doors.map((x) => arch(x, 0)).join('')]);
  doors.forEach((x, index) => {
    if (!has(77)) {
      add(
        [DARK_STONE, arch(x, 4)],
        [STONE, repeat(6, (i) => box(x + 5 + (i % 2) * 6, 36 + i * 8, 22, 5.5))],
      );
      return;
    }
    add([skies[index], arch(x, 4)], [lands[index], `M${x + 4} 84V62q18-10 36-2v24z`]);
    add(['#b9a77f', `M${x + 14} 84q6-12 6-24h2q2 12 8 24z`]);
    if (has(83)) {
      add(
        [IRON, box(x + 12, 60, 0.8, 9) + box(x + 28, 56, 0.6, 7)],
        [LAMP, box(x + 11, 57, 2.8, 3.4) + box(x + 27.2, 54, 2, 2.4)],
      );
      lights.push([x + 12.4, 58.6]);
    }
  });
  if (has(77))
    add([WOOD, doors.map((x) => `M${x + 4} 84V36l-9 5v47zM${x + 40} 84V36l9 5v47z`).join('')]);
  // The fifth door.
  add([STONE, arch(138, 0)], [has(84) ? '#04070d' : DARK_WOOD, arch(138, 4)]);
  if (has(84))
    add([DARK_WOOD, 'M178 84V30l-13-10q-6-3-6-3v72z'], ['#ffdf9566', 'M146 92l12-8 8 0-2 8z']);
  else
    add(
      [WOOD, box(149, 18, 1, 66) + box(159.5, 12, 1, 72) + box(170, 18, 1, 66)],
      [IRON, dot(173, 54, 1.4)],
    );
  if (has(78)) {
    add([
      GLOW,
      repeat(13, (i) => {
        const turn = (Math.PI * i) / 12;
        return box(
          Math.round((160 - Math.cos(turn) * 20) * 10) / 10 - 0.8,
          Math.round((34 - Math.sin(turn) * 20) * 10) / 10 - 1.4,
          1.5,
          i % 2 ? 2.8 : 2,
        );
      }) + repeat(5, (i) => box(139.2, 42 + i * 8, 1.5, 2.6) + box(179.4, 42 + i * 8, 1.5, 2.6)),
    ]);
  }
  if (has(79)) {
    const hats = ['#8c4a3c', '#3f6f86', '#a5803f', '#6d7a45', '#6a4c78'];
    hats.forEach((colour, each) =>
      add([
        colour,
        repeat(30, (i) =>
          i % 5 === each ? `M${8 + i * 10.3}-24h8v-1.200h-1.500q0-5-2.500-5t-2.500 5h-1.500z` : '',
        ),
      ]),
    );
  }
  if (has(80))
    add(
      [IRON, repeat(16, (i) => ellipse(196 + i * 4, 97 + (i % 2), 2, 0.9))],
      [PAPER, 'M172 93l16-1 3 6-17 1z'],
      [SHADOW, repeat(3, (i) => box(176 + i * 4, 95, 2, 0.6))],
    );
  const posts = choices['signposts'];
  if (posts) {
    add([DARK_WOOD, [122, 198].map((x) => box(x - 1, 40, 2, 50)).join('')]);
    const right = (x: number, y: number) => `M${x - 8} ${y}h15l4 3-4 3h-15z`;
    const left = (x: number, y: number) => `M${x + 8} ${y}h-15l-4 3 4 3h15z`;
    const signs: Record<string, string> = {
      valleys:
        left(122, 42) +
        right(122, 50) +
        left(122, 58) +
        right(198, 42) +
        left(198, 50) +
        right(198, 58),
      supper: [42, 50, 58].map((y) => right(122, y) + left(198, y)).join(''),
      blank: box(112, 42, 20, 12) + box(188, 42, 20, 12),
    };
    add([posts === 'blank' ? PAPER : WOOD, signs[posts] ?? '']);
    if (posts === 'blank') add([STRAW, box(130, 54, 0.4, 8) + box(129.5, 62, 1.4, 5)]);
  }
  if (has(82))
    add(
      [
        WOOD,
        box(88, 82, 26, 3) +
          box(88, 64, 2.5, 34) +
          box(111.5, 64, 2.5, 34) +
          box(88, 66, 26, 3) +
          box(88, 72, 26, 3),
      ],
      [COAT, box(90.5, 80, 21, 2.5)],
    );
  if (has(84)) {
    add(
      [UMBRELLA, 'M118 90h84l22 34H96z'],
      [STRAW, 'M121 90h1.500l-20 34h-1.500zM197.500 90h1.500l20 34h-1.500z'],
    );
    add(...lampStand(188, 90));
    lights.push(lightOf(188, 90));
  }
  for (const x of [128, 192]) {
    if (!has(82)) continue;
    add([IRON, box(x - 0.5, -10, 1, 6)], [LAMP, box(x - 2.5, -4, 5, 7)]);
    lights.push([x, -0.5]);
  }
  add(...elAt(128, 84, finished));
  add(...playerAt(150, 106));
  return indoors(strokes, lights, '#4a4038');
}

/** The colours of the squares that everybody has knitted. */
const SQUARES = ['#8c4a3c', '#3f6f86', '#c2a45c', '#6d7a45'];

/** Nothing in this room depends on what the player has chosen. */
function wardScene(finished: number): Scene {
  const has = (stage: number) => finished >= stage;
  const strokes: Painted[] = [];
  const add = (...more: Painted[]) => strokes.push(...more);
  const lights: Point[] = [];

  add(
    ['#36405a', 'M-400-60h1160v146h-1160z'],
    ['#2d364d', repeat(30, (i) => box(-140 + i * 20, -60, 1, 146))],
  );
  // The window, and what can be seen through it.
  add([LIT_STONE, box(104, -48, 112, 88)], [NIGHT, box(108, -44, 104, 80)]);
  add([
    '#ffffffbb',
    dots(
      0.6,
      [116, -36],
      [122, -8],
      [118, 22],
      [131, 30],
      [128, -26],
      [140, -40],
      [182, -38],
      [196, -28],
      [204, -6],
      [199, 18],
      [188, 31],
      [206, -38],
      [113, 6],
    ),
  ]);
  add(['#070c1c', dot(160, -4, 28)]);
  if (has(88))
    add(
      ['#8fa6c4', dot(160, -4, 12)],
      [
        '#5f7494',
        repeat(16, (i) => {
          const turn = (Math.PI * i) / 8;
          const at = (r: number) =>
            `${Math.round((160 + Math.cos(turn) * r) * 10) / 10} ${Math.round((-4 + Math.sin(turn) * r) * 10) / 10}`;
          return `M${at(6)}L${at(12)}L${160 + Math.round(Math.cos(turn + 0.12) * 120) / 10} ${-4 + Math.round(Math.sin(turn + 0.12) * 120) / 10}z`;
        }),
      ],
      ['#04070d', dot(160, -4, 6)],
    );
  add(
    [LIT_STONE, box(141.5, -44, 1.6, 80) + box(177, -44, 1.6, 80) + box(108, -6, 104, 1.4)],
    [STONE, box(100, 38, 120, 4)],
  );
  // Nine beds: four on the left, five on the right.
  const beds = [-34, -2, 30, 62, 222, 254, 286, 318, 350];
  if (has(85)) {
    add([
      DARK_WOOD,
      beds.map((x) => box(x, 54, 2, 34) + box(x + 24, 54, 2, 34) + box(x, 58, 26, 3)).join(''),
    ]);
    add(
      [PAPER, beds.map((x) => box(x + 2, 66, 22, 6) + box(x + 4, 62, 18, 5)).join('')],
      ['#7e8a94', beds.map((x) => box(x + 1, 71, 24, 14)).join('')],
    );
  } else {
    add(
      [WOOD, box(40, 76, 40, 3) + box(46, 72, 34, 3) + box(236, 78, 44, 3)],
      [PAPER, 'M250 78q2-10 14-9 12-2 13 9z'],
    );
  }
  if (has(89)) {
    SQUARES.forEach((colour, each) =>
      add([
        colour,
        beds
          .map((x, bed) =>
            repeat(12, (i) =>
              (i + Math.floor(i / 4) + bed) % 4 === each
                ? box(x + 1 + (i % 4) * 6, 71 + Math.floor(i / 4) * 4.7, 6, 4.7)
                : '',
            ),
          )
          .join(''),
      ]),
    );
  }
  if (has(86))
    add(
      [WOOD, box(30, 30, 56, 2.4)],
      ['#c98f4a', repeat(6, (i) => box(33 + i * 9, 22, 5, 8))],
      [DARK_WOOD, repeat(6, (i) => box(34 + i * 9, 20, 3, 2))],
    );
  if (has(87))
    add(
      [WOOD, box(230, 30, 56, 2.4)],
      [PAPER, repeat(9, (i) => box(233 + i * 5.4, 19 + (i % 2), 4, 11 - (i % 2)))],
      ['#4fa06a', repeat(9, (i) => box(234 + i * 5.4, 22, 2, 5))],
    );
  if (has(88))
    add(
      [IRON, 'M176 90l5-30h1.600l-4 30zM190 90l-5-30h-1.600l4 30z'],
      ['#b0713f', 'M168 47l3-6 24 15-3 6z'],
      [FROST, 'M167.500 47.500l3.500-7 1.500 1-3.500 7z'],
    );
  add(...elAt(has(90) ? 151 : 94, 84, finished));
  if (has(90)) {
    add([
      WOOD,
      box(120, 74, 14, 2.4) +
        box(120, 58, 2, 32) +
        box(132, 76, 2, 14) +
        box(144, 74, 14, 2.4) +
        box(156, 58, 2, 32) +
        box(144, 76, 2, 14),
    ]);
    add([LAMP, box(137, 27, 5, 8)], [IRON, box(136, 35, 7, 2)]);
    lights.push([139.5, 31]);
  }
  if (has(91))
    add(
      [PAPER, box(222, -20, 20, 26)],
      [
        '#4fa06a',
        repeat(6, (i) => box(224.5, -16 + i * 3.2, 9 + i, 0.8 + i * 0.12)) +
          'M225 3l14 2v1.200l-14-2z',
      ],
    );
  if (has(92)) {
    for (const x of [58, 262]) {
      add([IRON, box(x - 0.5, -56, 1, 34)], [LAMP, box(x - 3, -22, 6, 8)]);
      lights.push([x, -18]);
    }
    add([PLAYER_FACE, [beds[1], beds[3], beds[6]].map((x) => dot(x + 13, 65, 2.4)).join('')]);
  }
  add(...playerAt(has(90) ? 127 : 112, has(90) ? 90 : 104));
  return indoors(strokes, lights, '#332b2b');
}

/** Where each of the nine names is in the floor. */
const NAMES_AT: Record<string, (index: number) => Point> = {
  ring: (i) => [
    Math.round(160 + Math.cos((i * Math.PI * 2) / 9) * 62),
    Math.round(97 + Math.sin((i * Math.PI * 2) / 9) * 8),
  ],
  path: (i) => [20 + i * 15, 101 - (i % 2)],
  window: (i) => [84 + i * 18, 88],
};

function roundScene(finished: number, choices: Choices): Scene {
  const has = (stage: number) => finished >= stage;
  const strokes: Painted[] = [];
  const add = (...more: Painted[]) => strokes.push(...more);
  const lights: Point[] = [];

  if (has(94)) {
    add(['#566070', 'M-400-60h1160v146h-1160z']);
    // The pillars stand closer together at the sides, because the wall is round.
    const pillars = [-70, -46, -14, 26, 70, 250, 294, 334, 366, 390];
    add(
      [STONE, pillars.map((x) => box(x - 4, -60, 8, 146)).join('')],
      [LIT_STONE, pillars.map((x) => box(x - 4, -60, 2, 146)).join('')],
    );
    add(
      [LIT_STONE, 'M-400-44q560 22 1160 0v3q-600 22-1160 0z'],
      [DARK_STONE, 'M-400 78q560-16 1160 0v8h-1160z'],
    );
  } else {
    add([
      STONE,
      'M-400 86V60l300-6 40 8 30-16 34 12 26-22 30 20 40-4 40 10 40-12 40 8 30-18 34 14 30-10 40 14 400 4v26z',
    ]);
  }
  if (!has(93))
    add(
      [DARK_STONE, 'M96 90l12-22 20 6 14-20 24 8 18-10 22 18 20 2 10 18z'],
      [LIT_STONE, 'M108 68l20 6 14-20 3 1-14 22-24-7zM166 62l18-10 3 2-19 11z'],
    );
  // The great window. Until it's there, there is only a wall, or the sky.
  const hasWindow = has(97);
  if (hasWindow) {
    add([LIT_STONE, 'M76 84V0q0-56 84-56t84 56v84z'], [NIGHT, 'M82 84V0q0-50 78-50t78 50v84z']);
    add([
      '#ffffffbb',
      dots(
        0.6,
        [90, 20],
        [96, -10],
        [104, 44],
        [112, -28],
        [92, 62],
        [216, -26],
        [226, 4],
        [232, 40],
        [222, 62],
        [208, 30],
        [100, 8],
      ),
    ]);
    // It leans back once the lamp is lit, and others answer.
    add(['#050a17', has(100) ? dot(160, -22, 14) : dot(160, 6, 40)]);
    if (has(100)) {
      const others: Point[] = [
        [160, 14],
        [122, 2],
        [196, -4],
        [110, 28],
        [212, 18],
        [132, 36],
        [186, 40],
        [104, -14],
        [222, -14],
        [144, -40],
        [178, -42],
      ];
      add([LAMP, dots(1.1, ...others)]);
      lights.push(...others);
    }
    add([
      LIT_STONE,
      box(120, -46, 1.4, 130) +
        box(198.6, -46, 1.4, 130) +
        box(82, 28, 156, 1.4) +
        box(82, -14, 156, 1.4),
    ]);
  }
  if (has(96)) {
    // What El has drawn on the wall: two moons, and a river.
    add(
      [PAPER, dot(40, -8, 5) + dot(54, -14, 3)],
      ['#8fa6c4', 'M30 26q8-10 14 0t14-2v3q-7 10-14 2t-14 0z'],
    );
  }
  add([has(94) ? '#4d5563' : '#4b4640', ellipse(160, 98, 150, 13)]);
  if (has(95) || choices['names']) {
    const at = NAMES_AT[choices['names']];
    if (at)
      add([
        GLOW,
        repeat(9, (i) => {
          const [x, y] = at(i);
          return box(x - 5, y, 10, 1.3);
        }),
      ]);
  }
  // The lamp, which is as tall as a mill.
  const lampX = 160;
  if (has(98)) {
    add([
      IRON,
      `M${lampX - 24} 92h48l-6-8h-36zM${lampX - 20} 40h40l-6-8h-28z` +
        box(lampX - 19, 40, 2, 46) +
        box(lampX + 17, 40, 2, 46),
    ]);
    if (has(100)) {
      add(
        ['#ffdf95cc', box(lampX - 17, 40, 34, 44)],
        ['#fff6dc', `M${lampX - 9} 84q-3-22 9-38 12 16 9 38z`],
      );
      lights.push([lampX, 66], [lampX - 5, 74], [lampX + 5, 74]);
    } else {
      add(
        ['#cfe0ea33', box(lampX - 17, 40, 34, 44)],
        [PAPER, box(lampX - 4, 56, 8, 28)],
        ['#c9b98f', repeat(5, (i) => box(lampX - 4, 59 + i * 5, 8, 1))],
      );
    }
  } else {
    add([STONE, ellipse(lampX, 92, 26, 4)], [LIT_STONE, ellipse(lampX, 90.5, 26, 4)]);
  }
  // What stands over the gate now, on the stone before it's put up.
  const motto = choices['motto'];
  if (motto)
    add(
      [STONE, box(256, 40, 72, 14)],
      [LIT_STONE, box(256, 40, 72, 1.6)],
      [LAMP, mottoAt(292, 49, motto)],
    );
  else if (has(98)) add([STONE, box(256, 40, 72, 14)], [LIT_STONE, box(256, 40, 72, 1.6)]);
  if (has(100)) {
    // El herself, with a shadow of her own behind her on the floor, and everybody else.
    add(['#0b131dcc', 'M206 97l52 9 6 5-4 3-10-3-48-11z']);
    add(
      ['#46546e', 'M199 98l3-26q-1-6 2-8h4q3 2 2 8l3 26z'],
      ['#5a4330', dot(206, 57.5, 3.6) + dot(206.5, 53.5, 2)],
      [PLAYER_FACE, dot(206, 59.5, 2.8)],
      [LAMP, box(205.6, 72, 0.9, 0.9) + box(205.6, 77, 0.9, 0.9) + box(205.6, 82, 0.9, 0.9)],
    );
    SQUARES.forEach((colour, each) =>
      add([
        colour,
        repeat(24, (i) =>
          i % 4 === each
            ? `M${(i < 12 ? -28 : 250) + (i % 12) * 9} 110l2-${11 + (i % 3)}h4l2 ${11 + (i % 3)}z`
            : '',
        ),
      ]),
    );
    add([
      PLAYER_FACE,
      repeat(24, (i) => dot((i < 12 ? -24 : 254) + (i % 12) * 9, 96.6 - (i % 3), 2)),
    ]);
    add(...playerAt(188, 101));
  } else {
    add(...elAt(has(94) ? 232 : 222, 84, finished));
    add(...playerAt(118, 104));
  }
  const scene = indoors(strokes, lights, '#3a3a42', 2.2);
  return has(94) ? scene : { ...scene, body: '' };
}

/** In the order in which the player builds them. */
export const LAST_ROOMS = [undercroftScene, crossingScene, wardScene, roundScene];
