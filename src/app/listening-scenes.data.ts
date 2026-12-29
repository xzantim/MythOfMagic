import {
  DARK_STONE,
  DARK_WOOD,
  HILL,
  LAMP,
  LIT_STONE,
  Painted,
  STONE,
  WOOD,
} from './listening-drawings.data';
import { LAST_ROOMS, mottoAt } from './listening-last-scenes.data';
import {
  NETTLE,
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
} from './listening-paint';
import { Scene, dot, dots } from './night-scene';

/*
 * The rooms of the Listening Temple, as the player sees them on its own screen. Every stage adds
 * something. The last four are in listening-last-scenes.data.ts.
 */

/** The picture of a room, counted from 0, when this many stages are finished. */
export function roomScene(room: number, finished: number, choices: Choices): Scene {
  const scenes = [gateScene, courtScene, almanacScene, kitchenScene, loftScene, ...LAST_ROOMS];
  const scene = scenes[room] ?? gateScene;
  return scene(finished, choices);
}

/** Where the lamp and the seat are, for each place that the player can choose. */
const LAMP_AT: Record<string, number> = { arch: 58, dial: 122, well: 238 };
const SEAT_AT: Record<string, number> = { wall: 226, dial: 194, bees: 74 };

function courtScene(finished: number, choices: Choices): Scene {
  const has = (stage: number) => finished >= stage;
  const strokes: Painted[] = [];
  const add = (...more: Painted[]) => strokes.push(...more);
  const lights: Point[] = [];

  add([HILL, 'M-400 90V56q170-6 340-4 80-14 160-10t160-4 120 14q190 0 380 6v32z']);
  // The north wall with its arches. The straw goes on top of it.
  add(
    [STONE, box(-10, 26, 340, 60)],
    [LIT_STONE, box(-10, 26, 340, 2)],
    [DARK_STONE, repeat(8, (i) => `M${6 + i * 40} 86V52q0-12 13-12t13 12v34z`)],
    [DARK_STONE, repeat(9, (i) => box(-1 + i * 40, 30, 0.6, 20) + box(-12 + i * 40, 34, 20, 0.6))],
  );
  if (has(25)) {
    add(
      [STRAW, 'M-20 27l14-15h332l14 15z'],
      ['#9c8145', repeat(42, (i) => `M${-12 + i * 8} 27l3-13 .8 0-2 13z`)],
    );
  }
  add([has(21) ? '#7d868c' : '#4a5a4a', 'M-400 84h1160v40h-1160z']);
  // Paving, first in front of the wall and then everywhere.
  const joints = (from: number, to: number) =>
    box(from, 90, to - from, 0.6) +
    box(from, 98, to - from, 0.7) +
    repeat(
      Math.floor((to - from) / 14),
      (i) => `M${from + i * 14} 84l-2 6h.7l2-6zM${from + 6 + i * 14} 90l-3 8h.8l3-8z`,
    );
  if (has(21)) add([DARK_STONE, joints(-10, 160)]);
  if (has(29)) add([DARK_STONE, joints(160, 330)]);
  else
    add(
      ['#4a5a4a', 'M166 84h600v40H150z'],
      [STONE, 'M190 88l9-3 6 4-7 3zM222 96l10-2 5 4-9 2zM262 89l8-2 7 3-9 2z'],
    );
  // The well.
  add([DARK_STONE, box(250, 74, 28, 14)], [LIT_STONE, ellipse(264, 74, 15, 3)]);
  add(
    has(27)
      ? [WOOD, ellipse(264, 73, 14, 2.6) + box(262, 69, 4, 3)]
      : [SHADOW, ellipse(264, 74, 12, 2.2)],
  );
  // The dial.
  if (has(22)) {
    add(
      [DARK_STONE, ellipse(158, 93, 46, 8)],
      [LIT_STONE, ellipse(158, 91, 46, 8)],
      [STONE, ellipse(158, 91, 40, 6.5)],
      ['#0b131d88', 'M150 91l46-4 2 2z'],
      [IRON, 'M150 92V-8l3-3 1 4 22 99z'],
      ['#7e8a94', 'M150 92V-8l3-3v103z'],
    );
  }
  if (has(24))
    add([
      WOOD,
      'M291 86l8-62h1.500l-8 62zM301 86l8-62h1.500l-8 62z' +
        repeat(9, (i) => box(293.5 + i * 0.85, 78 - i * 6.4, 9, 1.2)),
    ]);
  if (has(26))
    add([
      PAPER,
      repeat(12, (i) =>
        box(36 + (i % 6) * 3.5 + (i % 2) * 0.6, 58 + Math.floor(i / 6) * 5, 2.5, 3.6),
      ),
    ]);
  if (has(28)) {
    add([STRAW, [20, 38, 56].map((x) => `M${x - 7} 88q0-15 7-16 7 1 7 16z`).join('')]);
    add([
      '#7a6330',
      [20, 38, 56]
        .map((x) => box(x - 6, 82, 12, 0.7) + box(x - 5, 77, 10, 0.7) + dot(x, 86, 1.3))
        .join(''),
    ]);
  }
  if (has(30)) add([DARK_WOOD, box(276, 90, 14, 6)], [WOOD, box(275, 88, 16, 2)]);
  const lamp = LAMP_AT[choices['lamp']];
  if (lamp) {
    add(...lampStand(lamp, 90));
    lights.push(lightOf(lamp, 90));
  }
  if (has(31)) {
    for (const [x, y] of [
      [-2, 84],
      [90, 84],
      [218, 84],
      [318, 84],
    ] as Point[]) {
      add(...lampStand(x, y));
      lights.push(lightOf(x, y));
    }
  }
  const seat = SEAT_AT[choices['seat']];
  if (seat)
    add(
      [LIT_STONE, box(seat - 11, 86, 22, 2.5)],
      [STONE, box(seat - 9, 88.5, 3, 6) + box(seat + 6, 88.5, 3, 6)],
    );
  // The string that shows where the hand points, and what is up there.
  if (has(33)) add([PAPER, 'M153-10L262-56h1.600L153-9.400z']);
  if (has(34)) {
    add([COAT, repeat(8, (i) => `M${-7 + i * 40} 30h6v16l-3-3-3 3z`)]);
    add(
      [UMBRELLA, 'M44 100l4-7h20l4 7z'],
      [PAPER, box(48, 97, 20, 3)],
      [WOOD, box(47, 100, 1.2, 6) + box(68, 100, 1.2, 6)],
    );
  }
  add(...elAt(106, 84, finished));
  add([COAT, 'M116 97l1.600-8h3l1.600 8z'], ['#e8c9a0', dot(119, 87.4, 1.7)]);
  return {
    body: '',
    tints: strokes,
    light: dots(2.6, ...lights),
    above: 56,
    front: 10,
    isMoonless: true,
  };
}

