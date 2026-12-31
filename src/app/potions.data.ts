import {
  Amounts,
  FAMILIES,
  Family,
  FamilyId,
  PotionId,
  RESOURCE_NAMES,
  TIERS,
  TIER_LEVELS,
  Tier,
  essenceId,
  potionId,
} from './game.data';
import type { Effects } from './paths.data';
import { boonText } from './quests.data';

/** How long one bottle works. Drinking more of the same makes it last longer. */
export const POTION_SECONDS = 10 * 60;
/** The most that the player can drink ahead. It covers a night's sleep. */
export const MOST_POTION_SECONDS = 12 * 3_600;

/** How many potions of a kind can work at once: one, or two for an Alchemist. */
export const POTION_PLACES = 1;
export const MOST_PLACES = 2;

// --- What each potion does -----------------------------------------------------------------------

type Effect = keyof Effects;

/** What a potion of tier 1 adds if this is the only thing it does: 0.1 is 10%. */
const STRENGTHS: Partial<Record<Effect, number>> = {
  xp: 0.075,
  gathering: 0.075,
  herbalism: 0.18,
  rareFinds: 0.12,
  trips: 0.1,
  learning: 0.15,
  candles: 0.1,
  digLuck: 0.12,

  taskSpeed: 0.055,
  magic: 0.18,
  enchanting: 0.06,
  words: 0.1,
  equipment: 0.05,
  leads: 0.1,
  runecrafting: 0.1,
  researchCost: 0.06,

  processing: 0.1,
  refining: 0.1,
  refineSuccess: 0.07,
  buildings: 0.18,
  itemCost: 0.06,
  alchemy: 0.1,
};

/**
 * What each potion does, lowest tier first, with its main effect in front. No two potions of a kind
 * do the same, and higher tiers do more things at once.
 */
const EFFECTS: Record<FamilyId, Effect[][]> = {
  plants: [
    ['xp'],
    ['herbalism'],
    ['gathering'],
    ['rareFinds'],
    ['candles', 'rareFinds'],
    ['herbalism', 'trips'],
    ['gathering', 'digLuck'],
    ['learning', 'trips'],
    ['candles', 'gathering'],
    ['xp', 'learning'],
    ['xp', 'candles', 'gathering'],
    ['digLuck', 'rareFinds', 'xp'],
    ['learning', 'candles', 'herbalism'],
    ['rareFinds', 'digLuck', 'trips'],
    ['gathering', 'trips', 'herbalism'],
    ['xp', 'rareFinds', 'learning'],
    ['xp', 'digLuck', 'candles', 'learning'],
    ['rareFinds', 'learning', 'herbalism', 'trips'],
    ['gathering', 'trips', 'rareFinds', 'candles'],
    ['gathering', 'digLuck', 'herbalism', 'xp'],
    ['herbalism', 'xp', 'candles', 'learning'],
    ['learning', 'gathering', 'trips', 'herbalism'],
    ['xp', 'trips', 'gathering', 'candles', 'herbalism'],
    ['candles', 'xp', 'gathering', 'digLuck', 'learning'],
    ['gathering', 'digLuck', 'rareFinds', 'trips', 'herbalism'],
    ['rareFinds', 'gathering', 'learning', 'candles', 'herbalism'],
    ['xp', 'gathering', 'rareFinds', 'trips', 'learning'],
  ],
  wood: [
    ['taskSpeed'],
    ['magic'],
    ['equipment'],
    ['leads'],
    ['taskSpeed', 'enchanting'],
    ['equipment', 'taskSpeed'],
    ['runecrafting', 'taskSpeed'],
    ['taskSpeed', 'magic'],
    ['equipment', 'enchanting'],
    ['magic', 'researchCost'],
    ['leads', 'magic', 'taskSpeed'],
    ['taskSpeed', 'magic', 'equipment'],
    ['magic', 'words', 'enchanting'],
    ['leads', 'equipment', 'runecrafting'],
    ['enchanting', 'equipment', 'words'],
    ['words', 'taskSpeed', 'researchCost'],
    ['magic', 'leads', 'researchCost', 'equipment'],
    ['equipment', 'enchanting', 'runecrafting', 'taskSpeed'],
    ['taskSpeed', 'leads', 'runecrafting', 'magic'],
    ['leads', 'words', 'researchCost', 'enchanting'],
    ['enchanting', 'words', 'equipment', 'magic'],
    ['taskSpeed', 'equipment', 'enchanting', 'researchCost'],
    ['taskSpeed', 'runecrafting', 'leads', 'words', 'equipment'],
    ['equipment', 'taskSpeed', 'enchanting', 'magic', 'runecrafting'],
    ['magic', 'equipment', 'words', 'leads', 'researchCost'],
    ['runecrafting', 'enchanting', 'taskSpeed', 'words', 'magic'],
    ['taskSpeed', 'magic', 'equipment', 'enchanting', 'words'],
  ],
  metals: [
    ['processing'],
    ['buildings'],
    ['refineSuccess'],
    ['itemCost'],
    ['buildings', 'itemCost'],
    ['processing', 'buildings'],
    ['researchCost', 'buildings'],
    ['refining', 'buildings'],
    ['alchemy', 'refineSuccess'],
    ['processing', 'refining'],
    ['itemCost', 'refineSuccess', 'alchemy'],
    ['buildings', 'researchCost', 'refineSuccess'],
    ['processing', 'itemCost', 'researchCost'],
    ['alchemy', 'buildings', 'refining'],
    ['buildings', 'processing', 'alchemy'],
    ['refining', 'refineSuccess', 'itemCost'],
    ['refineSuccess', 'researchCost', 'processing', 'itemCost'],
    ['buildings', 'itemCost', 'refining', 'alchemy'],
    ['processing', 'buildings', 'alchemy', 'researchCost'],
    ['researchCost', 'buildings', 'refineSuccess', 'refining'],
    ['refining', 'refineSuccess', 'alchemy', 'processing'],
    ['processing', 'itemCost', 'alchemy', 'refineSuccess'],
    ['processing', 'refining', 'researchCost', 'buildings', 'alchemy'],
    ['itemCost', 'buildings', 'processing', 'refineSuccess', 'refining'],
    ['buildings', 'refining', 'researchCost', 'itemCost', 'alchemy'],
    ['refineSuccess', 'itemCost', 'researchCost', 'processing', 'alchemy'],
    ['buildings', 'processing', 'refining', 'itemCost', 'alchemy'],
  ],
};

