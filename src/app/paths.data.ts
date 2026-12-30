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
  /** How strong potions are. */
  potions: number;
  /** How strong words on items are. */
  words: number;
  /** How fast familiars on a trip travel. */
  trips: number;
  /** How fast leads and candles come. */
  leads: number;
  candles: number;
  /** Luck in digs. */
  digLuck: number;
  /** How fast the familiars that travel along learn. */
  learning: number;
  /** The share of the mana income that an animated tool takes. */
  toolUpkeep: number;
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
  potions: 1,
  words: 1,
  trips: 1,
  leads: 1,
  candles: 1,
  digLuck: 1,
  learning: 1,
  toolUpkeep: 1,
};

// The older ids have older names, because saves hold them.
export type PathId =
  | 'herbalist'
  | 'forester'
  | 'smith'
  | 'enchanter'
  | 'archaeologist'
  | 'explorer'
  | 'alchemist'
  | 'runecrafter';

/** One of the two ways that a path can go on from halfway. */
export interface Turn {
  name: string;
  text: string;
  effects: Partial<Effects>;
}

/** A way to play one run. The player picks it when they rewrite the myth. */
export interface Path {
  id: PathId;
  name: string;
  description: string;
  /** The rule that is different on this path. GameService and the other services hold most of them. */
  rule: string;
  /** What changes during the run. Partial means that a path lists only what it changes. */
  effects: Partial<Effects>;
  /** How many times an item can be improved, if that is different on this path. */
  maxImprovements?: number;
  turns: [Turn, Turn];
  /** What the player keeps for ever after their first run on this path. */
  reward: Partial<Effects>;
  rewardText: string;
}

/** The story must have finished this chapter before the player can pick a path. */
export const PATHS_CHAPTER = 9;

/** The share of what a plant is worth as mana that a Herbalist gets for picking it. */
export const PICKED_MANA = 0.25;
/** A Builder's tasks are 1% faster for each of these many buildings, up to a limit. */
export const BUILDINGS_PER_PERCENT = 10;
export const MOST_BUILDING_SPEED = 0.2;
/** How much a familiar on a trip helps an Explorer, next to one that travels along. */
export const AWAY_SHARE = 0.5;
/** How fast candles come to a Runecrafter who is carving. */
export const CARVING_CANDLES = 2;

export const PATHS: Path[] = [
  {
    id: 'herbalist',
    name: 'Herbalist',
    description: 'Herbs and essence give three times as much mana. Magic upgrades give 25% less.',
    rule: 'Every plant you gather gives some mana straight away, and you keep the plant.',
    effects: { herbalism: 3, magic: 0.75 },
    turns: [
      { name: 'Strong tea', text: 'Potions are 30% stronger', effects: { potions: 1.3 } },
      {
        name: 'Early mornings',
        text: '+40% materials gathered and +10% task speed',
        effects: { gathering: 1.4, taskSpeed: 1.1 },
      },
    ],
    reward: { herbalism: 1.25 },
    rewardText: '+25% mana from herbs and essence',
  },
  {
    id: 'forester',
    name: 'Builder',
    description: 'Buildings produce three times as much. Tasks are 10% slower.',
    rule: 'Every 10 buildings you own make your tasks 1% faster, up to 20%.',
    effects: { buildings: 3, taskSpeed: 0.9 },
    turns: [
      {
        name: 'Workshops',
        text: '+30% essence, goods, potions and runes made',
        effects: { refining: 1.3, processing: 1.3, alchemy: 1.3, runecrafting: 1.3 },
      },
      { name: 'Watchtowers', text: 'Leads come twice as fast', effects: { leads: 2 } },
    ],
    reward: { buildings: 1.25 },
    rewardText: '+25% building output',
  },
  {
    id: 'smith',
    name: 'Crafter',
    description: 'Items cost half as much. Skills gain 25% less XP.',
    rule: 'You can improve items up to +15.',
    effects: { itemCost: 0.5, xp: 0.75 },
    maxImprovements: 15,
    turns: [
      { name: 'Masterwork', text: '+10% equipment strength', effects: { equipment: 1.1 } },
      { name: 'Good tools', text: '+15% task speed', effects: { taskSpeed: 1.15 } },
    ],
    reward: { itemCost: 0.9 },
    rewardText: 'Items cost 10% less',
  },
  {
    id: 'enchanter',
    name: 'Enchanter',
    description: 'Enchantments are 40% stronger. You can only improve items up to +5.',
    rule: 'You can have the same word working on one more item.',
    effects: { enchanting: 1.4 },
    maxImprovements: 5,
    turns: [
      { name: 'Candlelight', text: 'Candles come twice as fast', effects: { candles: 2 } },
      { name: 'Deep letters', text: 'Words are 50% stronger', effects: { words: 1.5 } },
    ],
    reward: { enchanting: 1.1 },
    rewardText: 'Enchantments are 10% stronger',
  },
  {
    id: 'archaeologist',
    name: 'Archaeologist',
    description: 'Leads come twice as fast. Magic upgrades give 25% less.',
    rule: 'Each time you use a lead on a dig of your own, you also get a free building, of whichever kind you have fewest of.',
    effects: { leads: 2, magic: 0.75 },
    turns: [
      { name: 'Keen eye', text: 'Luck in digs ×2', effects: { digLuck: 2 } },
      { name: 'Field notes', text: 'Skills gain 10% more XP', effects: { xp: 1.1 } },
    ],
    reward: { leads: 1.15 },
    rewardText: 'Leads come 15% faster',
  },
  {
    id: 'explorer',
    name: 'Explorer',
    description: 'Familiars finish trips 50% faster. You gather 15% less.',
    rule: 'Familiars on a trip still help you half as much as if they were travelling with you.',
    effects: { trips: 1.5, gathering: 0.85 },
    turns: [
      { name: 'Longer legs', text: 'Trips are another 50% faster', effects: { trips: 1.5 } },
      {
        name: 'Fellow travellers',
        text: 'The familiars that travel with you learn twice as fast, and skills gain 5% more XP',
        effects: { learning: 2, xp: 1.05 },
      },
    ],
    reward: { trips: 1.15 },
    rewardText: 'Trips are 15% faster',
  },
  {
    id: 'alchemist',
    name: 'Alchemist',
    description: 'Potions are 25% stronger. Refining makes 25% less essence.',
    rule: 'Two tonics, two oils and two tinctures can work at the same time.',
    effects: { potions: 1.25, refining: 0.75 },
    turns: [
      {
        name: 'Stronger still',
        text: 'Potions are another 20% stronger',
        effects: { potions: 1.2 },
      },
      { name: 'Big cauldron', text: 'You brew twice as many potions', effects: { alchemy: 2 } },
    ],
    reward: { potions: 1.1 },
    rewardText: 'Potions are 10% stronger',
  },
  {
    id: 'runecrafter',
    name: 'Runecrafter',
    description:
      'You carve 50% more runes and words are twice as strong. Enchantments are 25% weaker.',
    rule: 'Candles come twice as fast while you’re carving runes.',
    effects: { runecrafting: 1.5, words: 2, enchanting: 0.75 },
    turns: [
      { name: 'Loud words', text: 'Words are another 50% stronger', effects: { words: 1.5 } },
      { name: 'Quick chisel', text: '+10% task speed', effects: { taskSpeed: 1.1 } },
    ],
    reward: { words: 1.15 },
    rewardText: 'Words are 15% stronger',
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
