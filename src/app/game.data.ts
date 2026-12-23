/**
 * Everything there is to buy, gather, research and craft. This file only describes the game; the
 * rules are in game.service.ts. To rebalance the game or rename a tier, change the lists here.
 *
 * Almost everything has nine tiers that follow the same pattern, so the lists near the end of this
 * file are built with a loop over TIERS instead of being typed out 27 times.
 */

export type Tier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export const TIERS: Tier[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

// These types join text and a tier: `plant${Tier}` means 'plant1', 'plant2' and so on up to
// 'plant9'. TypeScript then reports a mistake such as 'plant10' while you type it.
export type RawId = `${'plant' | 'log' | 'ore'}${Tier}`;
export type ProcessedId = `${'cloth' | 'plank' | 'bar'}${Tier}`;
export type EssenceId = `${'plant' | 'wood' | 'metal'}Essence${Tier}`;
export type RareId = 'feyDew' | 'amber' | 'roughGems';
export type ResourceId = 'mana' | RawId | ProcessedId | EssenceId | RareId;

export type FamilyId = 'plants' | 'wood' | 'metals';
export type SkillId = 'foraging' | 'woodcutting' | 'mining' | 'refining';
export type MagicId =
  | 'wisp'
  | 'lantern'
  | 'runeCircle'
  | 'leyLine'
  | 'manaSpring'
  | 'arcaneGolem'
  | 'phoenixNest'
  | 'astralGate'
  | 'worldTree';
export type BuildingLineId = 'garden' | 'camp' | 'mine' | 'tower';
export type UpgradeId = MagicId | `${BuildingLineId}${Tier}`;
export type ActionId = `${'consume' | 'process'}.${RawId}`;
export type TaskId = `${'gather' | 'refine'}.${RawId}`;
export type ResearchId =
  'herbLore' | 'steadyHands' | 'attunement' | 'masonry' | 'deepStudy' | 'treasureSense';
export type SlotId = 'hand' | 'body' | 'charm';
export type ItemLineId = 'staff' | 'tools' | 'robe' | 'ring' | 'amulet';
export type ItemId = `${ItemLineId}${Tier}`;
export type EnchantmentId = 'power' | 'swiftness' | 'insight' | 'fortune';

/** The things that equipment, enchantments and research can improve. */
export type BonusId = 'magic' | 'herbalism' | 'taskSpeed' | 'xp' | 'buildings' | 'rareFinds';

/** Amounts of some resources, such as a cost. Partial means it doesn't have to list them all. */
export type Amounts = Partial<Record<ResourceId, number>>;

/** A kind of material to gather. Each has its own skill, nine tiers and rare material. */
export interface Family {
  id: FamilyId;
  name: string;
  skill: SkillId;
  /** The names of the nine tiers, lowest first. */
  tiers: string[];
  /** The start of each id: 'plant' becomes 'plant1' for the first tier. */
  raw: 'plant' | 'log' | 'ore';
  processed: 'cloth' | 'plank' | 'bar';
  essence: 'plantEssence' | 'woodEssence' | 'metalEssence';
  rare: RareId;
  /** What follows the tier's name, such as "Pine" + " logs". */
  rawSuffix: string;
  processedSuffix: string;
  gatherVerb: string;
  processVerb: string;
}

export interface Resource {
  id: ResourceId;
  name: string;
  /** Where the resource list shows it. Mana has no group, because it always shows. */
  group: FamilyId | 'rare' | null;
  /** The skill level that lets the player gather this. Only raw materials have one. */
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

/** Nine tiers of one kind of building. */
export interface BuildingLine {
  id: BuildingLineId;
  name: string;
  tiers: Upgrade[];
}

/** Something the player clicks to turn some resources into another straight away. */
export interface Action {
  id: ActionId;
  name: string;
  /** The raw material it uses up. The action shows once the player can gather this. */
  raw: RawId;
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
  family: FamilyId;
  skill: SkillId;
  /** The skill level needed to start. */
  level: number;
  /** What each loop uses up. Gathering uses nothing, and refining uses raw materials. */
  cost?: Amounts;
  /** Experience in the skill for each loop, before bonuses. */
  xp: number;
  /** How long one loop takes, before bonuses. */
  seconds: number;
  produces: ResourceId;
  rare: RareId;
  /**
   * The chance of the rare material in each loop, so 0.04 means 4%. Gathering finds it as an
   * extra. Refining makes it instead of the essence.
   */
  rareChance: number;
}

/** An improvement: 0.25 means 25% better. */
export interface Bonus {
  id: BonusId;
  amount: number;
}

/** A subject to study. It has nine ranks, and each one adds the bonus again for ever. */
export interface Research {
  id: ResearchId;
  name: string;
  /** What each rank adds. */
  bonus: Bonus;
  /** The cost of each rank, starting with rank 1. */
  costs: Amounts[];
}

export interface Slot {
  id: SlotId;
  name: string;
}

/** Crafted once, and only works while equipped. Each slot holds one item. */
export interface Item {
  id: ItemId;
  name: string;
  line: ItemLineId;
  tier: Tier;
  slot: SlotId;
  cost: Amounts;
  /** The base trait. Improving the item makes it stronger. */
  bonus: Bonus;
}

/** An extra bonus that the player can put on any item, whatever its base trait. */
export interface Enchantment {
  id: EnchantmentId;
  name: string;
  /** What each level adds. */
  bonus: Bonus;
  /** The cost of each level, starting with level 1. */
  costs: Amounts[];
}

/** The enchantment on an item. */
export interface Enchanted {
  id: EnchantmentId;
  level: number;
}

// ---------------------------------------------------------------------------------------------
// Names. The materials follow RuneScape: its herbs, trees and ores, in the order that it unlocks
// them. Pine stands in for its ordinary trees.
// ---------------------------------------------------------------------------------------------

export const FAMILIES: Family[] = [
  {
    id: 'plants',
    name: 'Plants',
    skill: 'foraging',
    tiers: [
      'Guam',
      'Marrentill',
      'Tarromin',
      'Harralander',
      'Ranarr',
      'Irit',
      'Kwuarm',
      'Snapdragon',
      'Torstol',
    ],
    raw: 'plant',
    processed: 'cloth',
    essence: 'plantEssence',
    rare: 'feyDew',
    rawSuffix: '',
    processedSuffix: ' cloth',
    gatherVerb: 'Forage',
    processVerb: 'Weave',
  },
  {
    id: 'wood',
    name: 'Wood',
    skill: 'woodcutting',
    tiers: ['Pine', 'Oak', 'Willow', 'Teak', 'Maple', 'Mahogany', 'Yew', 'Magic', 'Redwood'],
    raw: 'log',
    processed: 'plank',
    essence: 'woodEssence',
    rare: 'amber',
    rawSuffix: ' logs',
    processedSuffix: ' planks',
    gatherVerb: 'Chop',
    processVerb: 'Saw',
  },
  {
    id: 'metals',
    name: 'Metals',
    skill: 'mining',
    tiers: [
      'Copper',
      'Iron',
      'Silver',
      'Gold',
      'Mithril',
      'Adamantite',
      'Runite',
      'Orichalcum',
      'Necrite',
    ],
    raw: 'ore',
    processed: 'bar',
    essence: 'metalEssence',
    rare: 'roughGems',
    rawSuffix: ' ore',
    processedSuffix: ' bars',
    gatherVerb: 'Mine',
    processVerb: 'Smelt',
  },
];
const [PLANTS, WOOD, METALS] = FAMILIES;

export const SKILLS: Skill[] = [
  { id: 'foraging', name: 'Foraging' },
  { id: 'woodcutting', name: 'Woodcutting' },
  { id: 'mining', name: 'Mining' },
  { id: 'refining', name: 'Refining' },
];

export const SLOTS: Slot[] = [
  { id: 'hand', name: 'Hand' },
  { id: 'body', name: 'Body' },
  { id: 'charm', name: 'Charm' },
];

/** What each bonus is called on screen. */
export const BONUS_NAMES: Record<BonusId, string> = {
  magic: 'mana from Magic upgrades',
  herbalism: 'mana from plants',
  taskSpeed: 'gathering and refining speed',
  xp: 'skill XP',
  buildings: 'building output',
  rareFinds: 'chance of rare finds',
};

// ---------------------------------------------------------------------------------------------
// Balance. Each list has one number per tier.
// ---------------------------------------------------------------------------------------------

/** The skill level that unlocks each tier. The gaps grow by two: 4, 6, 8, 10 and so on. */
export const TIER_LEVELS = [1, 5, 11, 19, 29, 41, 55, 71, 89];

/** Higher tiers take longer, but give more experience for each second spent. */
const GATHER_SECONDS = [10, 13, 16, 19, 22, 25, 28, 31, 34];
const GATHER_XP = [10, 18, 32, 56, 95, 160, 260, 420, 680];
const GATHER_RARE_CHANCE = [0.04, 0.045, 0.05, 0.055, 0.06, 0.065, 0.07, 0.075, 0.08];

/** Refining is quicker than gathering, but uses up two raw materials each time. */
const REFINE_COST = 2;
const REFINE_SECONDS = [6, 8, 10, 12, 14, 16, 18, 20, 22];
const REFINE_XP = [12, 22, 40, 70, 120, 200, 330, 540, 880];
const REFINE_RARE_CHANCE = [0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17, 0.18];

/** Buying another of the same upgrade or building costs 15% more each time. */
const COST_GROWTH = 1.15;

/** An item can be improved this many times. */
export const MAX_IMPROVEMENTS = 10;
/** Each improvement adds this share of the item's base trait, so +10 doubles it. */
export const IMPROVEMENT_STEP = 0.1;
/** The first improvement costs this share of what the item cost to make. */
export const IMPROVEMENT_COST = 0.3;
export const IMPROVEMENT_COST_GROWTH = 1.15;

export const MAX_LEVEL = 99;
const FIRST_LEVEL_XP = 80;
const LEVEL_XP_GROWTH = 1.1;

/** The mana price of a tier: the first tier's price, multiplied by `growth` for each tier after. */
function manaPrice(first: number, growth: number, tier: Tier): number {
  // Keep two digits and make the rest zeros, so prices are easy to read: 1,944 becomes 1,900.
  return Number((first * growth ** (tier - 1)).toPrecision(2));
}

// ---------------------------------------------------------------------------------------------
// The game's lists, built from the names and numbers above.
// ---------------------------------------------------------------------------------------------

export const rawId = (family: Family, tier: Tier): RawId => `${family.raw}${tier}`;
export const processedId = (family: Family, tier: Tier): ProcessedId =>
  `${family.processed}${tier}`;
export const essenceId = (family: Family, tier: Tier): EssenceId => `${family.essence}${tier}`;

/** Runs a function for each family and tier, and puts all the results in one list. */
function forEachMaterial<T>(make: (family: Family, tier: Tier, name: string) => T): T[] {
  return FAMILIES.flatMap((family) =>
    TIERS.map((tier) => make(family, tier, family.tiers[tier - 1])),
  );
}

export const RESOURCES: Resource[] = [
  { id: 'mana', name: 'Mana', group: null },
  ...forEachMaterial<Resource[]>((family, tier, name) => [
    {
      id: rawId(family, tier),
      name: name + family.rawSuffix,
      group: family.id,
      unlock: { skill: family.skill, level: TIER_LEVELS[tier - 1] },
    },
    { id: processedId(family, tier), name: name + family.processedSuffix, group: family.id },
    { id: essenceId(family, tier), name: `${name} essence`, group: family.id },
  ]).flat(),
  { id: 'feyDew', name: 'Fey dew', group: 'rare' },
  { id: 'amber', name: 'Amber', group: 'rare' },
  { id: 'roughGems', name: 'Rough gems', group: 'rare' },
];

/** Looks up a resource's name from its id, such as RESOURCE_NAMES['log1']. */
export const RESOURCE_NAMES = Object.fromEntries(
  RESOURCES.map(({ id, name }) => [id, name]),
) as Record<ResourceId, string>;

export const TASKS: Task[] = [
  ...forEachMaterial<Task>((family, tier, name) => ({
    id: `gather.${rawId(family, tier)}`,
    name: `${family.gatherVerb} ${name.toLowerCase()}`,
    family: family.id,
    skill: family.skill,
    level: TIER_LEVELS[tier - 1],
    xp: GATHER_XP[tier - 1],
    seconds: GATHER_SECONDS[tier - 1],
    produces: rawId(family, tier),
    rare: family.rare,
    rareChance: GATHER_RARE_CHANCE[tier - 1],
  })),
  ...forEachMaterial<Task>((family, tier, name) => ({
    id: `refine.${rawId(family, tier)}`,
    name: `Refine ${name.toLowerCase()}`,
    family: family.id,
    skill: 'refining',
    level: TIER_LEVELS[tier - 1],
    cost: { [rawId(family, tier)]: REFINE_COST },
    xp: REFINE_XP[tier - 1],
    seconds: REFINE_SECONDS[tier - 1],
    produces: essenceId(family, tier),
    rare: family.rare,
    rareChance: REFINE_RARE_CHANCE[tier - 1],
  })),
];

/** Turns raw materials into cloth, planks and bars. */
export const PROCESS_ACTIONS: Action[] = forEachMaterial((family, tier, name) => ({
  id: `process.${rawId(family, tier)}`,
  name: `${family.processVerb} ${name.toLowerCase()}`,
  raw: rawId(family, tier),
  cost: { [rawId(family, tier)]: 2, mana: manaPrice(5, 5, tier) },
  produces: processedId(family, tier),
  producesAmount: 1,
}));

/** Turns plants into mana. */
export const CONSUME_ACTIONS: Action[] = TIERS.map((tier) => ({
  id: `consume.${rawId(PLANTS, tier)}`,
  name: `Consume ${PLANTS.tiers[tier - 1].toLowerCase()}`,
  raw: rawId(PLANTS, tier),
  cost: { [rawId(PLANTS, tier)]: 1 },
  produces: 'mana',
  producesAmount: 5 ** tier,
  boostedBy: 'herbalism',
}));

// Each tier of Magic costs 12 times the last and produces 5 times as much, so it is a step up that
// takes longer to pay for itself: 30 seconds for a Wisp, and 9 hours for a World tree without
// bonuses. By then the bonuses make it about 15 times quicker.
const MAGIC_NAMES: [MagicId, string][] = [
  ['wisp', 'Wisp'],
  ['lantern', 'Spirit lantern'],
  ['runeCircle', 'Rune circle'],
  ['leyLine', 'Ley line'],
  ['manaSpring', 'Mana spring'],
  ['arcaneGolem', 'Arcane golem'],
  ['phoenixNest', 'Phoenix nest'],
  ['astralGate', 'Astral gate'],
  ['worldTree', 'World tree'],
];
export const MAGIC_UPGRADES: Upgrade[] = MAGIC_NAMES.map(([id, name], index) => ({
  id,
  name,
  baseCost: { mana: manaPrice(15, 12, TIERS[index]) },
  costGrowth: COST_GROWTH,
  produces: 'mana',
  perSecond: 0.5 * 5 ** index,
  boostedBy: 'magic',
}));

const TOWER_NAMES = [
  'Mage tower',
  'Rune spire',
  'Moon tower',
  'Star observatory',
  'Crystal spire',
  'Sun sanctum',
  'Astral citadel',
  'Void citadel',
  'Celestial palace',
];

/** Makes a line of buildings that gathers one family's materials at half the speed of a player. */
function gatheringLine(
  id: BuildingLineId,
  name: string,
  suffix: string,
  family: Family,
  firstMana: number,
  materials: (tier: Tier) => Amounts,
): BuildingLine {
  return {
    id,
    name,
    tiers: TIERS.map((tier) => ({
      id: `${id}${tier}`,
      name: family.tiers[tier - 1] + suffix,
      baseCost: { mana: manaPrice(firstMana, 6, tier), ...materials(tier) },
      costGrowth: COST_GROWTH,
      produces: rawId(family, tier),
      perSecond: 0.5 / GATHER_SECONDS[tier - 1],
      boostedBy: 'buildings',
    })),
  };
}

// The materials for a building go up by one or two each tier.
export const BUILDING_LINES: BuildingLine[] = [
  gatheringLine('garden', 'Gardens', ' garden', PLANTS, 50, (tier) => ({
    [processedId(WOOD, tier)]: 4 + tier,
  })),
  gatheringLine('camp', 'Camps', ' camp', WOOD, 100, (tier) => ({
    [processedId(WOOD, tier)]: 4 + tier,
    [processedId(METALS, tier)]: 1 + tier,
  })),
  gatheringLine('mine', 'Mines', ' mine', METALS, 200, (tier) => ({
    [processedId(WOOD, tier)]: 4 + tier,
    [processedId(METALS, tier)]: 2 + tier,
  })),
  {
    id: 'tower',
    name: 'Towers',
    tiers: TIERS.map((tier) => ({
      id: `tower${tier}`,
      name: TOWER_NAMES[tier - 1],
      baseCost: {
        mana: manaPrice(1_500, 7, tier),
        [processedId(PLANTS, tier)]: 2 + tier,
        [processedId(WOOD, tier)]: 6 + 2 * tier,
        [processedId(METALS, tier)]: 4 + tier,
      },
      costGrowth: COST_GROWTH,
      produces: 'mana',
      perSecond: 25 * 4 ** (tier - 1),
      boostedBy: 'buildings',
    })),
  },
];

export const UPGRADES: Upgrade[] = [
  ...MAGIC_UPGRADES,
  ...BUILDING_LINES.flatMap((line) => line.tiers),
];

export const RESEARCH: Research[] = [
  {
    id: 'herbLore',
    name: 'Herb lore',
    bonus: { id: 'herbalism', amount: 0.5 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(150, 6, tier),
      [rawId(PLANTS, tier)]: 8 + 2 * tier,
    })),
  },
  {
    id: 'steadyHands',
    name: 'Steady hands',
    bonus: { id: 'taskSpeed', amount: 0.1 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(500, 6, tier),
      [rawId(WOOD, tier)]: 10 + 5 * tier,
    })),
  },
  {
    id: 'attunement',
    name: 'Attunement',
    bonus: { id: 'magic', amount: 0.25 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_000, 6, tier),
      [essenceId(METALS, tier)]: 4 + 2 * tier,
    })),
  },
  {
    id: 'masonry',
    name: 'Masonry',
    bonus: { id: 'buildings', amount: 0.5 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_500, 6, tier),
      [processedId(WOOD, tier)]: 6 + 2 * tier,
      [processedId(METALS, tier)]: 3 + 2 * tier,
    })),
  },
  {
    id: 'deepStudy',
    name: 'Deep study',
    bonus: { id: 'xp', amount: 0.15 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(2_000, 6, tier),
      [essenceId(PLANTS, tier)]: 4 + 2 * tier,
    })),
  },
  {
    id: 'treasureSense',
    name: 'Treasure sense',
    bonus: { id: 'rareFinds', amount: 0.15 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(2_500, 6, tier),
      [essenceId(WOOD, tier)]: 4 + 2 * tier,
    })),
  },
];