const BOOKS = ['#8c4a3c', '#3f6f86', '#6d7a45', '#a5803f', '#6a4c78'];
/** Books of one colour along a shelf. Together with the other colours they fill it. */
const booksOn = (x: number, y: number, wide: number, colour: number): string =>
  repeat(Math.floor(wide / 3), (i) =>
    (i * 7 + Math.round(x + y)) % 5 === colour
      ? box(x + i * 3, y - 7 - (i % 3), 2.5, 7 + (i % 3))
      : '',
  );

const CUSHION_AT: Record<string, Point> = { sill: [160, 23], crate: [96, 90], ladder: [231, 61] };

function almanacScene(finished: number, choices: Choices): Scene {
  const has = (stage: number) => finished >= stage;
  const strokes: Painted[] = [];
  const add = (...more: Painted[]) => strokes.push(...more);
  const lights: Point[] = [];

  // The window in the middle, and the shelves on both sides of it.
  add(
    [DARK_STONE, 'M134 26V-14q0-26 26-26t26 26v40z'],
    [NIGHT, 'M138 24V-14q0-22 22-22t22 22v38z'],
  );
  add(['#ffffffaa', dots(0.6, [146, -8], [152, -22], [165, -14], [174, -4], [157, 6], [171, 12])]);
  add(
    [DARK_STONE, box(159.3, -36, 1.4, 60) + box(138, -8, 44, 1.2)],
    [LIT_STONE, box(130, 24, 60, 3)],
  );
  const rows = [78, 60, 42, 24, 6, -12, -30];
  const sides: Point[] = [
    [4, 118],
    [198, 118],
  ];
  if (has(35)) {
    for (const [x, wide] of sides) {
      add(
        [DARK_WOOD, box(x - 3, -56, wide + 6, 140)],
        ['#2a1c13', rows.map((y) => box(x, y - 14, wide, 15)).join('')],
      );
    }
    // More and more books, from the bottom to the top.
    const full = has(46) ? 7 : has(42) ? 5 : has(40) ? 4 : has(37) ? 2 : 1;
    BOOKS.forEach((colour, index) =>
      add([
        colour,
        rows
          .slice(0, full)
          .flatMap((y, row) =>
            sides.map(([x, wide]) =>
              has(37) || (row === 0 && x < 100) ? booksOn(x, y, has(37) ? wide : 90, index) : '',
            ),
          )
          .join(''),
      ]),
    );
  } else {
    add(
      [DARK_WOOD, box(20, 74, 30, 10)],
      [WOOD, box(18, 72, 34, 2) + box(26, 74, 2, 10) + box(42, 74, 2, 10)],
    );
    add(
      [COAT, box(24, 66, 3, 6) + box(31, 65, 3, 7)],
      [UMBRELLA, box(27.5, 65, 3, 7) + box(35, 67, 6, 5)],
    );
  }
  if (has(36) && !has(40)) {
    add([DARK_WOOD, box(-10, 33, 340, 0.6) + box(-10, 51, 340, 0.6)]);
    add([PAPER, repeat(26, (i) => box(2 + i * 12.4, 33.6 + (i % 2) * 18, 7, 9.5))]);
  }
  if (has(39)) {
    add([IRON, box(195, -40, 124, 1.4)]);
    add([
      WOOD,
      box(222, -40, 2, 126) +
        box(238, -40, 2, 126) +
        repeat(13, (i) => box(222, -32 + i * 9.4, 17, 1.6)),
    ]);
  }
  if (has(43)) {
    const at: Point[] = [
      [20, -2],
      [62, -2],
      [104, -2],
      [212, -2],
      [262, -2],
      [304, -2],
      [40, 52],
      [104, 52],
      [284, 52],
    ];
    for (const [x, y] of at) {
      add([IRON, box(x - 0.5, y - 5, 1, 5)], ['#3f8a63', `M${x - 5} ${y + 4}q0-5 5-5t5 5z`]);
      lights.push([x, y + 5.5]);
    }
  }
  if (has(46)) {
    add([WOOD, box(-10, 14, 142, 3) + box(188, 14, 142, 3)]);
    add([
      WOOD,
      repeat(18, (i) => box(-6 + i * 7.6, 4, 1, 10)) +
        repeat(18, (i) => box(192 + i * 7.6, 4, 1, 10)) +
        box(-10, 3, 142, 1.4) +
        box(188, 3, 142, 1.4),
    ]);
  }
  if (has(44))
    add(
      [WOOD, box(142, 40, 14, 18)],
      [PAPER, box(143.5, 41.5, 11, 15)],
      [
        '#8d7f63',
        'M149 41.500l1 5-2 4 1.600 6h-.8l-1.600-6 2-4-1-5z' +
          box(145, 45, 3, 0.6) +
          box(151, 48, 3, 0.6),
      ],
    );
  add(...elAt(172, 84, finished));
  // The desk, and then the long table.
  if (has(45)) {
    add(
      [WOOD, box(30, 92, 260, 3.5)],
      [
        DARK_WOOD,
        repeat(6, (i) => box(36 + i * 48, 95.5, 3, 12)) +
          repeat(20, (i) => box(37 + i * 12.6, 98, 6, 1.4)),
      ],
    );
  } else if (has(38)) {
    add([WOOD, box(126, 92, 50, 3)], [DARK_WOOD, box(129, 95, 2.5, 12) + box(170, 95, 2.5, 12)]);
  }
  if (has(38))
    add(
      ['#4fb8a4', repeat(3, (i) => box(133 + i * 6, 87.5, 3.6, 4.5))],
      [IRON, repeat(3, (i) => box(134 + i * 6, 86, 1.6, 1.6))],
    );
  if (has(40)) add([COAT, box(153, 88.5, 12, 3.5)], [PAPER, box(153, 89.5, 12, 1.4)]);
  if (has(42)) add([PAPER, 'M180 92q7-4 13-1 6-3 13 1z']);
  add([WOOD, box(86, 90, 20, 14)], [DARK_WOOD, box(86, 94, 20, 0.8) + box(86, 99, 20, 0.8)]);
  const cushion = CUSHION_AT[choices['cushion']];
  if (cushion) {
    const [x, y] = cushion;
    add([COAT, ellipse(x, y, 8, 2)]);
    if (has(41))
      add([
        '#3b3f4a',
        ellipse(x, y - 3, 6, 3) +
          dot(x + 5, y - 5, 2.2) +
          `M${x + 3.4} ${y - 6}l.4-3 1.600 1.600 1.600-1.600.4 3z`,
      ]);
  }
  add([COAT, 'M58 104l2-10h4l2 10z'], ['#e8c9a0', dot(62, 91.6, 2.1)]);
  return indoors(strokes, lights, '#4b3626');
}

