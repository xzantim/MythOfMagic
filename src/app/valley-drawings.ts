import type { SeatId } from './divinity.data';
import { SEAT_DRAWINGS } from './lodge-drawings.data';
import { dot, dots } from './night-scene';
import { DecorationId } from './valley.data';

/*
 * The words and drawings for everything that the player can put in their valley. The grid is the one
 * of night-scene.ts. The buildings stand between 0 and 100, and below them is the meadow with the
 * road. A phone shows about 12 to 308 from the left, so everything is in there.
 */

type Painted = [string, string];

/** Where a decoration goes: behind the towers, between the towers and the mines, or in the meadow. */
export type Place = 'behind' | 'towers' | 'meadow';

export interface ValleyDrawing {
  name: string;
  text: string;
  place: Place;
  strokes: Painted[];
  /** What glows, on top of the rest. */
  light?: string;
  /** The part of the picture that the card shows: left, top, width and height. */
  box: string;
}

/** How much ground there is below the buildings, once something stands there. */
export const MEADOW = 56;
const ROAD = 136;

const WOOD = '#6b4a2f';
const DARK_WOOD = '#3f2b1d';
const STONE = '#77818a';
const DARK_STONE = '#4a545e';
const WATER = '#39647f';
const LANTERN_LIGHT = '#ffe9b0';

/** A pool of light on the ground. NightScene has the gradient. */
const pool = (x: number, y: number, r: number): Painted => [
  'url(#night-pool)',
  `M${x - r} ${y}a${r} ${r / 4} 0 1 0 ${r * 2} 0 ${r} ${r / 4} 0 1 0-${r * 2} 0z`,
];

/** The nine lamps, each leaning a little. */
const LAMPS = Array.from({ length: 9 }, (_, index) => ({
  x: 22 + index * 34.5,
  lean: [1, -1.5, 0.5, 2, -1, 1.5, -0.5, 1, -2][index],
}));

const SHEEP: [number, number, 1 | -1][] = [
  [116, 150, 1],
  [131, 147, -1],
  [139, 153, 1],
  [152, 149, -1],
];

/** The arms of the signpost, from the top down. */
const ARMS = Array.from({ length: 15 }, (_, row) => row);
const arm = (x: number, y: number, long: number): string =>
  `M${x} ${y}h${long}l1.6 .9-1.6 .9h-${long}z`;

/** The stones of the ring: how far from the left, the foot and the height. */
const RING: [number, number, number][] = [
  [101, 112.6, 11],
  [113, 111.6, 13],
  [125, 112.6, 10],
  [92, 116.6, 12],
  [134, 116.6, 11],
  [94, 122, 9],
  [131, 122, 10],
  [105, 125.4, 11],
  [120, 125.4, 8],
];

/** The stars of the wisp in the book, and the lines between them. */
const STARS: [number, number][] = [
  [89, 13],
  [97, 10],
  [105, 12.5],
  [113, 10],
  [120, 12.5],
  [105, 18],
  [101, 6],
  [105, 2.6],
  [109, 6],
];

/** Where the string of lanterns hangs from, between the towers. */
const STRING: [number, number][] = [
  [86, 44],
  [123, 46],
  [160, 42],
  [197, 46],
  [234, 44],
];
const LANTERNS = STRING.slice(1).flatMap(([right, y], index) => {
  const [left, from] = STRING[index];
  return [0.2, 0.4, 0.6, 0.8].map((part) => ({
    x: left + (right - left) * part,
    // The string hangs down in the middle, as a curve with its lowest point 5 below the ends.
    y: from + (y - from) * part + 20 * part * (1 - part) + 2.5,
  }));
});

/** The river comes down from the hills on the right, under the road and out at the front. */
export const RIVER: Painted[] = [
  [
    WATER,
    'M262 101q8 0 14 0-4 12-18 20-14 8-16 18 0 10-10 18h-24q14-10 15-20 1-14 18-22 16-6 21-14z',
  ],
  [
    '#8fb8c8',
    'M266 105l5 .4-1 1-5-.4zM250 117l7-2-1 1.4-6 1.6zM229 132l6-.6-.6 1.2-6 .6zM222 148l8-.6-1 1.4-8 .6z',
  ],
];

/**
 * Where the tree in the gateway stands: far away on the hill, and how large it is. The young one is
 * between two towers, and the great one is behind them all.
 */