/** Makes the nine tiers of one kind of item. */
function itemLine(
  line: ItemLineId,
  slot: SlotId,
  family: Family,
  bonusId: BonusId,
  bonuses: number[],
  materials: (tier: Tier) => Amounts,
): Item[] {
  return TIERS.map((tier) => ({
    id: `${line}${tier}`,
    name: `${family.tiers[tier - 1]} ${line}`,
    line,
    tier,
    slot,
    cost: { mana: manaPrice(150, 7, tier), ...materials(tier) },
    bonus: { id: bonusId, amount: bonuses[tier - 1] },
  }));
}

// Staffs and tools share the hand slot, and rings and amulets share the charm slot, so the player
// chooses between mana and speed.
export const ITEMS: Item[] = [
  ...itemLine('staff', 'hand', WOOD, 'magic', [0.25, 0.6, 1.2, 2, 3, 4.2, 5.6, 7.2, 9], (tier) => ({
    [processedId(WOOD, tier)]: 3 + 2 * tier,
    [processedId(METALS, tier)]: tier,
  })),
  ...itemLine(
    'tools',
    'hand',
    METALS,
    'taskSpeed',
    [0.2, 0.45, 0.7, 0.95, 1.2, 1.45, 1.7, 1.95, 2.2],
    (tier) => ({
      [processedId(WOOD, tier)]: 2 + tier,
      [processedId(METALS, tier)]: 3 + tier,
    }),
  ),
  ...itemLine(
    'robe',
    'body',
    PLANTS,
    'xp',
    [0.15, 0.35, 0.55, 0.75, 0.95, 1.15, 1.35, 1.55, 1.75],
    (tier) => ({ [processedId(PLANTS, tier)]: 6 + 2 * tier }),
  ),
  ...itemLine(
    'ring',
    'charm',
    METALS,
    'taskSpeed',
    [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9],
    (tier) => ({ [processedId(METALS, tier)]: 3 + tier }),
  ),
  ...itemLine(
    'amulet',
    'charm',
    METALS,
    'magic',
    [0.1, 0.25, 0.4, 0.7, 1.1, 1.6, 2.2, 2.9, 3.7],
    (tier) => ({ [processedId(METALS, tier)]: 3 + tier, roughGems: tier }),
  ),
];
export const ITEM_LINES: ItemLineId[] = ['staff', 'tools', 'robe', 'ring', 'amulet'];

