/** What a path, a challenge, an unlock, a study or a ritual changes. Each number multiplies something, so 1 means no change. */
export interface Effects {
  /** Mana from herbs and essence. */
  herbalism: number;
  /** Mana from Magic upgrades. */
  magic: number;
  buildings: number;
  /** Materials from gathering. */
  gathering: number;
  /** Essence from refining. */
  refining: number;
  /** Goods from processing. */
  processing: number;
  /** Potions from alchemy. */
  alchemy: number;
  /** Runes from runecrafting. */
  runecrafting: number;
  /** The chance of rare finds. */
  rareFinds: number;
  researchCost: number;
  taskSpeed: number;
  xp: number;
  /** What it costs to make and improve items. */
  itemCost: number;
  /** How strong enchantments are. */
  enchanting: number;
  /** How strong items are, with their enchantments. */
  equipment: number;
  refineSuccess: number;
}

export const NO_EFFECTS: Effects = {
  herbalism: 1,
  magic: 1,
  buildings: 1,
  gathering: 1,
  refining: 1,
  processing: 1,
  alchemy: 1,
  runecrafting: 1,
  rareFinds: 1,
  researchCost: 1,
  taskSpeed: 1,
  xp: 1,
  itemCost: 1,
  enchanting: 1,
  equipment: 1,
  refineSuccess: 1,
};

export type PathId = 'herbalist' | 'forester' | 'smith' | 'enchanter';

/** A way to play one run. The player picks it when they rewrite the myth. */
export interface Path {
  id: PathId;
  name: string;
  description: string;
  /** What changes during the run. Partial means that a path lists only what it changes. */
  effects: Partial<Effects>;
  /** How many times an item can be improved, if that is different on this path. */
  maxImprovements?: number;
  /** What the player keeps for ever after their first run on this path. */
  reward: Partial<Effects>;
  rewardText: string;
}

/** The story must have finished this chapter before the player can pick a path. */
export const PATHS_CHAPTER = 10;

export const PATHS: Path[] = [
  {
    id: 'herbalist',
    name: 'Herbalist',
    description:
      'Herbs and essence give three times as much mana. Magic upgrades give half as much.',
    effects: { herbalism: 3, magic: 0.5 },
    reward: { herbalism: 1.25 },
    rewardText: '+25% mana from herbs and essence',
  },
  {
    id: 'forester',
    name: 'Forester',
    description: 'Buildings produce three times as much. Tasks are 10% slower.',
    effects: { buildings: 3, taskSpeed: 0.9 },
    reward: { buildings: 1.25 },
    rewardText: '+25% building output',
  },
  {
    id: 'smith',
    name: 'Smith',
    description: 'Items cost half as much and can be improved up to +15. Skills gain 25% less XP.',
    effects: { itemCost: 0.5, xp: 0.75 },
    maxImprovements: 15,
    reward: { itemCost: 0.9 },
    rewardText: 'Items cost 10% less',
  },
  {
    id: 'enchanter',
    name: 'Enchanter',
    description: 'Enchantments are twice as strong. Items can only be improved up to +5.',
    effects: { enchanting: 2 },
    maxImprovements: 5,
    reward: { enchanting: 1.1 },
    rewardText: 'Enchantments are 10% stronger',
  },
];

/** Multiplies several sets of effects together. */
export function combineEffects(all: Partial<Effects>[]): Effects {
  const total = { ...NO_EFFECTS };
  for (const effects of all) {
    for (const [id, factor] of Object.entries(effects) as [keyof Effects, number][]) {
      total[id] *= factor;
    }
  }
  return total;
}