const CHAIR_AT: Record<string, number> = { stove: 134, window: 222, yours: 176 };
const CUP_AT: Record<string, number> = { el: 214, you: 118, guest: 254 };

function kitchenScene(finished: number, choices: Choices): Scene {
  const has = (stage: number) => finished >= stage;
  const strokes: Painted[] = [];
  const add = (...more: Painted[]) => strokes.push(...more);
  const lights: Point[] = [];

  // The chimney and the oven, which is as big as a cottage.
  add(
    [DARK_STONE, 'M20 84V34h92v50z'],
    ['#8a5a45', repeat(7, (i) => box(20, 36 + i * 7, 92, 5.6))],
  );
  if (has(47))
    add(
      [DARK_STONE, 'M14 36l22-26V-60h60v70l22 26z'],
      [STONE, box(12, 33, 108, 4) + repeat(6, (i) => box(38 + (i % 2) * 8, -50 + i * 10, 14, 1))],
    );
  else add([DARK_STONE, 'M20 36l6-14 14 5 9-12 20 8 12-6 18 9 13 10z']);
  add([SHADOW, 'M36 84V60q0-14 30-14t30 14v24z']);
  if (has(47)) {
    add(
      ['#e07a35', 'M46 84q-2-12 6-18 1 6 5 7 1-10 9-15 0 10 6 13 3-3 3-7 8 8 5 20z'],
      [LAMP, 'M54 84q0-9 7-14 1 5 5 6 4 3 3 8z'],
    );
    lights.push([64, 78]);
  }
  if (has(48)) add([IRON, 'M96 84V60q0-10-1-12l16 5v36z'], [STONE, box(108, 64, 2, 10)]);
  // The windows to the north. They're white on the last evening.
  const windows = [150, 200, 250];
  add(
    [DARK_STONE, windows.map((x) => box(x, -30, 38, 62)).join('')],
    [NIGHT, windows.map((x) => box(x + 3, -27, 32, 56)).join('')],
  );
  if (has(51)) {
    const rim = (x: number, deep: number) =>
      `M${x + 3}-27h32v56h-32zM${x + 3 + deep} ${-27 + deep}v${56 - deep * 2}h${32 - deep * 2}v-${56 - deep * 2}z`;
    if (!has(52) || has(57)) add([FROST, windows.map((x) => rim(x, has(57) ? 10 : 6)).join('')]);
  }
  add(
    [DARK_STONE, windows.map((x) => box(x + 18.4, -27, 1.2, 56) + box(x + 3, 0, 32, 1.2)).join('')],
    [LIT_STONE, windows.map((x) => box(x - 3, 30, 44, 3)).join('')],
  );
  if (has(49)) {
    add([IRON, box(122, -38, 200, 1.4)]);
    add([
      '#b0713f',
      repeat(
        16,
        (i) =>
          dot(128 + i * 12.4, -28 + (i % 3) * 2, 3 + (i % 3)) + box(127.5 + i * 12.4, -37, 1, 8),
      ),
    ]);
  }
  if (has(53)) {
    add(
      [NETTLE, repeat(14, (i) => `M${8 + i * 23}-56l3 0 4 15-5 3-6-3z`)],
      [
        '#a88bb8',
        repeat(7, (i) => dots(1.2, [31 + i * 46, -42], [34 + i * 46, -44], [29 + i * 46, -45])),
      ],
    );
  }
  if (has(51)) {
    add([WOOD, box(292, 40, 40, 2.4) + box(292, 58, 40, 2.4)]);
    add(
      ['#7c2f45', repeat(3, (i) => box(294 + i * 9, 32, 5, 8))],
      ['#6d7a45', repeat(3, (i) => box(298.5 + i * 9, 50, 5, 8))],
      [FROST + '66', box(294, 50, 4, 8)],
    );
  }
  if (has(52)) {
    for (const x of [130, 244, 288]) {
      add([IRON, box(x - 0.5, 36, 1, 6)], [LAMP, box(x - 2.5, 42, 5, 7)]);
      lights.push([x, 45.5]);
    }
  }
  if (has(54))
    add([
      STRAW,
      repeat(9, (i) => ellipse(154 + (i % 3) * 10 + Math.floor(i / 3) * 50, 27.5, 4.4, 2.8)),
    ]);
  // The stove, beside which it's warm.
  add([IRON, box(144, 58, 24, 26) + box(158, 33, 4, 26)], [SHADOW, box(148, 66, 16, 9)]);
  if (has(56)) {
    add(
      [LAMP, box(149, 67, 14, 7)],
      [WOOD, repeat(6, (i) => dot(174 + (i % 3) * 5, 82 - Math.floor(i / 3) * 4.6, 2.3))],
    );
    lights.push([156, 70.5]);
  }
  const chair = CHAIR_AT[choices['chair']];
  if (chair) {
    add([
      WOOD,
      box(chair - 6, 74, 12, 2) +
        box(chair - 6, 58, 2, 28) +
        box(chair + 4, 76, 2, 10) +
        box(chair - 6, 60, 3, 12),
    ]);
    // Its shadow is on the wall, with somebody on it.
    add([
      '#0b131d99',
      box(chair + 9, 64, 12, 2) + box(chair + 9, 46, 2, 38) + box(chair + 19, 66, 2, 18),
    ]);
    if (has(50))
      add([
        SHADOW,
        `M${chair + 11} 64q-1-16 4-18-2-6 2-7 4 0 3 5l-1 2q4 2 4 9l5 1v2l-6 1v3l3 2 1 20h-3l-3-17z` +
          dot(chair + 15.5, 36.5, 1.8),
      ]);
  }
  if (!has(50)) add(...elAt(chair ? chair + 30 : 134, 84, finished));
  // The table.
  add([WOOD, box(88, 91, 204, 3.6)], [DARK_WOOD, repeat(5, (i) => box(94 + i * 47, 94.6, 3, 13))]);
  const cup = CUP_AT[choices['cup']];
  if (cup)
    add(
      [FROST, box(cup - 3, 85, 6, 6) + box(cup + 3, 86.5, 1.8, 3)],
      [DARK_WOOD, dots(0.55, [cup - 1, 87.6], [cup + 0.6, 87.6], [cup - 0.2, 89])],
    );
  if (has(57)) {
    add(
      [PAPER, repeat(12, (i) => ellipse(98 + i * 16.6, 90.6, 5, 1.1))],
      ['#c98f6a', repeat(12, (i) => box(104 + i * 16.6, 87.5, 3, 3.5))],
    );
    add(
      [IRON, 'M172 91q-6-9 10-9t10 9z'],
      ['#3b3f4a', ellipse(136, 82.5, 6, 2.6) + dot(141, 80.5, 2)],
    );
  }
  add([COAT, 'M112 106l2-11h4l2 11z'], ['#e8c9a0', dot(116, 92.6, 2.1)]);
  return indoors(strokes, lights, '#38302e');
}

