import type { AncientLineId } from './archaeology.data';

/**
 * Everything there is to buy, gather, research and craft. This file only describes the game; the
 * rules are in game.service.ts. To rebalance the game or rename a tier, change the lists here.
 *
 * Almost everything has 27 tiers that follow the same pattern, so the lists near the end of this file
 * are built with a loop over TIERS instead of being typed out 81 times.
 */

// prettier-ignore
export type Tier =
  | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14
  | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27;
export const TIERS: Tier[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27,
];
/** A list with exactly one thing for each tier. TypeScript reports it if one is missing. */
// prettier-ignore
export type PerTier<T> = [
  T, T, T, T, T, T, T, T, T, T, T, T, T, T,
  T, T, T, T, T, T, T, T, T, T, T, T, T,
];

// These types join text and a tier: `plant${Tier}` means 'plant1', 'plant2' and so on up to
// 'plant27'. TypeScript then reports a mistake such as 'plant28' while you type it.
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
  | 'owlParliament'
  | 'worldTree'
  | 'nightOrchard'
  | 'dreamLoom'
  | 'paperMoon'
  | 'inkwell'
  | 'mythHeart'
  | 'mirrorLake'
  | 'cometKite'
  | 'nameWell'
  | 'fogFerry'
  | 'sleepingGiant'
  | 'secondDawn'
  | 'candleCrown'
  | 'starWheel'
  | 'openEye'
  | 'worldEgg'
  | 'everyKey'
  | 'morrowStar';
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
  | 'lightHands'
  | 'geology'
  | 'baskets'
  | 'distillation'
  | 'craftsmanship'
  | 'storekeeping'
  | 'cellaring'
  | 'runeLore'
  | 'thrift'
  | 'assaying'
  | 'patience'
  | 'noteTaking'
  | 'wayfinding'
  | 'fieldwork'
  | 'simmering'
  | 'penmanship'
  | 'chandlery'
  | 'fireside';
export type SlotId = 'hand' | 'head' | 'body' | 'back' | 'feet' | 'charm';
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
  | SpareLineId
  | AncientLineId
  | RingLineId;
/** Equipment for what the other lines leave out. It has a second, smaller trait. */
export type SpareLineId =
  'lantern' | 'spectacles' | 'coat' | 'shoes' | 'bell' | 'cape' | 'pack' | 'cloak';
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
  | 'lettering'
  | 'depth';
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
  | 'storage'
  | 'attributes' // the points that one item gives, for the Long Stair
  | 'toolUpkeep' // taken off the mana that animated tools need
  | 'trips' // how fast familiars travel. Only research and a few items give this and the next one.
  | 'digLuck'
  | StudiedEffect;

/**
 * What research changes through the effects in paths.data.ts, because those are what these things go by. Nothing
 * else gives them as a bonus.
 */
export const STUDIED_EFFECTS = ['potions', 'words', 'candles', 'learning'] as const;
export type StudiedEffect = (typeof STUDIED_EFFECTS)[number];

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

/** A kind of material to gather. Each has its own skill, 27 tiers and rare material. */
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
  /** What the player learns, in one short line. */
  text: string;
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
  /** The second trait of ancient equipment and of the spare lines. Improving the item makes this stronger too. */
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
  /** What the player notices about an item that has it. */
  text: string;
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
      'Gloamrose',
      'Voidorchid',
      'Lullwort',
      'Dreamthistle',
      'Fablefern',
      'Omenvine',
      'Mythbloom',
      'Inkblossom',
      'Loreroot',
      'Hushbell',
      'Driftbell',
      'Veilfern',
      'Haloroot',
      'Crowncup',
      'Dawnpetal',
      'Wakeflower',
      'Worldsprig',
      'Namebloom',
      'Morrowrose',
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
      'Gloamberries',
      'Nightcaps',
      'Duskberries',
      'Sleepberries',
      'Riddlecaps',
      'Omencaps',
      'Talecaps',
      'Inkberries',
      'Loremoss',
      'Stillmoss',
      'Driftcaps',
      'Veilberries',
      'Ambrosia',
      'Crownmoss',
      'Dawncaps',
      'Firstfruit',
      'Worldcaps',
      'Nameberries',
      'Morrowmoss',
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
      'Ironbark',
      'Redwood',
      'Blackthorn',
      'Elder',
      'Rowan',
      'Hawthorn',
      'Mythwood',
      'Inkwood',
      'Bristlecone',
      'Wychelm',
      'Driftwood',
      'Veilwood',
      'Everwood',
      'Crownoak',
      'Dawnwood',
      'Firstwood',
      'Worldwood',
      'Truewood',
      'Morrowelm',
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
      'Alder',
      'Bloodwood',
      'Moonwood',
      'Ghostwood',
      'Whitebeam',
      'Juniper',
      'Runewood',
      'Quillwood',
      'Lorewood',
      'Mistwood',
      'Fogwood',
      'Shroudwood',
      'Sunwood',
      'Goldbough',
      'Flamewood',
      'Namewood',
      'Rootwood',
      'Oathwood',
      'Starwood',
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
      'Duskite',
      'Necrite',
      'Umbrite',
      'Banite',
      'Mnemite',
      'Omenite',
      'Animica',
      'Atramite',
      'Lorium',
      'Aetherium',
      'Nebulite',
      'Veilite',
      'Empyrium',
      'Regalium',
      'Aurorite',
      'Primordium',
      'Terrium',
      'Verithium',
      'Eternium',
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
      'Obsidian',
      'Starmetal',
      'Eclipsite',
      'Dreamsilver',
      'Echostone',
      'Moonsteel',
      'Heartstone',
      'Inkstone',
      'Lorestone',
      'Skysteel',
      'Cloudsilver',
      'Veilglass',
      'Soulsilver',
      'Kingsgold',
      'Dawnsteel',
      'Godstone',
      'Worldstone',
      'Oathsilver',
      'Morrowgold',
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
  { id: 'back', name: 'Back' },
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
  gathering: 'materials gathered',
  foraging: 'herbs foraged',
  woodcutting: 'logs chopped',
  mining: 'ore mined',
  refining: 'essence refined',
  processing: 'goods processed',
  alchemy: 'potions brewed',
  runecrafting: 'runes carved',
  refineSuccess: 'refining success',
  steadiness: 'steadiness (fewer failures in mining, processing and alchemy)',
  itemDiscount: 'discount on items',
  researchDiscount: 'discount on research',
  storage: 'storage space',
  attributes: 'attribute points from this item',
  toolUpkeep: 'discount on mana for your tools',
  trips: 'speed of familiars on trips',
  digLuck: 'luck in digs',
  potions: 'potion strength',
  words: 'strength of words on items',
  candles: 'speed of candles',
  learning: 'learning speed of familiars that travel with you',
};

