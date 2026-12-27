import type { SeatId } from './divinity.data';
import { faint, fence, gate, lodge, pusher, smallDream, starless } from './hill-props';
import type { KeepsakeLook } from './keepsake.data';
import { BURNT_STICK, greatTree, keepsake, youngTree } from './keepsake-props';
import { dot } from './night-scene';
import { Light, Painting } from './painting';
import {
  Look,
  Strokes,
  bottle,
  candle,
  cloud,
  fade,
  fill,
  firs,
  flat,
  glow,
  grass,
  hills,
  house,
  lantern,
  lay,
  line,
  maker,
  mist,
  moon,
  onPage,
  openBook,
  oval,
  person,
  put,
  room,
  script,
  sky,
  smallBook,
  stars,
  table,
  tilt,
  wispLight,
} from './painting-props';

/*
 * The pictures of the lodge. There is one for each text in lodge-texts.data.ts, in the same order,
 * one for the moment before the player passes the book on, and one of the room upstairs, where
 * everything that they have chosen has a place.
 */

const paint = (things: Strokes[], ...lights: Light[]): Painting => ({
  strokes: flat(things),
  lights,
});

const crate = (): Strokes => [
  fill('#000', oval(0, 1, 32, 4), 0.35),
  fade('#6d4a30', '#33211a', 'M-28-19h56l-3 20h-50z'),
  line('#2a1a14', 1, 'M-27-12.500h54M-26.500-6h53M-17-19l1 20M17-19l-1 20', 0.7),
  fill('#ffe2b0', 'M-28-19h56l-.2 1.300h-55.600z', 0.4),
];
/** Almanacs that nobody has bought, standing in the crate. */
const almanacs = (): Strokes =>
  ['#7a4a52', '#4f6a7f', '#6d7a4a', '#8a6a3f', '#5a4f7a', '#7a4a52', '#4f7a72'].map(
    (colour, index) => [
      fade(colour, '#1d1a24', `M${-25 + index * 7}-${28 + ((index * 3) % 5)}h6v14h-6z`),
      line('#f0dcb0', 0.6, `M${-23.5 + index * 7}-${24 + ((index * 3) % 5)}h3`, 0.7),
    ],
  );

const owl = (): Strokes => [
  fade('#a98b6a', '#5a4433', 'M-5 0C-8-6-7-14 0-14S8-6 5 0z'),
  fill('#d9c3a0', 'M-2.500-1C-4-5-3-8 0-8s4 3 2.500 7z'),
  fill('#a98b6a', 'M-5.500-14.500l3 1.500h5l3-1.500-1 5h-9z'),
  fill('#ffe08a', dot(-2.2, -10.5, 1.7) + dot(2.2, -10.5, 1.7)),
  fill('#1d1516', dot(-2.2, -10.5, 0.8) + dot(2.2, -10.5, 0.8) + 'M-.7-9h1.400L0-7.500z'),
];

const broom = (): Strokes => [
  line('#8a6548', 1.4, 'M0 0V-34'),
  fade('#d9b06a', '#8a6334', 'M-1.500-34h3l3.500-11q-5-4-10 0z'),
  line('#7a4a2c', 0.9, 'M-2-35.500h4'),
];

/** Somebody asleep in the fold of the book. */
const sleepyWisp = (): Strokes => [
  glow('#ffd98a', 0, -4, 24, 0.8),
  fade('#fffbe6', '#ffc861', 'M0-14C6-9 6-4 5-1.500 3 2-3 2-5-1.500-6-5-3-8 0-14z'),
  line('#7a4a1c', 0.8, 'M-3-3.500q1 1 2 0M1-3.500q1 1 2 0'),
];

/** The hill at night, with the lodge at the top. */
function hill(): Painting {
  return paint(
    [
      sky('#0e1540', '#5a5796'),
      stars(60, 21, 84),
      moon(44, 30, 9),
      starless(292, 36, 62),
      cloud(120, 40, 1, '#6d6fae', 0.35),
      hills(104, 12, 3, '#363f74', '#4d5288'),
      mist(112, '#b9a8e0', 0.35),
      firs(0, 84, 122, 15, '#1c2a44', 4),
      // The nine circles, still shining a little after the Waking.
      fade('#46635a', '#13211f', 'M0 138C60 132 96 88 172 84s110 26 148 34V160H0z'),
      [0, 1, 2, 3].map((n) =>
        line('#ffd98a', 0.9, oval(172, 100, 96 + n * 22, 15 + n * 7), 0.34 - n * 0.07),
      ),
      put(172, 90, 1.12, lodge(1)),
      fence(248, 316, 118, 3, 3),
      // The way up.
      fade(
        '#c9a883',
        '#6d5446',
        'M166 93C168 104 142 108 128 118 112 130 96 136 70 160h42C124 142 142 134 150 122 158 110 180 106 178 93z',
      ),
      line('#fff', 0.7, 'M166 93C168 104 142 108 128 118 112 130 96 136 70 160', 0.3),
      grass(0, 90, 156, 9, '#16282a', 3),
      grass(126, 320, 156, 9, '#101f20', 6),
      wispLight(134, 128),
      put(108, 148, 1.02, maker({ back: true, shine: 0.6 })),
      fill('#0c1719', 'M0 154q60-6 120 6H0zM320 150q-60 0-110 10h110z'),
    ],
    { x: 134, y: 122, size: 15 },
    { x: 86, y: 116, size: 7 },
  );
}

