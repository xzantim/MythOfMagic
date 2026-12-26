import { PlantId } from './garden.data';
import type { Drawing } from './picture';
import type { Part } from './pictures.data';

/** A circle as a path, because every part of a drawing is one. */
const dot = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0 ${r} ${r} 0 1 0-${2 * r} 0z`;
/** Dots in a ring. */
const ring = (count: number, distance: number, r: number, y = 17) =>
  Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
    const place = (middle: number, way: number) => Math.round((middle + distance * way) * 10) / 10;
    return dot(place(24, Math.cos(angle)), place(y, Math.sin(angle)), r);
  }).join('');

const STEM: Part[] = [
  ['leaf line', 'M24 46V22'],
  ['leaf', 'M24 44c-8 1-13-3-14-10 8 0 13 3 14 10zM24 40c1-7 6-10 13-10-1 7-5 11-13 10z'],
];

/** What the flowers look like. Plants with the same one have different colours. */
const SHAPES = {
  daisy: [...STEM, ['tint', ring(9, 10, 4.6)], ['gold', dot(24, 17, 5.5)]],
  sun: [
    ...STEM,
    ['dark', ring(12, 12, 4)],
    ['tint', ring(12, 10.5, 3.8)],
    ['bark', dot(24, 17, 7.5)],
    ['gold', ring(6, 4, 1)],
  ],
  poppy: [
    ...STEM,
    ['dark', 'M24 32C11 32 6 21 9 8c6 0 9 1 15 5 6-4 9-5 15-5 3 13-2 24-15 24z'],
    ['tint', 'M24 30c-9 0-14-8-12-18 5-1 8 1 12 5 4-4 7-6 12-5 2 10-3 18-12 18z'],
    ['night', dot(24, 21, 3.5)],
  ],
  bells: [
    ['leaf line', 'M16 46C14 26 18 10 36 7'],
    ['leaf', 'M16 44C8 42 5 36 6 28c7 3 10 8 10 16z'],
    ['dark', 'M31 6h9l3 14-4-2-4 3-3-3-5 2zM17 16h9l3 14-4-2-4 3-3-3-5 2z'],
    ['tint', 'M32 7h7l2 9H29zM18 17h7l2 9H15z'],
    ['light', `${dot(35.5, 20, 1.6)}${dot(21, 30, 1.6)}`],
  ],
  spire: [
    ['leaf line', 'M24 46V8'],
    ['leaf', 'M24 45c-8 1-13-3-14-9 8-1 13 2 14 9zM24 45c8 1 13-3 14-9-8-1-13 2-14 9z'],
    [
      'dark',
      `${dot(24, 7, 3.5)}${dot(18, 14, 4)}${dot(30, 14, 4)}${dot(16, 23, 5)}${dot(32, 23, 5)}`,
    ],
    ['tint', `${dot(24, 12, 4)}${dot(24, 20, 5)}${dot(20, 29, 5)}${dot(28, 29, 5)}`],
    ['light', `${dot(24, 20, 1.8)}${dot(20, 29, 1.8)}${dot(28, 29, 1.8)}`],
  ],
  leaves: [
    ['leaf line', 'M24 46V10'],
    ['dark', 'M24 38C13 40 5 35 3 26c11-2 19 3 21 12zM24 38c11 2 19-3 21-12-11-2-19 3-21 12z'],
    ['tint', 'M24 25c-9 1-15-3-17-11 9-1 15 3 17 11zM24 25c9 1 15-3 17-11-9-1-15 3-17 11z'],
    ['light', 'M24 16c-5-3-6-8 0-14 6 6 5 11 0 14z'],
  ],
  thistle: [
    ['leaf line', 'M24 46V28'],
    ['leaf', 'M24 45l-14-4 5-6zM24 41l14-5-6-5z'],
    ['tint', 'M10 4l7 6 1-9 6 8 6-8 1 9 7-6-4 17H14z'],
    ['light', 'M18 9l3 11h6l3-11-6 7z'],
    ['dark', 'M13 19h22c0 8-5 13-11 13s-11-5-11-13z'],
  ],
  star: [
    ...STEM,
    ['dark', 'M24 0l5 11 12-1-8 9 6 11-12-3-3 8-3-8-12 3 6-11-8-9 12 1z'],
    ['tint', 'M24 5l4 9 8-1-6 6 4 7-8-2-2 6-2-6-8 2 4-7-6-6 8 1z'],
    ['light', dot(24, 18, 3)],
  ],
  lily: [
    ...STEM,
    ['dark', 'M24 32C10 30 5 20 5 8c10 2 17 10 19 24zM24 32C38 30 43 20 43 8c-10 2-17 10-19 24z'],
    ['tint', 'M24 32c-9-9-9-20 0-31 9 11 9 22 0 31z'],
    ['light', 'M24 28c-3-6-3-12 0-18 3 6 3 12 0 18z'],
  ],
} satisfies Record<string, Part[]>;

export interface PlantTexts {
  /** What the player sees when they look at one. */
  looks: string;
  /** How to get one, for a player who knows its first parent. Seeds have none. */
  clue?: string;
  tint: string;
  parts: Part[];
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
    'The leaves are made of real iron. You broke a trowel when you tried to move it.',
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
    'It has a flat top of solid iron, and it rings when you hit it. You’ve started to mend your tools on it.',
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
    'sun',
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
    'leaves',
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
    ['bark', 'M8 42c4-6 28-6 32 0z'],
    ['leaf line', 'M24 40V24'],
    ['dark', 'M24 28C12 29 7 22 8 12c10 1 16 6 16 16z'],
    ['tint', 'M24 25c0-9 6-14 15-14 1 9-5 15-15 14z'],
  ],
};