// ---------------------------------------------------------------------------------------------
// Balance. Each list has one number per tier.
// ---------------------------------------------------------------------------------------------

/**
 * The skill level that unlocks each tier. The gaps grow from 4 to 16 up to tier 8.
 * After that they get smaller again, down to 4, because every level takes longer than the last. That
 * keeps the wait for something new about even.
 */
export const TIER_LEVELS: PerTier<number> = [
  1, 5, 11, 19, 29, 41, 55, 71, 80, 89, 100, 110, 122, 128, 135, 139, 143, 150, 154, 158, 165, 169,
  173, 180, 186, 191, 196,
];

/** The level that unlocks each tier's second material, about halfway to the next tier. */
export const SECOND_LEVELS: PerTier<number> = [
  3, 8, 15, 24, 35, 48, 63, 75, 84, 95, 105, 116, 125, 131, 137, 141, 146, 152, 156, 161, 167, 171,
  176, 183, 188, 193, 198,
];

/**
 * How much more XP a second of work gives at each tier from 7 on than at tier 6. It has to go up
 * every time, or the player would be better off training on the materials of an older tier.
 */
const LATE_XP = [
  1.15, 1.26, 1.38, 1.47, 1.65, 1.85, 1.95, 2.2, 2.8, 4, 7.1, 7.9, 9.8, 15, 18, 23, 33, 40, 69, 137,
  325,
];

/** The XP of each tier's task: the first six are given, and the rest follow from LATE_XP. */
function xpPerTier(first: number[], seconds: PerTier<number>, extraSeconds = 0): PerTier<number> {
  const perSecond = first[5] / (seconds[5] + extraSeconds);
  const late = LATE_XP.map((share, index) =>
    Math.round(perSecond * share * (seconds[index + 6] + extraSeconds)),
  );
  return [...first, ...late] as PerTier<number>;
}

/**
 * How much longer everything of a tier takes than the numbers in this file say: tasks, buildings and
 * Magic. It makes the whole game about 30% longer without changing what anything costs or teaches.
 * The first two tiers keep their speed, so that a new player doesn't have to wait. From tier 9 on, it
 * also makes up for what the keepsake adds after each seal (keepsake.data.ts).
 */
const PACE: PerTier<number> = [
  1, 1, 1.06, 1.13, 1.21, 1.3, 1.39, 1.48, 1.6, 1.6, 1.65, 1.65, 1.7, 1.7, 1.73, 1.73, 1.73, 1.77,
  1.77, 1.77, 1.81, 1.81, 1.81, 1.85, 1.85, 1.85, 1.85,
];
/** The seconds that a task of this tier really takes, with one decimal. */
const paced = (seconds: number, tier: Tier): number =>
  Math.round(seconds * PACE[tier - 1] * 10) / 10;

/** Higher tiers take longer, but give more experience for each second spent. */
const GATHER_SECONDS: PerTier<number> = [
  10, 13, 16, 19, 22, 25, 28, 31, 32, 34, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49,
  50, 51, 51,
];
const GATHER_XP = xpPerTier([10, 18, 32, 56, 95, 160], GATHER_SECONDS);
/** The second material of a tier takes this much longer than the first, and gives more XP. */
const SECOND_EXTRA_SECONDS = 1.5;
const SECOND_XP = xpPerTier([13, 24, 42, 73, 123, 175], GATHER_SECONDS, SECOND_EXTRA_SECONDS);
const GATHER_RARE_CHANCE: PerTier<number> = [
  0.04, 0.045, 0.05, 0.055, 0.06, 0.065, 0.07, 0.075, 0.077, 0.08, 0.083, 0.085, 0.087, 0.088, 0.09,
  0.091, 0.093, 0.095, 0.096, 0.098, 0.1, 0.101, 0.103, 0.105, 0.106, 0.108, 0.109,
];

/** Refining and processing use up this many raw materials each time. */
const RAW_COST = 2;
const REFINE_SECONDS: PerTier<number> = [
  6, 8, 10, 12, 14, 16, 18, 20, 21, 22, 23, 24, 25, 25, 26, 27, 27, 28, 29, 29, 30, 31, 31, 32, 33,
  33, 34,
];
const REFINE_XP = xpPerTier([12, 22, 40, 70, 120, 200], REFINE_SECONDS);
const REFINE_RARE_CHANCE: PerTier<number> = [
  0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17, 0.175, 0.18, 0.185, 0.19, 0.195, 0.197, 0.2, 0.203,
  0.205, 0.21, 0.213, 0.215, 0.22, 0.223, 0.225, 0.23, 0.233, 0.236, 0.238,
];

