import { PlantId } from './garden.data';
import type { Drawing } from './picture';
import { away, disc, leaf, petals, shag, veins } from './picture-shapes';
import type { Part } from './pictures.data';

/** A round shape at every point of a ring. */
const ring = (count: number, distance: number, r: number, y = 17, from = 0) =>
  Array.from({ length: count }, (_, index) => {
    const [x, at] = away(24, y, from + (index / count) * 360, distance)
      .split(' ')
      .map(Number);
    return disc(x, at, r);
  }).join('');

/** A stem with a leaf on each side. */
const STEM: Part[] = [
  ['leaf line', 'M24.5 47q-1.5-12 0-25'],
  ['leaf', leaf(24, 45, 16, 4.2, -62, -2) + leaf(24, 41, 15, 4, 58, 2)],
  ['stem hair', veins(24, 45, 16, 4.2, -62, -2) + veins(24, 41, 15, 4, 58, 2)],
];
/** One bell that hangs from a point, with its clapper. */
const bell = (x: number, y: number): Part[] => [
  ['light', disc(x, y + 13.5, 1.7)],
  [
    'dark',
    `M${x} ${y}c4 0 4.5 3 5 7l2.2 5.5-3.4-1.2L${x} ${y + 14}l-3.8-2.7-3.4 1.2L${x - 5} ${y + 7}c.5-4 1-7 5-7z`,
  ],
  ['tint', `M${x} ${y}q-1.5 6 0 14l-3.8-2.7-3.4 1.2L${x - 5} ${y + 7}c.5-4 1-7 5-7z`],
  ['light hair', `M${x - 2} ${y + 2}q-1.8 4-2 8.5M${x + 2.2} ${y + 2}q1.6 4 2 8.5`],
  ['leaf', `M${x - 3.5} ${y + 1.5}q3.5-4 7 0l-1.5 2.5-2-1.3-2 1.3z`],
];
/** The small flowers of a spire: larger at the bottom, and only buds at the top. */
const FLORETS = Array.from({ length: 13 }, (_, index) => {
  const up = index / 12;
  const side = index === 12 ? 0 : index % 3 === 0 ? 0 : index % 3 === 1 ? -1 : 1;
  return { x: 24 + side * (7.5 - up * 5), y: 33 - up * 28, r: 4.6 - up * 2.9 };
});

/** The long leaves of a fern: how far each one leans, and how long it is. */
const FRONDS = [
  { lean: -58, long: 27 },
  { lean: 58, long: 27 },
  { lean: -27, long: 38 },
  { lean: 27, long: 36 },
];
const frond = ({ lean, long }: { lean: number; long: number }): string =>
  Array.from({ length: 9 }, (_, index) => {
    const up = 0.22 + index * 0.095;
    // The stem bends outwards, along the same curve that is drawn for it.
    const [x, y] = away(24, 46, lean, long).split(' ').map(Number);
    const at = 2 * up * (1 - up) * 24 + (1 - up) ** 2 * 24 + up ** 2 * x;
    const down = (1 - up) ** 2 * 46 + 2 * up * (1 - up) * (46 - long / 2) + up ** 2 * y;
    const size = 9.5 - index * 0.8;
    return leaf(at, down, size, 1.6, lean - 62) + leaf(at, down, size, 1.6, lean + 62);
  }).join('');