/**
 * The strength of the main effect and of each other one, for a potion with one effect, two effects
 * and so on. More effects make each of them weaker, but add up to more.
 */
const MAIN_SHARES = [1, 0.95, 0.9, 0.85, 0.8];
const OTHER_SHARES = [0, 0.65, 0.6, 0.55, 0.5];
/** Each tier adds this share of the strength of tier 1. */
const PER_TIER = 0.05;

// --- Concentrating -------------------------------------------------------------------------------

/** How far a potion is concentrated. 0 is the potion as it was brewed. */
export type Step = 0 | 1 | 2 | 3 | 4 | 5;

export interface Concentration {
  step: Step;
  /** What goes in front of the potion's name. */
  name: string;
  /** What the potion's effects are multiplied by. */
  strength: number;
  /** The Alchemy levels that this step takes on top of the one for the potion. */
  levels: number;
  /** What one bottle takes: bottles of the step before it, essence of the same tier, and a rare material. */
  bottles: number;
  essence: number;
  rare: number;
  /** What each drawback takes away before the player makes it smaller. Without any, there is none. */
  drawbacks: number[];
}

export const CONCENTRATIONS: Concentration[] = [
  { step: 0, name: '', strength: 1, levels: 0, bottles: 1, essence: 0, rare: 0, drawbacks: [] },
  {
    step: 1,
    name: 'Strong',
    strength: 1.4,
    levels: 10,
    bottles: 3,
    essence: 1,
    rare: 0,
    drawbacks: [],
  },
  {
    step: 2,
    name: 'Potent',
    strength: 1.8,
    levels: 25,
    bottles: 2,
    essence: 1,
    rare: 0,
    drawbacks: [],
  },
  {
    step: 3,
    name: 'Fierce',
    strength: 2.3,
    levels: 45,
    bottles: 2,
    essence: 1,
    rare: 1,
    drawbacks: [0.05],
  },
  {
    step: 4,
    name: 'Perilous',
    strength: 3.2,
    levels: 70,
    bottles: 2,
    essence: 1,
    rare: 1,
    drawbacks: [0.1],
  },
  {
    step: 5,
    name: 'Primal',
    strength: 4.5,
    levels: 100,
    bottles: 2,
    essence: 1,
    rare: 1,
    drawbacks: [0.16, 0.08],
  },
];
/** The steps that the player can choose between when they concentrate something. */
export const STEPS_UP = CONCENTRATIONS.slice(1);

/** By the highest level, the player can concentrate every potion as far as it goes. */
const LAST_STEPS = 195;
/** The player can keep this many bottles of each concentrated potion. */
export const MOST_BOTTLES = 100;

/** Each level above the one that a step needs takes this share off its drawbacks, up to a limit. */
export const SOFTER_PER_LEVEL = 0.01;
export const MOST_FROM_LEVELS = 0.5;

/** What the potions of each family can take away. None of these is something that the family gives. */
const DRAWBACKS: Record<FamilyId, Effect[]> = {
  plants: ['buildings', 'magic', 'taskSpeed', 'processing'],
  wood: ['gathering', 'buildings', 'xp', 'refining'],
  metals: ['magic', 'gathering', 'xp', 'taskSpeed'],
};
/** Losing some of these hurts more than losing the same share of another, so they lose less. */
const DRAWBACK_SHARES: Partial<Record<Effect, number>> = {
  xp: 0.5,
  taskSpeed: 0.5,
  gathering: 0.8,
};