const PROCESS_SECONDS: PerTier<number> = [
  4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 12, 13, 14, 14, 14, 14, 15, 15, 15, 16, 16, 16, 17, 17, 17, 18,
  18,
];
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
const BREW_SECONDS: PerTier<number> = [
  6, 7, 9, 11, 13, 15, 17, 19, 20, 21, 22, 23, 24, 24, 25, 26, 26, 27, 28, 28, 29, 30, 30, 31, 32,
  32, 33,
];
const BREW_XP = xpPerTier([14, 26, 46, 80, 136, 226], BREW_SECONDS);
/** A rune starts as essence, cut into something softer. It never fails: the essence does the work. */
const CARVE_SECOND = 2;
const CARVE_SECONDS: PerTier<number> = [
  5, 6, 8, 10, 12, 14, 16, 18, 19, 20, 21, 22, 23, 23, 24, 25, 25, 26, 27, 27, 28, 29, 29, 30, 31,
  31, 32,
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
/**
 * How much more XP each level needs than the last: 10% in the tutorial, and less after it. Past level
 * 99 it gets a little steeper, because the tiers up there train much faster than the ones below.
 * pacing.spec.ts shows what these do to the length of the book. A change needs a new version in
 * save-conversion.ts, or the levels in a save change too.
 */
const LEVEL_XP_GROWTH = 1.1;
const LATER_LEVELS = 20;
const LATER_LEVEL_XP_GROWTH = 1.055;
const HIGH_LEVELS = 99;
const HIGH_LEVEL_XP_GROWTH = 1.07;

/**
 * How big each tier is in every sum of mana. Most go up by 1. The tiers that come close together go
 * up by less, so that a short step in levels is a short step in price and reward too.
 */
export const STEPS: PerTier<number> = [
  1, 2, 3, 4, 5, 6, 7, 8, 8.5, 9, 10, 11, 12, 12.46, 13, 13.27, 13.53, 14, 14.27, 14.53, 15, 15.27,
  15.53, 16, 16.3, 16.55, 16.8,
];

/** The mana price of a tier: the first tier's price, multiplied by `growth` for each tier after. */
function manaPrice(first: number, growth: number, tier: Tier): number {
  // Keep two digits and make the rest zeros, so prices are easy to read: 1,944 becomes 1,900.
  return Number((first * growth ** (STEPS[tier - 1] - 1)).toPrecision(2));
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
    seconds: paced(GATHER_SECONDS[tier - 1], tier),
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
    seconds: paced(REFINE_SECONDS[tier - 1], tier),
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
    seconds: paced(PROCESS_SECONDS[tier - 1], tier),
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
    seconds: paced(BREW_SECONDS[tier - 1], tier),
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
    seconds: paced(CARVE_SECONDS[tier - 1], tier),
    produces: runeId(family, tier),
  })),
  ...forEachMaterial<Task>((family, tier) => ({
    id: `gather.${secondId(family, tier)}`,
    name: `${family.gatherVerb} ${family.seconds[tier - 1].toLowerCase()}`,
    family: family.id,
    skill: family.skill,
    level: SECOND_LEVELS[tier - 1],
    xp: SECOND_XP[tier - 1],
    seconds: paced(GATHER_SECONDS[tier - 1] + SECOND_EXTRA_SECONDS, tier),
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
    producesAmount: Math.round(5 ** STEPS[tier - 1]),
    boostedBy: 'herbalism',
  },
  {
    id: `channel.${essenceId(PLANTS, tier)}`,
    name: `Channel ${PLANTS.tiers[tier - 1].toLowerCase()} essence`,
    raw: rawId(PLANTS, tier),
    cost: { [essenceId(PLANTS, tier)]: 1 },
    produces: 'mana',
    producesAmount: Math.round(12 * 5 ** STEPS[tier - 1]),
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
  ['owlParliament', 'Owl parliament'],
  ['worldTree', 'World tree'],
  ['nightOrchard', 'Night orchard'],
  ['dreamLoom', 'Dream loom'],
  ['paperMoon', 'Paper moon'],
  ['inkwell', 'Bottomless inkwell'],
  ['mythHeart', 'Heart of the myth'],
  ['mirrorLake', 'Mirror lake'],
  ['cometKite', 'Comet kite'],
  ['nameWell', 'Well of names'],
  ['fogFerry', 'Fog ferry'],
  ['sleepingGiant', 'Sleeping giant'],
  ['secondDawn', 'Second dawn'],
  ['candleCrown', 'Crown of candles'],
  ['starWheel', 'Wheel of stars'],
  ['openEye', 'Open eye'],
  ['worldEgg', 'World egg'],
  ['everyKey', 'Key to everything'],
  ['morrowStar', 'Tomorrow’s star'],
];
export const MAGIC_UPGRADES: Upgrade[] = MAGIC_NAMES.map(([id, name], index) => ({
  id,
  name,
  tier: TIERS[index],
  baseCost: { mana: manaPrice(15, 12, TIERS[index]) },
  costGrowth: COST_GROWTH,
  produces: 'mana',
  perSecond: (0.5 * 5 ** (STEPS[index] - 1)) / PACE[index],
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
  'Gloaming keep',
  'Celestial palace',
  'Dusk spire',
  'Dream palace',
  'Hall of echoes',
  'Riddle tower',
  'Tower of the myth',
  'Ink library',
  'Hall of pages',
  'Hushed spire',
  'Drifting keep',
  'Veiled tower',
  'Palace of the dawn',
  'Crowned citadel',
  'Dawn observatory',
  'Waking tower',
  'Worldroot tower',
  'Tower of true names',
  'Morrow tower',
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
      perSecond: 0.5 / paced(GATHER_SECONDS[tier - 1], tier),
      boostedBy: 'buildings',
    })),
  };
}

/** From this tier on, a new building also takes raw materials from an older tier. */
const OLDER_FROM = 3;
/** How many tiers back a garden, camp or mine looks. A tower looks halfway down. */
const OLDER_BY = 2;

/** The older raw materials for a building, so that the older gardens, camps and mines stay useful. */
function olderMaterials(family: Family, tier: Tier, older: number): Amounts {
  return tier < OLDER_FROM ? {} : { [rawId(family, older as Tier)]: 4 + 2 * tier };
}

