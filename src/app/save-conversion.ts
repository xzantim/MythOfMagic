import { ItemId, ResearchId, ResourceId, TaskId, UpgradeId } from './game.data';
import { UnlockId } from './index.data';
import { PrestigeData } from './prestige.service';
import { RitualId } from './rituals.data';
import { StudyId } from './studies.data';
import { TotalId } from './totals.service';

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

/**
 * Version 3 gave the rewards of rewriting the myth magical and scholarly names instead of musical
 * ones. These lists say what each old name in a version 2 save has become.
 */
const PRESTIGE: Record<string, keyof PrestigeData> = {
  versesEarned: 'foliosEarned',
  echoesEarned: 'footnotesEarned',
  refrains: 'studies',
  leading: 'pacts',
  breath: 'candles',
  songSeconds: 'ritualSeconds',
};
const UNLOCKS: Record<string, UnlockId> = {
  refrains: 'studies',
  deepBreath: 'extraCandle',
  secondVoice: 'secondPact',
};
const STUDIES: Record<string, StudyId> = { runesong: 'runecraft' };
const RITUALS: Record<string, RitualId> = {
  reel: 'hourglass',
  hearthsong: 'moonwell',
  ballad: 'thirdEye',
};
const DEEDS: Record<string, string> = {
  sing10: 'ritual10',
  sing100: 'ritual100',
  refrains12: 'studies12',
  refrains120: 'studies120',
  refrains240: 'studies240',
};
const TOTALS: Record<string, TotalId> = { sung: 'performed' };

type Values = Record<string, unknown>;

/** Brings a save from any version up to the newest layout, one version at a time. */
export function convertSave(saved: Values): Values {
  if (saved['version'] === 3) return saved;
  return convertVersion2(saved['version'] === 2 ? saved : convertVersion1(saved));
}

/** Turns a version 2 save into the version 3 layout. */
function convertVersion2(old: Values): Values {
  const converted: Values = { ...old, version: 3 };
  // A save from before totals or prestige existed must stay without them, so that load() can tell.
  if (old['totals']) converted['totals'] = updateKeys(old['totals'], TOTALS);
  if (old['prestige']) {
    const prestige = updateKeys(old['prestige'], PRESTIGE);
    converted['prestige'] = {
      ...prestige,
      unlocks: updateKeys(prestige['unlocks'], UNLOCKS),
      studies: updateKeys(prestige['studies'], STUDIES),
      ritualSeconds: updateKeys(prestige['ritualSeconds'], RITUALS),
      deedsDone: asList(prestige['deedsDone']).map((id) => rename(id, DEEDS) ?? id),
    };
  }
  return converted;
}

/** Turns a version 1 save into the version 2 layout. The game still checks every value after. */
function convertVersion1(old: Values): Values {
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

/** Gives some keys a new name, and keeps all the others as they are. */
function updateKeys(values: unknown, names: Record<string, string>): Values {
  return Object.fromEntries(
    Object.entries(asValues(values)).map(([key, value]) => [names[key] ?? key, value]),
  );
}

/** Gives every key its new name, and leaves out the ones that have none. */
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