/** The market on the day of the book, and a voice that says to mind the step. */
function market(look = BURNT_STICK): Painting {
  return paint(
    [
      sky('#3a4a86', '#f2b98c'),
      glow('#ffe2ae', 238, 74, 130, 0.8, 70),
      hills(84, 12, 6, '#7a719c', '#b38f9c'),
      put(26, 116, 1.6, house('#a07a66', '#6a3f4a')),
      put(300, 116, 1.7, house('#8d7672', '#4b4a70')),
      put(84, 112, 1.1, house('#ab8468', '#7a4640')),
      fade('#8a7480', '#40364a', 'M0 114Q160 106 320 114V160H0z'),
      line(
        '#372c40',
        0.8,
        'M0 124q80-4 160-4t160 4M0 137q80-5 160-5t160 5M34 118l-10 18M106 114l-6 18M222 114l7 18M292 118l10 18',
        0.45,
      ),
      // The stall.
      fade('#6d4830', '#2f1f1a', 'M112 140V52h5v88zM268 140V52h5v88z'),
      ...['#c9574a', '#f0dcb8', '#c9574a', '#f0dcb8', '#c9574a', '#f0dcb8'].map((colour, n) =>
        fade(
          colour,
          n % 2 ? '#b99f86' : '#7a3440',
          `M${108 + n * 28.5} 58l${4 - n}-20h26l${3 + n * 0.4} 20q-${14 + n * 0.1} 11-28.500 0z`,
        ),
      ),
      line('#fff', 0.9, 'M112 38h164', 0.4),
      put(136, 74, 0.7, lantern()),
      put(248, 74, 0.7, lantern()),
      // Whoever is helping isn't quite there.
      put(232, 140, 1.4, faint(0.42, maker({ arms: 'out', shine: 0.8 }))),
      put(168, 142, 1.35, maker({ arms: 'out' })),
      fade('#9a6a46', '#3f2a20', 'M104 122h176v26H104z'),
      fill('#ffe2b0', 'M104 122h176v1.300H104z', 0.55),
      line('#2f1f1a', 0.9, 'M104 131h176M104 140h176M150 123v25M200 123v25M240 123v25', 0.5),
      put(141, 121, 1, keepsake(look, 42, { lean: 12 })),
      put(128, 122, 0.72, almanacs(), crate()),
      // The book, with the wisp in it.
      put(204, 118, 0.4, openBook()),
      put(204, 114, 0.8, sleepyWisp()),
      fill('#2a2236', 'M0 152q60-6 130 8H0zM320 150q-50-2-90 10h90z', 0.7),
    ],
    { x: 292, y: 66, size: 9 },
  );
}

/** Notes in the margin, and an answer to one of them. */
function margins(): Painting {
  const ink = (side: 1 | -1, colour: string, notes: [number, number][]) =>
    line(
      colour,
      0.5,
      notes
        .flatMap(([y, seed]) =>
          [0, 6].map((down) =>
            script(side < 0 ? 4 : 80, y + down, 15 - down / 2, 3.2, seed + down, onPage(side)),
          ),
        )
        .join(''),
      0.8,
    );
  const text = (side: 1 | -1, from: number) =>
    line(
      '#6a4a30',
      0.32,
      Array.from({ length: 9 }, (_, n) => 13 + n * 9)
        .filter((y) => y >= from)
        .map((y) => script(side < 0 ? 25 : 14, y, 58, 3, y, onPage(side)))
        .join(''),
      0.55,
    );
  return paint(
    [
      room(null, '#4a3329'),
      glow('#ffc977', 62, 74, 130, 0.65, 90),
      fade('#7d5236', '#33211a', 'M0 92H320V160H0z'),
      fill('#ffe2b0', 'M0 92H320v1H0z', 0.4),
      line('#2a1a14', 0.9, 'M0 108H320M0 128H320M0 146H320', 0.35),
      put(
        160,
        124,
        1.9,
        openBook(),
        text(-1, 58),
        text(1, 0),
        // The notes, each in another ink.
        ink(-1, '#3f5fa8', [
          [18, 4],
          [52, 9],
        ]),
        ink(-1, '#a8433f', [
          [36, 6],
          [78, 12],
        ]),
        ink(1, '#3f5fa8', [[20, 15]]),
        ink(1, '#a8433f', [[44, 21]]),
        ink(1, '#3f7a56', [[68, 27]]),
        // A drawing of a herb, corrected in four places.
        line(
          '#4f7a4a',
          0.6,
          lay(
            'M52 50L50 12M51 38C44 36 40 30 38 22C46 24 50 30 51 38M51 32C57 30 62 24 64 16C56 18 52 24 51 32M50 20C46 18 45 12 46 7C50 10 51 14 50 20',
            onPage(-1),
          ),
        ),
        line(
          '#a8433f',
          0.5,
          lay(
            'M33 18L39 28M39 18L33 28M66 12L72 21M72 12L66 21M54 46C60 44 64 47 68 44',
            onPage(-1),
          ),
          0.85,
        ),
      ),
      // The pot of glue, a candle, and a pen that is still wet.
      put(290, 104, 1.6, bottle('#e0b45a')),
      line('#c9a05a', 1.6, 'M292 80l8-22'),
      put(30, 100, 2, candle()),
      put(236, 118, 1.3, fade('#fff6e6', '#a9b7d6', 'M0 0C2-16 14-30 26-34 26-20 14-6 2 0z')),
      line('#4a5674', 0.8, 'M234 121L266 78'),
      fill('#2a3a6a', dot(233.5, 122, 1.3)),
      glow('#ffd98a', 146, 100, 40, 0.5),
    ],
    { x: 146, y: 84, size: 20 },
  );
}

