import { Effects } from './paths.data';

export type PlantId =
  | 'daisy'
  | 'poppy'
  | 'nettle'
  | 'foxglove'
  | 'sunflower'
  | 'mint'
  | 'thistle'
  | 'bluebell'
  | 'sundaisy'
  | 'emberpoppy'
  | 'moonbell'
  | 'fizzmint'
  | 'ghostglove'
  | 'ironthistle'
  | 'nodding'
  | 'frostmint'
  | 'clockbell'
  | 'lantern'
  | 'whisperglove'
  | 'thundermint'
  | 'sleepyhead'
  | 'anvil'
  | 'glassmint'
  | 'inkbell'
  | 'stargazer'
  | 'sundial'
  | 'wisplily'
  | 'dragonsnap'
  | 'wanderstar'
  | 'dreamflower'
  | 'quicksilver'
  | 'firstflower';

/** Something that grows in the player's garden. */
export interface Plant {
  id: PlantId;
  name: string;
  /** The two plants that it comes from. The ones that the player finds while foraging have none. */
  parents?: [PlantId, PlantId];
  /** How long it takes to grow. */
  minutes: number;
  /** What it gives while it stands in the garden. */
  effect: keyof Effects;
  /** The share that it adds, such as 0.02. Prices go down by it. */
  amount: number;
}

type Row = [PlantId, string, number, keyof Effects, number];
const seed = ([id, name, minutes, effect, amount]: Row): Plant => ({
  id,
  name,
  minutes,
  effect,
  amount,
});
const cross = (parents: [PlantId, PlantId], ...row: Row): Plant => ({ ...seed(row), parents });

/** The plants that the player finds while foraging, in this order. */
export const SEEDS: Plant[] = [
  seed(['daisy', 'Daisy', 10, 'magic', 0.01]),
  seed(['sunflower', 'Sunflower', 20, 'buildings', 0.01]),
  seed(['bluebell', 'Bluebell', 15, 'trips', 0.01]),
  seed(['poppy', 'Poppy', 15, 'herbalism', 0.01]),
  seed(['nettle', 'Nettle', 10, 'gathering', 0.01]),
  seed(['mint', 'Mint', 20, 'processing', 0.01]),
  seed(['foxglove', 'Foxglove', 25, 'alchemy', 0.01]),
  seed(['thistle', 'Thistle', 30, 'refining', 0.01]),
];

/** The plants that only come from two others. Every pair gives one plant at most. */
export const CROSSES: Plant[] = [
  cross(['daisy', 'sunflower'], 'sundaisy', 'Sundaisy', 40, 'buildings', 0.015),
  cross(['daisy', 'bluebell'], 'moonbell', 'Moonbell', 45, 'candles', 0.02),
  cross(['poppy', 'sunflower'], 'emberpoppy', 'Emberpoppy', 45, 'refining', 0.015),
  cross(['mint', 'nettle'], 'fizzmint', 'Fizzmint', 45, 'alchemy', 0.015),
  cross(['bluebell', 'mint'], 'frostmint', 'Frostmint', 60, 'processing', 0.015),
  cross(['foxglove', 'daisy'], 'ghostglove', 'Ghostglove', 60, 'rareFinds', 0.015),
  cross(['thistle', 'nettle'], 'ironthistle', 'Iron thistle', 60, 'itemCost', 0.01),
  cross(['poppy', 'thistle'], 'nodding', 'Nodding thistle', 60, 'potions', 0.015),
  cross(['moonbell', 'sunflower'], 'clockbell', 'Clockbell', 90, 'taskSpeed', 0.01),
  cross(['emberpoppy', 'moonbell'], 'lantern', 'Lantern poppy', 90, 'leads', 0.02),
  cross(['ghostglove', 'bluebell'], 'whisperglove', 'Whisperglove', 90, 'runecrafting', 0.015),
  cross(['fizzmint', 'emberpoppy'], 'thundermint', 'Thundermint', 100, 'magic', 0.02),
  cross(['nodding', 'daisy'], 'sleepyhead', 'Sleepyhead', 100, 'learning', 0.02),
  cross(['ironthistle', 'sundaisy'], 'anvil', 'Anvil thistle', 120, 'gathering', 0.015),
  cross(['frostmint', 'ghostglove'], 'glassmint', 'Glassmint', 120, 'digLuck', 0.02),
  cross(['whisperglove', 'nettle'], 'inkbell', 'Inkbell', 150, 'xp', 0.01),
  cross(['clockbell', 'frostmint'], 'stargazer', 'Stargazer', 150, 'candles', 0.03),
  cross(['clockbell', 'sundaisy'], 'sundial', 'Sundial flower', 180, 'buildings', 0.025),
  cross(['lantern', 'glassmint'], 'wisplily', 'Wisp lily', 180, 'magic', 0.03),
  cross(['thundermint', 'ironthistle'], 'dragonsnap', 'Dragonsnap', 180, 'refining', 0.025),
  cross(['anvil', 'whisperglove'], 'wanderstar', 'Wanderstar', 200, 'trips', 0.03),
  cross(['sleepyhead', 'stargazer'], 'dreamflower', 'Dreamflower', 240, 'xp', 0.01),
  cross(['dragonsnap', 'sundial'], 'quicksilver', 'Quicksilver fern', 300, 'taskSpeed', 0.01),
  cross(['dreamflower', 'quicksilver'], 'firstflower', 'First flower', 360, 'xp', 0.02),
];

