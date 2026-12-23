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
  | 'silverBars';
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
  | 'smelt.silver';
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

/** The things that equipment and research can improve. */
export type BonusId = 'magic' | 'herbalism' | 'gatherSpeed' | 'xp' | 'buildings';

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
  bonus: Bonus;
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
];

export const SKILLS: Skill[] = [
  { id: 'foraging', name: 'Foraging' },
  { id: 'woodcutting', name: 'Woodcutting' },
  { id: 'mining', name: 'Mining' },
];

// Each tier costs 10 to 12 times the last and produces 4 to 5 times as much. So a new tier is a big
// step up, but takes longer to pay for itself: 30 seconds for a Wisp, 7 minutes for a Ley line.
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
    baseCost: { mana: 150 },
    costGrowth: 1.15,
    produces: 'mana',
    perSecond: 2,
    boostedBy: 'magic',
  },
  {
    id: 'runeCircle',
    name: 'Rune circle',
    baseCost: { mana: 1_800 },
    costGrowth: 1.15,
    produces: 'mana',
    perSecond: 10,
    boostedBy: 'magic',
  },
  {
    id: 'leyLine',
    name: 'Ley line',
    baseCost: { mana: 22_000 },
    costGrowth: 1.15,
    produces: 'mana',
    perSecond: 50,
    boostedBy: 'magic',
  },
];

// Buildings gather slowly without the player. Their cost grows faster than magic's, because
// materials matter for longer.
export const BUILDINGS: Upgrade[] = [
  {
    id: 'herbGarden',
    name: 'Herb garden',
    baseCost: { mana: 50, pineLogs: 15 },
    costGrowth: 1.2,
    produces: 'herbs',
    perSecond: 0.05,
    boostedBy: 'buildings',
  },
  {
    id: 'lumberCamp',
    name: 'Lumber camp',
    baseCost: { mana: 200, pineLogs: 25, copperBars: 2 },
    costGrowth: 1.2,
    produces: 'pineLogs',
    perSecond: 0.05,
    boostedBy: 'buildings',
  },
  {
    id: 'copperMine',
    name: 'Copper mine',
    baseCost: { mana: 500, pineLogs: 40, copperBars: 5 },
    costGrowth: 1.2,
    produces: 'copperOre',
    perSecond: 0.05,
    boostedBy: 'buildings',
  },
  {
    id: 'mageTower',
    name: 'Mage tower',
    baseCost: { mana: 5_000, oakLogs: 30, ironBars: 5 },
    costGrowth: 1.2,
    produces: 'mana',
    perSecond: 25,
    boostedBy: 'buildings',
  },
];

export const ACTIONS: Action[] = [
  {
    id: 'consume.herbs',
    name: 'Consume herbs',
    cost: { herbs: 1 },
    produces: 'mana',
    producesAmount: 5,
    boostedBy: 'herbalism',
  },
  {
    id: 'consume.moonpetals',
    name: 'Steep moonpetals',
    cost: { moonpetals: 1 },
    produces: 'mana',
    producesAmount: 40,
    boostedBy: 'herbalism',
  },
  {
    id: 'consume.emberroot',
    name: 'Burn emberroot',
    cost: { emberroot: 1 },
    produces: 'mana',
    producesAmount: 300,
    boostedBy: 'herbalism',
  },
  {
    id: 'smelt.copper',
    name: 'Smelt copper',
    cost: { copperOre: 2, mana: 10 },
    produces: 'copperBars',
    producesAmount: 1,
  },
  {
    id: 'smelt.iron',
    name: 'Smelt iron',
    cost: { ironOre: 2, mana: 80 },
    produces: 'ironBars',
    producesAmount: 1,
  },
  {
    id: 'smelt.silver',
    name: 'Smelt silver',
    cost: { silverOre: 2, mana: 600 },
    produces: 'silverBars',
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
    cost: { mana: 100, herbs: 10 },
    bonus: { id: 'herbalism', amount: 0.5 },
  },
  {
    id: 'steadyHands',
    name: 'Steady hands',
    cost: { mana: 500, pineLogs: 20 },
    bonus: { id: 'gatherSpeed', amount: 0.1 },
  },
  {
    id: 'attunement',
    name: 'Attunement',
    cost: { mana: 2_000, moonpetals: 15 },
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
    cost: { mana: 25_000, emberroot: 10, silverBars: 3 },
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
    cost: { mana: 50, pineLogs: 10 },
    bonus: { id: 'magic', amount: 0.25 },
  },
  {
    id: 'copperTools',
    name: 'Copper tools',
    slot: 'hand',
    cost: { pineLogs: 10, copperBars: 5 },
    bonus: { id: 'gatherSpeed', amount: 0.2 },
  },
  {
    id: 'oakStaff',
    name: 'Oak staff',
    slot: 'hand',
    cost: { mana: 1_500, oakLogs: 20, ironBars: 3 },
    bonus: { id: 'magic', amount: 0.6 },
  },
  {
    id: 'ironTools',
    name: 'Iron tools',
    slot: 'hand',
    cost: { oakLogs: 10, ironBars: 8 },
    bonus: { id: 'gatherSpeed', amount: 0.45 },
  },
  {
    id: 'ashStaff',
    name: 'Ash staff',
    slot: 'hand',
    cost: { mana: 20_000, ashLogs: 25, silverBars: 5 },
    bonus: { id: 'magic', amount: 1.2 },
  },
  {
    id: 'barkRobe',
    name: 'Barkweave robe',
    slot: 'body',
    cost: { herbs: 15, pineLogs: 15 },
    bonus: { id: 'xp', amount: 0.15 },
  },
  {
    id: 'moonRobe',
    name: 'Moonpetal robe',
    slot: 'body',
    cost: { mana: 1_500, moonpetals: 25 },
    bonus: { id: 'xp', amount: 0.35 },
  },
  {
    id: 'copperRing',
    name: 'Copper ring',
    slot: 'charm',
    cost: { mana: 100, copperBars: 4 },
    bonus: { id: 'gatherSpeed', amount: 0.1 },
  },
  {
    id: 'silverAmulet',
    name: 'Silver amulet',
    slot: 'charm',
    cost: { mana: 10_000, silverBars: 6 },
    bonus: { id: 'magic', amount: 0.4 },
  },
];

/** What each bonus is called on screen. */
export const BONUS_NAMES: Record<BonusId, string> = {
  magic: 'mana from Magic upgrades',
  herbalism: 'mana from plants',
  gatherSpeed: 'gathering speed',
  xp: 'skill XP',
  buildings: 'building output',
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

/** Turns amounts such as { herbs: 1 } into a list that a template can loop over. */
export function listAmounts(amounts: Amounts): { id: ResourceId; name: string; amount: number }[] {
  return RESOURCES.flatMap(({ id, name }) => {
    const amount = amounts[id];
    return amount === undefined ? [] : [{ id, name, amount }];
  });
}