/** What the flowers look like. Plants with the same one have different colours. */
const SHAPES = {
  daisy: [
    ...STEM,
    ['dark', petals(24, 17, 13, 15.5, 2.9, 14)],
    ['tint', petals(24, 17, 13, 14.5, 2.7)],
    [
      'light hair',
      Array.from(
        { length: 13 },
        (_, n) => `M${away(24, 17, n * 27.7, 6)}L${away(24, 17, n * 27.7, 12)}`,
      ).join(''),
    ],
    ['gold', disc(24, 17, 5.2)],
    ['bark hair', ring(12, 3.8, 0.3) + ring(7, 2, 0.3)],
  ],
  sun: [
    ...STEM,
    ['dark', petals(24, 17, 17, 16.5, 2.5, 10)],
    ['tint', petals(24, 17, 17, 14.8, 2.4)],
    ['bark', disc(24, 17, 8)],
    ['gold', ring(16, 6.5, 0.75) + ring(11, 4.3, 0.7, 17, 9) + ring(6, 2.1, 0.6)],
    ['night', disc(24, 17, 1.2)],
  ],
  // A sunflower that stands in a ring of twelve small leaves, with its shadow on one of them.
  sundial: [
    [
      'leaf',
      Array.from({ length: 12 }, (_, n) => {
        const angle = (n * Math.PI) / 6;
        return disc(24 + Math.sin(angle) * 20, 41 - Math.cos(angle) * 4.8, 2.6, 1.3);
      }).join(''),
    ],
    ['wood-dark faint', 'M24 41L36 36.5l1.5 2z'],
    ['leaf line', 'M24 41V22'],
    ['leaf', leaf(24, 38, 12, 3.6, -58, -2) + leaf(24, 35, 12, 3.4, 58, 2)],
    ['dark', petals(24, 15, 17, 14.5, 2.3, 10)],
    ['tint', petals(24, 15, 17, 13, 2.2)],
    ['bark', disc(24, 15, 7)],
    ['gold', ring(14, 5.6, 0.7, 15) + ring(8, 3.2, 0.65, 15, 9)],
    ['night', disc(24, 15, 1.1)],
  ],
  poppy: [
    ...STEM,
    [
      'dark',
      'M24 31C12 33 4 24 6 13c2-6 6-8 9-7 2-3 6-4 9-1 3-3 7-2 9 1 3-1 7 1 9 7 2 11-6 20-18 18z',
    ],
    ['tint', 'M24 30C13 31 6 22 8 13q7-1 12 5 2 5 4 12zM24 30c11 1 18-8 16-17q-7-1-12 5-2 5-4 12z'],
    ['light', 'M24 30c-7-2-10-8-9-14q4-2 9 0 5-2 9 0c1 6-2 12-9 14z'],
    [
      'dark hair',
      'M10 15q7 3 13 14M8.5 20q6 3 14 10M38 15q-7 3-13 14M39.5 20q-6 3-14 10M17 8q3 4 4 8M31 8q-3 4-4 8',
    ],
    ['night', disc(24, 22, 4)],
    ['leaf', disc(24, 22, 2.2)],
    ['gold', ring(11, 4.8, 0.55, 22)],
  ],
  bells: [
    ['leaf line', 'M16 47C12 26 18 8 37 5'],
    ['leaf', leaf(16, 46, 20, 4.5, -28, -3) + leaf(17, 46, 15, 3.6, 40, 2)],
    ['stem hair', veins(16, 46, 20, 4.5, -28, -3) + veins(17, 46, 15, 3.6, 40, 2)],
    ['leaf fine', 'M27 8q2 1 1 4M19 17q3 0 3.5 3'],
    ...bell(37, 6),
    ...bell(24.5, 17),
  ],
  spire: [
    ['leaf line', 'M24 47V8'],
    ['leaf', leaf(24, 46, 17, 4.6, -58, -2) + leaf(24, 46, 17, 4.6, 58, 2)],
    ['stem hair', veins(24, 46, 17, 4.6, -58, -2) + veins(24, 46, 17, 4.6, 58, 2)],
    ...FLORETS.flatMap(({ x, y, r }, index): Part[] => [
      [index % 2 ? 'tint' : 'dark', petals(x, y, 5, r * 1.25, r * 0.55, index * 31)],
      ['light', disc(x, y, r * 0.32)],
    ]),
  ],
  leaves: [
    ['leaf line', 'M24 47V10'],
    ['dark', leaf(24, 41, 23, 6.5, -62, -2) + leaf(24, 41, 23, 6.5, 62, 2)],
    ['tint', leaf(24, 28, 19, 5.6, -52, -2) + leaf(24, 28, 19, 5.6, 52, 2)],
    [
      'light',
      leaf(24, 17, 12, 3.6, -36, -1) + leaf(24, 17, 12, 3.6, 36, 1) + leaf(24, 14, 13, 3.2, 0),
    ],
    [
      'light hair',
      veins(24, 41, 23, 6.5, -62, -2) +
        veins(24, 41, 23, 6.5, 62, 2) +
        veins(24, 28, 19, 5.6, -52, -2) +
        veins(24, 28, 19, 5.6, 52, 2),
    ],
    [
      'dark hair',
      veins(24, 14, 13, 3.2, 0) + veins(24, 17, 12, 3.6, -36, -1) + veins(24, 17, 12, 3.6, 36, 1),
    ],
  ],
  // Four long fronds, and one that is still curled up.
  fern: [
    [
      'dark line',
      FRONDS.map(({ lean, long }) => `M24 46Q24 ${46 - long / 2} ${away(24, 46, lean, long)}`).join(
        '',
      ),
    ],
    ['dark', FRONDS.slice(0, 2).map(frond).join('')],
    ['tint', FRONDS.slice(2).map(frond).join('')],
    ['tint line', 'M25 46c0-14-1-24 1-31 1-5 8-5 8 0s-6 4-5 1'],
    ['light hair', 'M24.5 44c0-14-1-22 1-29'],
  ],
  thistle: [
    ['leaf line', 'M24 47V28'],
    [
      'leaf',
      'M24 46l-4-3-6 1 2-3.5-7-1.5 6-2-3-4 7 2.5 5 6zM24 43l4-3 6 1-2-3.5 7-1.5-6-2 3-4-7 2.5-5 6z',
    ],
    ['dark', Array.from({ length: 8 }, (_, n) => leaf(24, 22, 18, 2, (n - 3.5) * 17)).join('')],
    [
      'tint',
      Array.from({ length: 9 }, (_, n) =>
        leaf(24, 22, 21 - Math.abs(n - 4) * 1.3, 1.7, (n - 4) * 13),
      ).join(''),
    ],
    [
      'light hair',
      Array.from(
        { length: 12 },
        (_, n) => `M24 21L${away(24, 22, (n - 5.5) * 9.5, 18 - Math.abs(n - 5.5))}`,
      ).join(''),
    ],
    ['leaf', shag(24, 26, 8.5, 6.5, 22, 1.5, 4)],
    ['stem hair', 'M17 23l3 3-3 3M22 22l3 3-3 3 3 3M28 22l3 3-3 3M31 26l-2 3'],
  ],
  star: [
    ...STEM,
    ['dark', petals(24, 18, 6, 17.5, 4.2, 30)],
    ['tint', petals(24, 18, 6, 17.5, 3.8)],
    ['light hair', Array.from({ length: 6 }, (_, n) => veins(24, 18, 16.5, 3.8, n * 60)).join('')],
    ['light', petals(24, 18, 6, 6.5, 1.7, 30)],
    ['gold', disc(24, 18, 2.3) + ring(6, 5, 0.6, 18)],
  ],
  lily: [
    ...STEM,
    ['dark', leaf(24, 33, 26, 5.5, -44, -4) + leaf(24, 33, 26, 5.5, 44, 4)],
    ['tint', leaf(24, 33, 29, 5.6, -21, -2) + leaf(24, 33, 29, 5.6, 21, 2)],
    ['light', leaf(24, 33, 31, 5.6, 0)],
    ['dark hair', veins(24, 33, 31, 5.6, 0)],
    ['light hair', veins(24, 33, 26, 5.5, -44, -4) + veins(24, 33, 26, 5.5, 44, 4)],
    ['gold fine', 'M22 14q-1-3-2.5-4M26 14q1-3 2.5-4'],
    ['gold', disc(19.3, 9.5, 0.9) + disc(28.7, 9.5, 0.9)],
  ],
} satisfies Record<string, Drawing['parts']>;

