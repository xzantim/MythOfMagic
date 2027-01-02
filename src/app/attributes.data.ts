import type { ItemLineId } from './game.data';
import type { Effects } from './paths.data';
import { softCapped } from './soft-cap';

/**
 * What the player is like: how strong, tough, clever, sure of themselves and quick. They matter most on
 * the Long Stair (delve.data.ts), and help a little with everything else. Saves hold the ids.
 */
export const ATTRIBUTE_IDS = ['might', 'grit', 'wits', 'will', 'grace'] as const;
export type AttributeId = (typeof ATTRIBUTE_IDS)[number];
export type PerAttribute = Record<AttributeId, number>;

export interface Attribute {
  id: AttributeId;
  name: string;
  /** What each point improves everywhere else: 0.001 is 0.1%. */
  gives: { effect: keyof Effects; step: number }[];
}

/** What each point adds. Speed and XP help with everything, so they get half as much. */
const STEP = 0.001;
const STRONG_STEP = STEP / 2;
/** Past this, more points still help, but less and less. */
export const ATTRIBUTE_CAP = 0.1;

export const ATTRIBUTES: Attribute[] = [
  {
    id: 'might',
    name: 'Might',
    gives: [
      { effect: 'gathering', step: STEP },
      { effect: 'buildings', step: STEP },
    ],
  },
  {
    id: 'grit',
    name: 'Grit',
    gives: [
      { effect: 'processing', step: STEP },
      { effect: 'refining', step: STEP },
    ],
  },
  {
    id: 'wits',
    name: 'Wits',
    gives: [
      { effect: 'xp', step: STRONG_STEP },
      { effect: 'researchCost', step: -STEP },
    ],
  },
  {
    id: 'will',
    name: 'Will',
    gives: [{ effect: 'magic', step: STEP }],
  },
  {
    id: 'grace',
    name: 'Grace',
    gives: [
      { effect: 'taskSpeed', step: STRONG_STEP },
      { effect: 'trips', step: STEP },
    ],
  },
];

/** What so many points add to one effect, as a change: 0.02 is 2% more, and -0.02 is 2% less. */
export const attributeBonus = (points: number, step: number): number =>
  Math.sign(step) * softCapped(points * Math.abs(step), ATTRIBUTE_CAP);

// --- Training ------------------------------------------------------------------------------------

export const FIRST_ATTRIBUTE = 1;
/** The highest level that training can reach, before the first seal, and what each seal adds. */
export const FIRST_LIMIT = 20;
export const LIMIT_PER_SEAL = 10;
/** Where all of them start in a new book. */
export const BOOK_ATTRIBUTE = 10;
/** The share of each level that stays after a rewrite. */
export const KEPT_SHARE = 0.5;
/** What the regimen teaches the other four, next to the one that it is for. */
export const OTHERS_SHARE = 0.3;
/** Pushing yourself with full stamina is worth this much training, in seconds. */
export const PUSH_SECONDS = 10 * 60;
/** The least stamina that the player can do that with. */
export const PUSH_STAMINA = 0.25;

/** The seconds of training that it takes to reach level 2, about. */
const TRAINING = 32;
export const attributeXp = (level: number): number => TRAINING * (level ** 1.5 - 1);
/** The level that so much training gives. The tiny extra makes up for rounding. */
export const attributeLevel = (xp: number): number =>
  Math.floor((xp / TRAINING + 1) ** (2 / 3) + 1e-9);

// --- Health and stamina --------------------------------------------------------------------------

export const mostHealth = ({ grit, might }: PerAttribute): number => 40 + 4 * grit + might;
export const mostStamina = ({ grit, grace }: PerAttribute): number => 40 + 2 * grit + 2 * grace;
/** How long it takes to get all of it back at home, in seconds. */
export const HEALTH_SECONDS = 10 * 60;
export const STAMINA_SECONDS = 20 * 60;

// --- Equipment -----------------------------------------------------------------------------------

/**
 * What each kind of item is good for. Rings do nothing here, because the player wears
 * ten.
 */
export const ATTRIBUTE_OF: Partial<Record<ItemLineId, AttributeId>> = {
  staff: 'will',
  tools: 'might',
  lantern: 'wits',
  crook: 'will',
  hood: 'wits',
  circlet: 'wits',
  mask: 'will',
  spectacles: 'wits',
  crown: 'wits',
  robe: 'wits',
  apron: 'grit',
  coat: 'grit',
  cape: 'grace',
  pack: 'might',
  cloak: 'wits',
  mantle: 'grit',
  boots: 'grace',
  sandals: 'grace',
  shoes: 'grace',
  greaves: 'grace',
  amulet: 'will',
  talisman: 'might',
  bell: 'will',
  locket: 'will',
};
/** The points for each tier of an item. A better quality gives more. */
export const POINTS_PER_TIER = 0.5;

// --- Luck ----------------------------------------------------------------------------------------

/**
 * Nobody can train luck, and the game never says how much the player has. It grows while they do many
 * different things: the things that count for momentum. Nothing on the screen gives that away.
 */
export const LUCKY_KINDS = 5;
/** The most that counts in one day, in seconds. */
export const LUCK_PER_DAY = 60 * 60;
/** Losing a fight makes up for itself a little. */
export const LUCK_FOR_LOSING = 5 * 60;
/** And so does letting a frightened monster go, the first time. */
export const LUCK_FOR_WONDERS = 30 * 60;
/** The same for letting a frightened monster go. */
export const LUCK_FOR_KINDNESS = 20 * 60;
/** How much it takes to get about two thirds of the way. */
const LUCK_SCALE = 40 * 3_600;
/** What all the luck in the world adds to any chance. */
export const MOST_LUCK = 0.05;

/** From 0 to nearly 1. */
export const luckOf = (seconds: number): number => 1 - Math.exp(-seconds / LUCK_SCALE);

/** What else gives the player some points: words that they wear, and circles that they have drawn. */
export const OTHER_POINTS = 5;
export const ATTRIBUTE_FROM: Record<string, AttributeId> = {
  Stead: 'grit',
  Ken: 'wits',
  'Circle of Bones': 'grit',
  'Circle of Breath': 'will',
  'Circle of Doors': 'grace',
};
/** How much faster the Hourglass ritual makes training. */
export const HOURGLASS_TRAINING = 2;