/** Makes an enchantment. Level 1 uses essence from tier 1, level 2 from tier 2, and so on. */
function enchantment(
  id: EnchantmentId,
  name: string,
  bonus: Bonus,
  families: Family[],
): Enchantment {
  return {
    id,
    name,
    bonus,
    costs: TIERS.map((tier) => {
      const cost: Amounts = { mana: manaPrice(300, 6, tier) };
      for (const family of families) {
        cost[essenceId(family, tier)] = 2 + tier;
        cost[family.rare] = tier;
      }
      return cost;
    }),
  };
}

export const ENCHANTMENTS: Enchantment[] = [
  enchantment('power', 'Power', { id: 'magic', amount: 0.2 }, [METALS]),
  enchantment('swiftness', 'Swiftness', { id: 'taskSpeed', amount: 0.05 }, [WOOD]),
  enchantment('insight', 'Insight', { id: 'xp', amount: 0.1 }, [PLANTS]),
  enchantment('fortune', 'Fortune', { id: 'rareFinds', amount: 0.25 }, [PLANTS, WOOD, METALS]),
];

// ---------------------------------------------------------------------------------------------
// Small calculations that the rules and the screens share.
// ---------------------------------------------------------------------------------------------

export interface LevelProgress {
  level: number;
  xpIntoLevel: number;
  /** The experience from this level to the next, or null at the highest level. */
  xpNeeded: number | null;
}