/** Measuring the patch of sky with no stars in it. */
function measuring(): Painting {
  return paint(
    [
      sky('#0c1238', '#40478a'),
      stars(90, 13, 108),
      starless(196, 50, 66),
      hills(112, 10, 8, '#2f3a6a', '#434a80'),
      mist(120, '#9c9be0', 0.3),
      firs(216, 320, 126, 13, '#18233f', 6),
      fade('#3b5650', '#101c1c', 'M0 116C60 106 130 118 180 132s90 8 140 6V160H0z'),
      // The washing line, with a peg still on it.
      line('#2a1f1c', 2, 'M22 138V96M94 138v-42'),
      line('#cfd8ee', 0.7, 'M22 98q36 14 72 0'),
      fill('#d9b48a', 'M52 103h2v5h-2zM64 103.500h2v5h-2z'),
      fade('#cfd8ee', '#7a86ac', 'M34 101l14 4-1 15-14-3z'),
      put(94, 97, 0.95, owl()),
      put(204, 148, 1, tilt(-18, broom())),
      // Two hands, held up against it.
      glow('#ffe3a0', 146, 110, 60, 0.4),
      put(146, 150, 1.45, maker({ back: true, arms: 'both', shine: 0.25 })),
      put(66, 150, 1, lantern()),
      grass(0, 320, 159, 10, '#0b1618', 5),
    ],
    { x: 176, y: 122, size: 13 },
  );
}

/** Everybody pushes. */
function pushing(): Painting {
  return paint(
    [
      sky('#0d1236', '#4a3f78'),
      stars(56, 6, 80),
      starless(300, 60, 96),
      fade('#0a0d22', '#04050d', 'M320 0H256C232 26 250 48 236 74s4 52-8 86h92z', 0.9),
      line('#6470b8', 1.2, 'M256 0C232 26 250 48 236 74s4 52-8 86', 0.6),
      // Its eyes are a long way up.
      glow('#aab6ff', 284, 46, 30, 0.35),
      fill('#c9d2ff', oval(275, 46, 5, 3.4) + oval(299, 45, 5, 3.4)),
      fill('#0a0d22', dot(272.5, 47, 2) + dot(296.5, 46, 2)),
      hills(114, 8, 5, '#2c3360', '#3f4274'),
      put(46, 116, 0.95, lodge()),
      fade('#40594f', '#0f1a1a', 'M0 118C70 110 170 122 320 128V160H0z'),
      fence(214, 232, 142, 2, 2),
      put(222, 146, 1.1, gate()),
      [0, 1, 2].map((n) => put(124 + n * 30, 150 - (n % 2) * 5, 1.2, pusher(0.3 + n * 0.05))),
      // And one of you has the kettle.
      put(76, 152, 1.1, maker({ arms: 'out', shine: 0.3 })),
      put(
        98,
        131,
        1,
        fade('#c98a4f', '#7a4a2c', 'M-6 0C-8-8-4-10 0-10S8-8 6 0zM5-5l6-4 1 1-6 6z'),
        line('#3a241c', 1.1, 'M-4-9q4-7 8 0'),
        line('#dfe6f5', 1, 'M12-10q3-3 0-6t1-5', 0.45),
      ),
      // Where their feet have been.
      line('#0f1a1a', 1.3, 'M134 154l-12 2M164 150l-12 2M194 154l-12 2'),
      grass(0, 210, 160, 7, '#0b1516', 4),
    ],
    { x: 128, y: 92, size: 9 },
    { x: 26, y: 88, size: 8 },
  );
}