// The materials for a building go up by one or two each tier. The first garden and the first camp are
// cheaper than that, because a new player builds them in the tutorial and has to wait for every plank.
export const BUILDING_LINES: BuildingLine[] = [
  gatheringLine('garden', 'Gardens', ' garden', PLANTS, 50, (tier) => ({
    [processedId(WOOD, tier)]: tier === 1 ? 3 : 4 + tier,
    ...olderMaterials(PLANTS, tier, tier - OLDER_BY),
  })),
  gatheringLine('camp', 'Camps', ' camp', WOOD, 100, (tier) => ({
    [processedId(WOOD, tier)]: tier === 1 ? 3 : 4 + tier,
    [processedId(METALS, tier)]: tier === 1 ? 1 : 1 + tier,
    ...olderMaterials(WOOD, tier, tier - OLDER_BY),
  })),
  gatheringLine('mine', 'Mines', ' mine', METALS, 200, (tier) => ({
    [processedId(WOOD, tier)]: 4 + tier,
    [processedId(METALS, tier)]: 2 + tier,
    ...olderMaterials(METALS, tier, tier - OLDER_BY),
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
        ...olderMaterials(FAMILIES[tier % FAMILIES.length], tier, Math.ceil(tier / 2)),
      },
      costGrowth: COST_GROWTH,
      produces: 'mana',
      perSecond: (25 * 4 ** (STEPS[tier - 1] - 1)) / PACE[tier - 1],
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
    text: 'You learn when to pick herbs, and how to get all of the mana out.',
    bonus: { id: 'herbalism', amount: 0.5 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(150, 6, tier),
      [rawId(PLANTS, tier)]: 8 + 2 * tier,
    })),
  },
  {
    id: 'steadyHands',
    name: 'Steady hands',
    text: 'You learn to work calmly, and to spill less.',
    bonus: { id: 'taskSpeed', amount: 0.1 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(500, 6, tier),
      [rawId(WOOD, tier)]: 10 + 5 * tier,
    })),
  },
  {
    id: 'attunement',
    name: 'Attunement',
    text: 'You learn to feel where mana gathers, and to guide it.',
    bonus: { id: 'magic', amount: 0.25 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_000, 6, tier),
      [essenceId(METALS, tier)]: 4 + 2 * tier,
    })),
  },
  {
    id: 'masonry',
    name: 'Masonry',
    text: 'You learn how to build walls that last.',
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
    text: 'You learn how to read difficult books, and remember what’s in them.',
    bonus: { id: 'xp', amount: 0.15 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(2_000, 6, tier),
      [essenceId(PLANTS, tier)]: 4 + 2 * tier,
    })),
  },
  {
    id: 'treasureSense',
    name: 'Treasure sense',
    text: 'You learn where rare things are found, and how to spot them.',
    bonus: { id: 'rareFinds', amount: 0.15 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(2_500, 6, tier),
      [essenceId(WOOD, tier)]: 4 + 2 * tier,
    })),
  },
  {
    id: 'greenThumb',
    name: 'Green thumb',
    text: 'You learn what grows where, and how to pick it without harming it.',
    bonus: { id: 'foraging', amount: 0.05 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(300, 6, tier),
      [rawId(PLANTS, tier)]: 10 + 5 * tier,
    })),
  },
  {
    id: 'forestry',
    name: 'Forestry',
    text: 'You learn how to read a tree before you start to cut it.',
    bonus: { id: 'woodcutting', amount: 0.05 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(300, 6, tier),
      [rawId(WOOD, tier)]: 10 + 5 * tier,
    })),
  },
  {
    id: 'geology',
    name: 'Geology',
    text: 'You learn how the hill is made up, and where the ore must be.',
    bonus: { id: 'mining', amount: 0.05 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(300, 6, tier),
      [rawId(METALS, tier)]: 10 + 5 * tier,
    })),
  },
  {
    id: 'baskets',
    name: 'Full baskets',
    text: 'You learn how to pack a basket so that more goes in.',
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
    text: 'You learn to keep the flame low and the glass clean.',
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
    text: 'You learn to measure twice, and cut once.',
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
    text: 'You learn to give everything a place, and to keep a list.',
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
    text: 'You learn to store things cool, dark and with a label.',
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
    text: 'You learn in which order to carve the strokes, and why it matters.',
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
    text: 'You learn to waste nothing, and to ask for a fair price.',
    bonus: { id: 'itemDiscount', amount: 0.03 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_200, 6, tier),
      [processedId(PLANTS, tier)]: 4 + 2 * tier,
      [processedId(METALS, tier)]: 2 + tier,
    })),
  },
  {
    id: 'lightHands',
    name: 'Light hands',
    text: 'You learn to hold a tool as if it might wake up.',
    bonus: { id: 'toolUpkeep', amount: 0.015 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_500, 6, tier),
      [essenceId(WOOD, tier)]: 3 + 2 * tier,
      [processedId(METALS, tier)]: 3 + tier,
    })),
  },
  {
    id: 'assaying',
    name: 'Assaying',
    text: 'You learn to test a pinch of something before you put all of it in the fire.',
    bonus: { id: 'refining', amount: 0.05 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(900, 6, tier),
      [rawId(METALS, tier)]: 8 + 2 * tier,
      [essenceId(PLANTS, tier)]: 3 + tier,
    })),
  },
  {
    id: 'patience',
    name: 'Patience',
    text: 'You learn to wait until it’s ready, and to see when it never will be.',
    bonus: { id: 'steadiness', amount: 0.04 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_000, 6, tier),
      [processedId(METALS, tier)]: 4 + tier,
      [potionId(WOOD, tier)]: 3 + tier,
    })),
  },
  {
    id: 'noteTaking',
    name: 'Note-taking',
    text: 'You learn to write things down, so that you only have to find them out once.',
    bonus: { id: 'researchDiscount', amount: 0.01 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_200, 6, tier),
      [processedId(PLANTS, tier)]: 4 + 2 * tier,
      [runeId(PLANTS, tier)]: 3 + tier,
    })),
  },
  {
    id: 'wayfinding',
    name: 'Wayfinding',
    text: 'You learn to draw a map that a familiar can read.',
    bonus: { id: 'trips', amount: 0.02 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_000, 6, tier),
      [processedId(PLANTS, tier)]: 4 + tier,
      [secondId(WOOD, tier)]: 6 + 3 * tier,
    })),
  },
  {
    id: 'fieldwork',
    name: 'Fieldwork',
    text: 'You learn to use a brush, and to stop before you break something.',
    bonus: { id: 'digLuck', amount: 0.02 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_000, 6, tier),
      [processedId(WOOD, tier)]: 4 + 2 * tier,
      [rawId(PLANTS, tier)]: 8 + 2 * tier,
    })),
  },
  {
    id: 'simmering',
    name: 'Simmering',
    text: 'You learn that some things only get stronger if you leave them alone.',
    bonus: { id: 'potions', amount: 0.01 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_200, 6, tier),
      [potionId(PLANTS, tier)]: 3 + tier,
      [potionId(WOOD, tier)]: 3 + tier,
    })),
  },
  {
    id: 'penmanship',
    name: 'Penmanship',
    text: 'You learn to write a word as if you mean it.',
    bonus: { id: 'words', amount: 0.01 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_200, 6, tier),
      [runeId(PLANTS, tier)]: 3 + tier,
      [runeId(WOOD, tier)]: 3 + tier,
    })),
  },
  {
    id: 'chandlery',
    name: 'Chandlery',
    text: 'You learn to pour a straight candle, and to save the ends.',
    bonus: { id: 'candles', amount: 0.01 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_000, 6, tier),
      [processedId(PLANTS, tier)]: 4 + tier,
      [potionId(WOOD, tier)]: 2 + tier,
    })),
  },
  {
    id: 'fireside',
    name: 'Fireside lessons',
    text: 'You learn to explain things to somebody who would rather chase a moth.',
    bonus: { id: 'learning', amount: 0.02 },
    costs: TIERS.map((tier) => ({
      mana: manaPrice(1_000, 6, tier),
      [processedId(PLANTS, tier)]: 3 + tier,
      [potionId(PLANTS, tier)]: 2 + tier,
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
    trait('taskSpeed', 0.42),
    trait('taskSpeed', 0.45),
    trait('taskSpeed', 0.48),
    trait('taskSpeed', 0.5),
    trait('taskSpeed', 0.53),
    trait('taskSpeed', 0.54),
    trait('taskSpeed', 0.55),
    trait('taskSpeed', 0.57),
    trait('taskSpeed', 0.58),
    trait('taskSpeed', 0.6),
    trait('taskSpeed', 0.62),
    trait('taskSpeed', 0.63),
    trait('taskSpeed', 0.65),
    trait('taskSpeed', 0.67),
    trait('taskSpeed', 0.68),
    trait('taskSpeed', 0.7),
    trait('taskSpeed', 0.72),
    trait('taskSpeed', 0.74),
    trait('taskSpeed', 0.76),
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
    trait('buildings', 0.45),
    trait('magic', 0.9),
    trait('buildings', 0.6),
    trait('xp', 0.5),
    trait('rareFinds', 0.7),
    trait('storage', 0.3),
    trait('gathering', 0.18),
    trait('xp', 0.55),
    trait('buildings', 1),
    trait('magic', 1.6),
    trait('rareFinds', 0.95),
    trait('storage', 0.4),
    trait('xp', 0.7),
    trait('magic', 2),
    trait('buildings', 1.3),
    trait('gathering', 0.25),
    trait('rareFinds', 1.2),
    trait('xp', 0.8),
    trait('magic', 2.8),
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
      bargain('gathering', 0.25, 'refineSuccess', 0.06),
      bargain('magic', 1.8, 'buildings', 0.1),
      bargain('rareFinds', 0.8, 'herbalism', 0.1),
      bargain('taskSpeed', 0.85, 'xp', 0.08),
      bargain('buildings', 1.6, 'rareFinds', 0.1),
      bargain('refining', 0.3, 'rareFinds', 0.1),
      bargain('xp', 1, 'taskSpeed', 0.08),
      bargain('rareFinds', 1.2, 'herbalism', 0.1),
      bargain('taskSpeed', 1, 'xp', 0.08),
      bargain('gathering', 0.4, 'refineSuccess', 0.08),
      bargain('buildings', 2.4, 'rareFinds', 0.1),
      bargain('refining', 0.4, 'rareFinds', 0.1),
      bargain('magic', 3.2, 'buildings', 0.12),
      bargain('rareFinds', 1.6, 'herbalism', 0.12),
      bargain('xp', 1.25, 'taskSpeed', 0.1),
      bargain('taskSpeed', 1.15, 'storage', 0.15),
      bargain('buildings', 3.2, 'rareFinds', 0.12),
      bargain('gathering', 0.5, 'refineSuccess', 0.1),
      bargain('magic', 4.5, 'buildings', 0.15),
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
        0.2, 0.5, 1, 1.7, 2.5, 3.6, 4.8, 6.1, 6.85, 7.6, 8.45, 9.3, 10.2, 10.7, 11.2, 11.7, 12.3,
        13.2, 13.8, 14.4, 15.5, 16.1, 16.7, 17.8, 18.5, 19.1, 19.6,
      ],
    },
    {
      id: 'taskSpeed',
      amounts: [
        0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 1, 1.05, 1.07, 1.1, 1.13, 1.15,
        1.2, 1.23, 1.25, 1.3, 1.33, 1.35, 1.4, 1.43, 1.45, 1.48,
      ],
    },
  ),
  ...ancientLine(
    'greaves',
    'feet',
    METALS,
    {
      id: 'gathering',
      amounts: [
        0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.36, 0.41, 0.44, 0.47, 0.5, 0.53, 0.56, 0.58, 0.6, 0.62,
        0.63, 0.66, 0.68, 0.7, 0.73, 0.75, 0.77, 0.8, 0.82, 0.84, 0.86,
      ],
    },
    {
      id: 'taskSpeed',
      amounts: [
        0.03, 0.06, 0.09, 0.12, 0.15, 0.18, 0.21, 0.24, 0.26, 0.27, 0.29, 0.3, 0.32, 0.33, 0.34,
        0.35, 0.36, 0.37, 0.38, 0.39, 0.4, 0.41, 0.42, 0.43, 0.44, 0.45, 0.46,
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
        0.13, 0.3, 0.47, 0.64, 0.8, 0.98, 1.15, 1.3, 1.4, 1.5, 1.57, 1.65, 1.73, 1.76, 1.8, 1.85,
        1.91, 2, 2.04, 2.08, 2.15, 2.2, 2.26, 2.35, 2.41, 2.46, 2.51,
      ],
    },
    {
      id: 'gathering',
      amounts: [
        0.02, 0.04, 0.07, 0.09, 0.12, 0.14, 0.17, 0.19, 0.21, 0.22, 0.23, 0.25, 0.27, 0.28, 0.29,
        0.3, 0.31, 0.32, 0.33, 0.34, 0.35, 0.36, 0.37, 0.38, 0.39, 0.4, 0.41,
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
        0.07, 0.09, 0.12, 0.14, 0.17, 0.19, 0.22, 0.25, 0.26, 0.27, 0.29, 0.3, 0.31, 0.32, 0.33,
        0.34, 0.35, 0.36, 0.37, 0.38, 0.39, 0.4, 0.41, 0.42, 0.43, 0.44, 0.45,
      ],
    },
    {
      id: 'xp',
      amounts: [
        0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.43, 0.45, 0.47, 0.5, 0.53, 0.54, 0.55, 0.56,
        0.58, 0.6, 0.61, 0.63, 0.65, 0.66, 0.68, 0.7, 0.71, 0.73, 0.74,
      ],
    },
  ),
  ...ancientLine(
    'locket',
    'charm',
    METALS,
    {
      id: 'magic',
      amounts: [
        0.08, 0.2, 0.35, 0.6, 0.9, 1.4, 1.9, 2.5, 2.8, 3.1, 3.5, 3.9, 4.35, 4.56, 4.8, 5.04, 5.28,
        5.7, 5.97, 6.23, 6.7, 7, 7.28, 7.8, 8.13, 8.41, 8.68,
      ],
    },
    {
      id: 'rareFinds',
      amounts: [
        0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 1, 1.05, 1.07, 1.1, 1.13, 1.15,
        1.2, 1.23, 1.25, 1.3, 1.33, 1.35, 1.4, 1.43, 1.45, 1.48,
      ],
    },
  ),
];

