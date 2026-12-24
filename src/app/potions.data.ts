import { FAMILIES, Family, FamilyId, PotionId, STEPS, TIERS, Tier, potionId } from './game.data';
import { Effects } from './paths.data';

export type PotionUseId = 'mind' | 'fingers' | 'tools' | 'lamps' | 'bench' | 'walls';

/** One of the two ways to use a kind of potion. */
export interface PotionUse {
  id: PotionUseId;
  family: FamilyId;
  /** What follows the potion's name: "Oak oil on your tools". */
  name: string;
  /** What it makes better, for the end of "+10% ...". */
  text: string;
  improves: (keyof Effects)[];
  /** The bonus that a potion of tier 1 gives, and what each whole step up after it adds. */
  first: number;
  perTier: number;
}

/** How long one bottle works. Drinking more of the same makes it last longer. */
export const POTION_SECONDS = 10 * 60;
/** The most that the player can drink ahead. It covers a night's sleep. */
export const MOST_POTION_SECONDS = 12 * 3_600;

export const POTION_USES: PotionUse[] = [
  {
    id: 'mind',
    family: 'plants',
    name: 'to clear your head',
    text: 'skill XP',
    improves: ['xp'],
    first: 0.065,
    perTier: 0.015,
  },
  {
    id: 'fingers',
    family: 'plants',
    name: 'for green fingers',
    text: 'materials gathered',
    improves: ['gathering'],
    first: 0.065,
    perTier: 0.015,
  },
  {
    id: 'tools',
    family: 'wood',
    name: 'on your tools',
    text: 'task speed',
    improves: ['taskSpeed'],
    first: 0.05,
    perTier: 0.01,
  },
  {
    id: 'lamps',
    family: 'wood',
    name: 'in your lamps',
    text: 'mana from Magic, herbs and essence',
    improves: ['magic', 'herbalism'],
    first: 0.14,
    perTier: 0.04,
  },
  {
    id: 'bench',
    family: 'metals',
    name: 'on the workbench',
    text: 'essence, goods, potions and runes made',
    improves: ['refining', 'processing', 'alchemy', 'runecrafting'],
    first: 0.065,
    perTier: 0.015,
  },
  {
    id: 'walls',
    family: 'metals',
    name: 'on the walls',
    text: 'building output',
    improves: ['buildings'],
    first: 0.14,
    perTier: 0.04,
  },
];

/** What a use adds with a potion of some tier: 0.1 is 10%. */
export const potionBonus = ({ first, perTier }: PotionUse, tier: Tier): number =>
  first + perTier * (STEPS[tier - 1] - 1);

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
}

export const POTIONS: Potion[] = FAMILIES.flatMap((family) =>
  TIERS.map((tier) => ({ id: potionId(family, tier), tier, family })),
);
