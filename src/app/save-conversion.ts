import { ItemId, ResearchId, ResourceId, TaskId, UpgradeId, xpToNext } from './game.data';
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

/**
 * Versions 4 and 5 put new tiers between the old ones, so many things have another number.
 * An id is the kind of thing and then its tier, and a task has the kind of work in front of that.
 */
const TIER_ID =
  /^((?:gather|refine|process|brew|carve|consume|channel)\.)?(plant|log|ore|berry|timber|stone|cloth|plank|bar|plantEssence|woodEssence|metalEssence|tonic|oil|tincture|plantRune|woodRune|metalRune|garden|camp|mine|tower|staff|tools|hood|circlet|mask|robe|apron|boots|sandals|amulet|talisman|crook|greaves|mantle|crown|locket|ring|band|signet)(\d+)$/;
/** What each tier of an older version is called now. A tier that isn't in the list keeps its number. */
type TierMap = Record<number, number>;
const VERSION_4_TIERS: TierMap = { 10: 11, 11: 13, 12: 14, 13: 15, 14: 16 };
/** Version 5 put eleven more between them, the first of them after tier 8. */
const VERSION_5_TIERS: TierMap = { 9: 10, 10: 11, 11: 12, 12: 13, 13: 15, 14: 18, 15: 21, 16: 24 };

/** How much XP a level takes to finish. */
type Curve = (level: number) => number;
/**
 * Up to level 99, versions 3 to 5 are the same. After that, version 4 and 5 made the levels longer.
 * Version 6 made them shorter again, from level 20 on.
 */
const firstLevels: Curve = (level) => 80 * 1.1 ** (Math.min(level, 99) - 1);
const version3Xp: Curve = (level) =>
  Math.round(firstLevels(level) * 1.08 ** Math.max(0, level - 99));
const version4Xp: Curve = (level) =>
  Math.round(
    firstLevels(level) *
      1.15 ** Math.max(0, Math.min(level, 131) - 99) *
      1.08 ** Math.max(0, level - 131),
  );
const version5Xp: Curve = (level) =>
  Math.round(
    firstLevels(level) *
      1.165 ** Math.max(0, Math.min(level, 131) - 99) *
      1.115 ** Math.max(0, level - 131),
  );
/** No level could be higher than this. */
const TOP_LEVEL = 200;

type Values = Record<string, unknown>;

/** Brings a save from any version up to the newest layout, one version at a time. */
export function convertSave(saved: Values): Values {
  let save = saved;
  if (![2, 3, 4, 5, 6].includes(save['version'] as number)) save = convertVersion1(save);
  if (save['version'] === 2) save = convertVersion2(save);
  if (save['version'] === 3) save = moveTiers(save, 4, VERSION_4_TIERS, version3Xp, version4Xp);
  if (save['version'] === 4) save = moveTiers(save, 5, VERSION_5_TIERS, version4Xp, version5Xp);
  if (save['version'] === 5) save = moveTiers(save, 6, {}, version5Xp, xpToNext);
  return save;
}

/** Turns a save into the next version, which can have more tiers and levels of another length. */
function moveTiers(old: Values, version: number, tiers: TierMap, from: Curve, to: Curve): Values {
  const converted = renumber(old, tiers) as Values;
  const words = Object.entries(asValues(converted['words'])).map(([item, word]) => {
    const { id, tier } = asValues(word);
    return [item, { id, tier: typeof tier === 'number' ? (tiers[tier] ?? tier) : tier }];
  });
  const xp = Object.entries(asValues(old['xp'])).map(([skill, amount]) => [
    skill,
    typeof amount === 'number' ? sameLevelXp(amount, from, to) : amount,
  ]);
  return {
    ...converted,
    version,
    xp: Object.fromEntries(xp),
    ...(old['words'] ? { words: Object.fromEntries(words) } : {}),
  };
}

/** Gives every id in a save its new tier, however deep it is inside. */
function renumber(value: unknown, tiers: TierMap): unknown {
  if (typeof value === 'string') {
    return value.replace(
      TIER_ID,
      (_, work = '', kind, tier) => work + kind + (tiers[+tier] ?? tier),
    );
  }
  if (Array.isArray(value)) return value.map((each) => renumber(each, tiers));
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, inside]) => [renumber(key, tiers), renumber(inside, tiers)]),
  );
}

/** The XP that now gives the same level, and the same share of the way to the next one. */
function sameLevelXp(xp: number, from: Curve, to: Curve): number {
  let level = 1;
  let left = xp;
  let total = 0;
  while (level < TOP_LEVEL && left >= from(level)) {
    left -= from(level);
    total += to(level);
    level++;
  }
  return total + Math.min(1, left / from(level)) * to(level);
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