/** The traits of these lines grow as steadily as those of an apron or a mask. */
const STEADY: PerTier<number> = [
  0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.52, 0.55, 0.58, 0.62, 0.66, 0.68, 0.7, 0.72,
  0.74, 0.78, 0.8, 0.82, 0.86, 0.88, 0.91, 0.95, 0.98, 1, 1.02,
];

/** A share of those, in whole percent like the first trait of every other item. */
const steady = (share: number) =>
  STEADY.map((amount) => Math.round(100 * share * amount) / 100) as PerTier<number>;
/** Discounts grow slowly, from 2% to 28%, because all of them together stop at MAX_DISCOUNT. */
const DISCOUNTS = TIERS.map((tier) => (1 + tier) / 100) as PerTier<number>;

/** Makes every tier of one of the spare lines. The second trait is a share of the steady ones. */
function spareLine(
  line: SpareLineId,
  slot: SlotId,
  family: Family,
  first: { id: BonusId; amounts: PerTier<number> },
  second: { id: BonusId; share: number },
  materials: (tier: Tier) => Amounts,
): Item[] {
  return itemLine(line, slot, family, first.id, first.amounts, materials).map((item) => ({
    ...item,
    secondBonus: {
      id: second.id,
      amount: Math.round(1_000 * second.share * STEADY[item.tier - 1]) / 1_000,
    },
  }));
}