/**
 * Flour on the kitchen table, and a light in every window up on the hill. Or the evening that the gods
 * have pulled back, with the player asleep over the table.
 */
export function kitchen(isAsleep = false, look = BURNT_STICK): Painting {
  return paint(
    [
      room(null, '#6a4632'),
      // A wide window, with the hill in it.
      fade('#141d4c', '#5a5b9a', 'M150 14h136v84H150z'),
      fill(
        '#fff',
        [160, 184, 196, 250, 262, 276].map((x, n) => dot(x, 22 + ((n * 7) % 17), 0.7)).join(''),
      ),
      fade('#40594f', '#1a2a2a', 'M150 86q34-22 72-22t64 18v16H150z'),
      put(222, 72, 0.72, lodge()),
      // Somebody up there waves, down by the hip.
      isAsleep ? [] : put(262, 82, 0.5, maker({ arms: 'out', shine: 0.9 })),
      line('#2a1a16', 3.4, 'M150 14h136v84H150z'),
      line('#2a1a16', 2, 'M218 14v84M150 54h136'),
      fade('#8a5b42', '#4a2e24', 'M144 97h148v5H144z'),
      fade('#c9574a', '#7a3440', 'M144 10h26q-2 44-18 72h-8zM292 10h-26q2 44 18 72h8z', 0.92),
      line('#e8b48a', 1, 'M146 74q6 2 9 0M283 74q3 2 7 0'),
      glow('#ffc977', 70, 88, 110, 0.5, 70),
      // Shelves with cups.
      fade('#8a5b38', '#4a2e20', 'M62 40h72v4H62z'),
      ['#7f9cd0', '#c9574a', '#8fbf6a', '#d9a04a'].map((colour, n) =>
        put(
          72 + n * 16,
          40,
          1.2,
          fade(colour, '#46536a', 'M-3.500-6h7c0 5-1 6-2 6h-3c-1 0-2-1-2-6z'),
        ),
      ),
      isAsleep
        ? put(84, 166, 1.6, tilt(44, maker({ back: true })))
        : put(92, 146, 1.6, maker({ shine: 0.2 })),
      put(160, 172, 1.75, table(190)),
      isAsleep
        ? [
            // The book, with a new note in it, and the lamp.
            put(186, 123, 0.5, openBook()),
            line('#3f5fa8', 0.8, 'M160 121q3-2 6 0t6 0M161 124q3-2 5 0t5 0'),
            put(250, 118, 1.7, lantern()),
            // The keepsake is whole again.
            put(300, 156, 1, keepsake(look, 86, { lean: 7, shine: 0.7, crack: 'gold' })),
          ]
        : flourAndBook(),
    ],
    isAsleep ? { x: 250, y: 108, size: 34, isFixed: true } : { x: 134, y: 100, size: 18 },
  );
}
/** Flour, a bowl, and the book in the middle of it. */
const flourAndBook = (): Strokes[] => [
  fill('#fff', oval(120, 128, 30, 3), 0.55),
  fill('#fff', dot(150, 124, 1.2) + dot(82, 124, 1) + dot(76, 127, 1.5) + dot(158, 127, 1.6), 0.7),
  put(
    214,
    127,
    1.3,
    fade('#dfe6ef', '#8b97ad', 'M-14-11h28C13-3 9 0 5 0h-10c-4 0-8-3-9-11z'),
    fill('#fff', oval(0, -11, 13, 2.4)),
    line('#8a5b38', 2, 'M3-12l12-12'),
  ),
  put(132, 122, 0.5, openBook()),
  put(262, 127, 1, candle()),
];

/** One for each text, in the order of lodge-texts.data.ts. The last one is for every time after that. */
export const LODGE_PAINTINGS: ((look?: KeepsakeLook) => Painting)[] = [
  hill,
  market,
  margins,
  measuring,
  pushing,
  () => kitchen(),
];
export const lodgePainting = (booksPassedOn: number, look?: KeepsakeLook): Painting =>
  LODGE_PAINTINGS[Math.min(booksPassedOn, LODGE_PAINTINGS.length - 1)](look);