export interface PlantTexts {
  /** What the player sees when they look at one. */
  looks: string;
  /** How to get one, for a player who knows its first parent. Seeds have none. */
  clue?: string;
  tint: string;
  parts: Drawing['parts'];
}

const texts = (
  shape: keyof typeof SHAPES,
  tint: string,
  looks: string,
  clue?: string,
): PlantTexts => ({ looks, clue, tint, parts: SHAPES[shape] });

/** The browser only fetches these when the player opens the garden. */
export const PLANT_TEXTS: Record<PlantId, PlantTexts> = {
  daisy: texts(
    'daisy',
    '#eef0e6',
    'An ordinary white daisy. It came up between the flagstones by itself, and it grows in any soil.',
  ),
  sunflower: texts(
    'sun',
    '#f0b93a',
    'It turns to face the sun all day long. At noon it’s so bright that you can see it from the ridge.',
  ),
  bluebell: texts(
    'bells',
    '#6f86e0',
    'They grow thickest beside old paths, and travellers used to follow them home at dusk.',
  ),
  poppy: texts(
    'poppy',
    '#dc4b3e',
    'The petals fall off as soon as you touch it, and there are new flowers the next day.',
  ),
  nettle: texts(
    'leaves',
    '#7fae4e',
    'Most people pull these up. They sting, but they make strong rope and very good soup.',
  ),
  mint: texts(
    'leaves',
    '#5fc49a',
    'It spreads quickly, so you planted it in a pot. It has already grown over the edge.',
  ),
  foxglove: texts(
    'spire',
    '#d275b5',
    'A tall purple flower that bees love. It’s poisonous, though doctors make a heart medicine from it.',
  ),
  thistle: texts(
    'thistle',
    '#a06fcf',
    'A tall purple thistle with very sharp prickles. It’s an ordinary plant, and it doesn’t dream.',
  ),
  sundaisy: texts(
    'daisy',
    '#ffd65c',
    'A daisy as wide as a dinner plate. The petals stay warm until late in the evening.',
    'Plant a daisy beside the tallest flower you have.',
  ),
  moonbell: texts(
    'bells',
    '#c3cff5',
    'The bells only open after dark, and they give off a soft blue light.',
    'Plant a daisy beside a blue flower that grows along old paths.',
  ),
  emberpoppy: texts(
    'poppy',
    '#f07a2c',
    'The petals glow like coals, but they never burn away. You’ve planted it well away from the shed.',
    'Plant a poppy beside a flower that follows the sun.',
  ),
  fizzmint: texts(
    'leaves',
    '#a5e37c',
    'If you put one leaf in a glass of water, it fizzes for an hour.',
    'Plant mint beside something that stings.',
  ),
  frostmint: texts(
    'leaves',
    '#a9dcea',
    'There’s a thin layer of ice on every leaf, even in July.',
    'Plant a bluebell beside a herb that people put in their tea.',
  ),
  ghostglove: texts(
    'spire',
    '#d9dbe8',
    'It’s so pale that you can see the fence through it.',
    'Plant a foxglove beside the plainest white flower in the garden.',
  ),
  ironthistle: texts(
    'thistle',
    '#93a3b3',
    'The prickles are made of real iron. You broke a trowel when you tried to move it.',
    'Plant a thistle beside a weed that also hurts to touch.',
  ),
  nodding: texts(
    'thistle',
    '#d98a93',
    'Its head sinks slowly towards the ground for an hour, as if it were falling asleep. Then it lifts itself up and starts again.',
    'Plant a poppy beside something purple with prickles.',
  ),
  clockbell: texts(
    'bells',
    '#e3b04f',
    'One more bell opens every hour, exactly on the hour. You set your clock by it.',
    'Plant a moonbell beside the flower that knows where the sun is all day.',
  ),
  lantern: texts(
    'poppy',
    '#ffc04d',
    'It glows from the inside like a paper lamp. You can work in the garden after dark now.',
    'Plant an emberpoppy beside a flower that shines at night.',
  ),
  whisperglove: texts(
    'spire',
    '#9b8fe8',
    'If you put your ear to one of the flowers, it whispers a word. They’re all words that can be written in runes.',
    'Plant a ghostglove beside a blue flower that grows along old paths.',
  ),
  thundermint: texts(
    'leaves',
    '#8d9bff',
    'It crackles with tiny sparks when you touch it, and it makes your hair stand on end.',
    'Plant fizzmint beside a flower that smoulders.',
  ),
  sleepyhead: texts(
    'daisy',
    '#c9b6e8',
    'It closes its petals at noon and opens them again at four. The familiars like to take their nap beside it.',
    'Plant a nodding thistle beside an ordinary white flower.',
  ),
  anvil: texts(
    'thistle',
    '#c98a55',
    'The stem is solid iron, and it rings when you hit it. You’ve started to mend your tools on it.',
    'Plant an iron thistle beside a very large daisy.',
  ),
  glassmint: texts(
    'leaves',
    '#c8f0e4',
    'The leaves are like clear ice. You can see right through them, down to the roots in the soil.',
    'Plant frostmint beside a flower you can almost see through.',
  ),
  inkbell: texts(
    'bells',
    '#4d5fa8',
    'A drop of black ink hangs from every bell. It’s the best ink that you’ve ever written with.',
    'Plant a whisperglove beside something that stings.',
  ),
  stargazer: texts(
    'star',
    '#b9a4ff',
    'Its flowers turn slowly during the night and follow the stars across the sky.',
    'Plant a clockbell beside a herb with ice on its leaves.',
  ),
  sundial: texts(
    'sundial',
    '#f5e07a',
    'Its shadow falls on a ring of twelve small leaves. You can read the time from it, as you would from a sundial.',
    'Plant a clockbell beside a very large daisy.',
  ),
  wisplily: texts(
    'lily',
    '#8fd4ff',
    'There’s a wisp living in each flower. They fly out at dusk and come back in the morning.',
    'Plant a lantern poppy beside a herb with see-through leaves.',
  ),
  dragonsnap: texts(
    'spire',
    '#ef5b3c',
    'If you squeeze a flower on both sides, it opens its mouth and breathes out a spark. You use it to light the stove.',
    'Plant thundermint beside a thistle that’s hard enough to break a trowel.',
  ),
  wanderstar: texts(
    'star',
    '#7fd6b0',
    'It’s never quite where you planted it. Every morning it has moved a little closer to the gate.',
    'Plant an anvil thistle beside a flower that talks to you.',
  ),
  dreamflower: texts(
    'lily',
    '#e49be0',
    'If you fall asleep beside it, you dream about whatever you’ve been trying to work out, and you wake up with the answer.',
    'Plant a sleepyhead beside a flower that watches the sky.',
  ),
  quicksilver: texts(
    'fern',
    '#dfe6ee',
    'The leaves flow like liquid metal and set again in a new shape. It looks different every time you come into the garden.',
    'Plant a dragonsnap beside a flower that tells the time with its shadow.',
  ),
  firstflower: texts(
    'star',
    '#fff2c2',
    'There’s a drawing of it in the margin of the oldest book that you own. It was the first flower that ever grew, and until now there was only one of them.',
    'Plant a dreamflower beside a fern that won’t keep still.',
  ),
};

export const plantDrawing = (id: PlantId): Drawing => PLANT_TEXTS[id];
/** What everything looks like while it's still growing. */
export const SPROUT: Drawing = {
  tint: '#7fbf6a',
  parts: [
    ['bark', 'M6 44q4-7 18-7t18 7q-18 4-36 0z'],
    ['wood', 'M13 41l2-1.5 1.5 1.5zM30 42l2-1.5 1.5 1.5zM22 43.5l1.5-1 1 1z'],
    ['leaf line', 'M24 41q-1-8 0-16'],
    ['dark', leaf(24, 27, 19, 6, -56, -2)],
    ['tint', leaf(24, 26, 19, 6, 50, 2)],
    ['light hair', veins(24, 27, 19, 6, -56, -2) + veins(24, 26, 19, 6, 50, 2)],
  ],
};
