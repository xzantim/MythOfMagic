import { dot } from './night-scene';
import { Painting } from './painting';
import {
  LOOKS,
  Strokes,
  bottle,
  candle,
  cloud,
  fade,
  fill,
  flat,
  glow,
  hills,
  house,
  lantern,
  line,
  maker,
  openBook,
  oval,
  person,
  put,
  room,
  sky,
  smallBook,
  table,
  tilt,
  tree,
} from './painting-props';

/*
 * The second ending: the page behind the last one in the collection book. The player can turn to it
 * once every other page is full.
 */

/** The words, one part at a time. */
export const LAST_PAGE: string[] = [
  'Your collection book is full. You’ve been through it twice to make sure, and there isn’t a gap left on any page. You’ve found everything that there is to find in the valleys.',
  'Then you notice one more page, behind the last. It’s blank. You hold it up to the lamp to look for knife marks, as you’ve learned to do, and there aren’t any. Nothing has been scraped out here. Nobody has ever written on it.',
  '“You could leave it empty,” says Arden, who is reading over your shoulder, just as they did on the night you met. “You don’t have to fill in everything.”',
  '“It isn’t meant for you two at all,” says Linnet. She’s looking for her glasses, which are on top of her head. “You’ve had your story. Let somebody else have a go.”',
  'She’s right. You cut the page out of the book and sew it into a new cover, together with a good many other blank ones. You don’t write a ritual in this one. It won’t follow anybody home, and nobody will have to save the world with it. It’s an ordinary book, for writing in.',
  'Your oldest wisp comes over to see what you’re making. It’s the one that was asleep in your own book, and tugged at your sleeve on the first morning. It creeps in between the two pages in the middle, just to see if it still fits. Then it climbs out again and goes back to its place on the shelf, because it lives here now.',
  'The crate that you found your book in is still under the stairs, with a few old almanacs in it. You put the new book on top, where people can see it. Then you carry the crate down to the market, and leave it under a table at the end of the second-hand stall.',
  'You wait all morning. You help a man to choose a marrow. Then somebody stops at the crate and picks up the new book. “There’s nothing in it,” they say, turning the pages.',
  '“Not yet,” you say. They think about it, and buy it for the price of an almanac. That evening they write a shopping list on the first page. Under that they write “Once there was”, and stop to think. You don’t look to see how it goes on. It’s their story.',
];
/** The first part that happens at the market, counted from 0. */
export const MARKET_PART = 6;

const paint = (things: Strokes[], ...lights: Painting['lights'] & {}): Painting => ({
  strokes: flat(things),
  lights,
});

/** Linnet as an old woman. */
const OLD_LINNET = { ...LOOKS.child, hair: '#e6e0da', style: 'bun' as const, long: true };

/** A shelf with some of what the player has found. */
const shelf = (y: number, ...things: Strokes[]): Strokes[] => [
  fill('#000', `M64 ${y + 4}h122v3H64z`, 0.3),
  things,
  fade('#a8733f', '#6b4524', `M60 ${y}h130v4.5H60z`),
  fill('#ffe2b0', `M60 ${y}h130v1H60z`, 0.5),
];
const jar = (colour: string): Strokes[] => [
  fill('#dfeaf2', 'M-5 0v-11q0-2 2-2h6q2 0 2 2V0z', 0.35),
  fill(colour, 'M-4-.6v-7h8v7z', 0.9),
  fill('#b98a58', 'M-4-15h8v2.4h-8z'),
];
const book = (colour: string, height: number): Strokes => [
  fill(colour, `M-2.4 0v-${height}h4.8V0z`),
  fill('#ffe9b8', `M-2.4-${height - 2.5}h4.8v1h-4.8zM-2.4-3.5h4.8v1h-4.8z`, 0.6),
];

