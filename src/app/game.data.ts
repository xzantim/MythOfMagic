/**
 * Everything there is to buy, gather, research and craft. This file only describes the game; the
 * rules are in game.service.ts. To rebalance the game or add a tier, change the lists here.
 */

export type ResourceId =
  | 'mana'
  | 'herbs'
  | 'moonpetals'
  | 'emberroot'
  | 'pineLogs'
  | 'oakLogs'
  | 'ashLogs'
  | 'copperOre'
  | 'ironOre'
  | 'silverOre'
  | 'copperBars'
  | 'ironBars'
  | 'silverBars'
  | 'feyDew'
  | 'amber'
  | 'roughGems'
  | 'arcaneDust';
export type SkillId = 'foraging' | 'woodcutting' | 'mining';
export type UpgradeId =
  | 'wisp'
  | 'lantern'
  | 'runeCircle'
  | 'leyLine'
  | 'herbGarden'
  | 'lumberCamp'
  | 'copperMine'
  | 'mageTower';
export type ActionId =
  | 'consume.herbs'
  | 'consume.moonpetals'
  | 'consume.emberroot'
  | 'smelt.copper'
  | 'smelt.iron'
  | 'smelt.silver'
  | 'grind.dust';
export type TaskId =
  | 'forage.herbs'
  | 'forage.moonpetals'
  | 'forage.emberroot'
  | 'chop.pine'
  | 'chop.oak'
  | 'chop.ash'
  | 'mine.copper'
  | 'mine.iron'
  | 'mine.silver';
export type ResearchId = 'herbLore' | 'steadyHands' | 'attunement' | 'masonry' | 'deepStudy';
export type SlotId = 'hand' | 'body' | 'charm';
export type ItemId =
  | 'pineStaff'
  | 'copperTools'
  | 'oakStaff'
  | 'ironTools'
  | 'ashStaff'
  | 'barkRobe'
  | 'moonRobe'
  | 'copperRing'
  | 'silverAmulet';

export type EnchantmentId = 'power' | 'swiftness' | 'insight' | 'fortune';

/** The things that equipment, enchantments and research can improve. */
export type BonusId = 'magic' | 'herbalism' | 'gatherSpeed' | 'xp' | 'buildings' | 'rareFinds';

/** Amounts of some resources, such as a cost. Partial means it doesn't have to list them all. */
export type Amounts = Partial<Record<ResourceId, number>>;

export interface Resource {
  id: ResourceId;
  name: string;
  /** The skill level that reveals this resource. Without one, it always shows. */
  unlock?: { skill: SkillId; level: number };
}

export interface Skill {
  id: SkillId;
  name: string;
  /** What the player sometimes finds while using this skill. */
  rare: ResourceId;
}

/** Something the player can buy again and again, which then produces a resource by itself. */
export interface Upgrade {
  id: UpgradeId;
  name: string;
  /** The cost of the first one. */
  baseCost: Amounts;
  /** Each one owned multiplies the next cost by this, so 1.15 means 15% dearer. */
  costGrowth: number;
  produces: ResourceId;
  /** How much one of these produces each second, before bonuses. */
  perSecond: number;
  /** The bonus that raises what this produces. */
  boostedBy: BonusId;
}

/** Something the player clicks to turn some resources into another, once per click. */
export interface Action {
  id: ActionId;
  name: string;
  /** Where the player finds it: the Magic tab, or Crafting in the Equipment tab. */
  area: 'magic' | 'crafting';
  cost: Amounts;
  produces: ResourceId;
  producesAmount: number;
  /** The bonus that raises what this produces, if there is one. */
  boostedBy?: BonusId;
}

/**
 * Something the player does over time. It repeats until the player stops it, and pays out at the
 * end of each loop. Only one task can be active at a time.
 */
export interface Task {
  id: TaskId;
  name: string;
  skill: SkillId;
  /** The skill level needed to start. */
  level: number;
  /** The chance of also finding the skill's rare material in each loop, so 0.04 means 4%. */
  rareChance: number;
  /** Experience in the skill for each loop, before bonuses. */
  xp: number;
  /** How long one loop takes, before bonuses. */
  seconds: number;
  produces: ResourceId;
  producesAmount: number;
}