/** Very early on the morning when you find the book. Somebody has to put it there. */
export const passingOn = (look = BURNT_STICK): Painting =>
  paint(
    [
      sky('#22306e', '#f0a67c'),
      stars(26, 17, 46),
      glow('#ffe0a6', 160, 104, 190, 0.85, 62),
      hills(92, 12, 2, '#6d6798', '#a78399'),
      put(34, 120, 1.7, house('#7f6464', '#4f3650')),
      put(288, 120, 1.8, house('#76686f', '#3f4066')),
      fade('#71627a', '#2c2740', 'M0 118Q160 108 320 118V160H0z'),
      line('#241f36', 0.8, 'M0 130q80-5 160-5t160 5M0 145q80-6 160-6t160 6', 0.5),
      glow('#ffd98a', 182, 128, 90, 0.75, 40),
      put(219, 139, 1, keepsake(look, 62, { lean: 14 })),
      put(196, 142, 1.2, almanacs(), crate()),
      put(124, 146, 1.55, maker({ arms: 'out', shine: 0.8 })),
      put(161, 109, 1.7, smallBook()),
      // The way back up the hill.
      line('#ffe6b8', 1, 'M100 152q-30 2-56-4', 0.4),
      fill('#1d1830', 'M0 152q50-6 110 8H0zM320 152q-50-2-90 8h90z', 0.7),
    ],
    { x: 180, y: 90, size: 18 },
    { x: 228, y: 82, size: 8 },
  );

/** Where everybody sits, from the first chair to be taken to the last. */
const CHAIRS = [148, 124, 172, 100, 196, 76, 220, 52, 244];

const chair = (): Strokes => [
  fade('#7a5038', '#38231c', 'M-9 0v-37q9-5 18 0V0h-3v-14H-6V0z'),
  line('#2a1a14', 0.8, 'M-5-34v18M0-35v19M5-34v18', 0.8),
];