export const YOUNG_TREE: [number, number, number] = [215, 61, 1.1];
export const GREAT_TREE: [number, number, number] = [141.5, 66, 1.12];
/** How much more sky the great tree needs. */
export const GREAT_TREE_SKY = 66;

/** People on the road, with lanterns, who have come to see the great tree and to tell its story. */
const VISITORS: [number, number, string][] = [
  [246, 133, '#8a5f6a'],
  [254, 134, '#5f7a8a'],
  [73, 133, '#7a6a4a'],
  [294, 134, '#6a5f8a'],
  [301, 133, '#5a7a5f'],
];
export const visitors = (): Painted[] =>
  VISITORS.flatMap(([x, y, coat]): Painted[] => [
    pool(x + 3, y, 9),
    [coat, `M${x - 2.6} ${y}q.4-8 2.600-8t2.600 8z`],
    ['#d8b08e', dot(x, y - 9, 1.6)],
    [LANTERN_LIGHT, dot(x + 3.6, y - 5, 1.2)],
  ]);

/** Firs at the edge of the meadow, where a wide screen shows more of it. */
const FIRS = Array.from({ length: 40 }, (_, index) => {
  const x = index < 20 ? -14 - index * 19 : 336 + (index - 20) * 19;
  const foot = 112 + ((index * 7) % 13);
  const height = index % 5 > 2 ? 0 : 15 + ((index * 5) % 9);
  return height
    ? `M${x} ${foot - height}l${height * 0.22} ${height * 0.5}h-1.4l${height * 0.12} ${height * 0.5}h-${height * 0.68 - 2.8}l${height * 0.12}-${height * 0.5}h-1.4z`
    : '';
}).join('');

/** The meadow and the road, which are there as soon as something stands in them. */
export const GROUND: Painted[] = [
  ['color-mix(in srgb, var(--sky) 13%, #14241d)', 'M-400 104q200-6 420-3t380-2 320 3v60H-400z'],
  ['color-mix(in srgb, var(--sky) 16%, #0f1f1c)', FIRS],
  ['color-mix(in srgb, var(--sky) 9%, #101d1a)', 'M-400 146q240-8 500-3t620-2v20H-400z'],
  [
    'color-mix(in srgb, var(--sky) 26%, #3a3a35)',
    'M-400 133q180 6 360-1t330 2 430-3v6q-200 6-430 4t-330-2-360 2z',
  ],
  [
    'color-mix(in srgb, var(--sky) 30%, #55524a)',
    'M-400 133.6q180 6 360-1t330 2 430-3v1.4q-200 5-430 3t-330-2-360 1.4z',
  ],
];

/** How much ground there is with the row of shrines in front of the meadow. */
export const FRONT = 84;
export const FRONT_ROW: Painted[] = [
  ['color-mix(in srgb, var(--sky) 9%, #101d1a)', 'M-400 158h1120v40H-400z'],
  ['color-mix(in srgb, var(--sky) 7%, #0c1715)', 'M-400 172q200-6 420-3t380-2 320 3v28H-400z'],
];
/** The river on its way through that ground. */
export const FRONT_RIVER: Painted = [WATER, 'M208 156.500h24q-4 16-14 28h-32q18-12 22-28z'];

/** How far from the left each shrine is. They leave room for the river. */
export const SHRINES: Record<SeatId, number> = {
  breath: 148,
  shadow: 118,
  names: 238,
  hearth: 88,
  weather: 268,
  bones: 58,
  doors: 298,
  sleep: 28,
  name: 174,
};
/** A small stone shrine with a roof, and a light in the colour of its god. */
export function shrine(seat: SeatId): Painted[] {
  const x = SHRINES[seat];
  const y = 178;
  const { tint } = SEAT_DRAWINGS[seat];
  return [
    [`color-mix(in srgb, ${tint} 16%, transparent)`, dot(x, y - 10, 15)],
    [`color-mix(in srgb, ${tint} 22%, transparent)`, dot(x, y - 10, 10)],
    ['#00000059', `M${x - 10} ${y - 1}h20l-3 3h-15z`],
    [DARK_STONE, `M${x - 8} ${y - 3}h16v3h-16z`],
    [STONE, `M${x - 6} ${y - 17}h12v14h-12z`],
    [DARK_STONE, `M${x + 2.5} ${y - 17}h3.5v14h-3.5z`],
    ['#101820', `M${x - 4} ${y - 5}v-7a4 4 0 0 1 8 0v7z`],
    [
      tint,
      `M${x} ${y - 14}q4 4.500 2.500 8-1 1.500-2.500 1.500t-2.500-1.500q-1.500-3.500 2.500-8z`,
    ],
    [
      '#fff6dc',
      `M${x} ${y - 10}q2 2.500 1.200 4.200-.5.8-1.200.8t-1.200-.8q-.8-1.700 1.200-4.200z`,
    ],
    [`color-mix(in srgb, ${tint} 45%, #2a2f3a)`, `M${x - 9} ${y - 16}l9-8 9 8z`],
    [`color-mix(in srgb, ${tint} 75%, #2a2f3a)`, `M${x - 9} ${y - 16}l9-8v2l-6.800 6z`],
  ];
}

