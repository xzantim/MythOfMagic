import type { AncientLineId } from './archaeology.data';

/**
 * Everything there is to buy, gather, research and craft. This file only describes the game; the
 * rules are in game.service.ts. To rebalance the game or rename a tier, change the lists here.
 *
 * Almost everything has sixteen tiers that follow the same pattern, so the lists near the end of this
 * file are built with a loop over TIERS instead of being typed out 48 times.
 */

export type Tier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16;
export const TIERS: Tier[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
/** A list with exactly one thing for each tier. TypeScript reports it if one is missing. */
export type PerTier<T> = [T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T];

// These types join text and a tier: `plant${Tier}` means 'plant1', 'plant2' and so on up to
// 'plant16'. TypeScript then reports a mistake such as 'plant17' while you type it.
export type RawId = `${'plant' | 'log' | 'ore'}${Tier}`;
/** The second material of each tier, which unlocks between that tier and the next. */
export type SecondId = `${'berry' | 'timber' | 'stone'}${Tier}`;
export type ProcessedId = `${'cloth' | 'plank' | 'bar'}${Tier}`;
export type EssenceId = `${'plant' | 'wood' | 'metal'}Essence${Tier}`;
/** What alchemy makes. One of each kind can work on the player at the same time. */
export type PotionId = `${'tonic' | 'oil' | 'tincture'}${Tier}`;
/** What runecrafting makes. Three kinds together spell a word on an item. */
export type RuneId = `${'plantRune' | 'woodRune' | 'metalRune'}${Tier}`;
export type RareId = 'feyDew' | 'amber' | 'roughGems';
export type ResourceId =
  'mana' | 'shards' | RawId | SecondId | ProcessedId | EssenceId | PotionId | RuneId | RareId;

export type FamilyId = 'plants' | 'wood' | 'metals';
export type SkillId =
  'foraging' | 'woodcutting' | 'mining' | 'refining' | 'processing' | 'alchemy' | 'runecrafting';
export type MagicId =
  | 'wisp'
  | 'lantern'
  | 'runeCircle'
  | 'leyLine'
  | 'manaSpring'
  | 'arcaneGolem'
  | 'phoenixNest'
  | 'astralGate'
  | 'worldTree'
  | 'nightOrchard'
  | 'dreamLoom'
  | 'paperMoon'
  | 'mythHeart'
  | 'nameWell'
  | 'secondDawn'
  | 'openEye';
export type BuildingLineId = 'garden' | 'camp' | 'mine' | 'tower';
export type UpgradeId = MagicId | `${BuildingLineId}${Tier}`;
export type ActionId = `consume.${RawId}` | `channel.${EssenceId}`;
export type TaskId =
  `${'gather' | 'refine' | 'process' | 'brew' | 'carve'}.${RawId}` | `gather.${SecondId}`;
export type ResearchId =
  | 'herbLore'
  | 'steadyHands'
  | 'attunement'
  | 'masonry'
  | 'deepStudy'
  | 'treasureSense'
  | 'greenThumb'
  | 'forestry'
  | 'geology'
  | 'baskets'
  | 'distillation'
  | 'craftsmanship'
  | 'storekeeping'
  | 'cellaring'
  | 'runeLore'
  | 'thrift';
export type SlotId = 'hand' | 'head' | 'body' | 'feet' | 'charm';
export type ItemLineId =
  | 'staff'
  | 'tools'
  | 'hood'
  | 'circlet'
  | 'mask'
  | 'robe'
  | 'apron'
  | 'boots'
  | 'sandals'
  | 'amulet'
  | 'talisman'
  | AncientLineId
  | RingLineId;
export type RingLineId = 'ring' | 'band' | 'signet';
export type ItemId = `${ItemLineId}${Tier}`;
export type EnchantmentId =
  | 'power'
  | 'alchemy'
  | 'industry'
  | 'verdance'
  | 'timber'
  | 'prospecting'
  | 'purity'
  | 'abundance'
  | 'artisan'
  | 'steadiness'
  | 'swiftness'
  | 'insight'
  | 'fortune'
  | 'thrift'
  | 'scholar'
  | 'holding'
  | 'ferment'
  | 'lettering';
export type WordId = 'wend' | 'ken' | 'reap' | 'glow' | 'stead' | 'temper' | 'wright' | 'steep';

/** The things that equipment, enchantments and research can improve. */
export type BonusId =
  | 'magic'
  | 'herbalism'
  | 'buildings'
  | 'taskSpeed'
  | 'xp'
  | 'rareFinds'
  | 'gathering' // all three gathering skills at once
  | SkillId // more materials from one skill
  | 'refineSuccess'
  | 'steadiness'
  | 'itemDiscount'
  | 'researchDiscount'
  | 'storage';

/**
 * What a drawback can take from. These work as one total that a share can be taken off. Discounts
 * don't, and neither do yields, which add two bonuses together.
 */
export type DrawbackId =
  | 'magic'
  | 'herbalism'
  | 'buildings'
  | 'taskSpeed'
  | 'xp'
  | 'rareFinds'
  | 'refineSuccess'
  | 'storage';

/** Amounts of some resources, such as a cost. Partial means it doesn't have to list them all. */
export type Amounts = Partial<Record<ResourceId, number>>;

/** A kind of material to gather. Each has its own skill, sixteen tiers and rare material. */
export interface Family {
  id: FamilyId;
  name: string;
  skill: SkillId;
  /** The names of the tiers, lowest first, as in "Oak" planks. */
  tiers: PerTier<string>;
  /** The names of the second materials, lowest tier first. */
  seconds: PerTier<string>;
  /** How a task or action names the tier: "Forage moonpetals", but "Chop oak". */
  nameInTask: (tier: string) => string;
  /** The start of each id: 'plant' becomes 'plant1' for the first tier. */
  raw: 'plant' | 'log' | 'ore';
  second: 'berry' | 'timber' | 'stone';
  processed: 'cloth' | 'plank' | 'bar';
  essence: 'plantEssence' | 'woodEssence' | 'metalEssence';
  potion: 'tonic' | 'oil' | 'tincture';
  rune: 'plantRune' | 'woodRune' | 'metalRune';
  rare: RareId;
  /** What follows the tier's name, such as "Pine" + " logs". */
  rawSuffix: string;
  secondSuffix: string;
  processedSuffix: string;
  gatherVerb: string;
  processVerb: string;
  brewVerb: string;
}

export interface Resource {
  id: ResourceId;
  name: string;
  /** Where the resource list shows it. Mana has no group, because it always shows. */
  group: FamilyId | 'rare' | null;
  /** Rare materials and mana have no tier. */
  tier?: Tier;
  /** Shards from the ruins fit in any corner, so no store limits them. The player keeps them for good. */
  isKept?: boolean;
  /** The skill level that lets the player gather this. Only what can be gathered has one. */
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
  tier: Tier;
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

/** Every tier of one kind of building. */
export interface BuildingLine {
  id: BuildingLineId;
  name: string;
  tiers: Upgrade[];
}

/** Something the player clicks to turn some resources into another straight away. */
export interface Action {
  id: ActionId;
  name: string;
  /** The action shows once the player can gather this. */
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
  /** The chance that a loop works at the level that unlocks it. Without one, it always works. */
  successChance?: number;
  /** What each loop uses up, even if it fails. Gathering uses nothing. */
  cost?: Amounts;
  /** Experience in the skill for each loop, before bonuses. */
  xp: number;
  /** How long one loop takes, before bonuses. */
  seconds: number;
  produces: ResourceId;
  /**
   * The rare material that a loop can give, and the chance of it, so 0.04 means 4%. Gathering
   * finds it as an extra, and so does refining. Processing has none.
   */
  rare?: { id: RareId; chance: number };
}

/** An improvement: 0.25 means 25% better. */
export interface Bonus {
  id: BonusId;
  amount: number;
}

/** A subject to study. It has a rank for each tier, and each one adds the bonus again for ever. */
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

/** Crafted once, and only works while equipped. A slot holds one item, and the fingers ten rings. */
export interface Item {
  id: ItemId;
  name: string;
  line: ItemLineId;
  tier: Tier;
  slot: SlotId | 'finger';
  cost: Amounts;
  /** Improving the item also uses some of this. */
  improvedWith: SecondId;
  /** The base trait. Improving the item makes it stronger. */
  bonus: Bonus;
  /** The second trait of ancient equipment. Improving the item makes this stronger too. */
  secondBonus?: Bonus;
  /**
   * What a signet takes away. The amount is negative, and multiplies the finished total: -0.05
   * leaves 95% of it. Nothing makes a drawback stronger or weaker.
   */
  drawback?: Bonus;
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
// Names. The herbs are this game's own. The wood and metals follow RuneScape's trees and ores, in
// the order that it unlocks them. Pine stands in for its ordinary trees, and Mythwood is new. Most
// of the second materials are real or made-up things that fit beside them.
// ---------------------------------------------------------------------------------------------

export const FAMILIES: Family[] = [
  {
    id: 'plants',
    name: 'Plants',
    skill: 'foraging',
    tiers: [
      'Herb',
      'Moonpetal',
      'Emberroot',
      'Frostfern',
      'Starbloom',
      'Wraithvine',
      'Dragonthorn',
      'Suncrown',
      'Voidorchid',
      'Lullwort',
      'Dreamthistle',
      'Fablefern',
      'Mythbloom',
      'Hushbell',
      'Haloroot',
      'Wakeflower',
    ],
    seconds: [
      'Fieldcaps',
      'Dewberries',
      'Glowcaps',
      'Winterberries',
      'Moonmoss',
      'Gravecaps',
      'Fireberries',
      'Honeymoss',
      'Nightcaps',
      'Duskberries',
      'Sleepberries',
      'Riddlecaps',
      'Talecaps',
      'Stillmoss',
      'Ambrosia',
      'Firstfruit',
    ],
    nameInTask: (tier) => `${tier.toLowerCase()}s`,
    raw: 'plant',
    second: 'berry',
    processed: 'cloth',
    essence: 'plantEssence',
    potion: 'tonic',
    rune: 'plantRune',
    rare: 'feyDew',
    rawSuffix: 's',
    secondSuffix: '',
    processedSuffix: ' cloth',
    gatherVerb: 'Forage',
    processVerb: 'Weave',
    brewVerb: 'Brew',
  },
  {
    id: 'wood',
    name: 'Wood',
    skill: 'woodcutting',
    tiers: [
      'Pine',
      'Oak',
      'Willow',
      'Teak',
      'Maple',
      'Mahogany',
      'Yew',
      'Magic',
      'Redwood',
      'Blackthorn',
      'Elder',
      'Rowan',
      'Mythwood',
      'Wychelm',
      'Everwood',
      'Firstwood',
    ],
    seconds: [
      'Birch',
      'Hazel',
      'Ash',
      'Cedar',
      'Walnut',
      'Ebony',
      'Ironwood',
      'Spiritwood',
      'Bloodwood',
      'Moonwood',
      'Ghostwood',
      'Whitebeam',
      'Runewood',
      'Mistwood',
      'Sunwood',
      'Namewood',
    ],
    nameInTask: (tier) => tier.toLowerCase(),
    raw: 'log',
    second: 'timber',
    processed: 'plank',
    essence: 'woodEssence',
    potion: 'oil',
    rune: 'woodRune',
    rare: 'amber',
    rawSuffix: ' logs',
    secondSuffix: ' logs',
    processedSuffix: ' planks',
    gatherVerb: 'Chop',
    processVerb: 'Saw',
    brewVerb: 'Press',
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
      'Umbrite',
      'Banite',
      'Mnemite',
      'Animica',
      'Aetherium',
      'Empyrium',
      'Primordium',
    ],
    seconds: [
      'Tin',
      'Zinc',
      'Nickel',
      'Cobalt',
      'Luminite',
      'Titanium',
      'Drakolith',
      'Phasmatite',
      'Starmetal',
      'Eclipsite',
      'Dreamsilver',
      'Echostone',
      'Heartstone',
      'Skysteel',
      'Soulsilver',
      'Godstone',
    ],
    nameInTask: (tier) => tier.toLowerCase(),
    raw: 'ore',
    second: 'stone',
    processed: 'bar',
    essence: 'metalEssence',
    potion: 'tincture',
    rune: 'metalRune',
    rare: 'roughGems',
    rawSuffix: ' ore',
    secondSuffix: ' ore',
    processedSuffix: ' bars',
    gatherVerb: 'Mine',
    processVerb: 'Smelt',
    brewVerb: 'Distil',
  },
];
const [PLANTS, WOOD, METALS] = FAMILIES;

export const SKILLS: Skill[] = [
  { id: 'foraging', name: 'Foraging' },
  { id: 'woodcutting', name: 'Woodcutting' },
  { id: 'mining', name: 'Mining' },
  { id: 'refining', name: 'Refining' },
  { id: 'processing', name: 'Processing' },
  { id: 'alchemy', name: 'Alchemy' },
  { id: 'runecrafting', name: 'Runecrafting' },
];

export const SLOTS: Slot[] = [
  { id: 'hand', name: 'Hand' },
  { id: 'head', name: 'Head' },
  { id: 'body', name: 'Body' },
  { id: 'feet', name: 'Feet' },
  { id: 'charm', name: 'Neck' },
];

/** The player can wear this many rings at once, beside one item in each slot. */
export const RING_FINGERS = 10;

/** What each bonus is called on screen. */
export const BONUS_NAMES: Record<BonusId, string> = {
  magic: 'mana from Magic upgrades',
  herbalism: 'mana from herbs and essence',
  buildings: 'building output',
  taskSpeed: 'task speed',
  xp: 'skill XP',
  rareFinds: 'chance of rare finds',
  gathering: 'gathered materials',
  foraging: 'herbs foraged',
  woodcutting: 'logs chopped',
  mining: 'ore mined',
  refining: 'essence refined',
  processing: 'goods processed',
  alchemy: 'potions brewed',
  runecrafting: 'runes carved',
  refineSuccess: 'refining success',
  steadiness: 'steadiness in mining, processing and alchemy',
  itemDiscount: 'discount on items',
  researchDiscount: 'discount on research',
  storage: 'storage space',
};

// ---------------------------------------------------------------------------------------------
// Balance. Each list has one number per tier.
// ---------------------------------------------------------------------------------------------

/**
 * The skill level that unlocks each tier. The gaps grow from 4 to 18 up to tier 9. After that they are
 * 10 to 15, so that every telling opens something new, however long it takes to get there.
 */
export const TIER_LEVELS: PerTier<number> = [
  1, 5, 11, 19, 29, 41, 55, 71, 89, 100, 110, 122, 135, 150, 165, 180,
];

/** The level that unlocks each tier's second material, about halfway to the next tier. */
export const SECOND_LEVELS: PerTier<number> = [
  3, 8, 15, 24, 35, 48, 63, 80, 95, 105, 116, 128, 142, 157, 172, 187,
];

/**
 * How much more XP a second of work gives at each tier from 7 to 16 than at tier 6. It has to go up
 * every time, or the player would be better off training on the materials of an older tier.
 */
const LATE_XP = [1.03, 1.05, 1.07, 1.1, 1.15, 1.25, 1.8, 4.2, 10, 19];

/** The XP of each tier's task: the first six are given, and the rest follow from LATE_XP. */
function xpPerTier(first: number[], seconds: PerTier<number>, extraSeconds = 0): PerTier<number> {
  const perSecond = first[5] / (seconds[5] + extraSeconds);
  const late = LATE_XP.map((share, index) =>
    Math.round(perSecond * share * (seconds[index + 6] + extraSeconds)),
  );
  return [...first, ...late] as PerTier<number>;
}

/** Higher tiers take longer, but give more experience for each second spent. */
const GATHER_SECONDS: PerTier<number> = [
  10, 13, 16, 19, 22, 25, 28, 31, 34, 36, 37, 38, 40, 43, 46, 49,
];
const GATHER_XP = xpPerTier([10, 18, 32, 56, 95, 160], GATHER_SECONDS);
/** The second material of a tier takes this much longer than the first, and gives more XP. */
const SECOND_EXTRA_SECONDS = 1.5;
const SECOND_XP = xpPerTier([13, 24, 42, 73, 123, 175], GATHER_SECONDS, SECOND_EXTRA_SECONDS);
const GATHER_RARE_CHANCE: PerTier<number> = [
  0.04, 0.045, 0.05, 0.055, 0.06, 0.065, 0.07, 0.075, 0.08, 0.083, 0.085, 0.087, 0.09, 0.095, 0.1,
  0.105,
];

/** Refining and processing use up this many raw materials each time. */
const RAW_COST = 2;
const REFINE_SECONDS: PerTier<number> = [
  6, 8, 10, 12, 14, 16, 18, 20, 22, 23, 24, 25, 26, 28, 30, 32,
];
const REFINE_XP = xpPerTier([12, 22, 40, 70, 120, 200], REFINE_SECONDS);
const REFINE_RARE_CHANCE: PerTier<number> = [
  0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17, 0.18, 0.185, 0.19, 0.195, 0.2, 0.21, 0.22, 0.23,
];

const PROCESS_SECONDS: PerTier<number> = [4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 14, 14, 15, 16, 17];
const PROCESS_XP = xpPerTier([8, 14, 24, 40, 66, 105], PROCESS_SECONDS);

/** The chance that a loop works at the level that unlocks it. Foraging and chopping never fail. */
const REFINE_SUCCESS = 0.2;
const MINE_SUCCESS = 0.85;
const PROCESS_SUCCESS = 0.9;
/** Each level above the one that a task needs adds this much to its chance. */
export const SUCCESS_PER_LEVEL = 0.01;
/** Refining also gets this much for every Refining level, so higher tiers don't start as badly. */
export const REFINE_SUCCESS_PER_LEVEL = 0.004;
/** Refining can always fail, however good the player is. */
export const MAX_REFINE_SUCCESS = 0.9;
/** Each level above the one needed makes refining and processing this much quicker. */
export const SPEED_PER_LEVEL = 0.01;
/** Each Processing level adds this much to the chance of making an extra one. */
export const EXTRA_PER_PROCESSING_LEVEL = 0.005;
/** A failed loop still teaches the player something. */
export const FAILED_XP = 0.5;
/** A bottle is one potion, however strong. It takes a few plants, logs or ores, and something extra. */
const BREW_RAW = 2;
const BREW_SECONDS: PerTier<number> = [6, 7, 9, 11, 13, 15, 17, 19, 21, 22, 23, 24, 25, 27, 29, 31];
const BREW_XP = xpPerTier([14, 26, 46, 80, 136, 226], BREW_SECONDS);
/** A rune starts as essence, cut into something softer. It never fails: the essence does the work. */
const CARVE_SECOND = 2;
const CARVE_SECONDS: PerTier<number> = [
  5, 6, 8, 10, 12, 14, 16, 18, 20, 21, 22, 23, 24, 26, 28, 30,
];
const CARVE_XP = xpPerTier([18, 33, 60, 105, 180, 300], CARVE_SECONDS);
const BREW_SUCCESS = 0.8;
/** Every so many Runecrafting levels above what a rune needs, a loop carves one more of it. */
export const LEVELS_PER_RUNE = 15;
/** Discounts add together, but never go past this. */
export const MAX_DISCOUNT = 0.6;

/**
 * Owning enough of an upgrade or building lets the player empower it, which doubles what all of
 * them make. The price is the first one's cost, with the mana and the materials multiplied.
 */
export const EMPOWERMENTS = [
  { owned: 10, mana: 10, materials: 3 },
  { owned: 25, mana: 60, materials: 8 },
  { owned: 50, mana: 1_500, materials: 25 },
];

/** Buying another of the same upgrade or building costs 15% more each time. */
const COST_GROWTH = 1.15;

/** An item can be improved this many times, unless the player's path says otherwise. */
export const MAX_IMPROVEMENTS = 10;
/** Each improvement adds this share of the item's base trait, so +10 doubles it. */
export const IMPROVEMENT_STEP = 0.1;
/** The first improvement costs this share of what the item cost to make. */
export const IMPROVEMENT_COST = 0.3;
export const IMPROVEMENT_COST_GROWTH = 1.15;
/** The first improvement also uses this many of a second material for each tier, and 4 more. */
export const IMPROVEMENT_SECONDS = 2;
/** A ring is small, so an enchantment on it has only this share of its usual strength. */
export const RING_ENCHANTMENT = 0.25;

const FIRST_LEVEL_XP = 80;
const LEVEL_XP_GROWTH = 1.1;
/**
 * The first levels past 99 get steeper, because the tiers up there train much faster than the ones
 * below. After those, each level needs only 8% more XP than the last.
 */
const STEEP_LEVELS = 99;
const STEEPEST_LEVELS = 131;
const STEEPEST_LEVEL_XP_GROWTH = 1.15;
const LATE_LEVEL_XP_GROWTH = 1.08;

/** The mana price of a tier: the first tier's price, multiplied by `growth` for each tier after. */
function manaPrice(first: number, growth: number, tier: Tier): number {
  // Keep two digits and make the rest zeros, so prices are easy to read: 1,944 becomes 1,900.
  return Number((first * growth ** (tier - 1)).toPrecision(2));
}

// ---------------------------------------------------------------------------------------------
// The game's lists, built from the names and numbers above.
// ---------------------------------------------------------------------------------------------

export const rawId = (family: Family, tier: Tier): RawId => `${family.raw}${tier}`;
export const secondId = (family: Family, tier: Tier): SecondId => `${family.second}${tier}`;
export const processedId = (family: Family, tier: Tier): ProcessedId =>
  `${family.processed}${tier}`;
export const essenceId = (family: Family, tier: Tier): EssenceId => `${family.essence}${tier}`;
export const potionId = (family: Family, tier: Tier): PotionId => `${family.potion}${tier}`;
export const runeId = (family: Family, tier: Tier): RuneId => `${family.rune}${tier}`;
/** The second material of the tier below. The player can always gather it by the time they need it. */
const earlierSecond = (family: Family, tier: Tier): SecondId =>
  secondId(family, TIERS[Math.max(0, tier - 2)]);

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
      tier,
      unlock: { skill: family.skill, level: TIER_LEVELS[tier - 1] },
    },
    {
      id: secondId(family, tier),
      name: family.seconds[tier - 1] + family.secondSuffix,
      group: family.id,
      tier,
      unlock: { skill: family.skill, level: SECOND_LEVELS[tier - 1] },
    },
    { id: processedId(family, tier), name: name + family.processedSuffix, group: family.id, tier },
    { id: essenceId(family, tier), name: `${name} essence`, group: family.id, tier },
    { id: potionId(family, tier), name: `${name} ${family.potion}`, group: family.id, tier },
    { id: runeId(family, tier), name: `${name} runes`, group: family.id, tier },
  ]).flat(),
  { id: 'feyDew', name: 'Fey dew', group: 'rare' },
  { id: 'amber', name: 'Amber', group: 'rare' },
  { id: 'roughGems', name: 'Rough gems', group: 'rare' },
  { id: 'shards', name: 'Ancient shards', group: 'rare', isKept: true },
];