/** What each god has brought with them, in its own place in the room. */
export const PLACES: Record<SeatId, () => Strokes> = {
  // Knitting that nobody has taught them.
  breath: () =>
    put(
      79,
      101,
      0.95,
      line('#c9a27a', 1, 'M-11-9L1-1M9-10L-2-1'),
      fade('#5f9f86', '#2f5f56', 'M-7-7q7-3 13 0l1 6.500q-7 2-14 0z'),
      line('#a9dcc4', 0.6, 'M-6-5q6-2 11 0M-6.500-3q6-2 12.500 0', 0.8),
      fade('#e0806a', '#8a3f44', dot(13, -3, 4.2)),
      line('#ffc9b0', 0.6, 'M10-5q3 1 5 4M10-2q2 .3 4 2.500M7-1q-4 2-7 1'),
    ),
  // Another you, who is going down the hill with a saw.
  shadow: () => [
    put(34, 151, 1.35, maker({ arms: 'out', shine: 0.25 })),
    put(
      64,
      124,
      1.2,
      fade('#dfe6ef', '#7a889e', 'M0-2L22 3l-.6 4L-1 4z'),
      line(
        '#5a667a',
        0.7,
        'M-1 4.500l2 1 1-1 2 1.500 1-1 2 1.500 1-1 2 1.500 1-1 2 1.500 1-1 2 1.200 1-1 2 1',
      ),
      fade('#c98a4f', '#7a4a2c', 'M-8-5Q1-6 1-2L0 5q-7 1-8-3zM-5-2.500q0 4 3 4v-4z'),
    ),
  ],
  // A second book, with its corners turned down.
  names: () =>
    put(
      209,
      99,
      1.3,
      smallBook(),
      fill('#c9574a', 'M-5-4.800l3 1-2 2.500zM5-4.800l-3 1 2 2.500z'),
      line('#c9574a', 0.9, 'M2 1.500l1 4M-3 .8l-1 4'),
      line('#5f9f86', 0.9, 'M4.500.8l1.500 4'),
    ),
  // Shelves that go back a good deal further than the wall does.
  hearth: () => [
    fade('#1a1016', '#0c090f', 'M8 22h44v88H8z'),
    fade('#3a2a2e', '#1a1218', 'M18 32h24v66H18z'),
    fade('#ffd98a', '#b9762f', 'M26 42h8v44h-8z', 0.35),
    line('#6d4830', 0.8, 'M8 22l18 20M52 22L34 42M8 110l18-24M52 110L34 86'),
    [48, 76, 104].map((y) => [
      fade('#9a6a46', '#5b3a25', `M6 ${y}h48v3.500H6z`),
      fill('#ffe2b0', `M6 ${y}h48v.8H6z`, 0.45),
    ]),
    [
      ['#c9574a', 12, 48, 13],
      ['#7f9cd0', 17, 48, 11],
      ['#d9a04a', 40, 48, 14],
      ['#5f9f86', 45, 48, 10],
      ['#8a6fc0', 11, 76, 15],
      ['#c98a4f', 43, 76, 12],
      ['#5f8fb0', 13, 104, 12],
      ['#b85f7a', 38, 104, 14],
      ['#8fae5a', 44, 104, 11],
    ].map(([colour, x, y, height]) =>
      fade(`${colour}`, '#2a2230', `M${x} ${y}v-${height}h4.500v${height}z`),
    ),
    line('#8a5b38', 2.4, 'M7 112V20h46v92'),
  ],
  // A sheaf of wheat, with some of the rain still on it.
  weather: () =>
    put(
      232,
      158,
      1.1,
      fill('#000', oval(0, 0, 11, 2), 0.3),
      line('#a87a2e', 1.4, 'M-4 0L-9-24M-2 0L-5-28M0 0V-30M2 0L5-28M4 0L9-24'),
      fade(
        '#ffe39a',
        '#cf9332',
        'M-9-34q-4 5 0 11 4-6 0-11zM-5-38q-4 5 0 11 4-6 0-11zM0-41q-4 5 0 12 4-7 0-12zM5-38q-4 5 0 11 4-6 0-11zM9-34q-4 5 0 11 4-6 0-11z',
      ),
      line('#c9574a', 2, 'M-6-13h12'),
      fill('#cfe6ff', dot(-7, -20, 0.9) + dot(3, -25, 0.9) + dot(8, -19, 0.9)),
    ),
  // Three stones on each other, which have never fallen over.
  bones: () =>
    put(
      296,
      157,
      1.1,
      fill('#000', oval(0, 0, 14, 2.2), 0.35),
      fade('#b9b1a4', '#6d675f', 'M-13 0q-2-8 5-9H8q7 1 5 9z'),
      fade('#d3cabb', '#857d72', 'M-9-9q-1-7 4-7.500H5q5 .5 4 7.500z'),
      fade('#e8e0d0', '#a0978a', 'M-6-16.500q0-6 6-6t6 6z'),
      line('#8fb4ff', 1.1, 'M-3-5l3 3 3-3M-2-13h4'),
    ),
  // A map of the nine valleys, and a finger post for a path that goes both ways.
  doors: () => [
    put(
      89,
      50,
      1,
      fill('#000', 'M-17-14h36v29h-36z', 0.3),
      fade('#f6e3b8', '#c9a56d', 'M-18-15l12 2 12-2 12 2v27l-12-2-12 2-12-2z'),
      line('#8a6a44', 0.6, 'M-6-13v27M6-15v27', 0.6),
      line('#5f8f63', 1.4, 'M-15 5q4-7 8-1t8-2 8 1 6-5'),
      line('#c9574a', 1, 'M-14 9l6-5M-5 2l5-6M3-6l7-2', 1),
      line('#c9574a', 1.2, 'M11-10l4 4M15-10l-4 4M-1 9h6M-1 11h6'),
      fill('#5a3a2c', dot(-16.5, -13, 1) + dot(16.5, -11.5, 1)),
    ),
    put(
      20,
      157,
      1.2,
      fill('#000', oval(0, 0, 9, 2), 0.3),
      fade('#8a5f40', '#33211a', 'M-1.800 0v-44h3.600V0z'),
      fade('#e0a86a', '#8a5b38', 'M-2-42h15l4 4-4 4H-2zM2-31h-15l-4 4 4 4H2z'),
      fill('#fff', 'M-2-42h15l.8.8H-2zM2-31h-15l-.8.8H2z', 0.4),
      line('#4a2c1c', 0.9, 'M2-38h9M-11-27h9'),
    ),
  ],
  // A cat under the table, fast asleep.
  sleep: () =>
    put(
      150,
      157,
      1.1,
      fill('#000', oval(0, 0, 15, 2), 0.35),
      fade('#8f9bd0', '#454b7a', 'M-13 0c-2-8 4-13 12-13s15 5 14 13z'),
      fade(
        '#a3aee0',
        '#565d92',
        'M-14-1c-3-5 0-9 4-9l1-3 2.500 2.500 3-1.500.500 3.500c2 4-1 7.500-5 7.500z',
      ),
      line('#2a2d50', 0.8, 'M-11-5q1.500 1 3 0M-6-5q1.500 1 3 0'),
      line('#a3aee0', 2.4, 'M12-2q-6 3-14 1'),
    ),
  // One more leaf of the table, with a candle on it for whoever is still on the way.
  name: () => [
    put(262, 146, 1.7, table(38, '#a8764a')),
    line('#3a241c', 1, 'M230 102v8'),
    put(268, 102, 1.1, candle()),
  ],
};
/** What stands against the wall, behind everybody. The rest is on the table or in front. */
const BEHIND: SeatId[] = ['hearth'];
const ON_TABLE: SeatId[] = ['name', 'breath', 'names'];
const IN_FRONT: SeatId[] = ['doors', 'weather', 'bones', 'sleep', 'shadow'];

/** Everybody else who is in the hall for the last ending. */
export interface Guests {
  /** Who sits on the chairs that no god has taken. */
  sitting?: Look[];
  /** Who stands behind the table. */
  behind?: Look[];
  /** What is on the floor in front. */
  front?: Strokes[];
  /** The list of the gods of all the worlds, which hangs on the wall until something happens to it. */
  list?: 'old' | 'covered' | 'gone';
  /** Whether there are stars again where the dark was. */
  isClear?: boolean;
  /** What the keepsake looks like, which leans beside the stove unless somebody is using it. */
  look?: KeepsakeLook;
  isInUse?: boolean;
  /** The tree in the gateway, which shows in the window after the two best endings. */
  tree?: 'young' | 'great';
}