/** An improvement: 0.25 means 25% better. */
export interface Bonus {
  id: BonusId;
  amount: number;
}

/** Bought once, and works for ever. */
export interface Research {
  id: ResearchId;
  name: string;
  cost: Amounts;
  bonus: Bonus;
}

export interface Slot {
  id: SlotId;
  name: string;
}

/** Crafted once, and only works while equipped. Each slot holds one item. */
export interface Item {
  id: ItemId;
  name: string;
  slot: SlotId;
  cost: Amounts;
  /** The base trait. Improving the item makes it stronger. */
  bonus: Bonus;
}

/** An extra bonus that the player can put on any item, whatever its base trait. */
export interface Enchantment {
  id: EnchantmentId;
  name: string;
  /** The cost of level 1. */
  baseCost: Amounts;
  /** What each level adds. */
  bonus: Bonus;
}

/** The enchantment on an item. */
export interface Enchanted {
  id: EnchantmentId;
  level: number;
}

export const RESOURCES: Resource[] = [
  { id: 'mana', name: 'Mana' },
  { id: 'herbs', name: 'Herbs' },
  { id: 'moonpetals', name: 'Moonpetals', unlock: { skill: 'foraging', level: 5 } },
  { id: 'emberroot', name: 'Emberroot', unlock: { skill: 'foraging', level: 12 } },
  { id: 'pineLogs', name: 'Pine logs' },
  { id: 'oakLogs', name: 'Oak logs', unlock: { skill: 'woodcutting', level: 5 } },
  { id: 'ashLogs', name: 'Ash logs', unlock: { skill: 'woodcutting', level: 12 } },
  { id: 'copperOre', name: 'Copper ore' },
  { id: 'ironOre', name: 'Iron ore', unlock: { skill: 'mining', level: 5 } },
  { id: 'silverOre', name: 'Silver ore', unlock: { skill: 'mining', level: 12 } },
  { id: 'copperBars', name: 'Copper bars' },
  { id: 'ironBars', name: 'Iron bars', unlock: { skill: 'mining', level: 5 } },
  { id: 'silverBars', name: 'Silver bars', unlock: { skill: 'mining', level: 12 } },
  { id: 'feyDew', name: 'Fey dew', unlock: { skill: 'foraging', level: 3 } },
  { id: 'amber', name: 'Amber', unlock: { skill: 'woodcutting', level: 3 } },
  { id: 'roughGems', name: 'Rough gems', unlock: { skill: 'mining', level: 3 } },
  { id: 'arcaneDust', name: 'Arcane dust', unlock: { skill: 'foraging', level: 3 } },
];

/** Looks up a resource's name from its id, such as RESOURCE_NAMES['pineLogs']. */
export const RESOURCE_NAMES = Object.fromEntries(
  RESOURCES.map(({ id, name }) => [id, name]),
) as Record<ResourceId, string>;

export const SKILLS: Skill[] = [
  { id: 'foraging', name: 'Foraging', rare: 'feyDew' },
  { id: 'woodcutting', name: 'Woodcutting', rare: 'amber' },
  { id: 'mining', name: 'Mining', rare: 'roughGems' },
];

// How prices rise. Many games of this kind use the same patterns:
// - Buying another of the same thing costs 15% more each time (costGrowth).
// - A new tier of Magic costs 8 to 9 times the last and produces 4 to 5 times as much, so it is a
//   step up that takes longer to pay for itself: 30 seconds for a Wisp, 3 minutes for a Ley line.
// - Buildings and research take about 3 times as much mana as the one before.
// - Items and smelting take 10 times as much mana for each tier, but only a few more materials.
export const MAGIC_UPGRADES: Upgrade[] = [
  {
    id: 'wisp',
    name: 'Wisp',
    baseCost: { mana: 15 },
    costGrowth: 1.15,
    produces: 'mana',
    perSecond: 0.5,
    boostedBy: 'magic',
  },
  {
    id: 'lantern',
    name: 'Spirit lantern',
    baseCost: { mana: 120 },
    costGrowth: 1.15,
    produces: 'mana',
    perSecond: 2,
    boostedBy: 'magic',
  },
  {
    id: 'runeCircle',
    name: 'Rune circle',
    baseCost: { mana: 1_000 },
    costGrowth: 1.15,
    produces: 'mana',
    perSecond: 10,
    boostedBy: 'magic',
  },
  {
    id: 'leyLine',
    name: 'Ley line',
    baseCost: { mana: 9_000 },
    costGrowth: 1.15,
    produces: 'mana',
    perSecond: 50,
    boostedBy: 'magic',
  },
];