/** Works out a skill's level from its total experience. Each level needs 10% more than the last. */
export function levelProgress(xp: number): LevelProgress {
  let xpIntoLevel = xp;
  for (let level = 1; level < MAX_LEVEL; level++) {
    const xpNeeded = Math.round(FIRST_LEVEL_XP * LEVEL_XP_GROWTH ** (level - 1));
    if (xpIntoLevel < xpNeeded) return { level, xpIntoLevel, xpNeeded };
    xpIntoLevel -= xpNeeded;
  }
  return { level: MAX_LEVEL, xpIntoLevel, xpNeeded: null };
}

/** Multiplies every amount in a cost, and rounds up to whole numbers. */
export function scaleAmounts(amounts: Amounts, factor: number): Amounts {
  const scaled: Amounts = {};
  for (const { id, amount } of listAmounts(amounts)) scaled[id] = Math.ceil(amount * factor);
  return scaled;
}

/** Turns amounts such as { log1: 1 } into a list that a template can loop over. */
export function listAmounts(amounts: Amounts): { id: ResourceId; name: string; amount: number }[] {
  return (Object.keys(amounts) as ResourceId[]).map((id) => ({
    id,
    name: RESOURCE_NAMES[id],
    amount: amounts[id] ?? 0,
  }));
}
