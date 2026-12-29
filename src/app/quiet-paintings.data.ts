import { dot } from './night-scene';
import { Light, Painting } from './painting';
import {
  LOOKS,
  Strokes,
  cloud,
  fade,
  fill,
  firs,
  flat,
  glow,
  grass,
  hills,
  house,
  lampPost,
  lantern,
  line,
  maker,
  mist,
  moon,
  oval,
  person,
  put,
  room,
  sky,
  stars,
  table,
  tree,
} from './painting-props';

/*
 * What a new player sees where nothing has happened yet: a picture of what this part of the game
 * will be about. Each is a function, so that the game only works out the one on the screen.
 */

export type QuietPlace =
  'trips' | 'quests' | 'guilds' | 'dreams' | 'festival' | 'potions' | 'clothes';

const paint = (things: Strokes[], ...lights: Light[]): Painting => ({
  strokes: flat(things),
  lights,
});

/** Two eyes that look out of the dark. */
const eyes = (x: number, y: number, size: number, colour: string): Strokes => [
  glow(colour, x, y, size * 6, 0.35),
  fill(colour, dot(x - size * 1.5, y, size) + dot(x + size * 1.5, y, size)),
  fill('#0b1420', dot(x - size * 1.4, y, size * 0.45) + dot(x + size * 1.6, y, size * 0.45)),
];

const bush = (colour: string, light: string): Strokes => [
  fill(colour, dot(-14, -8, 10) + dot(0, -13, 13) + dot(15, -8, 11) + 'M-24-8h50v8h-50z'),
  fill(light, dot(-16, -12, 5) + dot(-3, -19, 7) + dot(12, -12, 5), 0.4),
];

/** An empty bottle, which only shows by its edge. */
const emptyBottle = (): Strokes => [
  fill('#9fc6d8', 'M-6 0v-13q0-4 4-6v-6h4v6q4 2 4 6v13z', 0.22),
  line('#c5e2ee', 0.8, 'M-6 0v-13q0-4 4-6v-6h4v6q4 2 4 6v13z', 0.75),
  line('#fff', 1.1, 'M-3.8-3v-9q0-2 1.6-3.4', 0.7),
  fill('#b98a58', 'M-2.4-28h4.8v4h-4.8z'),
];

const banner = (colour: string, dark: string, sign: string): Strokes => [
  fill('#1c1416', 'M-9-1h18v2h-18z'),
  fade(colour, dark, 'M-7 0h14v26l-7-5-7 5z'),
  fill('#fff', 'M-7 0h1.4v25l-1.4 1z', 0.2),
  line('#ffe6ad', 1.4, sign),
];

/** A tent with stripes, from the point where it stands. */
const tent = (colour: string): Strokes => [
  fill('#000', oval(0, 0, 25, 3), 0.3),
  fade('#fff0d2', '#c9a67c', 'M0-34C-6-22-16-16-22-14V0h44v-14C16-16 6-22 0-34z'),
  fill(colour, 'M0-34C-3-22-9-16-13-14V0h8v-14zM0-34C3-22 9-16 13-14V0H5v-14z'),
  fill('#2a1a16', 'M-4 0v-11q4-5 8 0V0z'),
  line('#5b3a25', 1, 'M0-34v-6'),
  fill(colour, 'M0-40l8 2.5-8 2.5z'),
];

const string = (colours: string[]): Strokes => [
  line('#1a1420', 0.9, 'M-10 8Q80 44 160 20T330 8'),
  colours.map((colour, index) =>
    put(
      14 + index * 42,
      [27, 38, 42, 38, 33, 27, 22, 18][index],
      0.9,
      glow(colour, 0, -3, 15, 0.7),
      fill(colour, 'M-3-6h6c2.4 2 2.4 6 0 8h-6c-2.4-2-2.4-6 0-8z'),
      fill('#fff', 'M-1-5h2v6h-2z', 0.5),
    ),
  ),
];