/** Looks up a resource's name from its id, such as RESOURCE_NAMES['log1']. */
export const RESOURCE_NAMES = Object.fromEntries(
  RESOURCES.map(({ id, name }) => [id, name]),
) as Record<ResourceId, string>;

/** The right form of a resource's name for an amount: 1 Pine log, but 2 Pine logs and 1 Moonmoss. */
export function nameFor(name: string, amount: number): string {
  if (amount !== 1 || !name.endsWith('s') || name.endsWith('ss')) return name;
  return name.endsWith('ies') ? `${name.slice(0, -3)}y` : name.slice(0, -1);
}

export const TASKS: Task[] = [
  ...forEachMaterial<Task>((family, tier, name) => ({
    id: `gather.${rawId(family, tier)}`,
    name: `${family.gatherVerb} ${family.nameInTask(name)}`,
    family: family.id,
    skill: family.skill,
    level: TIER_LEVELS[tier - 1],
    xp: GATHER_XP[tier - 1],
    seconds: GATHER_SECONDS[tier - 1],
    produces: rawId(family, tier),
    successChance: family.skill === 'mining' ? MINE_SUCCESS : undefined,
    rare: { id: family.rare, chance: GATHER_RARE_CHANCE[tier - 1] },
  })),
  ...forEachMaterial<Task>((family, tier, name) => ({
    id: `refine.${rawId(family, tier)}`,
    name: `Refine ${family.nameInTask(name)}`,
    family: family.id,
    skill: 'refining',
    level: TIER_LEVELS[tier - 1],
    cost: { [rawId(family, tier)]: RAW_COST },
    xp: REFINE_XP[tier - 1],
    seconds: REFINE_SECONDS[tier - 1],
    produces: essenceId(family, tier),
    successChance: REFINE_SUCCESS,
    rare: { id: family.rare, chance: REFINE_RARE_CHANCE[tier - 1] },
  })),
  ...forEachMaterial<Task>((family, tier, name) => ({
    id: `process.${rawId(family, tier)}`,
    name: `${family.processVerb} ${family.nameInTask(name)}`,
    family: family.id,
    skill: 'processing',
    level: TIER_LEVELS[tier - 1],
    cost: { [rawId(family, tier)]: RAW_COST, mana: manaPrice(5, 5, tier) },
    xp: PROCESS_XP[tier - 1],
    seconds: PROCESS_SECONDS[tier - 1],
    produces: processedId(family, tier),
    successChance: PROCESS_SUCCESS,
  })),
  ...forEachMaterial<Task>((family, tier, name) => ({
    id: `brew.${rawId(family, tier)}`,
    name: `${family.brewVerb} ${name.toLowerCase()} ${family.potion}`,
    family: family.id,
    skill: 'alchemy',
    level: TIER_LEVELS[tier - 1],
    cost: { [rawId(family, tier)]: BREW_RAW, [earlierSecond(family, tier)]: 1 },
    xp: BREW_XP[tier - 1],
    seconds: BREW_SECONDS[tier - 1],
    produces: potionId(family, tier),
    successChance: BREW_SUCCESS,
  })),
  ...forEachMaterial<Task>((family, tier, name) => ({
    id: `carve.${rawId(family, tier)}`,
    name: `Carve ${name.toLowerCase()} runes`,
    family: family.id,
    skill: 'runecrafting',
    level: TIER_LEVELS[tier - 1],
    cost: { [essenceId(family, tier)]: 1, [earlierSecond(family, tier)]: CARVE_SECOND },
    xp: CARVE_XP[tier - 1],
    seconds: CARVE_SECONDS[tier - 1],
    produces: runeId(family, tier),
  })),
  ...forEachMaterial<Task>((family, tier) => ({
    id: `gather.${secondId(family, tier)}`,
    name: `${family.gatherVerb} ${family.seconds[tier - 1].toLowerCase()}`,
    family: family.id,
    skill: family.skill,
    level: SECOND_LEVELS[tier - 1],
    xp: SECOND_XP[tier - 1],
    seconds: GATHER_SECONDS[tier - 1] + SECOND_EXTRA_SECONDS,
    produces: secondId(family, tier),
    successChance: family.skill === 'mining' ? MINE_SUCCESS : undefined,
    rare: { id: family.rare, chance: GATHER_RARE_CHANCE[tier - 1] },
  })),
];