/** How many tiles a bottle of oil lights up in a dig. */
export const oilTiles = (tier: Tier): number => 4 + Math.floor(tier / 4);
/** The share of a trip's time that a tonic saves: 0.15 is 15%. */
export const tonicSaves = (tier: Tier): number => 0.15 + 0.01 * (tier - 1);
/** The bottles that the familiar needs for a trip: one for each hour. */
export const tonicBottles = (hours: number): number => Math.ceil(hours);

/** A potion that the player can use. */
export interface Potion {
  id: PotionId;
  tier: Tier;
  family: Family;
  /** The Alchemy level that brewing it takes. */
  level: number;
  /** What it improves, the main effect first. */
  effects: Effect[];
  /** What it makes worse once it's concentrated far enough. */
  drawbacks: Effect[];
}

export const POTIONS: Potion[] = FAMILIES.flatMap((family) =>
  TIERS.map((tier) => {
    const bad = DRAWBACKS[family.id];
    return {
      id: potionId(family, tier),
      tier,
      family,
      level: TIER_LEVELS[tier - 1],
      effects: EFFECTS[family.id][tier - 1],
      drawbacks: [bad[(tier - 1) % bad.length], bad[tier % bad.length]],
    };
  }),
);

/** One thing that a potion changes: 0.1 is 10% more, or 10% less of a cost. A drawback is negative. */
export interface PotionEffect {
  id: Effect;
  amount: number;
}

const isCost = (id: Effect): boolean => id === 'itemCost' || id === 'researchCost';

/** What a potion gives, for a player whose potions are this strong. */
export function potionGains({ effects, tier }: Potion, step: Step, strength = 1): PotionEffect[] {
  const others = effects.length - 1;
  const factor = (1 + PER_TIER * (tier - 1)) * CONCENTRATIONS[step].strength * strength;
  return effects.map((id, place) => {
    const amount = STRENGTHS[id]! * (place === 0 ? MAIN_SHARES : OTHER_SHARES)[others] * factor;
    // Twice as strong halves a cost. Then even the strongest potion never makes anything free.
    return { id, amount: isCost(id) ? amount / (1 + amount) : amount };
  });
}

/** What a potion takes away. Softening of 0.4 makes that 40% smaller. */
export function potionLosses({ drawbacks }: Potion, step: Step, softening = 0): PotionEffect[] {
  return CONCENTRATIONS[step].drawbacks
    .map((share, place) => {
      const id = drawbacks[place];
      return { id, amount: -share * (DRAWBACK_SHARES[id] ?? 1) * (1 - softening) };
    })
    .filter(({ amount }) => amount < -0.0005); // less than that would read as 0%
}

/** What an effect multiplies by. */
export const potionFactor = ({ id, amount }: PotionEffect): number =>
  isCost(id) ? 1 - amount : 1 + amount;

/** An effect in words, such as "+7.5% skill XP" or "−4% building output". */
export const potionText = ({ id, amount }: PotionEffect): string =>
  amount < 0 ? boonText(id, -amount).replace('+', '−') : boonText(id, amount);

/** The Alchemy level that it takes to concentrate a potion this far. */
export function stepLevel({ level }: Potion, step: Step): number {
  if (step === 0) return level;
  return Math.max(level, Math.min(level + CONCENTRATIONS[step].levels, LAST_STEPS + step));
}

/**
 * What one bottle of a concentrated potion takes from the store. Only the first step takes ordinary
 * bottles; see weakerBottles() for the others. `share` is less than 1 for whoever wastes less.
 */
export function stepCost({ id, family, tier }: Potion, step: Step, share = 1): Amounts {
  const { bottles, essence, rare } = CONCENTRATIONS[step];
  const cost: Amounts = {};
  if (step === 1) cost[id] = Math.round(bottles * share);
  cost[essenceId(family, tier)] = essence;
  if (rare > 0) cost[family.rare] = rare;
  return cost;
}

/** How many bottles of the step before one bottle takes, for every step after the first. */
export const weakerBottles = (step: Step): number => (step > 1 ? CONCENTRATIONS[step].bottles : 0);

/** The name of a potion, such as "Herb tonic" or "Strong herb tonic". */
export function potionName({ id }: Potion, step: Step): string {
  const name = RESOURCE_NAMES[id];
  return step === 0 ? name : `${CONCENTRATIONS[step].name} ${name.toLowerCase()}`;
}

/** What saves and signals call a potion that is concentrated this far. */
export const potionKey = ({ id }: Potion, step: Step): string => `${id}.${step}`;