/** A very long list, and the one that the gods pin over it after the moderate ending. */
const wallList = (isCovered: boolean): Strokes[] => [
  fill('#000', 'M217 24h22v62h-22z', 0.3),
  fade('#f1ddb0', '#bf9a62', 'M215 22h22v60q-5 3-11 0t-11 0z'),
  line(
    '#5a4030',
    0.7,
    Array.from({ length: 17 }, (_, n) => `M218 ${27 + n * 3.2}h${9 + ((n * 5) % 7)}`).join(''),
    0.75,
  ),
  fill('#5a3a2c', dot(226, 24, 1)),
  isCovered
    ? put(
        226,
        50,
        1,
        tilt(
          -4,
          fade('#fffaf0', '#d9c9a4', 'M-10-14H10V13H-10z'),
          line('#3f5fa8', 0.9, 'M-7-8H5M-7-3H3M-7 2H6M-7 7H2'),
          fill('#c9574a', dot(0, -12, 1.3)),
        ),
      )
    : [],
];

/** The First Dream on its own cushion beside the stove, once it has come in. */
export const CUSHION: Strokes[] = [
  put(
    264,
    152,
    1,
    fill('#000', oval(0, 1, 18, 3), 0.35),
    fade('#c9574a', '#6f2f3c', 'M-16-4q16-5 32 0 3 3 0 6-16 3-32 0-3-3 0-6z'),
    line('#f0c08a', 0.7, 'M-15-3.500q15-4 30 0', 0.7),
  ),
  put(264, 149, 0.95, smallDream()),
];

/**
 * The hall of the pantheon, with a chair for each of the nine. `people` of them sit there: all the gods, and
 * the player. The gods have brought something that shows what they look after.
 */
export function lodgeRoom(
  people: number,
  gods: SeatId[],
  {
    sitting = [],
    behind = [],
    front = [],
    list = 'old',
    isClear,
    look = BURNT_STICK,
    isInUse,
    tree,
  }: Guests = {},
): Painting {
  const things = (ids: SeatId[]) => ids.filter((id) => gods.includes(id)).map((id) => PLACES[id]());
  const taken = Math.min(people, CHAIRS.length);
  return paint(
    [
      room(null, '#74503a'),
      // The window, with the fence and the dark behind it.
      fade('#111a4a', '#4f5596', 'M132 20h56v58h-56z'),
      fill('#fff', dot(138, 28, 0.7) + dot(146, 40, 0.6) + dot(141, 52, 0.6) + dot(152, 27, 0.5)),
      isClear
        ? fill(
            '#fff',
            dot(168, 27, 0.7) + dot(179, 33, 0.8) + dot(172, 42, 0.6) + dot(183, 44, 0.6),
          )
        : starless(182, 34, 17),
      fade('#35504a', '#182626', 'M132 66q28-9 56-3v15h-56z'),
      tree === 'young' ? put(171, 68, 0.72, youngTree(look)) : [],
      tree === 'great' ? put(163, 70, 0.33, greatTree(look)) : [],
      line('#2a1f1c', 1.2, `M132 64q28-5 56-3M138 61v7M155 59v7M166 59v7M184 68v-7`),
      line('#2a1a16', 3, 'M132 20h56v58h-56z'),
      line('#2a1a16', 1.6, 'M160 20v58M132 48h56'),
      fade('#8a5b42', '#4a2e24', 'M127 77h66v4h-66z'),
      // The stove.
      glow('#ffa85a', 272, 98, 90, 0.7, 64),
      fill('#15161c', 'M268 0h8v64h-8z'),
      fade('#4a5262', '#171a24', 'M250 64h44v48h-44z'),
      fill('#667184', 'M247 61h50v5h-50z'),
      fill('#ff9d3f', 'M258 76h28v20h-28z'),
      fill('#ffe08a', 'M262 96c0-9 6-8 9-16 4 7 11 8 11 16z'),
      line('#171a24', 1.5, 'M265 76v20M272 76v20M279 76v20'),
      fill('#171a24', 'M253 112h5v5h-5zM286 112h5v5h-5z'),
      // The kettle is always on.
      put(
        262,
        61,
        0.9,
        fade('#d99a5a', '#7a4a2c', 'M-6 0C-8-8-4-10 0-10S8-8 6 0zM5-5l6-4 1 1-6 6z'),
        line('#3a241c', 1.1, 'M-4-9q4-7 8 0'),
        line('#fff', 1.1, 'M12-10q3-4 0-8t2-7', 0.35),
      ),
      isInUse ? [] : put(306, 124, 1, keepsake(look, 74, { lean: -5 })),
      list === 'gone' ? [] : wallList(list === 'covered'),
      things(BEHIND),
      // A lamp over the table.
      line('#1a1012', 1, 'M112 8v12M208 8v12'),
      put(112, 28, 1, lantern()),
      put(208, 28, 1, lantern()),
      glow('#ffc977', 148, 92, 150, 0.4, 52),
      behind.map((look, index) => put(88 + index * 40, 124, 1.15, person(look))),
      CHAIRS.map((x) => put(x, 134, 1.2, chair())),
      sitting
        .slice(0, CHAIRS.length - taken)
        .map((look, index) => put(CHAIRS[taken + index], 132, 1.12, person(look))),
      CHAIRS.slice(0, taken).map((x, index) =>
        put(x, 132, 1.12, maker({ shine: 0.2, arms: index % 3 === 1 ? 'out' : undefined })),
      ),
      put(148, 146, 1.7, table(gods.includes('name') ? 124 : 118)),
      CHAIRS.slice(0, taken).map((x, index) =>
        put(
          x + 9,
          106,
          1,
          fade(
            [
              '#7f9cd0',
              '#c9574a',
              '#8fbf6a',
              '#d9a04a',
              '#b48ad0',
              '#5fb0a8',
              '#d98fa8',
              '#e8e0d0',
              '#6f7fd8',
            ][index],
            '#46536a',
            'M-3-5h6c0 4-1 5-2 5h-2c-1 0-2-1-2-5z',
          ),
        ),
      ),
      // The book of today, open on the table.
      put(148, 107, 0.28, openBook()),
      things(ON_TABLE),
      things(IN_FRONT),
      front,
    ],
    // The fire moves, and so does the light of the lamps.
    { x: 272, y: 89, size: 90, colour: '#ff9d3f', isFixed: true },
    { x: 112, y: 24, size: 48, isFixed: true },
    { x: 208, y: 24, size: 48, isFixed: true },
    { x: 165, y: 95, size: 11 },
    ...(people > 2 ? [{ x: 226, y: 52, size: 9 }] : []),
  );
}