/** Turns herbs and their essence into mana. Essence gives far more, because it is hard to make. */
export const MAGIC_ACTIONS: Action[] = TIERS.flatMap<Action>((tier) => [
  {
    id: `consume.${rawId(PLANTS, tier)}`,
    name: `Consume ${PLANTS.nameInTask(PLANTS.tiers[tier - 1])}`,
    raw: rawId(PLANTS, tier),
    cost: { [rawId(PLANTS, tier)]: 1 },
    produces: 'mana',
    producesAmount: 5 ** tier,
    boostedBy: 'herbalism',
  },
  {
    id: `channel.${essenceId(PLANTS, tier)}`,
    name: `Channel ${PLANTS.tiers[tier - 1].toLowerCase()} essence`,
    raw: rawId(PLANTS, tier),
    cost: { [essenceId(PLANTS, tier)]: 1 },
    produces: 'mana',
    producesAmount: 12 * 5 ** tier,
    boostedBy: 'herbalism',
  },
]);

// Each tier of Magic costs 12 times the last and produces 5 times as much, so it is a step up that
// takes longer to pay for itself: 30 seconds for a Wisp, and 9 hours for a World tree without
// bonuses. By then the bonuses make it about 15 times quicker.
const MAGIC_NAMES: PerTier<[MagicId, string]> = [
  ['wisp', 'Wisp'],
  ['lantern', 'Spirit lantern'],
  ['runeCircle', 'Rune circle'],
  ['leyLine', 'Ley line'],
  ['manaSpring', 'Mana spring'],
  ['arcaneGolem', 'Arcane golem'],
  ['phoenixNest', 'Phoenix nest'],
  ['astralGate', 'Astral gate'],
  ['worldTree', 'World tree'],
  ['nightOrchard', 'Night orchard'],
  ['dreamLoom', 'Dream loom'],
  ['paperMoon', 'Paper moon'],
  ['mythHeart', 'Heart of the myth'],
  ['nameWell', 'Well of names'],
  ['secondDawn', 'Second dawn'],
  ['openEye', 'Open eye'],
];
export const MAGIC_UPGRADES: Upgrade[] = MAGIC_NAMES.map(([id, name], index) => ({
  id,
  name,
  tier: TIERS[index],
  baseCost: { mana: manaPrice(15, 12, TIERS[index]) },
  costGrowth: COST_GROWTH,
  produces: 'mana',
  perSecond: 0.5 * 5 ** index,
  boostedBy: 'magic',
}));

