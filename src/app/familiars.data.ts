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
  | 'badger';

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
  /** An emoji, so every device brings its own drawing. */
  picture: string;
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
    picture: '🦔',
    description: 'Comes home with half the hedge stuck to it.',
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
    picture: '🐿️',
    description: 'Has never lost a nut, and won’t tell you where they are.',
    clue: 'Somebody has been at the pine cones where you chop wood.',
    home: near('woodcutting'),
    traits: [
      { effect: 'processing', perLevel: 0.01, text: 'goods processed' },
      { effect: 'gathering', perLevel: 0.005, text: 'materials gathered' },
    ],
  },
  {
    id: 'bat',
    name: 'Bat',
    picture: '🦇',
    description: 'Can hear where the rock is hollow.',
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
    picture: '🦎',
    description: 'Sleeps in the crucible and keeps it warm for you.',
    clue: 'The coals stay hot far too long after you refine.',
    home: near('refining'),
    traits: [
      { effect: 'refining', perLevel: 0.01, text: 'essence refined' },
      { effect: 'magic', perLevel: 0.01, text: 'mana from Magic upgrades' },
    ],
  },
  {
    id: 'spider',
    name: 'Spider',
    picture: '🕷️',
    description: 'Mends anything you leave out overnight.',
    clue: 'There’s a thread on the bench that you didn’t spin.',
    home: near('processing'),
    traits: [
      { effect: 'itemCost', perLevel: 0.01, text: 'item costs' },
      { effect: 'equipment', perLevel: 0.005, text: 'equipment strength' },
    ],
  },
  {
    id: 'moth',
    name: 'Lantern moth',
    picture: '🦋',
    description: 'Came here after the wisps, and stayed for you.',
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
    picture: '🐈',
    description: 'Walked across a wet page, and has been in the myth ever since.',
    clue: 'Turns up on the first page of a new telling.',
    comes: ({ rewrites }) => rewrites >= 1,
    traits: [
      { effect: 'equipment', perLevel: 0.01, text: 'equipment strength' },
      { effect: 'rareFinds', perLevel: 0.01, text: 'chance of rare finds' },
    ],
  },
  {
    id: 'stag',
    name: 'Moonlit stag',
    picture: '🦌',
    description: 'Stops at every fork and waits for you to catch up.',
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
    picture: '🦉',
    description: 'Reads over your shoulder and turns the page too soon.',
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
    picture: '🐉',
    description: 'Insists that it’s still growing.',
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
    picture: '🐍',
    description: 'So clear, you can read runes through it.',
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
    picture: '🐝',
    description: 'You made the wings. You’ve no idea who made the rest.',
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
    picture: '🐸',
    description: 'Tastes everything first. Has gone blue twice.',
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
    picture: '🦡',
    description: 'Digs up old letters and arranges them by size.',
    clue: 'Fresh earth by the door, and a rune on it that you didn’t carve.',
    home: near('runecrafting'),
    traits: [
      { effect: 'runecrafting', perLevel: 0.01, text: 'runes carved' },
      { effect: 'enchanting', perLevel: 0.005, text: 'enchantment strength' },
    ],
  },
];
