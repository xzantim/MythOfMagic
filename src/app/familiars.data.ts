import type { DeedState } from './deeds.data';
import { SkillId } from './game.data';
import type { Effects } from './paths.data';

export type FamiliarId =
  | 'hedgehog'
  | 'squirrel'
  | 'bat'
  | 'salamander'
  | 'spider'
  | 'moth'
  | 'cat'
  | 'stag'
  | 'owl'
  | 'dragon'
  | 'snake'
  | 'bee'
  | 'toad'
  | 'badger'
  | 'beetle';

/** One thing that a familiar helps with. */
export interface Trait {
  effect: keyof Effects;
  /** How much each of the familiar's levels adds: 0.01 is 1%. */
  perLevel: number;
  /** What the bonus is about, such as "materials gathered". */
  text: string;
}

/** Where a familiar lives: the player finds it by doing this work. */
export interface Home {
  skill: SkillId;
  /** The level that the player needs in that skill. */
  level: number;
  /** How much work it takes on average, in seconds. */
  seconds: number;
}

/** A creature that travels with the player. */
export interface Familiar {
  id: FamiliarId;
  name: string;
  description: string;
  /** What the player reads before they have found it. */
  clue: string;
  /** A familiar has a home, or it comes by itself when something is true. */
  home?: Home;
  comes?: (state: DeedState) => boolean;
  /** The first trait works straight away, the second from SECOND_TRAIT_LEVEL. */
  traits: [Trait, Trait];
}

export const MAX_FAMILIAR_LEVEL = 30;
export const SECOND_TRAIT_LEVEL = 10;
/** Whoever has done this many times the average work finds the familiar for certain. */
export const SURE_TO_FIND = 2;
/** The seconds of travelling that level 2 takes. Level 3 takes twice as long, and so on. */
const FIRST_LEVEL_SECONDS = 4 * 60;

/** All the travelling that it takes to reach a level. A familiar starts at level 1. */
export const travelForLevel = (level: number): number =>
  (FIRST_LEVEL_SECONDS * level * (level - 1)) / 2;

export function familiarLevel(travelled: number): number {
  let level = 1;
  while (level < MAX_FAMILIAR_LEVEL && travelForLevel(level + 1) <= travelled) level++;
  return level;
}

const near = (skill: SkillId): Home => ({ skill, level: 5, seconds: 20 * 60 });
const far = (skill: SkillId): Home => ({ skill, level: 45, seconds: 2 * 3_600 });