const TOWER_NAMES: PerTier<string> = [
  'Mage tower',
  'Rune spire',
  'Moon tower',
  'Star observatory',
  'Crystal spire',
  'Sun sanctum',
  'Astral citadel',
  'Void citadel',
  'Celestial palace',
  'Dusk spire',
  'Dream palace',
  'Hall of echoes',
  'Tower of the myth',
  'Hushed spire',
  'Palace of the dawn',
  'Waking tower',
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
      tier,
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
      tier,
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
  {
    id: 'greenThumb',
    name: 'Green thumb',
    bonus: { id: 'foraging', amount: 0.05 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(300, 6, tier),
      [rawId(PLANTS, tier)]: 10 + 5 * tier,
    })),
  },
  {
    id: 'forestry',
    name: 'Forestry',
    bonus: { id: 'woodcutting', amount: 0.05 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(300, 6, tier),
      [rawId(WOOD, tier)]: 10 + 5 * tier,
    })),
  },
  {
    id: 'geology',
    name: 'Geology',
    bonus: { id: 'mining', amount: 0.05 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(300, 6, tier),
      [rawId(METALS, tier)]: 10 + 5 * tier,
    })),
  },
  {
    id: 'baskets',
    name: 'Full baskets',
    bonus: { id: 'gathering', amount: 0.1 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(600, 6, tier),
      [secondId(PLANTS, tier)]: 10 + 5 * tier,
      [secondId(WOOD, tier)]: 10 + 5 * tier,
      [secondId(METALS, tier)]: 10 + 5 * tier,
    })),
  },
  {
    id: 'distillation',
    name: 'Distillation',
    bonus: { id: 'refineSuccess', amount: 0.03 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(800, 6, tier),
      [rawId(PLANTS, tier)]: 8 + 2 * tier,
      [processedId(METALS, tier)]: 2 + tier,
    })),
  },
  {
    id: 'craftsmanship',
    name: 'Craftsmanship',
    bonus: { id: 'processing', amount: 0.04 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(800, 6, tier),
      [processedId(WOOD, tier)]: 4 + 2 * tier,
      [processedId(PLANTS, tier)]: 2 + tier,
    })),
  },
  {
    id: 'storekeeping',
    name: 'Storekeeping',
    bonus: { id: 'storage', amount: 0.1 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(700, 6, tier),
      [secondId(WOOD, tier)]: 6 + 3 * tier,
      [processedId(PLANTS, tier)]: 3 + tier,
    })),
  },
  {
    id: 'cellaring',
    name: 'Cellaring',
    bonus: { id: 'alchemy', amount: 0.05 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(900, 6, tier),
      [potionId(PLANTS, tier)]: 4 + 2 * tier,
      [potionId(METALS, tier)]: 4 + 2 * tier,
    })),
  },
  {
    id: 'runeLore',
    name: 'Rune lore',
    bonus: { id: 'runecrafting', amount: 0.05 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(900, 6, tier),
      [runeId(WOOD, tier)]: 4 + 2 * tier,
      [runeId(METALS, tier)]: 4 + 2 * tier,
    })),
  },
  {
    id: 'thrift',
    name: 'Thrift',
    bonus: { id: 'itemDiscount', amount: 0.03 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_200, 6, tier),
      [processedId(PLANTS, tier)]: 4 + 2 * tier,
      [processedId(METALS, tier)]: 2 + tier,
    })),
  },
];