/** Parcels in old pages on the sill, one for each gift that the player can choose from. */
export function parcels(count: number): Painting {
  const step = 60;
  const from = 160 - ((count - 1) * step) / 2;
  const colours = ['#7fc7a8', '#e08f6a', '#8fa8e8', '#e0b45a'];
  return {
    size: [320, 104],
    strokes: flat([
      fade('#1c1a38', '#4a3040', 'M0 0H320V104H0z'),
      // The seal has come open, and there is light behind it.
      glow('#ffd98a', 160, 50, 190, 0.75, 84),
      [0, 1, 2, 3, 4].map((n) => line('#ffd98a', 1.2, dot(160, 48, 34 + n * 17), 0.42 - n * 0.075)),
      Array.from({ length: 12 }, (_, n) => {
        const angle = (n / 12) * 2 * Math.PI + 0.26;
        const at = (r: number) => `${160 + r * Math.cos(angle)} ${48 + r * Math.sin(angle)}`;
        return line('#ffe9b8', 1.1, `M${at(37)}L${at(48)}M${at(71)}L${at(82)}`, 0.38);
      }),
      fade('#8a5b38', '#33211a', 'M0 82H320V104H0z'),
      fill('#ffe2b0', 'M0 82H320v1.200H0z', 0.55),
      Array.from({ length: count }, (_, n) =>
        put(
          from + n * step,
          91,
          1.28,
          fill('#000', oval(0, 0, 21, 3), 0.4),
          fade('#f4deb0', '#b08a5a', n % 2 ? 'M-15-27H15V0H-15z' : 'M-18-21H18V0H-18z'),
          fill('#6a4a30', n % 2 ? 'M7-27h8V0H7z' : 'M10-21h8V0h-8z', 0.18),
          // The page that it is wrapped in still has words on it.
          line(
            '#8a6a4a',
            0.6,
            'M-13-16h9M-13-13h7M-13-10h9M-13-4h8M5-16h8M5-13h6M5-7h8M5-4h6',
            0.55,
          ),
          line(colours[n], 2.2, n % 2 ? 'M0-27V0M-15-9H15' : 'M0-21V0M-18-9H18'),
          put(
            0,
            n % 2 ? -27 : -21,
            1,
            fill(colours[n], 'M0 0C-10-9-13-1 0 0zM0 0C10-9 13-1 0 0z'),
            line(colours[n], 1.4, 'M0 0l-5 5M0 0l5 5'),
          ),
        ),
      ),
    ]),
    lights: [
      { x: 60, y: 30, size: 11 },
      { x: 268, y: 22, size: 8 },
    ],
  };
}
