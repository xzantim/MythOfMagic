import { Effects } from './paths.data';

export type RitualId = 'hourglass' | 'harvest' | 'moonwell' | 'thirdEye';

/** A strong bonus that the player starts by hand. It burns a candle and lasts a few minutes. */
export interface Ritual {
  id: RitualId;
  name: string;
  /** What it does, short enough for a small button. */
  text: string;
  effects: Partial<Effects>;
}

/** How long a ritual lasts. Performing the same one again adds as much. */
export const RITUAL_SECONDS = 10 * 60;
/** How long it takes to get a new candle. */
export const CANDLE_SECONDS = 20 * 60;
/** How many candles the player can hold. Extra candle adds one for each rank. */
export const FIRST_CANDLES = 3;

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
  },
  { id: 'thirdEye', name: 'Third eye', text: 'XP ×1.5', effects: { xp: 1.5 } },
];
