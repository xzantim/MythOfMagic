import type { PictureId } from './pictures.data';

export type UnlockId =
  | 'studies'
  | 'memory'
  | 'headStart'
  | 'wideArms'
  | 'keptNotes'
  | 'secondPact'
  | 'extraCandle'
  | 'foundations';

/** Something to buy with folios in the Index. It lasts for ever, through every rewriting. */
export interface Unlock {
  id: UnlockId;
  name: string;
  /** The drawing beside its name. */
  picture: PictureId;
  /** What each rank does. */
  description: string;
  /** The folios that each rank costs, starting with rank 1. */
  costs: number[];
}

/** Folios that each telling can keep, before Longer memory. */
export const FIRST_FOLIOS_KEPT = 10;
/** Longer memory keeps this many more for each rank. */
export const FOLIOS_PER_MEMORY = 4;
/** Head start begins every skill at this level for each rank. */
export const LEVELS_PER_HEAD_START = 5;
/** Wide arms adds this share to everything gathered for each rank. */
export const GATHERING_PER_ARMS = 0.25;

export const UNLOCKS: Unlock[] = [
  {
    id: 'studies',
    name: 'Studies',
    picture: 'researchCost',
    description: 'Spend footnotes on bonuses that grow during each telling',
    costs: [8],
  },
  {
    id: 'headStart',
    name: 'Head start',
    picture: 'xp',
    description: 'Every skill starts 5 levels higher: at 5, then 10, and so on up to 25',
    costs: [3, 5, 7, 9, 11],
  },
  {
    id: 'wideArms',
    name: 'Wide arms',
    picture: 'gathering',
    description: '+25% materials from gathering',
    costs: [4, 6, 8, 10],
  },
  {
    id: 'keptNotes',
    name: 'Kept notes',
    picture: 'researchCost',
    description: 'Start every telling with one more rank in all research',
    costs: [4, 6, 8],
  },
  {
    id: 'foundations',
    name: 'Deep foundations',
    picture: 'tower4',
    description: 'Start every telling with all your stores two levels higher',
    costs: [3, 5, 7],
  },
  {
    id: 'memory',
    name: 'Longer memory',
    picture: 'hourglass',
    description: 'Keep up to 4 more folios from each telling',
    costs: [4, 6, 8, 10],
  },
  {
    id: 'extraCandle',
    name: 'Extra candle',
    picture: 'lantern',
    description: 'Hold one more candle for rituals',
    costs: [4, 6, 8],
  },
  {
    id: 'secondPact',
    name: 'Second pact',
    picture: 'ring4',
    description: 'Have pacts with two schools at once',
    costs: [20],
  },
];

/** With seven skills. This and the power give about as much for each level as the older, longer levels did. */
const WORDS_XP = 115_000;
const WORDS_POWER = 0.63;
/** XP that no longer brings levels is worth much less. */
const WORDS_POWER_PAST_CAP = 0.35;

/**
 * How many words a telling is worth, from the XP of all its skills together. The power below 1
 * makes a longer telling worth more in total, but less for each hour. `most` is the XP of a player
 * with every skill at the highest level they can reach now.
 */
export function wordsFor(xp: number, most = Infinity): number {
  const useful = 5 * (Math.min(xp, most) / WORDS_XP) ** WORDS_POWER;
  return Math.floor(useful * Math.max(1, xp / most) ** WORDS_POWER_PAST_CAP);
}