/** Late at night, with everything on its shelf and the book open on the table. */
export const SHELF_PAINTING: Painting = paint(
  [
    room(262),
    shelf(
      36,
      [
        ['#8a3f45', 17],
        ['#3f6f78', 15],
        ['#a8773a', 18],
        ['#55508a', 14],
      ].map(([colour, height], n) => put(70 + n * 5.4, 36, 1, book(colour as string, +height))),
      put(100, 36, 1, jar('#8fbf6a')),
      put(114, 36, 1, jar('#d98fb0')),
      // A comb with a red hair in it, and a crown.
      put(
        133,
        36,
        1,
        fill(
          '#d9c9a0',
          'M-8-8h16v3H-8zM-8-5h1.4v5H-8zM-5-5h1.4v5H-5zM-2-5h1.4v5H-2zM1-5h1.4v5H1zM4-5h1.4v5H4zM6.6-5H8v5H6.600z',
        ),
        line('#c9574a', 0.6, 'M-6-7q5-6 9-1t7 6'),
      ),
      put(
        154,
        36,
        1,
        fade('#ffdf95', '#c98f2b', 'M-8 0v-9l4 4 4-7 4 7 4-4v9z'),
        fill('#c9574a', dot(0, -3, 1.4)),
      ),
      put(176, 36, 1, bottle('#7ab0d8'), put(9, 0, 0.8, bottle('#d9a04a'))),
    ),
    shelf(
      64,
      put(74, 64, 0.8, lantern()),
      put(
        92,
        64,
        1,
        fade('#cf7a4b', '#8f4a2c', 'M-4-13h8l-1.5 3q6 4 3.5 10h-12q-2.5-6 3.5-10z'),
        line('#4a2418', 0.8, 'M-5-5h10'),
      ),
      // An egg in a nest, and a seed packet.
      put(
        114,
        64,
        1,
        fade('#cfe6dc', '#6fa595', oval(0, -7, 5, 6.5)),
        line('#a8733f', 1.4, 'M-9-3q9 5 18 0M-8-1.500q8 4 16 0'),
      ),
      put(
        134,
        64,
        1,
        fill('#e6d5a8', 'M-5 0v-13H5V0z'),
        fill('#5f9058', 'M0-2v-5q-4 0-4-4 4 0 4 4 0-4 4-4 0 4-4 4z'),
      ),
      put(
        155,
        64,
        1,
        fade('#b4c2cd', '#4c5b6b', 'M-8 0q-1-12 4-15 6-3 9 3 3 6 2 12z'),
        line('#ffd98a', 1, 'M-3-4v-6l4 3-4 1M4-3v-6'),
      ),
      put(
        177,
        64,
        1,
        fill('#ecdcb4', 'M-8-4h16v4H-8z'),
        fill('#bfa673', dot(-8, -2, 2) + dot(8, -2, 2)),
        fill('#c9574a', 'M-1.5-4h3v4h-3z'),
      ),
    ),
    glow('#ffc977', 126, 96, 120, 0.55, 60),
    put(128, 146, 1.5, table(104)),
    put(122, 104, 0.52, openBook()),
    put(166, 107, 0.95, candle()),
    put(56, 152, 1.5, maker({ arms: 'out', shine: 0.75 })),
    put(212, 153, 1.4, person(LOOKS.firstMaker, { arm: 'M-4-26q-6 1-8-4' })),
    put(199.5, 111, 0.6, fade('#7f9cd0', '#46536a', 'M-6-9H6c0 6-2 9-4 9h-4c-2 0-4-3-4-9z')),
    put(266, 154, 1.3, person(OLD_LINNET, { arm: 'M-4-26q-8 2-11-2' })),
    // A pencil behind each ear.
    put(
      266,
      107,
      1,
      tilt(-24, fill('#f0b84a', 'M-8-7h1.800V4H-8z')),
      tilt(24, fill('#f0b84a', 'M6.2-7H8V4H6.200z')),
    ),
    // Her glasses, on top of her head.
    put(
      266,
      101,
      1,
      fill('#dfeaf2', dot(-3.4, 0, 2.4) + dot(3.4, 0, 2.4), 0.8),
      line('#3a4a63', 0.9, `${dot(-3.4, 0, 2.4)}${dot(3.4, 0, 2.4)}M-1-.6q1-.8 2 0`),
    ),
  ],
  { x: 122, y: 84, size: 20 },
);

