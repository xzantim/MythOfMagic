import { ItemId, ResearchId, ResourceId, TaskId, UpgradeId } from './game.data';

/**
 * Version 1 of the game had three tiers, and named each thing separately. Version 2 numbers the
 * tiers, so these lists say what each old thing has become. The player keeps the same amount.
 */
const RESOURCES: Record<string, ResourceId> = {
  mana: 'mana',
  herbs: 'plant1',
  moonpetals: 'plant2',
  emberroot: 'plant3',
  pineLogs: 'log1',
  oakLogs: 'log2',
  ashLogs: 'log3',
  copperOre: 'ore1',
  ironOre: 'ore2',
  silverOre: 'ore3',
  copperBars: 'bar1',
  ironBars: 'bar2',
  silverBars: 'bar3',
  feyDew: 'feyDew',
  amber: 'amber',
  roughGems: 'roughGems',
  arcaneDust: 'plantEssence1', // it was ground from herbs
};
const UPGRADES: Record<string, UpgradeId> = {
  wisp: 'wisp',
  lantern: 'lantern',
  runeCircle: 'runeCircle',
  leyLine: 'leyLine',
  herbGarden: 'garden1',
  lumberCamp: 'camp1',
  copperMine: 'mine1',
  mageTower: 'tower1',
};
const ITEMS: Record<string, ItemId> = {
  pineStaff: 'staff1',
  oakStaff: 'staff2',
  ashStaff: 'staff3',
  copperTools: 'tools1',
  ironTools: 'tools2',
  barkRobe: 'robe1',
  moonRobe: 'robe2',
  copperRing: 'ring1',
  silverAmulet: 'amulet3',
};
const TASKS: Record<string, TaskId> = {
  'forage.herbs': 'gather.plant1',
  'forage.moonpetals': 'gather.plant2',
  'forage.emberroot': 'gather.plant3',
  'chop.pine': 'gather.log1',
  'chop.oak': 'gather.log2',
  'chop.ash': 'gather.log3',
  'mine.copper': 'gather.ore1',
  'mine.iron': 'gather.ore2',
  'mine.silver': 'gather.ore3',
};
const RESEARCH: ResearchId[] = ['herbLore', 'steadyHands', 'attunement', 'masonry', 'deepStudy'];

type Values = Record<string, unknown>;

/** Turns a version 1 save into the version 2 layout. The game still checks every value after. */
export function convertVersion1(old: Values): Values {
  return {
    ...old, // experience, enchantments' names and the time saved are the same in both versions
    version: 2,
    amounts: renameKeys(old['amounts'], RESOURCES),
    owned: renameKeys(old['owned'], UPGRADES),
    improvements: renameKeys(old['improvements'], ITEMS),
    enchanted: renameKeys(old['enchanted'], ITEMS),
    activeTaskId: rename(old['activeTaskId'], TASKS),
    crafted: asList(old['crafted']).map((id) => rename(id, ITEMS)),
    equipped: Object.fromEntries(
      Object.entries(asValues(old['equipped'])).map(([slot, id]) => [slot, rename(id, ITEMS)]),
    ),
    // Research was either done or not. Now it has ranks, so what was done becomes rank 1.
    research: Object.fromEntries(
      RESEARCH.filter((id) => asList(old['researched']).includes(id)).map((id) => [id, 1]),
    ),
  };
}

function rename(id: unknown, names: Values): unknown {
  return typeof id === 'string' ? names[id] : undefined;
}

function renameKeys(values: unknown, names: Record<string, string>): Values {
  const renamed: Values = {};
  for (const [key, value] of Object.entries(asValues(values))) {
    if (names[key]) renamed[names[key]] = value;
  }
  return renamed;
}

/** A damaged save can hold anything, so use an empty object or list if the type is wrong. */
function asValues(value: unknown): Values {
  return typeof value === 'object' && value !== null ? (value as Values) : {};
}

function asList(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