/** Makes every tier of one kind of item. */
function itemLine(
  line: ItemLineId,
  slot: SlotId,
  family: Family,
  bonusId: BonusId,
  bonuses: PerTier<number>,
  materials: (tier: Tier) => Amounts,
): Item[] {
  return TIERS.map((tier) => ({
    id: `${line}${tier}`,
    name: `${family.tiers[tier - 1]} ${line}`,
    line,
    tier,
    slot,
    cost: { mana: manaPrice(150, 7, tier), ...materials(tier) },
    improvedWith: earlierSecond(family, tier),
    bonus: { id: bonusId, amount: bonuses[tier - 1] },
  }));
}

/** Makes every tier of one kind of ring. The trait can differ from tier to tier. */
function ringLine(
  line: RingLineId,
  family: Family,
  traits: PerTier<{ bonus: Bonus; drawback?: Bonus }>,
  extraCost: (tier: Tier) => Amounts = () => ({}),
): Item[] {
  return TIERS.map((tier) => ({
    id: `${line}${tier}`,
    name: `${family.tiers[tier - 1]} ${line}`,
    line,
    tier,
    slot: 'finger',
    cost: {
      mana: manaPrice(150, 7, tier),
      [processedId(family, tier)]: 2 + 4 * tier,
      ...extraCost(tier),
    },
    improvedWith: earlierSecond(family, tier),
    ...traits[tier - 1],
  }));
}

