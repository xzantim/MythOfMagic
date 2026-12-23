import { Effects } from './paths.data';

export type ChallengeId = 'bareHands' | 'silentTower' | 'wildLands' | 'brittleGlass';

/** A run with a handicap. Finishing it gives a reward that saves the player some work. */
export interface Challenge {
  id: ChallengeId;
  name: string;
  description: string;
  effects: Partial<Effects>;
  rewardText: string;
}

/** The story must have finished this chapter before the player can take on a challenge. */
export const CHALLENGES_CHAPTER = 8;
/** Rewriting the myth finishes the challenge if every skill has reached this level. */
export const CHALLENGE_LEVEL = 89;

/** How many places the queue gains from Wild lands. */
export const EXTRA_QUEUE_PLACES = 2;
/** The best chance that refining can have after Brittle glass. */
export const STEADY_REFINE_SUCCESS = 0.95;
/** Magic buys itself when it costs this share of the player's mana or less, to protect savings. */
export const AUTO_BUY_SHARE = 0.01;

export const CHALLENGES: Challenge[] = [
  {
    id: 'bareHands',
    name: 'Bare hands',
    description: 'Items and their enchantments are half as strong.',
    effects: { equipment: 0.5 },
    rewardText: 'Your best items equip themselves for each task',
  },
  {
    id: 'silentTower',
    name: 'Silent tower',
    description: 'Magic upgrades make nothing.',
    effects: { magic: 0 },
    rewardText: 'Magic upgrades buy themselves at 1% of your mana or less',
  },
  {
    id: 'wildLands',
    name: 'Wild lands',
    description: 'Buildings make nothing.',
    effects: { buildings: 0 },
    rewardText: 'Two more places in the task queue',
  },
  {
    id: 'brittleGlass',
    name: 'Brittle glass',
    description: 'Refining works half as often.',
    effects: { refineSuccess: 0.5 },
    rewardText: 'Refining can reach 95% success',
  },
];