// Buildings gather slowly without the player.
export const BUILDINGS: Upgrade[] = [
  {
    id: 'herbGarden',
    name: 'Herb garden',
    baseCost: { mana: 50, pineLogs: 15 },
    costGrowth: 1.15,
    produces: 'herbs',
    perSecond: 0.05,
    boostedBy: 'buildings',
  },
  {
    id: 'lumberCamp',
    name: 'Lumber camp',
    baseCost: { mana: 150, pineLogs: 20, copperBars: 2 },
    costGrowth: 1.15,
    produces: 'pineLogs',
    perSecond: 0.05,
    boostedBy: 'buildings',
  },
  {
    id: 'copperMine',
    name: 'Copper mine',
    baseCost: { mana: 500, pineLogs: 25, copperBars: 4 },
    costGrowth: 1.15,
    produces: 'copperOre',
    perSecond: 0.05,
    boostedBy: 'buildings',
  },
  {
    id: 'mageTower',
    name: 'Mage tower',
    baseCost: { mana: 1_500, oakLogs: 25, ironBars: 5 },
    costGrowth: 1.15,
    produces: 'mana',
    perSecond: 25,
    boostedBy: 'buildings',
  },
];

export const ACTIONS: Action[] = [
  {
    id: 'consume.herbs',
    name: 'Consume herbs',
    area: 'magic',
    cost: { herbs: 1 },
    produces: 'mana',
    producesAmount: 5,
    boostedBy: 'herbalism',
  },
  {
    id: 'consume.moonpetals',
    name: 'Steep moonpetals',
    area: 'magic',
    cost: { moonpetals: 1 },
    produces: 'mana',
    producesAmount: 40,
    boostedBy: 'herbalism',
  },
  {
    id: 'consume.emberroot',
    name: 'Burn emberroot',
    area: 'magic',
    cost: { emberroot: 1 },
    produces: 'mana',
    producesAmount: 300,
    boostedBy: 'herbalism',
  },
  {
    id: 'smelt.copper',
    name: 'Smelt copper',
    area: 'crafting',
    cost: { copperOre: 2, mana: 10 },
    produces: 'copperBars',
    producesAmount: 1,
  },
  {
    id: 'smelt.iron',
    name: 'Smelt iron',
    area: 'crafting',
    cost: { ironOre: 2, mana: 100 },
    produces: 'ironBars',
    producesAmount: 1,
  },
  {
    id: 'smelt.silver',
    name: 'Smelt silver',
    area: 'crafting',
    cost: { silverOre: 2, mana: 1_000 },
    produces: 'silverBars',
    producesAmount: 1,
  },
  {
    id: 'grind.dust',
    name: 'Grind herbs',
    area: 'crafting',
    cost: { herbs: 5, mana: 50 },
    produces: 'arcaneDust',
    producesAmount: 1,
  },
];