export const QUIET_PAINTINGS: Record<QuietPlace, () => Painting> = {
  // The road at first light, and somebody small who isn't sure about you yet.
  trips: () =>
    paint(
      [
        sky('#2b3a6b', '#f0a878'),
        glow('#ffe0a0', 214, 84, 90, 0.9, 60),
        stars(16, 5, 40),
        cloud(70, 38, 1, '#f3b79a', 0.45),
        cloud(262, 30, 0.8, '#ffd2a8', 0.45),
        hills(84, 16, 4, '#7a6794', '#c08e94'),
        mist(100, '#ffd9b0', 0.5),
        hills(98, 10, 7, '#4a5a70', '#6b7a78'),
        firs(0, 80, 104, 18, '#33475a', 3),
        firs(258, 320, 104, 20, '#33475a', 5),
        hills(116, 6, 2, '#3a5648', '#1e3230'),
        // The road.
        fade(
          '#e6bf90',
          '#9a7355',
          'M206 108C216 114 176 119 172 128 168 140 122 146 96 160H222C226 146 196 136 206 126 214 119 218 113 209 108z',
        ),
        fill(
          '#fff',
          'M206 108C216 114 176 119 172 128 168 140 122 146 96 160h8C130 147 172 140 176 129 180 120 219 115 208 108z',
          0.25,
        ),
        // Footprints of something with four paws.
        fill(
          '#5f4534',
          [
            [150, 153, 1],
            [162, 147, 0.9],
            [168, 141, 0.8],
            [180, 136, 0.7],
            [184, 131, 0.6],
          ]
            .map(
              ([x, y, s]) =>
                oval(x, y, 2.6 * s, 1.4 * s) +
                dot(x - 2.4 * s, y - 2 * s, 0.8 * s) +
                dot(x, y - 2.7 * s, 0.8 * s) +
                dot(x + 2.4 * s, y - 2 * s, 0.8 * s),
            )
            .join(''),
          0.7,
        ),
        // The signpost.
        put(
          246,
          142,
          1.1,
          fill('#000', oval(0, 0, 9, 2), 0.3),
          fade('#8a5f40', '#3e291e', 'M-2 0v-46h4V0z'),
          fade('#c08a58', '#8a5b38', 'M-3-43h20l5 4-5 4H-3zM3-31h-20l-5 4 5 4H3z'),
          fill('#fff', 'M-3-43h20l1 1H-3zM3-31h-20l-1 1H3z', 0.3),
          line('#4a3020', 0.9, 'M2-39h11M-14-27h11'),
        ),
        put(54, 146, 1.5, bush('#1d3530', '#4f7a58')),
        eyes(56, 134, 2.2, '#ffe08a'),
        grass(0, 100, 152, 9, '#2c4a3c', 3),
        grass(226, 320, 150, 8, '#2c4a3c', 6),
        fill('#12211f', 'M0 152q50-8 104 8H0zM320 150q-50-2-90 10h90z'),
      ],
      { x: 120, y: 120, size: 14 },
    ),

  // The board in the square. There is room on it for whoever needs something.
  quests: () =>
    paint(
      [
        sky('#101a3c', '#5b6aa0'),
        stars(34, 9),
        moon(268, 30, 10),
        hills(82, 14, 3, '#3a4678', '#5a6498'),
        mist(100, '#ffd2a8', 0.45),
        put(34, 122, 1.55, house('#8a6a5a', '#5a3340')),
        put(286, 122, 1.7, house('#7a6a6a', '#3f4668')),
        put(86, 116, 1.05, house('#94705a', '#6d3f38')),
        put(236, 117, 1.1, house('#7d6458', '#4a4260')),
        fade('#5f5a72', '#2a2a40', 'M0 116Q160 108 320 116V160H0z'),
        line(
          '#1f2036',
          0.8,
          'M0 126q80-5 160-4t160 4M0 138q80-6 160-5t160 5M0 151h320M40 122l-8 14M96 120l-6 14M224 120l6 14M280 122l8 14M66 135l-10 15M130 133l-4 17M194 133l4 17M258 135l10 15',
          0.55,
        ),
        glow('#ffd98a', 160, 134, 120, 0.4, 26),
        put(98, 138, 1.45, lampPost()),
        // The board.
        fill('#000', oval(170, 142, 48, 4), 0.35),
        fade('#6d4830', '#33211a', 'M130 142V62h6v80zM204 142V62h6v80z'),
        fade('#7d4a42', '#4a2a30', 'M118 66l52-22 52 22-3 5-49-19-49 19z'),
        fade('#b07c4e', '#7a5034', 'M134 72h72v50h-72z'),
        line('#5f3c26', 0.9, 'M134 84.500h72M134 97h72M134 109.500h72', 0.7),
        line('#4a2e20', 2.4, 'M134 72h72v50h-72z'),
        // One old note, and the pins of others.
        put(
          156,
          82,
          1,
          fade('#fff3d6', '#dcc293', 'M-9-2L8-4l1.500 24L-8 21z'),
          line('#8a6a4a', 0.9, 'M-5 4l10-1M-5 8l11-1M-4.500 12l7-.6', 0.8),
          fill('#e0644f', dot(0, -1, 1.7)),
        ),
        fill('#f4bd58', dot(182, 80, 1.5) + dot(195, 100, 1.5) + dot(177, 107, 1.5)),
        fill('#fff3d6', 'M193.500 99l3 0 1.500 5-4 1z'),
        // Somebody walks past, and looks.
        put(236, 146, 0.98, person(LOOKS.oldWoman)),
      ],
      { x: 60, y: 48, size: 12 },
    ),

  // The guildhall, with the door shut and a light on inside.
  guilds: () =>
    paint([
      sky('#15204a', '#7a6a9c'),
      stars(30, 14, 50),
      glow('#ffb98a', 160, 110, 200, 0.5, 50),
      hills(92, 14, 6, '#434a7c', '#6f6390'),
      put(22, 128, 1.1, tree('#24443f', '#4f7f62')),
      put(300, 128, 1.2, tree('#24443f', '#4f7f62')),
      // The hall.
      fade('#8f7a76', '#4f4250', 'M50 128V66h220v62z'),
      line(
        '#3a3040',
        0.8,
        'M50 78h220M50 90h220M50 102h220M50 114h220M70 66v12M98 78v12M66 90v12M94 102v12M74 114v14M250 66v12M222 78v12M254 90v12M226 102v12M246 114v14',
        0.45,
      ),
      fade('#5a3a4c', '#2f2236', 'M38 68L74 26h172l36 42z'),
      fill('#fff', 'M74 26h172l1.500 2H72zM38 68l1.500-2h241L282 68z', 0.25),
      line('#241a2c', 0.9, 'M64 38h192M54 50h212M46 60h228', 0.5),
      fade('#a08a80', '#5f4f5a', 'M126 128V60l34-26 34 26v68z'),
      fade('#6a4456', '#35263c', 'M118 64l42-34 42 34-4 5-38-30-38 30z'),
      // The door, and the light that comes out under it.
      fill('#2a1f2a', 'M138 128V98q0-22 22-22t22 22v30z'),
      fade('#8a5a3a', '#4a2e22', 'M142 128V99q0-19 18-19t18 19v29z'),
      line('#3a241c', 0.9, 'M160 80v48M151 83v45M169 83v45'),
      fill('#e0a94e', dot(156, 107, 1.7) + dot(164, 107, 1.7)),
      glow('#ffd98a', 160, 129, 60, 0.8, 12),
      [72, 104, 216, 248].map((x) => [
        glow('#ffd98a', x, 98, 24, 0.55),
        fade('#fff0c0', '#ffbf66', `M${x - 7} 112V95q0-8 7-8t7 8v17z`),
        line('#33262e', 1.2, `M${x} 87v25M${x - 7} 99h14`),
      ]),
      put(
        160,
        40,
        0.8,
        fill('#ffd98a', dot(0, 14, 7)),
        fill('#5f4f5a', dot(0, 14, 5)),
        line('#ffd98a', 1.2, 'M0 9v10M-5 14H5'),
      ),
      fade('#5a5470', '#26243a', 'M0 126H320V160H0z'),
      fade('#a8998c', '#6a5a66', 'M130 128h60l4 6h-68zM124 134h72l5 7h-82z'),
      // A banner for each of the five guilds.
      put(
        59,
        72,
        0.8,
        banner('#7fa04c', '#4a6430', 'M0 18V6M0 10l-3-3M0 10l3-3M0 14l-3-3M0 14l3-3'),
      ),
      put(88, 72, 0.8, banner('#c9743f', '#7d4028', 'M-3 6h6v4h-6zM0 10v8')),
      put(232, 72, 0.8, banner('#3f8f8a', '#28585e', 'M0 5l3 7-3 7-3-7z')),
      put(
        261,
        72,
        0.8,
        banner(
          '#6a62b8',
          '#40397a',
          'M0 6l1.500 4 4 .3-3 2.700 1 4-3.500-2.200L-3.500 17l1-4-3-2.700 4-.3z',
        ),
      ),
      put(160, 58, 0.74, banner('#b0486a', '#6d2a48', 'M-4 8q4-2 4 1 0-3 4-1v8q-4-2-4 1 0-3-4-1z')),
      put(112, 141, 0.95, lampPost()),
      put(208, 141, 0.95, lampPost()),
      put(160, 154, 1, maker({ back: true })),
    ]),

  // Asleep in the attic, before anything goes wrong.
  dreams: () =>
    paint(
      [
        room(226, '#3f3548'),
        glow('#8f7fd8', 90, 62, 130, 0.4, 70),
        glow('#ffe9bd', 260, 40, 34, 0.45),
        // What could be there, if you look at the dark for too long.
        fill(
          '#6a4fb0',
          'M76 24c14-14 38-10 44 4 14-4 26 8 18 18-6 10-22 8-28 2-8 12-30 10-34-2-14 2-20-16 0-22z',
          0.22,
        ),
        eyes(100, 34, 2.4, '#cbb6ff'),
        fill('#cbb6ff', dot(122, 62, 3) + dot(130, 74, 2) + dot(135, 83, 1.3), 0.35),
        // The bed.
        fill('#000', oval(130, 142, 86, 6), 0.4),
        fade('#7a5238', '#3a241c', 'M56 142V84q0-6 5-6t5 6v58zM206 142v-36q0-5 4-5t4 5v36z'),
        fade('#8f6242', '#4a2e22', 'M60 128h152v8H60z'),
        fill('#e6dcc8', 'M64 106q0-7 8-7h132q8 0 8 7v22H64z'),
        fade('#fff6e6', '#cfc0b0', 'M68 104q-2-14 10-14h28q10 0 9 14z'),
        // The maker, up to the chin in the quilt.
        fade('#a3b1c5', '#5f6d84', 'M82 102c-6-14 2-23 13-23s18 9 13 23z'),
        fill('#0b1420', 'M87 101c-3-9 1-16 8-16s11 7 8 16z'),
        line('#ffe9b8', 1.2, 'M89.500 94q2 1.800 4 0M97 94q2 1.800 4 0'),
        fade('#5f7fc4', '#2f3f78', 'M76 106q26-10 52-9 46-2 84 9v26H76z'),
        fill('#fff', 'M76 106q26-10 52-9 46-2 84 9l-.4 2.500Q170 98 128 100q-26 0-52 9z', 0.3),
        line(
          '#1f2c58',
          0.9,
          'M104 100l-3 32M134 98v34M164 99l3 33M192 103l4 29M76 119q68-8 136 0',
          0.55,
        ),
        fill(
          '#f4bd58',
          dot(119, 109, 2) +
            dot(149, 108, 2) +
            dot(179, 111, 2) +
            dot(151, 124, 2) +
            dot(121, 124, 2) +
            dot(181, 126, 2),
          0.7,
        ),
        // The book beside the bed, which never sleeps.
        put(36, 144, 0.72, table(44)),
        fade('#6a3f2c', '#3a2018', 'M22 126l3-7h24l3 7z'),
        fill('#f0dcb0', 'M23 126l1-2.500h26l1 2.500z'),
        glow('#ffe6ad', 37, 116, 24, 0.4),
      ],
      { x: 38, y: 98, size: 16 },
    ),

  // The lights of a festival in the next valley, from the hill above it.
  festival: () =>
    paint(
      [
        sky('#141c48', '#a0688c'),
        stars(40, 21, 60),
        glow('#ffb070', 170, 112, 200, 0.75, 56),
        hills(88, 18, 5, '#3d3f74', '#7a5a88'),
        firs(0, 120, 104, 15, '#2b2f58', 4),
        firs(210, 320, 102, 16, '#2b2f58', 8),
        fade('#5d5a68', '#2b3044', 'M0 106Q160 94 320 106V160H0z'),
        glow('#ffc878', 168, 124, 110, 0.8, 24),
        put(96, 122, 0.95, tent('#c9574a')),
        put(246, 122, 1, tent('#3f8f8a')),
        put(200, 114, 0.72, tent('#d99a3c')),
        put(136, 114, 0.7, house('#94705a', '#5a3340')),
        // The fire, and those who dance around it.
        glow('#ffb45c', 168, 124, 36, 0.9),
        fill('#3a241c', 'M158 130l20-4 .600 2.600-20 4zM178 130l-20-4-.600 2.600 20 4z'),
        fill(
          '#ff8a3c',
          'M168 104c9 10 9 22 0 23-10-1-9-11-4-15 1 3 2 3 2.500 2 1-4-.500-6 1.500-10z',
        ),
        fill('#fff0b0', 'M168 115c4 6 3 11 0 11s-4-5 0-11z'),
        put(148, 134, 0.5, person(LOOKS.child, { arm: 'M4-28q7-3 11-10' })),
        put(190, 134, 0.52, person(LOOKS.farmer, { arm: 'M-4-28q-7-3-11-10' })),
        put(212, 136, 0.52, person(LOOKS.sister)),
        put(124, 136, 0.52, person(LOOKS.smith)),
        string([
          '#ffd27a',
          '#ff9a7a',
          '#9fe0c0',
          '#ffd27a',
          '#ff9a7a',
          '#b9b0ff',
          '#ffd27a',
          '#9fe0c0',
        ]),
        // You, up on the hill.
        fade('#1c2a34', '#0b141c', 'M0 134Q44 124 92 146 120 156 150 160H0z'),
        grass(0, 100, 140, 7, '#25383e', 2),
        put(40, 140, 1, maker({ back: true })),
        put(58, 142, 0.9, lantern()),
      ],
      { x: 230, y: 70, size: 10 },
      { x: 110, y: 82, size: 8, colour: '#ffb07a' },
    ),

  // A shelf of bottles that are still empty, over a pot that is still cold.
  potions: () =>
    paint(
      [
        room(262, '#4a3a4c'),
        glow('#ffc977', 70, 92, 130, 0.55, 70),
        // The shelves.
        fade('#8f6242', '#5a3a28', 'M62 44h126v5H62zM62 82h126v5H62z'),
        fill('#ffe2b0', 'M62 44h126v1H62zM62 82h126v1H62z', 0.5),
        fill('#000', 'M62 49h126v4H62zM62 87h126v4H62z', 0.25),
        fill('#4a2e20', 'M70 49h4l-4 9zM180 49h4v9zM70 87h4l-4 9zM180 87h4v9z'),
        [78, 100, 122, 166].map((x, index) =>
          put(x, 44, [1, 0.8, 1.05, 0.9][index], emptyBottle()),
        ),
        [82, 128, 150, 172].map((x, index) =>
          put(x, 82, [0.85, 1, 0.75, 1.05][index], emptyBottle()),
        ),
        // Jars of herbs, and a bunch that hangs up to dry.
        put(
          144,
          44,
          1,
          fill('#6d8a4f', 'M-6-1v-12H6v12z'),
          fill('#c5e2ee', 'M-7 0v-15H7V0z', 0.25),
          fill('#a5754a', 'M-6-18H6v3H-6z'),
        ),
        put(
          106,
          82,
          1,
          fill('#c9743f', 'M-6-1v-10H6v10z'),
          fill('#c5e2ee', 'M-7 0v-15H7V0z', 0.25),
          fill('#a5754a', 'M-6-18H6v3H-6z'),
        ),
        put(
          224,
          12,
          1,
          line('#c9a878', 0.9, 'M0-4V8'),
          line('#5f8a58', 2, 'M0 8q-9 10-10 22M0 8q-4 12-4 25M0 8q3 12 3 25M0 8q8 10 9 21'),
          fill('#c08fd0', dot(-10, 31, 3) + dot(-4, 35, 3) + dot(3, 35, 3) + dot(9, 30, 3)),
          fill('#a5754a', 'M-3 6h6v4h-6z'),
        ),
        // The table, with what you need.
        put(150, 152, 1.55, table(150)),
        put(74, 112, 1, [
          glow('#ffc977', 0, -13, 26, 0.7),
          fill('#c9b48a', 'M-4 0h8l-1.500-2h-5z'),
          fade('#fff4d8', '#d9bf90', 'M-1.800-2v-9h3.600v9z'),
          fill('#ff9d3f', 'M0-18c3 4 2.600 7 0 7s-3-3 0-7z'),
        ]),
        put(
          150,
          112,
          1,
          line('#2b3038', 2.4, 'M-19-24Q0-52 19-24', 0.9),
          fade('#4d5664', '#1c2129', 'M-22-24C-28-6-16 0 0 0S28-6 22-24z'),
          fill('#0c1016', oval(0, -24, 23, 5)),
          line('#7f8a9a', 1.3, 'M-23-24a23 5 0 0 1 46 0', 0.8),
          fill('#fff', 'M-19-18c-2 8 1 12 5 14-2-5-3-9-2-14z', 0.25),
        ),
        put(
          208,
          112,
          1,
          fade('#c9c2b8', '#7d766f', 'M-12-12H12C12-4 7 0 0 0S-12-4-12-12z'),
          fill('#4f4a48', oval(0, -12, 12, 3)),
          line('#e6dfd2', 3.4, 'M4-13L14-27'),
        ),
        put(244, 112, 0.9, leafBowl()),
      ],
      { x: 188, y: 92, size: 12 },
    ),

  // Pegs with almost nothing on them.
  clothes: () =>
    paint(
      [
        room(250),
        glow('#ffc977', 130, 60, 150, 0.45, 80),
        fade('#8f6242', '#5a3a28', 'M58 34h132v8H58z'),
        fill('#ffe2b0', 'M58 34h132v1.200H58z', 0.5),
        [70, 96, 122, 148, 174].map((x) => [
          line('#33211a', 3, `M${x} 39v5q0 3 4 2`),
          fill('#d9a860', dot(x + 4.5, 45, 2)),
        ]),
        // The old robe, and a scarf that somebody left.
        fill('#000', 'M56 48q14-6 30 2l5 66q-20 5-40 0z', 0.28),
        fade('#93a2b8', '#4a566c', 'M62 48q10-7 20 0l8 13-5 4 4 46q-17 5-34 0l4-46-5-4z'),
        fill('#2b3548', 'M64 47q8 9 16 0l-3 9q-5 4-10 0z', 0.8),
        line('#3a465c', 1, 'M72 58v53M63 64l-2 46M81 64l3 46', 0.5),
        fill('#c9b48a', 'M60 78h24.600v3H60z'),
        fade('#c9574a', '#7d3038', 'M123 45q4-3 7 0l3 38-6 1-1-26-2 32-6-.6z'),
        line('#7d3038', 0.9, 'M119 89.500v4M122 90v4M128 84v4M131.500 83.500v4'),
        // A mirror with nobody in it yet.
        fill('#000', oval(218, 141, 20, 3), 0.35),
        line('#5a3a28', 3, 'M206 140l4-20M230 140l-4-20'),
        fade('#d9a860', '#8a5b38', oval(218, 86, 19, 38)),
        fade('#a9c4e6', '#3f5a80', oval(218, 86, 15.5, 34)),
        fill('#fff', 'M209 70q4-14 12-16l3 1q-10 8-13 24zM206 86l2-3 1 12-2 1z', 0.4),
        // The chest, open and empty, and the boots.
        fill('#000', oval(130, 145, 36, 4), 0.35),
        fade('#6d4830', '#3e281d', 'M100 116l5-17h50l5 17z'),
        fill('#1a1013', 'M103 121l3-8h48l3 8z'),
        fade('#9a6a44', '#5a3826', 'M100 119h60v26h-60z'),
        fill('#d9a860', 'M100 119h60v3h-60zM108 119h4v26h-4zM148 119h4v26h-4zM126 119h8v8h-8z'),
        fill('#fff', 'M100 119h60v1h-60z', 0.4),
        put(
          74,
          146,
          1,
          fill('#000', oval(2, 0, 16, 2.5), 0.35),
          fade('#7d5236', '#3e261b', 'M-9-20h9v12q9 1 9 8H-9zM5-18h9v11q8 1 8 7H12V-4Q5-6 5-8z'),
          fill('#c9a878', 'M-10-21H1v3h-11zM4-19h11v3H4z'),
        ),
      ],
      { x: 184, y: 62, size: 13 },
    ),
};

/** A small bowl of leaves beside the pot. */
function leafBowl(): Strokes {
  return [
    fill('#5f8a58', dot(-6, -9, 4) + dot(0, -11, 5) + dot(6, -9, 4)),
    fill('#8fb878', dot(-5, -11, 2) + dot(2, -13, 2.5), 0.7),
    fade('#b5764a', '#6d4028', 'M-12-8H12C11-2 6 0 0 0S-11-2-12-8z'),
    fill('#ffe2b0', 'M-12-8H12v1H-12z', 0.5),
  ];
}