/** The colour of the weather in each jar: mist, rain, sun and storm. */
const WEATHER = ['#cfd8dc', '#5f8fb0', '#e6bd5a', '#4b4a78'];
/** Which of them is in each jar, for each order that the player can choose. -1 is a dry one. */
const JARS: Record<string, (index: number) => number> = {
  dates: (index) => (index >= 33 ? -1 : (index * 7 + Math.floor(index / 3)) % 4),
  loud: (index) => (index < 7 ? -1 : Math.min(3, Math.floor((index - 7) / 8.3))),
  mixed: (index) => (index % 6 === 3 ? -1 : index % 6 === 4 ? 1 : (index * 7) % 4),
};

function loftScene(finished: number, choices: Choices): Scene {
  const has = (stage: number) => finished >= stage;
  const strokes: Painted[] = [];
  const add = (...more: Painted[]) => strokes.push(...more);
  const lights: Point[] = [];

  // Until there is a roof, you can see the hills. The wall to the north has a window in the end.
  const isClosed = has(59);
  if (isClosed) {
    add(['#3a3340', 'M-400-60h1160v150h-1160z']);
    add([DARK_STONE, repeat(9, (i) => box(-400, -50 + i * 15, 1160, 0.7))]);
  } else {
    add([
      STONE,
      'M-400 84V50l340-6 20-4 16 5 24-8 22 6 30-4 26 7 34-5 28 6 40-8 30 7 38-5 30 6 42-7 60 5 380 4v35z',
    ]);
  }
  if (has(66)) {
    add(
      [LIT_STONE, dot(160, 6, 55)],
      [DARK_STONE, dot(160, 6, 52)],
      [NIGHT, dot(160, 6, 49)],
      [
        '#ffffffbb',
        dots(
          0.7,
          [118, -8],
          [124, 20],
          [131, -22],
          [136, 36],
          [196, 24],
          [201, -4],
          [186, 38],
          [176, -34],
          [140, -34],
          [116, 6],
        ),
      ],
      // The place without stars, and the rain that runs off it.
      ['#070c1c', dot(162, -2, 23)],
      [
        '#9fb6d499',
        repeat(
          9,
          (i) =>
            `M${120 + i * 2.4} ${-12 + i * 3}l-1.600 9h.7l1.600-9zM${204 - i * 2.4} ${-12 + i * 3}l1.600 9h-.7l-1.600-9z`,
        ),
      ],
      [DARK_STONE, box(159.2, -43, 1.6, 98) + box(111, 5.2, 98, 1.6)],
    );
  } else if (isClosed) {
    add(
      [DARK_STONE, box(118, -34, 84, 84)],
      ['#4b3626', repeat(7, (i) => box(119 + i * 12, -33, 11, 82))],
    );
  }
  // Some of the boards are off, and the rain outside runs off something.
  if (has(64) && !has(66)) {
    add([NIGHT, box(131, -33, 59, 82)], ['#070c1c', dot(160.5, -2, 15)]);
    const drops = repeat(6, (i) => {
      const [x, y] = [i * 2.4, -30 + i * 5];
      return `M${145 - x} ${y}l-1.600 9h.7l1.600-9zM${176 + x} ${y}l1.600 9h-.7l-1.600-9z`;
    });
    add(['#9fb6d4', drops]);
  }
  if (has(59)) {
    add(['#46515c', 'M-400-60h1160V34L160-56-400 34z']);
    add(['#59646f', repeat(26, (i) => box(-56 + i * 17, -54 + Math.abs(12 - i) * 1.4, 14, 1))]);
  }
  if (has(58)) {
    add([WOOD, 'M160-60l600 100v7L160-53-400 40v-7z' + box(-400, 14, 1160, 5)]);
    add([
      DARK_WOOD,
      [30, 96, 224, 290].map((x) => box(x - 3, 14, 6, 70)).join('') + box(-400, 18, 1160, 1),
    ]);
  } else {
    add([WOOD, 'M20 84l70-12 1 4-66 12zM210 86l64-9 1 4-60 9z']);
  }
  if (has(61))
    add(
      [IRON, box(-400, 20, 1160, 3.4) + box(12, 22, 3.4, 62) + box(304, 22, 3.4, 62)],
      ['#7e8a94', box(-400, 20, 1160, 0.9)],
    );
  const order = JARS[choices['jars']];
  add([WOOD, box(36, 50, 56, 2) + box(36, 66, 56, 2) + box(228, 50, 56, 2) + box(228, 66, 56, 2)]);
  if (order) {
    const at = (index: number): Point => [
      (index % 20 < 10 ? 38 : 230) + (index % 10) * 5.4,
      index < 20 ? 43 : 59,
    ];
    // Jar by jar along the upper shelves, and then along the lower ones.
    const jars = Array.from({ length: 40 }, (_, index) => ({ kind: order(index), at: at(index) }));
    add([FROST + '55', jars.map((jar) => box(...jar.at, 4, 7)).join('')]);
    WEATHER.forEach((colour, kind) =>
      add([
        colour,
        jars
          .filter((jar) => jar.kind === kind)
          .map(({ at: [x, y] }) => box(x + 0.4, y + 2, 3.2, 4.6))
          .join(''),
      ]),
    );
    add([DARK_WOOD, jars.map(({ at: [x, y] }) => box(x + 0.4, y - 1, 3.2, 1.2)).join('')]);
  }
  if (has(62))
    add(
      [PAPER, 'M98 30q62 8 124 0v.6q-62 8-124 0z'],
      [COAT, repeat(6, (i) => `M${108 + i * 17} 33h3.600v8l4 2v2.400h-7.600z`)],
    );
  if (has(63))
    add(
      [PAPER, box(196, 87.4, 12, 1) + box(195, 88.6, 12, 1) + box(196.5, 89.8, 12, 1)],
      [COAT, box(201, 87, 1.6, 4.4)],
    );
  add(...elAt(212, 84, finished));
  // The table with the ballot box. It's empty again after the vote.
  if (has(63))
    add([WOOD, box(120, 91, 96, 3)], [DARK_WOOD, box(125, 94, 3, 13) + box(208, 94, 3, 13)]);
  if (has(64))
    add(
      [DARK_WOOD, box(134, 80, 18, 11)],
      [WOOD, box(133, 78.5, 20, 2)],
      [SHADOW, box(139, 79, 8, 0.8)],
    );
  const vote = choices['vote'];
  if (vote)
    add(
      [PAPER, box(162, 86.6, 13, 4.4)],
      [vote === 'shutters' ? SHADOW : LAMP, box(166, 87.4, 5, 2.8)],
    );
  else if (has(64)) add([PAPER, box(162, 90, 13, 1)], [STRAW, box(178, 90, 8, 0.9)]);
  if (has(60)) {
    for (const x of [30, 290]) lights.push([x, 34]);
    add(
      [IRON, box(27, 28, 6, 2) + box(287, 28, 6, 2)],
      [LAMP, box(27.5, 30, 5, 7) + box(287.5, 30, 5, 7)],
    );
  }
  if (has(67)) {
    for (const x of [96, 224]) lights.push([x, 34]);
    add([LAMP, box(93.5, 30, 5, 7) + box(221.5, 30, 5, 7)], [UMBRELLA, 'M70 100l6-8h34l6 8z']);
  }
  add([COAT, 'M98 104l2-11h4l2 11z'], ['#e8c9a0', dot(102, 90.6, 2.1)]);
  const scene = indoors(strokes, lights, '#3a2c22');
  return isClosed ? scene : { ...scene, body: '' };
}

