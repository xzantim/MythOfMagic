import { MAX_REFINE_SUCCESS } from './game.data';
import { Effects } from './paths.data';

export type ChallengeId = 'bareHands' | 'silentTower' | 'wildLands' | 'brittleGlass';

/** One of the steps of a challenge. Each is harder than the one before. */
export interface ChallengeRank {
  description: string;
  effects: Partial<Effects>;
}

/**
 * A run with a handicap. The first two ranks give a reward that saves the player some work: half of
 * it at rank 1, and all of it at rank 2. The others give wisdom.
 */
export interface Challenge {
  id: ChallengeId;
  name: string;
  /** The first item in this list is rank 1. */
  ranks: ChallengeRank[];
  /** What the player has after rank 1, and after rank 2. */
  rewardTexts: [string, string];
}

/** The story must have finished this chapter before the player can take on a challenge. */
export const CHALLENGES_CHAPTER = 16;
/** Rewriting the myth finishes the challenge if every skill has reached this level. */
export const CHALLENGE_LEVEL = 89;
export const MAX_CHALLENGE_RANK = 10;
/** The ranks that improve the lasting reward. */
export const REWARD_RANKS = 2;
/** The wisdom that each rank after those gives. It takes two halves to learn anything with it. */
export const WISDOM_PER_RANK = 0.5;
/** There used to be five ranks. Each of those is as hard as two of these, and gives as much. */
export const RANKS_PER_OLD_RANK = 2;

// The lasting rewards. Each list starts with what the player has before rank 1.
/** How many places the queue gains from Wild lands. */
export const EXTRA_QUEUE_PLACES = [0, 1, 2];
/** The best chance that refining can have, which Brittle glass raises. */
export const BEST_REFINE_SUCCESS = [MAX_REFINE_SUCCESS, 0.93, 0.95];
/** Magic buys itself when it costs this share of the player's mana or less, to protect savings. */
export const AUTO_BUY_SHARE = [0, 0.005, 0.01];

/** Writes 0.35 as "35%". */
function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

// Each list below has the strength that is left at ranks 1 to 10.
export const CHALLENGES: Challenge[] = [
  {
    id: 'bareHands',
    name: 'Bare hands',
    ranks: [0.65, 0.5, 0.45, 0.4, 0.35, 0.3, 0.25, 0.2, 0.15, 0.1].map((share) => ({
      description: `Items and their enchantments work at ${percent(share)} strength.`,
      effects: { equipment: share },
    })),
    rewardTexts: [
      'The right tool for each task equips itself',
      'Your best items equip themselves for each task',
    ],
  },
  {
    id: 'silentTower',
    name: 'Silent tower',
    ranks: [
      { magic: 0.25, herbalism: 1 },
      ...[1, 0.85, 0.75, 0.6, 0.5, 0.4, 0.35, 0.3, 0.25].map((herbalism) => ({
        magic: 0,
        herbalism,
      })),
    ].map((effects) => ({
      description:
        (effects.magic > 0
          ? `Magic upgrades give ${percent(effects.magic)} of their mana.`
          : 'Magic upgrades give no mana.') +
        (effects.herbalism < 1
          ? ` Herbs and essence give ${percent(effects.herbalism)} of theirs.`
          : ''),
      effects,
    })),
    rewardTexts: [
      'Magic upgrades buy themselves when they cost 0.5% of your mana or less',
      'Magic upgrades buy themselves when they cost 1% of your mana or less',
    ],
  },
  {
    id: 'wildLands',
    name: 'Wild lands',
    ranks: [
      { buildings: 0.25, gathering: 1 },
      ...[1, 0.9, 0.8, 0.7, 0.65, 0.55, 0.5, 0.45, 0.4].map((gathering) => ({
        buildings: 0,
        gathering,
      })),
    ].map((effects) => ({
      description:
        (effects.buildings > 0
          ? `Buildings work at ${percent(effects.buildings)} strength.`
          : 'Buildings produce nothing.') +
        (effects.gathering < 1
          ? ` You gather ${percent(effects.gathering)} of the usual materials.`
          : ''),
      effects,
    })),
    rewardTexts: ['One more place in the task queue', 'Two more places in the task queue'],
  },
  {
    id: 'brittleGlass',
    name: 'Brittle glass',
    ranks: [0.6, 0.5, 0.45, 0.4, 0.35, 0.3, 0.26, 0.22, 0.18, 0.15].map((share) => ({
      description: `Refining has ${percent(share)} of its usual chance of success.`,
      effects: { refineSuccess: share },
    })),
    rewardTexts: ['Refining can reach 93% success', 'Refining can reach 95% success'],
  },
];