// These are for what the ordinary lines leave out. The things for the back come on top of a full
// outfit, so they are weaker than what goes in the other slots.
const SPARE_ITEMS: Item[] = [
  ...spareLine(
    'lantern',
    'hand',
    METALS,
    { id: 'rareFinds', amounts: steady(2) },
    { id: 'taskSpeed', share: 0.5 },
    (tier) => ({ [processedId(METALS, tier)]: 3 + tier, [potionId(WOOD, tier)]: 2 + tier }),
  ),
  ...spareLine(
    'spectacles',
    'head',
    METALS,
    { id: 'researchDiscount', amounts: DISCOUNTS },
    { id: 'xp', share: 0.5 },
    (tier) => ({ [processedId(METALS, tier)]: 3 + tier, roughGems: tier }),
  ),
  ...spareLine(
    'coat',
    'body',
    PLANTS,
    { id: 'itemDiscount', amounts: DISCOUNTS },
    { id: 'gathering', share: 0.25 },
    (tier) => ({ [processedId(PLANTS, tier)]: 5 + 2 * tier }),
  ),
  ...spareLine(
    'shoes',
    'feet',
    WOOD,
    { id: 'trips', amounts: steady(0.6) },
    { id: 'digLuck', share: 0.5 },
    (tier) => ({ [processedId(PLANTS, tier)]: 2 + tier, [processedId(WOOD, tier)]: 2 + tier }),
  ),
  ...spareLine(
    'bell',
    'charm',
    METALS,
    { id: 'learning', amounts: steady(0.6) },
    { id: 'xp', share: 0.4 },
    (tier) => ({ [processedId(METALS, tier)]: 4 + tier }),
  ),
  ...spareLine(
    'cape',
    'back',
    PLANTS,
    { id: 'taskSpeed', amounts: steady(0.6) },
    { id: 'xp', share: 0.25 },
    (tier) => ({ [processedId(PLANTS, tier)]: 5 + tier }),
  ),
  ...spareLine(
    'pack',
    'back',
    WOOD,
    { id: 'storage', amounts: steady(0.5) },
    { id: 'gathering', share: 0.15 },
    (tier) => ({ [processedId(PLANTS, tier)]: 3 + tier, [processedId(WOOD, tier)]: 2 + tier }),
  ),
  ...spareLine(
    'cloak',
    'back',
    PLANTS,
    { id: 'rareFinds', amounts: steady(1) },
    { id: 'trips', share: 0.25 },
    (tier) => ({ [processedId(PLANTS, tier)]: 4 + tier, feyDew: tier }),
  ),
];