/** Where the coat hangs, for each hook that the player can choose. */
const COAT_AT: Record<string, number> = { first: 212, worn: 230, last: 248 };

const nettles = (...at: [number, number][]): string =>
  at
    .map(
      ([x, tall]) =>
        `M${x} 86v-${tall}h.9v${tall}zM${x - 3} ${86 - tall * 0.8}l3.500 2 3.500-2-3.500 4zM${x - 3.5} ${86 - tall * 0.5}l4 2 4-2-4 4z`,
    )
    .join('');

const lampOn = (x: number, y: number): Painted[] => [
  [
    DARK_WOOD,
    `M${x - 5} ${y - 7}h10v2h-10zM${x - 4} ${y + 6}h8v2h-8zM${x - 0.6} ${y - 12}h1.200v5h-1.200z`,
  ],
  [LAMP, `M${x - 3.5} ${y - 5}h7v11h-7z`],
];

/** Somebody next to it, to show how big it is. */
const PLAYER: Painted[] = [
  [COAT, 'M141 88l1.200-6h2.600l1.200 6z'],
  ['#e8c9a0', dot(143.5, 80.6, 1.4)],
];

/** The gate, which is the first room. */
function gateScene(finished: number, choices: Record<string, string>): Scene {
  const has = (stage: number) => finished >= stage;
  const strokes: Painted[] = [];
  const add = (...more: Painted[]) => strokes.push(...more);

  add([HILL, 'M-60 90Q60 30 160 18q90 8 230 72z']);
  // The walls on both sides, which come out of the hill as it's cleared away.
  const wall = has(16) ? 6 : has(11) ? 22 : has(4) ? 40 : 58;
  add(
    [
      DARK_STONE,
      `M70 88V${wall + 6}l8-3 9 2 10-4 12 3 11-2V88zM200 88V${wall + 1}l12 2 12-3 11 4 15-1 6 5V88z`,
    ],
    [
      STONE,
      `M70 ${wall + 9}l8-3 9 2 10-4 12 3 11-2v2l-11 2-12-3-10 4-9-2-8 3zM200 ${wall + 4}l12 2 12-3 11 4 15-1 6 5v2l-6-5-15 1-11-4-12 3-12-2z`,
    ],
  );
  // The gate itself. One side broke off lower down than the other.
  const [left, right] = has(4) ? [-10, -10] : [22, 40];
  add(
    [STONE, `M118 88V${left}h16v${88 - left}zM186 88V${right}h16v${88 - right}z`],
    [LIT_STONE, `M118 88V${left}h4v${88 - left}zM186 88V${right}h4v${88 - right}z`],
    [DARK_STONE, `M130 88V${left}h4v${88 - left}zM198 88V${right}h4v${88 - right}z`],
  );
  if (!has(4)) {
    add([STONE, 'M206 88l3-9 26-6 5 8-4 7z'], [DARK_STONE, 'M214 88l24-8 2 1-4 7z']);
  }
  if (has(5)) {
    add(
      [SHADOW, 'M134 88V2h52v86z'],
      [WOOD, 'M134 88V2l14 6v80zM186 88V2l-14 6v80z'],
      [DARK_WOOD, 'M138 88V4h1v84zM143 88V6h1v82zM181 88V4h1v84zM176 88V6h1v82z'],
    );
  } else {
    add([SHADOW, has(4) ? 'M134 88V2h52v86z' : 'M134 88V46l52 12v30z']);
  }
  if (has(4)) {
    add(
      [STONE, 'M112-10v-14h96v14z'],
      [LIT_STONE, 'M112-22v-2h96v2z'],
      [DARK_STONE, 'M112-10v-2h96v2z'],
    );
  }
  if (has(2) && !has(14))
    add([WOOD, 'M84 66l30-6v2l-30 6z'], ['#b9a77f', 'M84 68l30-6v5q-15 6-30 6z']);
  if (has(14))
    add([DARK_WOOD, 'M100-24L160-48l60 24z'], [WOOD, 'M96-22L160-50l64 28-4 1-60-25-60 25z']);
  if (has(15)) add(['#c9a45a', 'M154-24q1-10 6-10t6 10l2 3h-16z'], [DARK_WOOD, dot(160, -20, 1.6)]);
  if (has(17)) {
    add([
      '#9ff0dc',
      Array.from(
        { length: 15 },
        (_, i) =>
          `M${121 + i * 5.3}-14v-${i % 3 ? 5 : 6}l2 ${i % 2 ? 2 : -1}v1l-1 1v${i % 3 ? 3 : 4}z`,
      ).join(''),
    ]);
  }
  if (choices['motto']) add([LAMP, mottoAt(160, -10.6, choices['motto'])]);
  if (has(6) && !has(16)) add([NETTLE, dots(2.4, [76, 60], [92, 57], [208, 62], [240, 60])]);
  if (has(16)) add([NETTLE, dots(1.8, [74, 20], [90, 17], [246, 18], [252, 24])]);
  // Also while the player is still choosing.
  if (has(8) || choices['coat']) {
    const hooks = Array.from({ length: 20 }, (_, i) => `M${208 + i * 2.2} 64h.8v3h-.8z`).join('');
    add([LIT_STONE, hooks]);
    const at = COAT_AT[choices['coat']];
    if (at)
      add([COAT, `M${at - 3} 67l3-2 3 2 1.500 13h-9z`], [DARK_WOOD, `M${at - 0.3} 67h.6v12h-.6z`]);
  }
  if (has(13) || choices['umbrella']) {
    const coat = COAT_AT[choices['coat']] ?? 212;
    const umbrella: Record<string, Painted[]> = {
      door: [
        [UMBRELLA, 'M190 88l-1.500-14 1.500-2 1.500 2z'],
        [DARK_WOOD, 'M189.700 74v-5h.8v5z'],
      ],
      open: [
        [
          UMBRELLA,
          'M88 66q10-13 20 0l-3.300-1.500-3.400 1.500-3.300-1.500-3.300 1.500-3.400-1.500z',
        ],
        [DARK_WOOD, 'M97.600 65h.8v15h-.8z'],
      ],
      hook: [[UMBRELLA, `M${coat + 7} 82l-1.500-13 1.500-3 1.500 3z`]],
    };
    add(...(umbrella[choices['umbrella']] ?? []));
  }
  if (has(9))
    add([WOOD, 'M92 88l1-8h10l1 8h-2l-1-6h-6l-1 6z'], ['#e9dfc4', 'M92 80l6-1.500 6 1.500-6 .8z']);
  if (has(18)) add([WOOD, 'M72 80h16v2H72zM74 82h2v6h-2zM84 82h2v6h-2z']);
  if (has(19)) {
    add([
      LAMP,
      dots(1.1, ...Array.from({ length: 9 }, (_, i): [number, number] => [206 + i * 5.5, 56])),
    ]);
  }
  if (has(3)) add(...lampOn(126, 22));
  if (has(12)) add(...lampOn(194, 22));
  if (has(20)) add(...lampOn(160, 14));
  // El, who only has an edge at first.
  if (has(20)) {
    add(
      [SHADOW, 'M104 88l2-26q-1-6 2-8-2-6 2-8 4-1 4 4l-1 4q4 2 3 8l3 26z'],
      [SHADOW, dot(110.5, 45.5, 2)],
    );
  } else {
    add(['#0b131d99', 'M106 88q3-22 2-34 1-7 4-8-2 6-1 10 1 14-1 32z']);
  }
  if (has(11)) {
    add(
      [STONE, 'M100 88h120l4 3H96zM92 92h136l4 3H88z'],
      [DARK_STONE, 'M96 91h128v1H96zM88 95h144v1H88z'],
    );
  }
  add(...PLAYER);
  const wild: [number, number][] = [
    ...(has(1)
      ? []
      : ([
          [126, 16],
          [150, 13],
          [158, 18],
          [168, 14],
          [178, 17],
        ] as [number, number][])),
    ...(has(6)
      ? []
      : ([
          [84, 14],
          [92, 18],
          [214, 15],
          [224, 18],
        ] as [number, number][])),
    ...(has(16)
      ? []
      : ([
          [76, 11],
          [246, 13],
        ] as [number, number][])),
  ];
  if (wild.length) add([NETTLE, nettles(...wild)]);

  const lights: [number, number][] = [
    ...(has(3) ? [[126, 22] as [number, number]] : []),
    ...(has(12) ? [[194, 22] as [number, number]] : []),
    ...(has(20) ? [[160, 14] as [number, number]] : []),
  ];
  return {
    body: '',
    tints: strokes,
    light: dots(3, ...lights),
    above: 56,
    front: 10,
    isMoonless: true,
  };
}
