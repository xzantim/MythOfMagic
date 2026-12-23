export type UnlockId =
  'refrains' | 'memory' | 'headStart' | 'wideArms' | 'keptNotes' | 'secondVoice' | 'deepBreath';

/** Something to buy with verses in the Index. It lasts for ever, through every rewriting. */
export interface Unlock {
  id: UnlockId;
  name: string;
  /** What each rank does. */
  description: string;
  /** The verses that each rank costs, starting with rank 1. */
  costs: number[];
}

/** Verses that each telling can keep, before Longer memory. */
export const FIRST_VERSES_KEPT = 10;
/** Longer memory keeps this many more for each rank. */
export const VERSES_PER_MEMORY = 4;
/** Head start begins every skill at this level for each rank. */
export const LEVELS_PER_HEAD_START = 5;
/** Wide arms adds this share to everything gathered for each rank. */
export const GATHERING_PER_ARMS = 0.25;

export const UNLOCKS: Unlock[] = [
  {
    id: 'refrains',
    name: 'Refrains',
    description: 'Turns echoes into bonuses that grow during each telling',
    costs: [8],
  },
  {
    id: 'headStart',
    name: 'Head start',
    description: 'Skills start 5 levels higher: at 5, 10, and up to 25',
    costs: [3, 5, 7, 9, 11],
  },
  {
    id: 'wideArms',
    name: 'Wide arms',
    description: '+25% materials from every gathering loop',
    costs: [4, 6, 8, 10],
  },
  {
    id: 'keptNotes',
    name: 'Kept notes',
    description: 'You always have one more rank of all research',
    costs: [4, 6, 8],
  },
  {
    id: 'memory',
    name: 'Longer memory',
    description: 'Each telling keeps 4 more verses',
    costs: [4, 6, 8, 10],
  },
  {
    id: 'deepBreath',
    name: 'Deep breath',
    description: 'You can hold one more breath for songs',
    costs: [4, 6, 8],
  },
  {
    id: 'secondVoice',
    name: 'Second voice',
    description: 'Two voices can lead the refrains at once',
    costs: [20],
  },
];

/**
 * How many words a telling is worth, from the XP of all its skills together. The power below 1
 * makes a longer telling worth more in total, but less for each hour.
 */
export function wordsFor(xp: number): number {
  return Math.floor(5 * (xp / 100_000) ** 0.35);
}