const trait = (id: BonusId, amount: number) => ({ bonus: { id, amount } });
/** A strong trait, and what it takes away. */
const bargain = (id: BonusId, amount: number, lost: DrawbackId, share: number) => ({
  bonus: { id, amount },
  drawback: { id: lost, amount: -share },
});

// The player has ten fingers and three rings for each tier. The ones called
// just “ring” all raise task speed. The trait of a band or signet changes with its tier, so an old
// one can still be worth a finger.
const RINGS: Item[] = [
  ...ringLine('ring', METALS, [
    trait('taskSpeed', 0.05),
    trait('taskSpeed', 0.1),
    trait('taskSpeed', 0.15),
    trait('taskSpeed', 0.2),
    trait('taskSpeed', 0.25),
    trait('taskSpeed', 0.3),
    trait('taskSpeed', 0.35),
    trait('taskSpeed', 0.4),
    trait('taskSpeed', 0.45),
    trait('taskSpeed', 0.48),
    trait('taskSpeed', 0.5),
    trait('taskSpeed', 0.53),
    trait('taskSpeed', 0.55),
    trait('taskSpeed', 0.6),
    trait('taskSpeed', 0.65),
    trait('taskSpeed', 0.7),
  ]),
  ...ringLine('band', WOOD, [
    trait('gathering', 0.03),
    trait('xp', 0.1),
    trait('magic', 0.15),
    trait('rareFinds', 0.25),
    trait('buildings', 0.25),
    trait('xp', 0.3),
    trait('gathering', 0.12),
    trait('storage', 0.2),
    trait('magic', 0.9),
    trait('buildings', 0.6),
    trait('xp', 0.5),
    trait('rareFinds', 0.7),
    trait('gathering', 0.18),
    trait('magic', 1.6),
    trait('xp', 0.7),
    trait('gathering', 0.25),
  ]),
  // Signets are about twice as strong as the others, and also take some of a rare material.
  ...ringLine(
    'signet',
    METALS,
    [
      bargain('taskSpeed', 0.1, 'xp', 0.05),
      bargain('magic', 0.25, 'taskSpeed', 0.05),
      bargain('xp', 0.25, 'rareFinds', 0.1),
      bargain('gathering', 0.12, 'refineSuccess', 0.05),
      bargain('taskSpeed', 0.4, 'storage', 0.1),
      bargain('buildings', 0.6, 'herbalism', 0.1),
      bargain('xp', 0.6, 'taskSpeed', 0.05),
      bargain('refining', 0.2, 'rareFinds', 0.1),
      bargain('magic', 1.8, 'buildings', 0.1),
      bargain('rareFinds', 0.8, 'herbalism', 0.1),
      bargain('taskSpeed', 0.85, 'xp', 0.08),
      bargain('buildings', 1.6, 'rareFinds', 0.1),
      bargain('xp', 1, 'taskSpeed', 0.08),
      bargain('gathering', 0.4, 'refineSuccess', 0.08),
      bargain('magic', 3.2, 'buildings', 0.12),
      bargain('taskSpeed', 1.15, 'storage', 0.15),
    ],
    (tier) => ({ amber: tier }),
  ),
];

/** Makes every tier of one kind of ancient equipment, which has two traits and takes some shards. */
function ancientLine(
  line: AncientLineId,
  slot: SlotId,
  family: Family,
  first: { id: BonusId; amounts: PerTier<number> },
  second: { id: BonusId; amounts: PerTier<number> },
): Item[] {
  return itemLine(line, slot, family, first.id, first.amounts, (tier) => ({
    [processedId(family, tier)]: 4 + 2 * tier,
    shards: 3 * tier,
  })).map((item) => ({
    ...item,
    secondBonus: { id: second.id, amount: second.amounts[item.tier - 1] },
  }));
}

