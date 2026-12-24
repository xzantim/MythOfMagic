import { Effects } from './paths.data';

export type RitualId = 'hourglass' | 'harvest' | 'moonwell' | 'thirdEye';

/** A strong bonus that the player starts by hand. It burns a candle and lasts a few minutes. */
export interface Ritual {
  id: RitualId;
  name: string;
  /** What it does, short enough for a small button. */
  text: string;
  effects: Partial<Effects>;
  /** What else it does, for the same small button. */
  also?: string;
}

/** How long a ritual lasts. Performing the same one again adds as much. */
export const RITUAL_SECONDS = 10 * 60;
/** How long it takes to get a new candle. */
export const CANDLE_SECONDS = 20 * 60;
/** How many candles the player can hold. Extra candle adds one for each rank. */
export const FIRST_CANDLES = 3;

/** While Moonwell is on, familiars on a trip get home this many times as fast. */
export const MOONWELL_TRIPS = 2;
/** Third eye shows this many tiles with something in them at the start of a dig. */
export const THIRD_EYE_TILES = 5;

export const RITUALS: Ritual[] = [
  { id: 'hourglass', name: 'Hourglass', text: 'Speed ×1.5', effects: { taskSpeed: 1.5 } },
  {
    id: 'harvest',
    name: 'Harvest',
    text: 'Goods ×1.5',
    effects: { gathering: 1.5, refining: 1.5, processing: 1.5, alchemy: 1.5, runecrafting: 1.5 },
  },
  {
    id: 'moonwell',
    name: 'Moonwell',
    text: 'Mana ×2',
    effects: { magic: 2, herbalism: 2, buildings: 2 },
    also: `Trips ×${MOONWELL_TRIPS}`,
  },
  {
    id: 'thirdEye',
    name: 'Third eye',
    text: 'XP ×1.5',
    effects: { xp: 1.5 },
    also: 'Dig clues',
  },
];

/** Two rituals that do something more while both are on. The player has to find out by trying. */
export interface RitualPair {
  id: string;
  name: string;
  rituals: [RitualId, RitualId];
  text: string;
  effects: Partial<Effects>;
}

export const RITUAL_PAIRS: RitualPair[] = [
  {
    id: 'haymaking',
    name: 'Haymaking',
    rituals: ['hourglass', 'harvest'],
    text: 'Building output ×2',
    effects: { buildings: 2 },
  },
  {
    id: 'highTide',
    name: 'High tide',
    rituals: ['hourglass', 'moonwell'],
    text: 'Trips are another 50% faster',
    effects: { trips: 1.5 },
  },
  {
    id: 'longLesson',
    name: 'The long lesson',
    rituals: ['hourglass', 'thirdEye'],
    text: 'Familiars that travel with you learn three times as fast',
    effects: { learning: 3 },
  },
  {
    id: 'moonPlough',
    name: 'Ploughing by moonlight',
    rituals: ['harvest', 'moonwell'],
    text: 'Leads come three times as fast',
    effects: { leads: 3 },
  },
  {
    id: 'gleaning',
    name: 'Gleaning',
    rituals: ['harvest', 'thirdEye'],
    text: 'Chance of rare finds ×2',
    effects: { rareFinds: 2 },
  },
  {
    id: 'treasureMoon',
    name: 'Treasure moon',
    rituals: ['moonwell', 'thirdEye'],
    text: 'Luck in digs ×2',
    effects: { digLuck: 2 },
  },
];
