import { Totals } from './totals.service';

/** Everything that a deed can look at. */
export interface DeedState {
  totals: Totals;
  rewrites: number;
  pathsDone: number;
  challengesDone: number;
  /** All the ranks of all the glyph boosts together. */
  boostRanks: number;
  /** All the levels of all the refrains together. */
  refrainLevels: number;
  lowestLevel: number;
  /** How long this run has lasted, or Infinity if that isn't known. */
  runSeconds: number;
}

/** A goal beside the story. Doing it once gives some verses. */
export interface Deed {
  id: string;
  name: string;
  description: string;
  verses: number;
  goal: number;
  /** How far the player is. The deed is done when this reaches the goal. */
  have: (state: DeedState) => number;
}

/** Makes a deed about getting every skill to a level soon after a rewrite. */
function quickDeed(name: string, level: number, hours: number, verses: number): Deed {
  return {
    id: `quick${level}`,
    name,
    description: `Get every skill to level ${level} within ${hours} hours of a rewrite`,
    verses,
    goal: level,
    have: ({ lowestLevel, runSeconds }) => (runSeconds <= hours * 3_600 ? lowestLevel : 0),
  };
}

export const DEEDS: Deed[] = [
  {
    id: 'rewrite1',
    name: 'Once more',
    description: 'Rewrite the myth',
    verses: 1,
    goal: 1,
    have: ({ rewrites }) => rewrites,
  },
  {
    id: 'path1',
    name: 'A road taken',
    description: 'Finish a telling on a path',
    verses: 2,
    goal: 1,
    have: ({ pathsDone }) => pathsDone,
  },
  {
    id: 'challenge1',
    name: 'The hard way',
    description: 'Finish a challenge',
    verses: 2,
    goal: 1,
    have: ({ challengesDone }) => challengesDone,
  },
  {
    id: 'sing10',
    name: 'Clear voice',
    description: 'Sing 10 songs',
    verses: 1,
    goal: 10,
    have: ({ totals }) => totals.sung,
  },
  quickDeed('Know the way', 55, 3, 2),
  {
    id: 'refrains12',
    name: 'Chorus',
    description: 'Have 12 levels of refrains',
    verses: 2,
    goal: 12,
    have: ({ refrainLevels }) => refrainLevels,
  },
  {
    id: 'rewrite5',
    name: 'Fifth telling',
    description: 'Rewrite the myth 5 times',
    verses: 3,
    goal: 5,
    have: ({ rewrites }) => rewrites,
  },
  quickDeed('Swift chapters', 89, 6, 3),
  {
    id: 'improve1000',
    name: 'Never finished',
    description: 'Improve items 1,000 times',
    verses: 3,
    goal: 1_000,
    have: ({ totals }) => totals.improved,
  },
  {
    id: 'sing100',
    name: 'The whole valley sings',
    description: 'Sing 100 songs',
    verses: 3,
    goal: 100,
    have: ({ totals }) => totals.sung,
  },
  {
    id: 'path4',
    name: 'Every road',
    description: 'Finish a telling on each path',
    verses: 5,
    goal: 4,
    have: ({ pathsDone }) => pathsDone,
  },
  {
    id: 'challenge4',
    name: 'Nothing up my sleeve',
    description: 'Finish every challenge',
    verses: 5,
    goal: 4,
    have: ({ challengesDone }) => challengesDone,
  },
  quickDeed('By heart', 115, 6, 4),
  {
    id: 'boosts40',
    name: 'Out of glyphs',
    description: 'Buy every rank in the glyph shop',
    verses: 4,
    goal: 40,
    have: ({ boostRanks }) => boostRanks,
  },
  {
    id: 'enchant2500',
    name: 'Runes on everything',
    description: 'Cast 2,500 enchantments',
    verses: 3,
    goal: 2_500,
    have: ({ totals }) => totals.enchanted,
  },
  {
    id: 'refrains120',
    name: 'Everyone knows this one',
    description: 'Have 120 levels of refrains',
    verses: 5,
    goal: 120,
    have: ({ refrainLevels }) => refrainLevels,
  },
  {
    id: 'rewrite15',
    name: 'Worn at the edges',
    description: 'Rewrite the myth 15 times',
    verses: 5,
    goal: 15,
    have: ({ rewrites }) => rewrites,
  },
  quickDeed('In one breath', 160, 16, 5),
  {
    id: 'refrains240',
    name: 'The song itself',
    description: 'Raise every refrain to level 20',
    verses: 10,
    goal: 240,
    have: ({ refrainLevels }) => refrainLevels,
  },
];