// The player makes these from blueprints. The first trait is a little weaker than that of the best
// ordinary item for the slot, and the second makes up for it.
const ANCIENT_ITEMS: Item[] = [
  ...ancientLine(
    'crook',
    'hand',
    WOOD,
    {
      id: 'magic',
      amounts: [
        0.2, 0.5, 1, 1.7, 2.5, 3.6, 4.8, 6.1, 7.6, 8.45, 9.3, 10.25, 11.2, 13.2, 15.5, 17.8,
      ],
    },
    {
      id: 'taskSpeed',
      amounts: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 1, 1.05, 1.1, 1.2, 1.3, 1.4],
    },
  ),
  ...ancientLine(
    'greaves',
    'feet',
    METALS,
    {
      id: 'gathering',
      amounts: [
        0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.36, 0.41, 0.47, 0.5, 0.53, 0.56, 0.6, 0.66, 0.73, 0.8,
      ],
    },
    {
      id: 'taskSpeed',
      amounts: [
        0.03, 0.06, 0.09, 0.12, 0.15, 0.18, 0.21, 0.24, 0.27, 0.29, 0.3, 0.32, 0.33, 0.36, 0.39,
        0.42,
      ],
    },
  ),
  ...ancientLine(
    'mantle',
    'body',
    PLANTS,
    {
      id: 'xp',
      amounts: [
        0.13, 0.3, 0.47, 0.64, 0.8, 0.98, 1.15, 1.3, 1.5, 1.57, 1.65, 1.73, 1.8, 2, 2.15, 2.35,
      ],
    },
    {
      id: 'gathering',
      amounts: [
        0.02, 0.04, 0.07, 0.09, 0.12, 0.14, 0.17, 0.19, 0.22, 0.23, 0.25, 0.27, 0.28, 0.31, 0.34,
        0.38,
      ],
    },
  ),
  ...ancientLine(
    'crown',
    'head',
    METALS,
    {
      id: 'refineSuccess',
      amounts: [
        0.07, 0.09, 0.12, 0.14, 0.17, 0.19, 0.22, 0.25, 0.27, 0.29, 0.3, 0.31, 0.32, 0.35, 0.37,
        0.4,
      ],
    },
    {
      id: 'xp',
      amounts: [
        0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.47, 0.5, 0.53, 0.55, 0.6, 0.65, 0.7,
      ],
    },
  ),
  ...ancientLine(
    'locket',
    'charm',
    METALS,
    {
      id: 'magic',
      amounts: [0.08, 0.2, 0.35, 0.6, 0.9, 1.4, 1.9, 2.5, 3.1, 3.5, 3.9, 4.35, 4.8, 5.7, 6.7, 7.8],
    },
    {
      id: 'rareFinds',
      amounts: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 1, 1.05, 1.1, 1.2, 1.3, 1.4],
    },
  ),
];

// Every slot has at least two kinds of item, so the player always has a choice to make.
export const ITEMS: Item[] = [
  ...itemLine(
    'staff',
    'hand',
    WOOD,
    'magic',
    [0.25, 0.6, 1.2, 2, 3, 4.2, 5.6, 7.2, 9, 10, 11, 12.1, 13.2, 15.6, 18.2, 21],
    (tier) => ({
      [processedId(WOOD, tier)]: 3 + 2 * tier,
      [processedId(METALS, tier)]: tier,
    }),
  ),
  ...itemLine(
    'tools',
    'hand',
    METALS,
    'taskSpeed',
    [0.2, 0.45, 0.7, 0.95, 1.2, 1.45, 1.7, 1.95, 2.2, 2.33, 2.45, 2.58, 2.7, 2.95, 3.2, 3.45],
    (tier) => ({
      [processedId(WOOD, tier)]: 2 + tier,
      [processedId(METALS, tier)]: 3 + tier,
    }),
  ),
  ...itemLine(
    'hood',
    'head',
    PLANTS,
    'herbalism',
    [0.25, 0.5, 0.8, 1.2, 1.6, 2.1, 2.7, 3.3, 4, 4.4, 4.8, 5.25, 5.7, 6.7, 7.8, 9],
    (tier) => ({ [processedId(PLANTS, tier)]: 4 + tier }),
  ),
  ...itemLine(
    'circlet',
    'head',
    METALS,
    'refineSuccess',
    [0.08, 0.11, 0.14, 0.17, 0.2, 0.23, 0.26, 0.29, 0.32, 0.33, 0.35, 0.36, 0.38, 0.41, 0.44, 0.47],
    (tier) => ({ [processedId(METALS, tier)]: 3 + tier, feyDew: tier }),
  ),
  ...itemLine(
    'mask',
    'head',
    PLANTS,
    'alchemy',
    [0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.55, 0.58, 0.62, 0.66, 0.7, 0.78, 0.86, 0.95],
    (tier) => ({ [processedId(PLANTS, tier)]: 3 + tier, [potionId(WOOD, tier)]: 2 + tier }),
  ),
  ...itemLine(
    'apron',
    'body',
    PLANTS,
    'processing',
    [0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.55, 0.58, 0.62, 0.66, 0.7, 0.78, 0.86, 0.95],
    (tier) => ({ [processedId(PLANTS, tier)]: 4 + tier }),
  ),
  ...itemLine(
    'boots',
    'feet',
    METALS,
    'gathering',
    [0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.55, 0.58, 0.62, 0.66, 0.7, 0.78, 0.86, 0.95],
    (tier) => ({ [processedId(PLANTS, tier)]: 2 + tier, [processedId(METALS, tier)]: 2 + tier }),
  ),
  ...itemLine(
    'sandals',
    'feet',
    WOOD,
    'buildings',
    [
      0.15, 0.35, 0.55, 0.75, 0.95, 1.15, 1.35, 1.55, 1.75, 1.85, 1.95, 2.05, 2.15, 2.35, 2.55,
      2.75,
    ],
    (tier) => ({ [processedId(PLANTS, tier)]: 2 + tier, [processedId(WOOD, tier)]: 3 + tier }),
  ),
  ...itemLine(
    'robe',
    'body',
    PLANTS,
    'xp',
    [
      0.15, 0.35, 0.55, 0.75, 0.95, 1.15, 1.35, 1.55, 1.75, 1.85, 1.95, 2.05, 2.15, 2.35, 2.55,
      2.75,
    ],
    (tier) => ({ [processedId(PLANTS, tier)]: 6 + 2 * tier }),
  ),
  ...itemLine(
    'amulet',
    'charm',
    METALS,
    'magic',
    [0.1, 0.25, 0.4, 0.7, 1.1, 1.6, 2.2, 2.9, 3.7, 4.15, 4.6, 5.1, 5.6, 6.7, 7.9, 9.2],
    (tier) => ({ [processedId(METALS, tier)]: 3 + tier, roughGems: tier }),
  ),
  ...itemLine(
    'talisman',
    'charm',
    WOOD,
    'runecrafting',
    [0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.55, 0.58, 0.62, 0.66, 0.7, 0.78, 0.86, 0.95],
    (tier) => ({ [processedId(WOOD, tier)]: 3 + tier, [runeId(PLANTS, tier)]: 2 + tier }),
  ),
  ...ANCIENT_ITEMS,
  ...RINGS,
];
export const ITEM_LINES: ItemLineId[] = [
  'staff',
  'tools',
  'hood',
  'circlet',
  'mask',
  'robe',
  'apron',
  'boots',
  'sandals',
  'amulet',
  'talisman',
  'crook',
  'greaves',
  'mantle',
  'crown',
  'locket',
  'ring',
  'band',
  'signet',
];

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