export const GARDEN_PLANTS: Plant[] = [...SEEDS, ...CROSSES];
export const PLANT_BY_ID = new Map(GARDEN_PLANTS.map((plant) => [plant.id, plant]));

/** The foraging level at which the player starts to notice seeds. */
export const SEED_LEVEL = 10;
/** The minutes of foraging, from that level on, after which the player has found each of the seeds. */
export const SEED_MINUTES = [5, 5, 15, 30, 55, 90, 135, 200];

/** The most plots in a row. A plot keeps its number while the garden grows. */
export const WIDEST = 6;
/** How many plots there are in a row, and how many crosses the player needs for that. */
export const GARDEN_SIZES = [
  { size: 3, crosses: 0 },
  { size: 4, crosses: 3 },
  { size: 5, crosses: 8 },
  { size: 6, crosses: 15 },
];

/** How often two plants can cross, in seconds, and the chance of it on each empty plot. */
export const CROSS_SECONDS = 600;
export const CROSS_CHANCE = 0.25;
/** What a plant's bonus is multiplied by next to one of its parents, or one that came from it. */
export const FAMILY_FACTOR = 1.5;
/** The longest time away that the garden goes through step by step, in seconds. */
export const LONGEST_PASS = 30 * 86_400;

export const areFamily = (a: Plant, b: Plant): boolean =>
  !!a.parents?.includes(b.id) || !!b.parents?.includes(a.id);

/** The plant that comes from two others, or null. */
const CROSS_OF = new Map(CROSSES.map((plant) => [[...plant.parents!].sort().join('+'), plant]));
export const crossOf = (a: PlantId, b: PlantId): Plant | null =>
  CROSS_OF.get([a, b].sort().join('+')) ?? null;

/** What each effect is called after the percentage. */
export const GARDEN_EFFECTS: Partial<Record<keyof Effects, string>> = {
  magic: 'mana from Magic upgrades',
  herbalism: 'mana from herbs and essence',
  buildings: 'building output',
  gathering: 'materials gathered',
  refining: 'essence refined',
  processing: 'goods processed',
  alchemy: 'potions brewed',
  runecrafting: 'runes carved',
  rareFinds: 'chance of rare finds',
  itemCost: 'item costs',
  potions: 'potion strength',
  trips: 'trip speed',
  leads: 'speed of leads',
  candles: 'speed of candles',
  digLuck: 'luck in digs',
  learning: 'familiar learning speed',
  taskSpeed: 'task speed',
  xp: 'skill XP',
};

/** A bonus in words, such as "+1.5% building output". */
export function effectText(effect: keyof Effects, share: number): string {
  const percent = Math.round(share * 1_000) / 10;
  return `${effect === 'itemCost' ? '−' : '+'}${percent}% ${GARDEN_EFFECTS[effect]}`;
}

export const plantText = ({ effect, amount }: Plant, factor = 1): string =>
  effectText(effect, amount * factor);