export const VALLEY_DRAWINGS: Record<DecorationId, ValleyDrawing> = {
  bench: {
    name: 'Hester’s bench',
    text: 'It’s warm, even in the frost. You see to that yourself.',
    place: 'meadow',
    strokes: [
      ['#00000059', 'M174 153h30l-3 2.4h-25z'],
      [DARK_WOOD, 'M177 146h2v8h-2zM198 146h2v8h-2z'],
      ['#9a6b40', 'M175 144h27v2.4h-27z'],
      ['#b07c4c', 'M176 136h25v2h-25zM176 139.6h25v2h-25z'],
      [DARK_WOOD, 'M177.4 135h1.6v10h-1.6zM198 135h1.6v10H198z'],
      // Her tray, with the tea on it.
      ['#c9d3d6', 'M180 142.8h8v1.2h-8z'],
      ['#7fb0a0', 'M182 139.6h4v3.2h-4zM186 140.4h1.4v1.6H186z'],
    ],
    box: '170 128 36 28',
  },
  lamps: {
    name: 'Nine lamps along the road',
    text: 'They all lean a little, and so does the lamplighter by now.',
    place: 'meadow',
    strokes: [
      ...LAMPS.map(({ x }): Painted => pool(x, ROAD - 1, 15)),
      [
        '#1c2830',
        LAMPS.map(
          ({ x, lean }) =>
            `M${x - 0.8} ${ROAD - 3}l${lean}-18h1.6l${-lean} 18zM${x - 2} ${ROAD - 3}h4v1.4h-4z` +
            `M${x + lean - 3} ${ROAD - 27}l3-3 3 3zM${x + lean - 2} ${ROAD - 21.4}h4v1.4h-4z`,
        ).join(''),
      ],
    ],
    light: LAMPS.map(({ x, lean }) => `M${x + lean - 2} ${ROAD - 27}h4l-.6 5.6h-2.8z`).join(''),
    box: '44 104 34 38',
  },
  cat: {
    name: 'Somebody’s cat',
    text: 'It isn’t yours, and nobody knows whose it is. It likes to sit where you can see it.',
    place: 'meadow',
    strokes: [
      ['#00000059', 'M207 153h15l-2 2h-11z'],
      [
        '#d98f45',
        'M209 154q-2-9 4-10.6 7-1 7 10.6zM219 152.6q5 1 5-4 0-2 1.4-2 1.4 0 1.2 2-.6 7-7.6 6z',
      ],
      ['#d98f45', `${dot(212.6, 142, 3.4)}M209.4 141l.2-4.6 3 2zM215.8 141l-.2-4.6-3 2z`],
      ['#a5602a', 'M213.6 146l5 .8v1l-5-.6zM214 149l5.4.6v1l-5.4-.4z'],
      ['#f3e2c4', 'M210 154q-.6-5 1.6-6.4 2.4 1.4 1.6 6.4z'],
      ['#1c2830', dots(0.55, [211.2, 141.8], [214, 141.8])],
    ],
    box: '201 130 32 26',
  },
  hives: {
    name: 'Nan Aldery’s hives',
    text: 'Marge has told the bees who you are. They took it better than most people did.',
    place: 'meadow',
    strokes: [
      ['#00000059', 'M24 153.4h42l-4 2.4H27z'],
      [DARK_WOOD, 'M27 151h36v2h-36zM29 153h2v2.4h-2zM59 153h2v2.4h-2z'],
      ...[33, 45, 57].flatMap((x): Painted[] => [
        ['#d9ae5c', `M${x - 5} 151q-1.4-13 5-14 6.4 1 5 14z`],
        [
          '#a87c36',
          `M${x - 4.6} 142h9.2v.9h-9.2zM${x - 5} 145.4h10v.9h-10zM${x - 5.1} 148.6h10.2v.9H${x - 5.1}z`,
        ],
        ['#3f2b1d', `M${x - 1.4} 151q0-2.8 1.4-2.8t1.4 2.8z`],
      ]),
      ['#ffdf95', dots(0.6, [39, 137], [50, 133.6], [28, 140], [62, 138], [44, 131.6])],
    ],
    box: '22 126 44 32',
  },
  scarecrow: {
    name: 'A scarecrow in your old robe',
    text: 'It has your first robe on. People have started to ask it for advice, and some of it’s good.',
    place: 'meadow',
    strokes: [
      ['#00000059', 'M80 153h20l-3 2.2H83z'],
      [WOOD, 'M89.2 134h1.6v20h-1.6zM78 134.4h24v1.4H78z'],
      ['#5a72a8', 'M85 132h10l7 1.4v4l-6-.6 2.6 13.2H81.4L84 136.8l-6 .6v-4z'],
      ['#3d4f7c', 'M91 132h4l7 1.4v4l-6-.6 2.6 13.2h-5z'],
      ['#e0bd6f', `${dot(90, 128, 3.6)}M76.4 133l3 1.2-3 1.4zM103.6 133l-3 1.2 3 1.4z`],
      ['#4a5f94', 'M83.4 126.4h13.2l-2-1.6-2.4-7-4 6.4z'],
      ['#1c2830', dots(0.6, [88.6, 128], [91.6, 128])],
      // A crow, which isn't scared.
      ['#10181f', 'M97 134q.4-4 3.4-4.4 1-1.6 2.4-.6l1.6.8-1.6.4q0 3-2.4 3.8z'],
    ],
    box: '72 114 36 42',
  },
  kite: {
    name: 'Linnet’s kite',
    text: 'She let go of the string in the spring. You haven’t liked to let it down.',
    place: 'behind',
    strokes: [
      ['#c7d0d8', 'M143.6 31q3 6 1 10t2 9l-.5.2q-3.6-5-1.8-9.2 1.6-4-1.4-9.8z'],
      ['#e8a33f', 'M136 12l9 8-1 11-11-9z'],
      ['#c9553f', 'M136 12l9 8-1 11z'],
      ['#6fb3a8', 'M144 36l-3-1.4v3zM144.6 36l3-1.4v3zM145 43l-3-1.4v3zM145.6 43l3-1.4v3z'],
    ],
    box: '122 8 36 42',
  },
  signpost: {
    name: 'A signpost with thirty arms',
    text: 'Every arm says “Home”, and they all point at the rangers’ hut.',
    place: 'meadow',
    strokes: [
      ['#00000059', 'M61 131.4h12l-2 1.8h-8z'],
      [DARK_WOOD, 'M65.8 86h2.4v46.4h-2.4z'],
      // Fifteen arms on the back of the post and fifteen on the front, which all point the same way.
      ['#7d5733', ARMS.map((row) => arm(66.4, 88.4 + row * 2.6, 13 + (row % 3))).join('')],
      ['#b98a57', ARMS.map((row) => arm(63 - (row % 2), 87 + row * 2.6, 11 + (row % 4))).join('')],
    ],
    box: '50 84 42 50',
  },
  tree: {
    name: 'An old apple tree',
    text: 'You planted it last week, and it has been here for two hundred years. You try not to think about it.',
    place: 'meadow',
    strokes: [
      ['#00000059', 'M24 126.4h28l-5 2.4H29z'],
      [WOOD, 'M35 128q2.6-8 1-15h4.6q-1 8 2.4 15z'],
      ['#2f5a3f', `${dot(29, 110, 8)}${dot(47, 110, 8)}${dot(38, 104, 10)}${dot(38, 111, 7.5)}`],
      ['#467a51', dots(5.4, [30, 106.6], [38, 99.6], [45, 106])],
      [
        '#d8523f',
        dots(
          1.3,
          [27, 112],
          [34, 108],
          [41, 112],
          [48, 109],
          [38, 101],
          [31, 103],
          [45, 102],
          [44, 116],
        ),
      ],
      ['#d8523f', dots(1.1, [30, 127], [49, 127.4])],
    ],
    box: '14 92 48 38',
  },
  sheep: {
    name: 'Four sheep',
    text: 'You made these sheep yourself. Linnet says the legs are nearly right.',
    place: 'meadow',
    strokes: [
      ['#00000059', SHEEP.map(([x, y]) => `M${x - 6} ${y + 3}h12l-2 1.6h-8z`).join('')],
      [
        '#69717c',
        SHEEP.map(
          ([x, y, way]) =>
            `M${x - 4} ${y}h1.2v4h-1.2zM${x - 1.4} ${y}h1.2v4h-1.2zM${x + 1.6} ${y}h1.2v4h-1.2zM${x + 3.6} ${y}h1.2v4h-1.2z` +
            dot(x + way * 6.4, y - 3, 1.9),
        ).join(''),
      ],
      [
        '#d5d9d6',
        SHEEP.map(([x, y]) =>
          dots(2.7, [x - 3.4, y - 2], [x, y - 3.4], [x + 3.4, y - 2], [x, y - 0.8]),
        ).join(''),
      ],
      ['#eef0ea', SHEEP.map(([x, y]) => dots(1.5, [x - 3, y - 3.4], [x + 0.6, y - 4.8])).join('')],
    ],
    box: '106 134 56 26',
  },
  lanterns: {
    name: 'Lanterns between the towers',
    text: 'They went up for a wedding on Mill Row. Nobody has the heart to take them down.',
    place: 'towers',
    strokes: [
      [
        '#2a2230',
        STRING.slice(1)
          .map(([x, y], index) => {
            const [left, from] = STRING[index];
            const middle = (left + x) / 2;
            return `M${left} ${from}Q${middle} ${(from + y) / 2 + 10} ${x} ${y}v.8Q${middle} ${(from + y) / 2 + 10.8} ${left} ${from + 0.8}z`;
          })
          .join(''),
      ],
      [
        '#d8654a',
        LANTERNS.filter((_, index) => index % 3 === 0)
          .map(({ x, y }) => dot(x, y, 2.3))
          .join(''),
      ],
      [
        '#e2b04a',
        LANTERNS.filter((_, index) => index % 3 === 1)
          .map(({ x, y }) => dot(x, y, 2.3))
          .join(''),
      ],
      [
        '#6fb39a',
        LANTERNS.filter((_, index) => index % 3 === 2)
          .map(({ x, y }) => dot(x, y, 2.3))
          .join(''),
      ],
    ],
    light: LANTERNS.map(({ x, y }) => dot(x, y, 1.1)).join(''),
    box: '122 34 40 26',
  },
  bridge: {
    name: 'Osric’s fifth bridge',
    text: 'The other four fell down at night. He put a marble in the middle of this one to see if it’s level, and the marble hasn’t moved.',
    place: 'meadow',
    strokes: [
      ['#00000059', 'M212 142h44l-4 3h-36z'],
      [DARK_STONE, 'M208 143q4-12 26-13 22 1 26 13h-9q-3-8-17-8t-17 8z'],
      [STONE, 'M206 139q6-11 28-11.6 22 .6 28 11.6v-4q-6-11.4-28-12-22 .6-28 12z'],
      ['#949ea5', 'M206 135q6-11.4 28-12 22 .6 28 12v-1.4q-6-11.4-28-12-22 .6-28 12z'],
      ['#8fd0e8', dot(234, 121, 1.3)],
    ],
    box: '202 112 64 40',
  },
  dusk: {
    name: 'A violet dusk',
    text: 'It used to come once a year and be gone by supper. You’ve asked it to stay.',
    place: 'behind',
    strokes: [],
    box: '',
  },
  mill: {
    name: 'The old mill',
    text: 'It grinds for forty households again. The ram that lived in the ruins has had to move out.',
    place: 'meadow',
    strokes: [
      ['#00000059', 'M272 127h34l-3 3h-28z'],
      [STONE, 'M276 106h26v22h-26z'],
      [DARK_STONE, 'M294 106h8v22h-8zM278 111h5v1.4h-5zM285 118h5v1.4h-5zM279 122h5v1.4h-5z'],
      ['#8a4b3a', 'M272 107l6-12h22l6 12z'],
      ['#6b3429', 'M294 95h6l6 12h-9z'],
      ['#ffdf95', 'M286 109h4v5h-4z'],
      [DARK_WOOD, 'M287 128v-8q3-3 6 0v8z'],
      // The wheel, in the river.
      [WOOD, `${dot(272, 119, 9.4)}M263.8 119a8.2 8.2 0 0 1 16.4 0 8.2 8.2 0 0 1-16.4 0z`],
      [
        '#8d6340',
        'M271.3 110h1.4v18h-1.4zM263 118.3h18v1.4h-18zM265.1 113l1-1 12.8 12.8-1 1zM277.9 112l1 1-12.8 12.8-1-1z',
      ],
      ['#8fb8c8', 'M262 127.4h20l-3 1.6h-14z'],
    ],
    box: '256 92 54 40',
  },
  dawn: {
    name: 'The hour before morning',
    text: 'The birds were annoyed at first. Now they sleep in.',
    place: 'behind',
    strokes: [],
    box: '',
  },
  stones: {
    name: 'A ring of stones',
    text: 'There are nine of them, one for each circle of the Waking. The runes on them glow after dark.',
    place: 'meadow',
    strokes: [
      pool(112, 121, 24),
      ['#00000059', 'M88 118q24-7 48 0t-8 8-32 0-8-8z'],
      [
        DARK_STONE,
        RING.map(
          ([x, y, height]) =>
            `M${x - 3.8} ${y}l.8-${height - 2} 2.4-2 3 1.4 1.8 ${height - 0.4}q-4 1.4-8 1z`,
        ).join(''),
      ],
      [
        '#87929a',
        RING.map(
          ([x, y, height]) => `M${x - 3.8} ${y}l.8-${height - 2} 2.4-2 .4 ${height + 0.6}z`,
        ).join(''),
      ],
      // A rune on each, which is a little brighter than it ought to be.
      [
        '#9ff0dc',
        RING.map(([x, y, height]) => {
          const top = y - height + 3;
          return `M${x + 0.6} ${top}h.7v4.4h-.7zM${x + 1} ${top}l1.8 1.3-1.8 1.4v-.9l.7-.5-.7-.5z`;
        }).join(''),
      ],
    ],
    box: '86 95 54 34',
  },
  dome: {
    name: 'An observatory',
    text: 'The whole roof turns. So far it has mostly been used to see whether the inn’s open.',
    place: 'behind',
    strokes: [
      ['color-mix(in srgb, var(--sky) 42%, #232338)', 'M257 66q12-20 32-25 26 4 44 25z'],
      ['color-mix(in srgb, var(--sky) 25%, #8f9aa3)', 'M277 34h26v10h-26z'],
      ['color-mix(in srgb, var(--sky) 20%, #5a6570)', 'M295 34h8v10h-8zM275 33h30v2h-30z'],
      ['color-mix(in srgb, var(--sky) 20%, #b8c4c9)', 'M277 33a13 13 0 0 1 26 0z'],
      [
        'color-mix(in srgb, var(--sky) 20%, #7f8c95)',
        'M292 20.2A13 13 0 0 1 303 33h-8q1-7-3-12.8z',
      ],
      ['#141c28', 'M283 22.4l3.6-2.2q3.6 5.6 3.4 12.8h-5q.2-6-2-10.6z'],
      ['#c9a45a', 'M280 14.6l2.4-1.4 6.6 14-3 1.4z'],
    ],
    light: 'M281 37h3v4h-3zM288 37h3v4h-3z',
    box: '265 8 50 40',
  },
  aurora: {
    name: 'Green lights in the north',
    text: 'You do these by hand, on evenings when there isn’t much on.',
    place: 'behind',
    strokes: [
      [
        '#7dffc42e',
        'M-400 10q160 24 300 6t220 8 200-10 200 8 200-8v24q-90 14-200 6t-200-6-200 12-220-10-300 8z',
      ],
      ['#a8ffd833', 'M-60 20q60-12 110-3t90 0 80-6 110 8q-50 16-110 10t-80 4-100-4-100 3z'],
    ],
    box: '',
  },
  stars: {
    name: 'A new constellation',
    text: 'It’s a wisp, asleep in a book. The astronomers have asked you to tell them next time.',
    place: 'behind',
    strokes: [
      [
        '#dfe9ff70',
        'M89 12.8l8-3 8 2.5 8-2.5 7 2.5v.5l-7-2.5-8 2.5-8-2.5-8 3zM88.8 13h.5l1 4.5 6.7-2.5 8 2.7 8-2.7 6.2 2.2.6-4.7h.5l-.7 5.4-6.6-2.4-8 2.8-8-2.8-7.1 2.6zM101 6l4-3.6L109 6l-4 6.4zM101.6 6l3.4 5.4 3.4-5.4-3.4-2.9z',
      ],
      [
        '#f3f7ff',
        STARS.map(
          ([x, y]) => `M${x} ${y - 1.9}l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z`,
        ).join(''),
      ],
    ],
    box: '85 -4 39 28',
  },
};