/** A slow morning at the market, and a crate under a table. */
export const MARKET_PAINTING: Painting = paint(
  [
    sky('#7fb0dc', '#fbe3b8'),
    glow('#fff3cf', 74, 48, 150, 0.95, 90),
    fill('#fffbe6', dot(74, 44, 10)),
    cloud(190, 26, 1.1, '#fff', 0.75),
    cloud(282, 40, 0.8, '#fff', 0.6),
    hills(76, 9, 4, '#a9b7a4', '#c9c8a4'),
    hills(88, 6, 2, '#8fae7c', '#b0bf8a'),
    put(28, 106, 1.3, house('#ecd2a4', '#b5604a', '#8a6a4c')),
    put(150, 100, 0.85, house('#e0c094', '#9a5f4a', '#8a6a4c')),
    put(118, 100, 0.65, tree('#5a9058', '#a4c878')),
    put(306, 108, 1.4, house('#e6c89a', '#a8573f', '#8a6a4c')),
    fade('#e0c294', '#9a7450', 'M0 104H320V160H0z'),
    line(
      '#8a6548',
      0.8,
      'M0 116h320M0 130h320M0 146h320M40 104l-10 12M110 104l-6 12M210 104l5 12M280 104l12 12M70 116l-10 14M160 116v14M250 116l9 14',
      0.3,
    ),
    // The stall with the marrows, where the maker is helping.
    put(
      62,
      132,
      1.35,
      line('#6b4524', 1.8, 'M-24 0v-46M24 0v-46'),
      fade('#a8733f', '#6b4524', 'M-28-18h56V0h-56z'),
      fill('#ffe2b0', 'M-28-18h56v1.500h-56z', 0.6),
      fade(
        '#7fae5a',
        '#3f6b3a',
        oval(-15, -21.5, 9, 3.6) + oval(5, -21.5, 9, 3.6) + oval(-5, -27, 9, 3.6),
      ),
      line('#d3e6a0', 0.7, 'M-22-22q7-2 14 0M-2-22q7-2 14 0M-12-27.500q7-2 14 0'),
      fill('#e08a3c', dot(20, -21, 3.5) + dot(24, -21, 3)),
      [0, 1, 2, 3, 4, 5].map((n) =>
        fill(
          n % 2 ? '#f4e4c4' : '#4f8a86',
          `M${-30 + n * 10}-46l${n < 3 ? 2 : 0}-10h9l1 10q-5 6-10 0z`,
        ),
      ),
    ),
    put(30, 154, 1.35, maker({ arms: 'out', shine: 0.7 })),
    put(100, 155, -1.35, person(LOOKS.farmer, { arm: 'M4-27q8 1 11-3' })),
    // The table with odds and ends, and the crate that was under it.
    put(
      232,
      136,
      1.5,
      fill('#000', oval(0, 0, 34, 4), 0.25),
      fill('#4a2f1f', 'M-30 0v-24h4V0zM26 0v-24h4V0z'),
      fade(
        '#8a4f6a',
        '#5a3350',
        'M-34-27h68l2 8q-6 4-12 0-6 4-12 0-6 4-12 0-6 4-12 0-6 4-12 0-6 4-12 0z',
      ),
      fill('#fff', 'M-34-27h68v1.200h-68z', 0.35),
      put(-22, -27, 0.7, jar('#d9a04a')),
      put(-9, -27, 0.75, lantern()),
      put(20, -27, 0.8, bottle('#7ab0d8')),
      put(
        8,
        -27,
        0.75,
        fade('#cf7a4b', '#8f4a2c', 'M-4-13h8l-1.5 3q6 4 3.5 10h-12q-2.5-6 3.5-10z'),
      ),
    ),
    put(
      214,
      151,
      1.25,
      fill('#000', oval(0, 0, 17, 2.5), 0.3),
      [-9, -4.5, 0, 4.5].map((x, n) =>
        put(x, -9, 0.9, book(['#b5894a', '#a87a3e', '#c29a5a', '#9c7038'][n], 9)),
      ),
      fade('#b9824a', '#6b4524', 'M-14-12h28V0h-28z'),
      line('#53341b', 0.9, 'M-14-8h28M-14-4h28M-9-12V0M9-12V0'),
    ),
    // Nobody in particular.
    glow('#ffe6ad', 262, 118, 46, 0.9),
    put(
      264,
      156,
      1.3,
      person(
        { coat: '#5f7f9c', dark: '#39546e', skin: '#c08a64', hair: '#4a2c22', style: 'short' },
        { arm: 'M-4-27q-6 3-10 1' },
      ),
      fill('#8a5b38', 'M3-22l7 2v9H3z'),
      line('#6b4524', 1.2, 'M-5-30L8-14'),
    ),
    put(247, 121, 1.15, smallBook()),
  ],
  { x: 247, y: 112, size: 18 },
);