// Every slot has at least two kinds of item, so the player always has a choice to make.
export const ITEMS: Item[] = [
  ...itemLine(
    'staff',
    'hand',
    WOOD,
    'magic',
    [
      0.25, 0.6, 1.2, 2, 3, 4.2, 5.6, 7.2, 8.1, 9, 10, 11, 12.1, 12.6, 13.2, 13.8, 14.5, 15.6, 16.3,
      17, 18.2, 19, 19.7, 21, 21.8, 22.5, 23.2,
    ],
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
    [
      0.2, 0.45, 0.7, 0.95, 1.2, 1.45, 1.7, 1.95, 2.08, 2.2, 2.33, 2.45, 2.58, 2.64, 2.7, 2.77,
      2.83, 2.95, 3.02, 3.08, 3.2, 3.27, 3.33, 3.45, 3.53, 3.59, 3.65,
    ],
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
    [
      0.25, 0.5, 0.8, 1.2, 1.6, 2.1, 2.7, 3.3, 3.65, 4, 4.4, 4.8, 5.25, 5.46, 5.7, 5.97, 6.23, 6.7,
      7, 7.28, 7.8, 8.12, 8.44, 9, 9.36, 9.66, 9.96,
    ],
    (tier) => ({ [processedId(PLANTS, tier)]: 4 + tier }),
  ),
  ...itemLine(
    'circlet',
    'head',
    METALS,
    'refineSuccess',
    [
      0.08, 0.11, 0.14, 0.17, 0.2, 0.23, 0.26, 0.29, 0.3, 0.32, 0.33, 0.35, 0.36, 0.37, 0.38, 0.39,
      0.4, 0.41, 0.42, 0.43, 0.44, 0.45, 0.46, 0.47, 0.48, 0.49, 0.5,
    ],
    (tier) => ({ [processedId(METALS, tier)]: 3 + tier, feyDew: tier }),
  ),
  ...itemLine(
    'mask',
    'head',
    PLANTS,
    'alchemy',
    [
      0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.52, 0.55, 0.58, 0.62, 0.66, 0.68, 0.7, 0.72,
      0.74, 0.78, 0.8, 0.82, 0.86, 0.88, 0.91, 0.95, 0.98, 1, 1.02,
    ],
    (tier) => ({ [processedId(PLANTS, tier)]: 3 + tier, [potionId(WOOD, tier)]: 2 + tier }),
  ),
  ...itemLine(
    'apron',
    'body',
    PLANTS,
    'processing',
    [
      0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.52, 0.55, 0.58, 0.62, 0.66, 0.68, 0.7, 0.72,
      0.74, 0.78, 0.8, 0.82, 0.86, 0.88, 0.91, 0.95, 0.98, 1, 1.02,
    ],
    (tier) => ({ [processedId(PLANTS, tier)]: 4 + tier }),
  ),
  ...itemLine(
    'boots',
    'feet',
    METALS,
    'gathering',
    [
      0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.52, 0.55, 0.58, 0.62, 0.66, 0.68, 0.7, 0.72,
      0.74, 0.78, 0.8, 0.82, 0.86, 0.88, 0.91, 0.95, 0.98, 1, 1.02,
    ],
    (tier) => ({ [processedId(PLANTS, tier)]: 2 + tier, [processedId(METALS, tier)]: 2 + tier }),
  ),
  ...itemLine(
    'sandals',
    'feet',
    WOOD,
    'buildings',
    [
      0.15, 0.35, 0.55, 0.75, 0.95, 1.15, 1.35, 1.55, 1.65, 1.75, 1.85, 1.95, 2.05, 2.1, 2.15, 2.2,
      2.26, 2.35, 2.4, 2.46, 2.55, 2.6, 2.66, 2.75, 2.81, 2.86, 2.91,
    ],
    (tier) => ({ [processedId(PLANTS, tier)]: 2 + tier, [processedId(WOOD, tier)]: 3 + tier }),
  ),
  ...itemLine(
    'robe',
    'body',
    PLANTS,
    'xp',
    [
      0.15, 0.35, 0.55, 0.75, 0.95, 1.15, 1.35, 1.55, 1.65, 1.75, 1.85, 1.95, 2.05, 2.1, 2.15, 2.2,
      2.26, 2.35, 2.4, 2.46, 2.55, 2.6, 2.66, 2.75, 2.81, 2.86, 2.91,
    ],
    (tier) => ({ [processedId(PLANTS, tier)]: 6 + 2 * tier }),
  ),
  ...itemLine(
    'amulet',
    'charm',
    METALS,
    'magic',
    [
      0.1, 0.25, 0.4, 0.7, 1.1, 1.6, 2.2, 2.9, 3.3, 3.7, 4.15, 4.6, 5.1, 5.33, 5.6, 5.9, 6.18, 6.7,
      7.02, 7.34, 7.9, 8.25, 8.59, 9.2, 9.59, 9.91, 10.2,
    ],
    (tier) => ({ [processedId(METALS, tier)]: 3 + tier, roughGems: tier }),
  ),
  ...itemLine(
    'talisman',
    'charm',
    WOOD,
    'runecrafting',
    [
      0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.52, 0.55, 0.58, 0.62, 0.66, 0.68, 0.7, 0.72,
      0.74, 0.78, 0.8, 0.82, 0.86, 0.88, 0.91, 0.95, 0.98, 1, 1.02,
    ],
    (tier) => ({ [processedId(WOOD, tier)]: 3 + tier, [runeId(PLANTS, tier)]: 2 + tier }),
  ),
  ...SPARE_ITEMS,
  ...ANCIENT_ITEMS,
  ...RINGS,
];
export const ITEM_LINES: ItemLineId[] = [
  'staff',
  'tools',
  'lantern',
  'hood',
  'circlet',
  'mask',
  'spectacles',
  'robe',
  'apron',
  'coat',
  'cape',
  'pack',
  'cloak',
  'boots',
  'sandals',
  'shoes',
  'amulet',
  'talisman',
  'bell',
  'crook',
  'greaves',
  'mantle',
  'crown',
  'locket',
  'ring',
  'band',
  'signet',
];

/** Equipment that only helps familiars, which nobody needs before they have one. */
export const FAMILIAR_LINES: ItemLineId[] = ['shoes', 'bell'];
/** What the automatic outfits leave alone, because the player chose it for something else than the task. */
export const SPARE_LINES: ItemLineId[] = [...new Set(SPARE_ITEMS.map(({ line }) => line))];