// Higher tiers take longer, but give more experience for each second spent.
export const TASKS: Task[] = [
  {
    id: 'forage.herbs',
    name: 'Forage for herbs',
    skill: 'foraging',
    level: 1,
    rareChance: 0.04,
    xp: 10,
    seconds: 10,
    produces: 'herbs',
    producesAmount: 1,
  },
  {
    id: 'forage.moonpetals',
    name: 'Pick moonpetals',
    skill: 'foraging',
    level: 5,
    rareChance: 0.06,
    xp: 20,
    seconds: 15,
    produces: 'moonpetals',
    producesAmount: 1,
  },
  {
    id: 'forage.emberroot',
    name: 'Dig up emberroot',
    skill: 'foraging',
    level: 12,
    rareChance: 0.08,
    xp: 35,
    seconds: 20,
    produces: 'emberroot',
    producesAmount: 1,
  },
  {
    id: 'chop.pine',
    name: 'Chop pine',
    skill: 'woodcutting',
    level: 1,
    rareChance: 0.04,
    xp: 10,
    seconds: 10,
    produces: 'pineLogs',
    producesAmount: 1,
  },
  {
    id: 'chop.oak',
    name: 'Chop oak',
    skill: 'woodcutting',
    level: 5,
    rareChance: 0.06,
    xp: 20,
    seconds: 15,
    produces: 'oakLogs',
    producesAmount: 1,
  },
  {
    id: 'chop.ash',
    name: 'Chop ash',
    skill: 'woodcutting',
    level: 12,
    rareChance: 0.08,
    xp: 35,
    seconds: 20,
    produces: 'ashLogs',
    producesAmount: 1,
  },
  {
    id: 'mine.copper',
    name: 'Mine copper',
    skill: 'mining',
    level: 1,
    rareChance: 0.04,
    xp: 10,
    seconds: 10,
    produces: 'copperOre',
    producesAmount: 1,
  },
  {
    id: 'mine.iron',
    name: 'Mine iron',
    skill: 'mining',
    level: 5,
    rareChance: 0.06,
    xp: 20,
    seconds: 15,
    produces: 'ironOre',
    producesAmount: 1,
  },
  {
    id: 'mine.silver',
    name: 'Mine silver',
    skill: 'mining',
    level: 12,
    rareChance: 0.08,
    xp: 35,
    seconds: 20,
    produces: 'silverOre',
    producesAmount: 1,
  },
];

export const RESEARCH: Research[] = [
  {
    id: 'herbLore',
    name: 'Herb lore',
    cost: { mana: 150, herbs: 10 },
    bonus: { id: 'herbalism', amount: 0.5 },
  },
  {
    id: 'steadyHands',
    name: 'Steady hands',
    cost: { mana: 500, pineLogs: 15 },
    bonus: { id: 'gatherSpeed', amount: 0.1 },
  },
  {
    id: 'attunement',
    name: 'Attunement',
    cost: { mana: 1_500, moonpetals: 15 },
    bonus: { id: 'magic', amount: 0.25 },
  },
  {
    id: 'masonry',
    name: 'Masonry',
    cost: { mana: 5_000, oakLogs: 20, ironBars: 5 },
    bonus: { id: 'buildings', amount: 0.5 },
  },
  {
    id: 'deepStudy',
    name: 'Deep study',
    cost: { mana: 15_000, emberroot: 15, silverBars: 5 },
    bonus: { id: 'xp', amount: 0.25 },
  },
];

export const SLOTS: Slot[] = [
  { id: 'hand', name: 'Hand' },
  { id: 'body', name: 'Body' },
  { id: 'charm', name: 'Charm' },
];

// Staffs and tools share the hand slot, so the player chooses between mana and gathering.
export const ITEMS: Item[] = [
  {
    id: 'pineStaff',
    name: 'Pine staff',
    slot: 'hand',
    cost: { mana: 150, pineLogs: 10 },
    bonus: { id: 'magic', amount: 0.25 },
  },
  {
    id: 'copperTools',
    name: 'Copper tools',
    slot: 'hand',
    cost: { mana: 150, pineLogs: 10, copperBars: 4 },
    bonus: { id: 'gatherSpeed', amount: 0.2 },
  },
  {
    id: 'oakStaff',
    name: 'Oak staff',
    slot: 'hand',
    cost: { mana: 1_500, oakLogs: 15, ironBars: 3 },
    bonus: { id: 'magic', amount: 0.6 },
  },
  {
    id: 'ironTools',
    name: 'Iron tools',
    slot: 'hand',
    cost: { mana: 1_500, oakLogs: 15, ironBars: 6 },
    bonus: { id: 'gatherSpeed', amount: 0.45 },
  },
  {
    id: 'ashStaff',
    name: 'Ash staff',
    slot: 'hand',
    cost: { mana: 15_000, ashLogs: 20, silverBars: 5 },
    bonus: { id: 'magic', amount: 1.2 },
  },
  {
    id: 'barkRobe',
    name: 'Barkweave robe',
    slot: 'body',
    cost: { mana: 150, herbs: 15, pineLogs: 10 },
    bonus: { id: 'xp', amount: 0.15 },
  },
  {
    id: 'moonRobe',
    name: 'Moonpetal robe',
    slot: 'body',
    cost: { mana: 1_500, moonpetals: 20, oakLogs: 15 },
    bonus: { id: 'xp', amount: 0.35 },
  },
  {
    id: 'copperRing',
    name: 'Copper ring',
    slot: 'charm',
    cost: { mana: 150, copperBars: 4 },
    bonus: { id: 'gatherSpeed', amount: 0.1 },
  },
  {
    id: 'silverAmulet',
    name: 'Silver amulet',
    slot: 'charm',
    cost: { mana: 15_000, silverBars: 6 },
    bonus: { id: 'magic', amount: 0.4 },
  },
];

