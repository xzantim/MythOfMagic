import { Effects } from './paths.data';

export type ChallengeId = 'bareHands' | 'silentTower' | 'wildLands' | 'brittleGlass';

/** One of the steps of a challenge. Each is harder than the one before. */
export interface ChallengeRank {
  description: string;
  effects: Partial<Effects>;
}

/**
 * A run with a handicap. Finishing the first rank gives a reward that saves the player some work.
 * The others give wisdom.
 */
export interface Challenge {
  id: ChallengeId;
  name: string;
  /** The first item in this list is rank 1. */
  ranks: ChallengeRank[];
  rewardText: string;
}

/** The story must have finished this chapter before the player can take on a challenge. */
export const CHALLENGES_CHAPTER = 8;
/** Rewriting the myth finishes the challenge if every skill has reached this level. */
export const CHALLENGE_LEVEL = 89;
export const MAX_CHALLENGE_RANK = 5;
/** The wisdom that each rank after the first gives. */
export const WISDOM_PER_RANK = 1;

/** How many places the queue gains from Wild lands. */
export const EXTRA_QUEUE_PLACES = 2;
/** The best chance that refining can have after Brittle glass. */
export const STEADY_REFINE_SUCCESS = 0.95;
/** Magic buys itself when it costs this share of the player's mana or less, to protect savings. */
export const AUTO_BUY_SHARE = 0.01;

/** Writes 0.35 as "35%". */
function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

// Each list below has the strength that is left at ranks 1 to 5.
export const CHALLENGES: Challenge[] = [
  {
    id: 'bareHands',
    name: 'Bare hands',
    ranks: [0.5, 0.4, 0.3, 0.2, 0.1].map((share) => ({
      description: `Items and their enchantments have ${percent(share)} of their strength.`,
      effects: { equipment: share },
    })),
    rewardText: 'Your best items equip themselves for each task',
  },
  {
    id: 'silentTower',
    name: 'Silent tower',
    ranks: [1, 0.75, 0.5, 0.35, 0.25].map((share) => ({
      description:
        'Magic upgrades make nothing.' +
        (share < 1 ? ` Herbs and essence give ${percent(share)} of their mana.` : ''),
      effects: { magic: 0, herbalism: share },
    })),
    rewardText: 'Magic upgrades buy themselves at 1% of your mana or less',
  },
  {
    id: 'wildLands',
    name: 'Wild lands',
    ranks: [1, 0.8, 0.65, 0.5, 0.4].map((share) => ({
      description:
        'Buildings make nothing.' +
        (share < 1 ? ` Gathering brings ${percent(share)} of the materials.` : ''),
      effects: { buildings: 0, gathering: share },
    })),
    rewardText: 'Two more places in the task queue',
  },
  {
    id: 'brittleGlass',
    name: 'Brittle glass',
    ranks: [0.5, 0.4, 0.3, 0.22, 0.15].map((share) => ({
      description: `Refining has ${percent(share)} of its usual chance to work.`,
      effects: { refineSuccess: share },
    })),
    rewardText: 'Refining can reach 95% success',
  },
];