// There is at least one for each skill and each kind of thing to do.
export const ENCHANTMENTS: Enchantment[] = [
  enchantment('power', 'Power', { id: 'magic', amount: 0.3 }, [METALS]),
  enchantment('alchemy', 'Herbcraft', { id: 'herbalism', amount: 0.25 }, [PLANTS]),
  enchantment('industry', 'Industry', { id: 'buildings', amount: 0.2 }, [WOOD]),
  enchantment('verdance', 'Verdance', { id: 'foraging', amount: 0.08 }, [PLANTS]),
  enchantment('timber', 'Timber', { id: 'woodcutting', amount: 0.08 }, [WOOD]),
  enchantment('prospecting', 'Prospecting', { id: 'mining', amount: 0.08 }, [METALS]),
  enchantment('purity', 'Purity', { id: 'refineSuccess', amount: 0.05 }, [PLANTS]),
  enchantment('abundance', 'Abundance', { id: 'refining', amount: 0.08 }, [PLANTS, METALS]),
  enchantment('artisan', 'Artisan', { id: 'processing', amount: 0.06 }, [WOOD]),
  enchantment('steadiness', 'Steadiness', { id: 'steadiness', amount: 0.25 }, [METALS]),
  enchantment('swiftness', 'Swiftness', { id: 'taskSpeed', amount: 0.08 }, [WOOD]),
  enchantment('insight', 'Insight', { id: 'xp', amount: 0.12 }, [PLANTS]),
  enchantment('fortune', 'Fortune', { id: 'rareFinds', amount: 0.25 }, [PLANTS, WOOD, METALS]),
  enchantment('thrift', 'Thrift', { id: 'itemDiscount', amount: 0.03 }, [WOOD, METALS]),
  enchantment('scholar', 'Scholar', { id: 'researchDiscount', amount: 0.04 }, [PLANTS, WOOD]),
  enchantment('holding', 'Holding', { id: 'storage', amount: 0.1 }, [METALS]),
  enchantment('ferment', 'Ferment', { id: 'alchemy', amount: 0.08 }, [PLANTS]),
  enchantment('lettering', 'Lettering', { id: 'runecrafting', amount: 0.08 }, [WOOD]),
];

/**
 * A word to write on an item with runes. It gives two bonuses, and works beside the enchantment.
 * Its tier is that of the runes, so there are no levels to climb: a better item simply gets a new one.
 */
export interface Word {
  id: WordId;
  name: string;
  meaning: string;
  /** What each tier adds. */
  bonuses: [Bonus, Bonus];
  /** How many runes of each kind it takes, before the tier makes it more. */
  letters: Record<FamilyId, number>;
}

const word = (
  id: WordId,
  name: string,
  meaning: string,
  [plants, wood, metals]: [number, number, number],
  first: Bonus,
  second: Bonus,
): Word => ({ id, name, meaning, letters: { plants, wood, metals }, bonuses: [first, second] });

/** There are more words than places for them, and each one works only once. */
// prettier-ignore
export const WORDS: Word[] = [
  word(
    'wend',
    'Wend',
    'to go quickly',
    [0, 2, 1],
    { id: 'taskSpeed', amount: 0.05 },
    { id: 'storage', amount: 0.01 },
  ),
  word(
    'ken',
    'Ken',
    'to know',
    [2, 1, 0],
    { id: 'xp', amount: 0.05 },
    { id: 'researchDiscount', amount: 0.005 },
  ),
  word(
    'reap',
    'Reap',
    'to bring in',
    [2, 0, 1],
    { id: 'gathering', amount: 0.02 },
    { id: 'rareFinds', amount: 0.05 },
  ),
  word(
    'glow',
    'Glow',
    'to give light',
    [1, 0, 2],
    { id: 'magic', amount: 0.15 },
    { id: 'herbalism', amount: 0.1 },
  ),
  word(
    'stead',
    'Stead',
    'to stay put',
    [0, 1, 2],
    { id: 'buildings', amount: 0.08 },
    { id: 'storage', amount: 0.02 },
  ),
  word(
    'temper',
    'Temper',
    'to make it hold',
    [1, 1, 1],
    { id: 'refineSuccess', amount: 0.01 },
    { id: 'refining', amount: 0.02 },
  ),
  word(
    'wright',
    'Wright',
    'to make well',
    [1, 2, 0],
    { id: 'processing', amount: 0.02 },
    { id: 'itemDiscount', amount: 0.005 },
  ),
  word(
    'steep',
    'Steep',
    'to take your time',
    [1, 1, 1],
    { id: 'alchemy', amount: 0.02 },
    { id: 'runecrafting', amount: 0.02 },
  ),
];

/** The runes that a word of some tier takes. */
export function wordCost({ letters }: Word, tier: Tier): Amounts {
  const cost: Amounts = {};
  for (const family of FAMILIES) {
    if (letters[family.id] > 0) cost[runeId(family, tier)] = letters[family.id] * (2 + 2 * tier);
  }
  return cost;
}

// ---------------------------------------------------------------------------------------------
// Small calculations that the rules and the screens share.
// ---------------------------------------------------------------------------------------------

export interface LevelProgress {
  level: number;
  xpIntoLevel: number;
  /** The experience from this level to the next, or null at the highest level. */
  xpNeeded: number | null;
}

/** The experience from this level to the next: 10% more than the last, or 8% more past level 99. */
export function xpToNext(level: number): number {
  const steep = Math.min(level, STEEP_LEVELS) - 1;
  const steepest = Math.max(0, Math.min(level, STEEPEST_LEVELS) - STEEP_LEVELS);
  const late = Math.max(0, level - STEEPEST_LEVELS);
  return Math.round(
    FIRST_LEVEL_XP *
      LEVEL_XP_GROWTH ** steep *
      STEEPEST_LEVEL_XP_GROWTH ** steepest *
      LATE_LEVEL_XP_GROWTH ** late,
  );
}

/** The total experience that a skill needs to reach a level. */
export function xpForLevel(level: number): number {
  let xp = 0;
  for (let each = 1; each < level; each++) xp += xpToNext(each);
  return xp;
}

/**
 * Works out a skill's level from its total experience, up to the highest level allowed.
 */
export function levelProgress(xp: number, levelCap: number): LevelProgress {
  let xpIntoLevel = xp;
  for (let level = 1; level < levelCap; level++) {
    const xpNeeded = xpToNext(level);
    if (xpIntoLevel < xpNeeded) return { level, xpIntoLevel, xpNeeded };
    xpIntoLevel -= xpNeeded;
  }
  return { level: levelCap, xpIntoLevel, xpNeeded: null };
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