/** An item can be improved this many times. */
export const MAX_IMPROVEMENTS = 10;
/** Each improvement adds this share of the item's base trait, so +10 doubles it. */
export const IMPROVEMENT_STEP = 0.1;
/** The first improvement costs this share of what the item cost to make. */
export const IMPROVEMENT_COST = 0.5;
export const IMPROVEMENT_COST_GROWTH = 1.15;

// Each enchantment needs the rare material from one skill, and Fortune needs all three.
export const ENCHANTMENTS: Enchantment[] = [
  {
    id: 'power',
    name: 'Power',
    baseCost: { mana: 500, roughGems: 1, arcaneDust: 2 },
    bonus: { id: 'magic', amount: 0.1 },
  },
  {
    id: 'swiftness',
    name: 'Swiftness',
    baseCost: { mana: 500, amber: 1, arcaneDust: 2 },
    bonus: { id: 'gatherSpeed', amount: 0.05 },
  },
  {
    id: 'insight',
    name: 'Insight',
    baseCost: { mana: 500, feyDew: 1, arcaneDust: 2 },
    bonus: { id: 'xp', amount: 0.1 },
  },
  {
    id: 'fortune',
    name: 'Fortune',
    baseCost: { mana: 500, feyDew: 1, amber: 1, roughGems: 1, arcaneDust: 2 },
    bonus: { id: 'rareFinds', amount: 0.25 },
  },
];

export const MAX_ENCHANTMENT_LEVEL = 3;
/** Steeper than other prices, because there are only three levels. */
export const ENCHANTMENT_COST_GROWTH = 1.5;

/** What each bonus is called on screen. */
export const BONUS_NAMES: Record<BonusId, string> = {
  magic: 'mana from Magic upgrades',
  herbalism: 'mana from plants',
  gatherSpeed: 'gathering speed',
  xp: 'skill XP',
  buildings: 'building output',
  rareFinds: 'chance of rare finds',
};

const FIRST_LEVEL_XP = 80;
const LEVEL_XP_GROWTH = 1.1;

/** Works out a skill's level from its total experience. Each level needs 10% more than the last. */
export function levelProgress(xp: number): {
  level: number;
  xpIntoLevel: number;
  xpNeeded: number;
} {
  let level = 1;
  let xpIntoLevel = xp;
  let xpNeeded = FIRST_LEVEL_XP;
  while (xpIntoLevel >= xpNeeded) {
    xpIntoLevel -= xpNeeded;
    level++;
    xpNeeded = Math.round(FIRST_LEVEL_XP * LEVEL_XP_GROWTH ** (level - 1));
  }
  return { level, xpIntoLevel, xpNeeded };
}

/** Multiplies every amount in a cost, and rounds up to whole numbers. */
export function scaleAmounts(amounts: Amounts, factor: number): Amounts {
  const scaled: Amounts = {};
  for (const { id, amount } of listAmounts(amounts)) scaled[id] = Math.ceil(amount * factor);
  return scaled;
}

/** Turns amounts such as { herbs: 1 } into a list that a template can loop over. */
export function listAmounts(amounts: Amounts): { id: ResourceId; name: string; amount: number }[] {
  return RESOURCES.flatMap(({ id, name }) => {
    const amount = amounts[id];
    return amount === undefined ? [] : [{ id, name, amount }];
  });
}