export const FAMILIARS: Familiar[] = [
  {
    id: 'hedgehog',
    name: 'Hedgehog',
    description: 'Always comes home with half a hedge stuck to its spines.',
    clue: 'Something rustles nearby when you go foraging.',
    home: near('foraging'),
    traits: [
      { effect: 'gathering', perLevel: 0.01, text: 'materials gathered' },
      { effect: 'herbalism', perLevel: 0.02, text: 'mana from herbs and essence' },
    ],
  },
  {
    id: 'squirrel',
    name: 'Squirrel',
    description: 'Hides everything that it finds, and remembers where.',
    clue: 'Something has been nibbling the pine cones where you chop wood.',
    home: near('woodcutting'),
    traits: [
      { effect: 'processing', perLevel: 0.01, text: 'goods processed' },
      { effect: 'gathering', perLevel: 0.005, text: 'materials gathered' },
    ],
  },
  {
    id: 'bat',
    name: 'Bat',
    description: 'Can hear where there’s a hollow space in the rock.',
    clue: 'You keep hearing wings while you’re mining.',
    home: near('mining'),
    traits: [
      { effect: 'rareFinds', perLevel: 0.02, text: 'chance of rare finds' },
      { effect: 'taskSpeed', perLevel: 0.002, text: 'task speed' },
    ],
  },
  {
    id: 'salamander',
    name: 'Salamander',
    description: 'Sleeps in the crucible and keeps the fire hot for you.',
    clue: 'The coals stay hot for much too long after you refine.',
    home: near('refining'),
    traits: [
      { effect: 'refining', perLevel: 0.01, text: 'essence refined' },
      { effect: 'magic', perLevel: 0.01, text: 'mana from Magic upgrades' },
    ],
  },
  {
    id: 'spider',
    name: 'Spider',
    description: 'Mends torn cloth and broken tools overnight.',
    clue: 'There’s a thread on your workbench that you didn’t spin.',
    home: near('processing'),
    traits: [
      { effect: 'itemCost', perLevel: 0.01, text: 'item costs' },
      { effect: 'equipment', perLevel: 0.005, text: 'equipment strength' },
    ],
  },
  {
    id: 'moth',
    name: 'Lantern moth',
    description: 'Followed your wisps here, and has stayed with you ever since.',
    clue: 'Comes to anyone who catches 10 wandering wisps.',
    comes: ({ totals }) => totals.caught >= 10,
    traits: [
      { effect: 'magic', perLevel: 0.015, text: 'mana from Magic upgrades' },
      { effect: 'xp', perLevel: 0.002, text: 'skill XP' },
    ],
  },
  {
    id: 'cat',
    name: 'Inkwell cat',
    description: 'Climbed out of an inkwell. Leaves paw prints on everything you write.',
    clue: 'Comes to you when you begin a new telling.',
    comes: ({ rewrites }) => rewrites >= 1,
    traits: [
      { effect: 'equipment', perLevel: 0.01, text: 'equipment strength' },
      { effect: 'rareFinds', perLevel: 0.01, text: 'chance of rare finds' },
    ],
  },
  {
    id: 'stag',
    name: 'Moonlit stag',
    description: 'Knows every path in the nine valleys, and waits when you can’t keep up.',
    clue: 'Silver hoofprints, out where you forage for the rarest plants.',
    home: far('foraging'),
    traits: [
      { effect: 'xp', perLevel: 0.005, text: 'skill XP' },
      { effect: 'gathering', perLevel: 0.005, text: 'materials gathered' },
    ],
  },
  {
    id: 'owl',
    name: 'Reading owl',
    description: 'Reads over your shoulder and hoots when you make a mistake.',
    clue: 'A long feather, dropped from one of the tallest trees you chop.',
    home: far('woodcutting'),
    traits: [
      { effect: 'researchCost', perLevel: 0.015, text: 'research costs' },
      { effect: 'xp', perLevel: 0.003, text: 'skill XP' },
    ],
  },
  {
    id: 'dragon',
    name: 'Small dragon',
    description: 'Still very small, but growing. Collects anything that shines.',
    clue: 'Warm air is coming up from the deepest of your mines.',
    home: far('mining'),
    traits: [
      { effect: 'buildings', perLevel: 0.02, text: 'building output' },
      { effect: 'refining', perLevel: 0.01, text: 'essence refined' },
    ],
  },
  {
    id: 'snake',
    name: 'Glass snake',
    description:
      'So clear that you can see right through it, and it makes small things look bigger.',
    clue: 'Something you can’t quite see is moving in your finest essence.',
    home: far('refining'),
    traits: [
      { effect: 'enchanting', perLevel: 0.01, text: 'enchantment strength' },
      { effect: 'magic', perLevel: 0.01, text: 'mana from Magic upgrades' },
    ],
  },
  {
    id: 'bee',
    name: 'Brass bee',
    description: 'A clockwork bee that never gets tired, as long as you wind it up.',
    clue: 'Something buzzes round the bench when you process your best materials.',
    home: far('processing'),
    traits: [
      { effect: 'taskSpeed', perLevel: 0.004, text: 'task speed' },
      { effect: 'processing', perLevel: 0.005, text: 'goods processed' },
    ],
  },
  {
    id: 'toad',
    name: 'Cellar toad',
    description:
      'Tastes everything that you brew, and changes colour if there’s something wrong with it.',
    clue: 'Something under the shelf hiccups while you brew.',
    home: near('alchemy'),
    traits: [
      { effect: 'alchemy', perLevel: 0.01, text: 'potions brewed' },
      { effect: 'herbalism', perLevel: 0.01, text: 'mana from herbs and essence' },
    ],
  },
  {
    id: 'badger',
    name: 'Barrow badger',
    description: 'Digs up old letters and sorts them by age.',
    clue: 'Fresh earth by the door, and a rune on it that you didn’t carve.',
    home: near('runecrafting'),
    traits: [
      { effect: 'runecrafting', perLevel: 0.01, text: 'runes carved' },
      { effect: 'enchanting', perLevel: 0.005, text: 'enchantment strength' },
    ],
  },
  {
    id: 'beetle',
    name: 'Lamp beetle',
    description: 'Carries its own light, and walks in front of you wherever it’s dark.',
    clue: 'There’s a small light on a staircase, further down than most people go.',
    comes: ({ stairFloor }) => stairFloor >= 25,
    traits: [
      { effect: 'digLuck', perLevel: 0.01, text: 'luck in digs' },
      { effect: 'refining', perLevel: 0.005, text: 'essence refined' },
    ],
  },
];

/** The familiar's name in the middle of a sentence, such as "the bat". */
export const familiarInText = (id: FamiliarId): string =>
  `the ${FAMILIARS.find((each) => each.id === id)!.name.toLowerCase()}`;