/** Makes an enchantment. Level 1 uses essence from tier 1, level 2 from tier 2, and so on. */
function enchantment(
  id: EnchantmentId,
  name: string,
  text: string,
  bonus: Bonus,
  families: Family[],
): Enchantment {
  return {
    id,
    name,
    text,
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

/** Ancient shards push one enchantment up to this many levels past its limit. */
export const MOST_PUSHES = 3;
/** The shards for the first of those levels. The second takes twice as many, and so on. */
export const PUSH_SHARDS = 50;

// There is at least one for each skill and each kind of thing to do.
export const ENCHANTMENTS: Enchantment[] = [
  enchantment(
    'power',
    'Power',
    'Small sparks jump from it when it’s dark.',
    { id: 'magic', amount: 0.3 },
    [METALS],
  ),
  enchantment(
    'alchemy',
    'Herbcraft',
    'It smells of fresh herbs.',
    { id: 'herbalism', amount: 0.25 },
    [PLANTS],
  ),
  enchantment(
    'industry',
    'Industry',
    'If you hold it to your ear, you can hear a hammer on an anvil.',
    { id: 'buildings', amount: 0.2 },
    [WOOD],
  ),
  enchantment(
    'verdance',
    'Verdance',
    'Grass grows faster wherever you put it down.',
    { id: 'foraging', amount: 0.08 },
    [PLANTS],
  ),
  enchantment(
    'timber',
    'Timber',
    'It points towards the nearest tree.',
    { id: 'woodcutting', amount: 0.08 },
    [WOOD],
  ),
  enchantment(
    'prospecting',
    'Prospecting',
    'It gets heavier when there’s ore under your feet.',
    { id: 'mining', amount: 0.08 },
    [METALS],
  ),
  enchantment(
    'purity',
    'Purity',
    'It’s so smooth that nothing sticks to it.',
    { id: 'refineSuccess', amount: 0.05 },
    [PLANTS],
  ),
  enchantment(
    'abundance',
    'Abundance',
    'Put it in an empty drawer, and there’s something else in there the next day.',
    { id: 'refining', amount: 0.08 },
    [PLANTS, METALS],
  ),
  enchantment(
    'artisan',
    'Artisan',
    'It guides your hand while you work.',
    { id: 'processing', amount: 0.06 },
    [WOOD],
  ),
  enchantment(
    'steadiness',
    'Steadiness',
    'It always stays upright, even on its edge.',
    { id: 'steadiness', amount: 0.25 },
    [METALS],
  ),
  enchantment(
    'swiftness',
    'Swiftness',
    'You move a little faster when you wear it.',
    { id: 'taskSpeed', amount: 0.08 },
    [WOOD],
  ),
  enchantment(
    'insight',
    'Insight',
    'It gets warm when you’ve missed something on the page.',
    { id: 'xp', amount: 0.12 },
    [PLANTS],
  ),
  enchantment(
    'fortune',
    'Fortune',
    'If you toss it like a coin, it lands the way you called.',
    { id: 'rareFinds', amount: 0.25 },
    [PLANTS, WOOD, METALS],
  ),
  enchantment(
    'thrift',
    'Thrift',
    'It reminds you to keep your offcuts.',
    { id: 'itemDiscount', amount: 0.03 },
    [WOOD, METALS],
  ),
  enchantment(
    'scholar',
    'Scholar',
    'It knows which shelf the right book is on.',
    { id: 'researchDiscount', amount: 0.04 },
    [PLANTS, WOOD],
  ),
  enchantment(
    'holding',
    'Holding',
    'Your pockets hold more than they should while you wear it.',
    { id: 'storage', amount: 0.1 },
    [METALS],
  ),
  enchantment(
    'ferment',
    'Ferment',
    'It’s always a little warm, and its magic never runs low.',
    { id: 'alchemy', amount: 0.08 },
    [PLANTS],
  ),
  enchantment(
    'lettering',
    'Lettering',
    'Your handwriting is much neater when you wear it.',
    { id: 'runecrafting', amount: 0.08 },
    [WOOD],
  ),
  // Only for players who have the map, and not for rings.
  enchantment(
    'depth',
    'Depth',
    'It’s a little cold, and you can hear water dripping somewhere behind it.',
    { id: 'attributes', amount: 0.04 },
    [PLANTS, METALS],
  ),
];

/**
 * A word to write on an item with runes. It gives two bonuses, and works alongside the enchantment.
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

/** What a fourth rune adds to a word for each tier, by the kind of rune. */
export const FOURTH_RUNES: Record<FamilyId, Bonus> = {
  plants: { id: 'xp', amount: 0.03 },
  wood: { id: 'taskSpeed', amount: 0.03 },
  metals: { id: 'gathering', amount: 0.02 },
};

/** The runes that it takes, as many as one letter of a word. */
export function fourthCost(kind: FamilyId, tier: Tier): Amounts {
  const family = FAMILIES.find(({ id }) => id === kind)!;
  return { [runeId(family, tier)]: 2 + 2 * tier };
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

/** The experience from this level to the next. See LEVEL_XP_GROWTH. */
export function xpToNext(level: number): number {
  const first = Math.min(level, LATER_LEVELS) - 1;
  const later = Math.max(0, Math.min(level, HIGH_LEVELS) - LATER_LEVELS);
  const high = Math.max(0, level - HIGH_LEVELS);
  return Math.round(
    FIRST_LEVEL_XP *
      LEVEL_XP_GROWTH ** first *
      LATER_LEVEL_XP_GROWTH ** later *
      HIGH_LEVEL_XP_GROWTH ** high,
  );
}

/** The total for each level up to the highest one asked for so far. Level 1 needs nothing, and level 0 doesn't exist. */
const XP_FOR_LEVEL: number[] = [0, 0];

/** The total experience that a skill needs to reach a level. */
export function xpForLevel(level: number): number {
  // Each total is the one before it and a bit more, so work out only those that aren't there yet.
  for (let each = XP_FOR_LEVEL.length; each <= level; each++) {
    XP_FOR_LEVEL.push(XP_FOR_LEVEL[each - 1] + xpToNext(each - 1));
  }
  return XP_FOR_LEVEL[Math.max(1, level)];
}

/**
 * Works out a skill's level from its total experience, up to the highest level allowed.
 */
export function levelProgress(xp: number, levelCap: number): LevelProgress {
  // This runs for every loop of a task, so don't try the levels one by one. Each turn looks at the
  // one in the middle, and leaves out the half that the player can't be in.
  let level = 1;
  let tooHigh = levelCap + 1;
  while (tooHigh - level > 1) {
    const middle = Math.floor((level + tooHigh) / 2);
    if (xp >= xpForLevel(middle)) level = middle;
    else tooHigh = middle;
  }
  const start = xpForLevel(level);
  const xpNeeded = level < levelCap ? xpForLevel(level + 1) - start : null;
  return { level, xpIntoLevel: xp - start, xpNeeded };
}

/** A reward other than work never teaches a skill more levels than this at once. */
export const MOST_LEVELS = 5;
/** The same for what the void brings, unless the boat is gold. */
export const MOST_VOID_LEVELS = 10;
/** Higher than any skill can get, to look up levels that the player can't reach yet. */
const ANY_LEVEL = 400;

/**
 * The XP from here to the same point this many levels further on. Half way through level 10, five
 * levels go to half way through level 15.
 */
export function xpForLevels(xp: number, levels: number): number {
  const { level, xpIntoLevel } = levelProgress(xp, ANY_LEVEL);
  const share = xpIntoLevel / xpToNext(level);
  const further = level + levels;
  return Math.floor(xpForLevel(further) + share * xpToNext(further) - xp);
}

/** Rounds up to a number with at most two digits that aren't zero, which is easier to remember. */
export function roundUp(value: number): number {
  if (value <= 100) return Math.max(1, Math.ceil(value));
  const unit = 10 ** (Math.floor(Math.log10(value)) - 1);
  return Math.ceil(value / unit) * unit;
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
