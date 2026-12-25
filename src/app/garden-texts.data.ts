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
    'An ordinary daisy. It came up between the flagstones without being asked, and it has never looked ill a day in its life.',
  ),
  sunflower: texts(
    'sun',
    '#f0b93a',
    'It turns to face the sun, and on cloudy days it turns to face you instead. You find yourself standing up straighter.',
  ),
  bluebell: texts(
    'bells',
    '#6f86e0',
    'They grow thickest beside old paths, so travellers used to follow them home in the dusk.',
  ),
  poppy: texts(
    'poppy',
    '#dc4b3e',
    'The petals drop off if you so much as look at it, and there are always more the next day.',
  ),
  nettle: texts(
    'leaves',
    '#7fae4e',
    'Everybody pulls these up. They make good rope and better soup, and they sting anyone who forgets to say thank you.',
  ),
  mint: texts(
    'leaves',
    '#5fc49a',
    'You planted it in a pot for a reason. Last night it climbed out of the pot.',
  ),
  foxglove: texts(
    'spire',
    '#d275b5',
    'Bees like it and doctors are careful with it. No fox has ever been seen wearing one.',
  ),
  thistle: texts(
    'thistle',
    '#a06fcf',
    'It’s a plain thistle with very good armour. The dreaming kind is a distant cousin, and they don’t speak.',
  ),
  sundaisy: texts(
    'daisy',
    '#ffd65c',
    'A daisy as wide as a dinner plate. The petals are warm in the morning, and the cat has noticed.',
    'Plant a daisy beside the tallest flower you have.',
  ),
  moonbell: texts(
    'bells',
    '#c3cff5',
    'The bells only open after dark, and they give off enough light to read a label by.',
    'Plant a daisy beside a blue flower that grows along old paths.',
  ),
  emberpoppy: texts(
    'poppy',
    '#f07a2c',
    'It smoulders without ever burning down. You’ve moved it away from the shed, just in case.',
    'Plant a poppy beside a flower that follows the sun.',
  ),
  fizzmint: texts(
    'leaves',
    '#a5e37c',
    'A leaf of this in a glass of water makes it bubble for an hour. A leaf in your tea makes you hiccup.',
    'Plant mint beside something that stings.',
  ),
  frostmint: texts(
    'leaves',
    '#a9dcea',
    'There’s a rim of ice on every leaf, even in July. The butter keeps very well beside it.',
    'Plant a bluebell beside a herb that people put in their tea.',
  ),
  ghostglove: texts(
    'spire',
    '#d9dbe8',
    'It’s so pale that you can see the fence through it. Things you thought you’d lost turn up underneath.',
    'Plant a foxglove beside the plainest white flower in the garden.',
  ),
  ironthistle: texts(
    'thistle',
    '#93a3b3',
    'You broke a trowel on it. The smith down the road has asked if you would sell the leaves.',
    'Plant a thistle beside a weed that also hurts to touch.',
  ),
  nodding: texts(
    'thistle',
    '#d98a93',
    'Its head sinks a little further every hour until it touches the soil, and then it starts again from the top.',
    'Plant a poppy beside something purple with prickles.',
  ),
  clockbell: texts(
    'bells',
    '#e3b04f',
    'One bell opens every hour, on the hour. It’s more accurate than the clock in the hall, so you’ve set the clock by it.',
    'Plant a moonbell beside the flower that knows where the sun is all day.',
  ),
  lantern: texts(
    'poppy',
    '#ffc04d',
    'It glows from the inside like a paper lamp. In the morning you find footprints where somebody has stood beside it.',
    'Plant an emberpoppy beside a flower that shines at night.',
  ),
  whisperglove: texts(
    'spire',
    '#9b8fe8',
    'Put your ear to one of the flowers and you hear a word or two. They’re all words that you’ve carved.',
    'Plant a ghostglove beside a blue flower that grows along old paths.',
  ),
  thundermint: texts(
    'leaves',
    '#8d9bff',
    'It crackles when you brush past, and your hair doesn’t lie flat for the rest of the day.',
    'Plant fizzmint beside a flower that smoulders.',
  ),
  sleepyhead: texts(
    'daisy',
    '#c9b6e8',
    'It shuts its petals at noon and naps until four. The familiars like to lie down around it.',
    'Plant a nodding thistle beside an ordinary white flower.',
  ),
  anvil: texts(
    'thistle',
    '#c98a55',
    'It has a flat top that rings when you knock on it. You’ve started to sharpen your tools here.',
    'Plant an iron thistle beside a very large daisy.',
  ),
  glassmint: texts(
    'leaves',
    '#c8f0e4',
    'You can see right down through the leaves and into the soil. There’s a bit of pot down there, and what may be a ring.',
    'Plant frostmint beside a flower you can almost see through.',
  ),
  inkbell: texts(
    'bells',
    '#4d5fa8',
    'A drop of black ink hangs from each bell. It doesn’t blot, and it never runs out in the middle of a sentence.',
    'Plant a whisperglove beside something that stings.',
  ),
  stargazer: texts(
    'star',
    '#b9a4ff',
    'It leans back to look at the sky all night. When you lie down next to it you can name stars that you’ve never learned.',
    'Plant a clockbell beside a herb with ice on its leaves.',
  ),
  sundial: texts(
    'sun',
    '#f5e07a',
    'Its shadow falls on a ring of twelve small leaves. The builders in the village set their working day by it.',
    'Plant a clockbell beside a very large daisy.',
  ),
  wisplily: texts(
    'lily',
    '#8fd4ff',
    'A wisp has moved into each flower. They come out at dusk, and they’re always home by breakfast.',
    'Plant a lantern poppy beside a herb with see-through leaves.',
  ),
  dragonsnap: texts(
    'spire',
    '#ef5b3c',
    'If you squeeze a flower on both sides, it opens its mouth and breathes out a spark. You’ve lit the stove with it twice.',
    'Plant thundermint beside a thistle that’s hard enough to break a trowel.',
  ),
  wanderstar: texts(
    'star',
    '#7fd6b0',
    'It’s never quite where you planted it. This morning it was pointing down the road, with its roots packed.',
    'Plant an anvil thistle beside a flower that talks to you.',
  ),
  dreamflower: texts(
    'lily',
    '#e49be0',
    'You had a dream beside it, and when you woke up you knew how the seventh diagram works.',
    'Plant a sleepyhead beside a flower that watches the sky.',
  ),
  quicksilver: texts(
    'leaves',
    '#dfe6ee',
    'The fronds run like water and set again in a new shape. You can’t catch it moving, but it’s always ahead of you.',
    'Plant a dragonsnap beside a flower that tells the time with its shadow.',
  ),
  firstflower: texts(
    'star',
    '#fff2c2',
    'It’s in the margin of the very first book, in a drawing by whoever built the first workshop. The label says “Do not pick. There’s only one.” Now there are two.',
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
