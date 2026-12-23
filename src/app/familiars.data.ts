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
  | 'bee';

/** One thing that a familiar helps with. */
export interface Trait {
  effect: keyof Effects;
  /** How much each of the familiar's levels adds: 0.01 is 1%. */
  perLevel: number;
  /** What the bonus is about, such as "gathered". */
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
    description: 'Comes home with leaves stuck all over it.',
    clue: 'Something rustles where you forage.',
    home: near('foraging'),
    traits: [
      { effect: 'gathering', perLevel: 0.01, text: 'gathered' },
      { effect: 'herbalism', perLevel: 0.02, text: 'mana from herbs and essence' },
    ],
  },
  {
    id: 'squirrel',
    name: 'Squirrel',
    picture: '🐿️',
    description: 'Never drops a thing, and never says where it put it.',
    clue: 'Somebody has nibbled the cones where you chop wood.',
    home: near('woodcutting'),
    traits: [
      { effect: 'processing', perLevel: 0.01, text: 'processed' },
      { effect: 'gathering', perLevel: 0.005, text: 'gathered' },
    ],
  },
  {
    id: 'bat',
    name: 'Bat',
    picture: '🦇',
    description: 'Hears where the stone is hollow.',
    clue: 'Wings flutter in the dark where you mine.',
    home: near('mining'),
    traits: [
      { effect: 'rareFinds', perLevel: 0.02, text: 'rare finds' },
      { effect: 'taskSpeed', perLevel: 0.002, text: 'task speed' },
    ],
  },
  {
    id: 'salamander',
    name: 'Salamander',
    picture: '🦎',
    description: 'Sleeps in the crucible and keeps it warm.',
    clue: 'The coals glow longer than they should when you refine.',
    home: near('refining'),
    traits: [
      { effect: 'refining', perLevel: 0.01, text: 'essence' },
      { effect: 'magic', perLevel: 0.01, text: 'mana from Magic' },
    ],
  },
  {
    id: 'spider',
    name: 'Spider',
    picture: '🕷️',
    description: 'Mends whatever you leave out overnight.',
    clue: 'There is a thread that you did not spin where you process.',
    home: near('processing'),
    traits: [
      { effect: 'itemCost', perLevel: 0.01, text: 'on the price of items' },
      { effect: 'equipment', perLevel: 0.005, text: 'from equipment' },
    ],
  },
  {
    id: 'moth',
    name: 'Lantern moth',
    picture: '🦋',
    description: 'Followed the wisps here, and then you.',
    clue: 'Drawn to anyone who has caught 10 wandering wisps.',
    comes: ({ totals }) => totals.caught >= 10,
    traits: [
      { effect: 'magic', perLevel: 0.015, text: 'mana from Magic' },
      { effect: 'xp', perLevel: 0.002, text: 'skill XP' },
    ],
  },
  {
    id: 'cat',
    name: 'Inkwell cat',
    picture: '🐈',
    description: 'Walked across the wet page, so it is in the myth now.',
    clue: 'Waits on the first page of a new telling.',
    comes: ({ rewrites }) => rewrites >= 1,
    traits: [
      { effect: 'equipment', perLevel: 0.01, text: 'from equipment' },
      { effect: 'rareFinds', perLevel: 0.01, text: 'rare finds' },
    ],
  },
  {
    id: 'stag',
    name: 'Moonlit stag',
    picture: '🦌',
    description: 'Waits at each fork until you catch up.',
    clue: 'Hoofprints, silver at the edges, where the oldest plants grow.',
    home: far('foraging'),
    traits: [
      { effect: 'xp', perLevel: 0.005, text: 'skill XP' },
      { effect: 'gathering', perLevel: 0.005, text: 'gathered' },
    ],
  },
  {
    id: 'owl',
    name: 'Reading owl',
    picture: '🦉',
    description: 'Turns the pages at night, and is rarely wrong.',
    clue: 'A feather marks the page. It fell from the tallest trees.',
    home: far('woodcutting'),
    traits: [
      { effect: 'researchCost', perLevel: 0.015, text: 'on the price of research' },
      { effect: 'xp', perLevel: 0.003, text: 'skill XP' },
    ],
  },
  {
    id: 'dragon',
    name: 'Small dragon',
    picture: '🐉',
    description: 'Says it will be bigger one day.',
    clue: 'Warm air rises from the deepest shafts.',
    home: far('mining'),
    traits: [
      { effect: 'buildings', perLevel: 0.02, text: 'from buildings' },
      { effect: 'refining', perLevel: 0.01, text: 'essence' },
    ],
  },
  {
    id: 'snake',
    name: 'Glass snake',
    picture: '🐍',
    description: 'You see the runes straight through it.',
    clue: 'Something clear moves in the finest essence.',
    home: far('refining'),
    traits: [
      { effect: 'enchanting', perLevel: 0.01, text: 'from enchantments' },
      { effect: 'magic', perLevel: 0.01, text: 'mana from Magic' },
    ],
  },
  {
    id: 'bee',
    name: 'Brass bee',
    picture: '🐝',
    description: 'You made the wings. Nobody knows who made the rest.',
    clue: 'A humming from the bench, but only over your best work.',
    home: far('processing'),
    traits: [
      { effect: 'taskSpeed', perLevel: 0.004, text: 'task speed' },
      { effect: 'processing', perLevel: 0.005, text: 'processed' },
    ],
  },
];
