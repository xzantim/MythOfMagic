import { Totals } from './totals.service';

/** Everything that a deed can look at. */
export interface DeedState {
  totals: Totals;
  rewrites: number;
  pathsDone: number;
  challengesDone: number;
  /** All the ranks of all the glyph boosts together. */
  boostRanks: number;
  /** All the levels of all the studies together. */
  studyLevels: number;
  lowestLevel: number;
  /** How long this run has lasted, or Infinity if that isn't known. */
  runSeconds: number;
}

/** A goal beside the story. Doing it once gives some folios. */
export interface Deed {
  id: string;
  name: string;
  description: string;
  folios: number;
  goal: number;
  /** How far the player is. The deed is done when this reaches the goal. */
  have: (state: DeedState) => number;
}

/** Makes a deed about getting every skill to a level soon after a rewrite. */
function quickDeed(name: string, level: number, hours: number, folios: number): Deed {
  return {
    id: `quick${level}`,
    name,
    description: `Get every skill to level ${level} within ${hours} hours of a rewrite`,
    folios,
    goal: level,
    have: ({ lowestLevel, runSeconds }) => (runSeconds <= hours * 3_600 ? lowestLevel : 0),
  };
}

export const DEEDS: Deed[] = [
  {
    id: 'rewrite1',
    name: 'Once more',
    description: 'Rewrite the myth',
    folios: 1,
    goal: 1,
    have: ({ rewrites }) => rewrites,
  },
  {
    id: 'path1',
    name: 'A road taken',
    description: 'Finish a telling on a path',
    folios: 2,
    goal: 1,
    have: ({ pathsDone }) => pathsDone,
  },
  {
    id: 'challenge1',
    name: 'The hard way',
    description: 'Finish a challenge',
    folios: 2,
    goal: 1,
    have: ({ challengesDone }) => challengesDone,
  },
  {
    id: 'ritual10',
    name: 'By candlelight',
    description: 'Perform 10 rituals',
    folios: 1,
    goal: 10,
    have: ({ totals }) => totals.performed,
  },
  quickDeed('Know the way', 55, 3, 2),
  {
    id: 'studies12',
    name: 'Well read',
    description: 'Have 12 levels of studies',
    folios: 2,
    goal: 12,
    have: ({ studyLevels }) => studyLevels,
  },
  {
    id: 'rewrite5',
    name: 'Fifth telling',
    description: 'Rewrite the myth 5 times',
    folios: 3,
    goal: 5,
    have: ({ rewrites }) => rewrites,
  },
  quickDeed('Swift chapters', 89, 6, 3),
  {
    id: 'improve1000',
    name: 'Never finished',
    description: 'Improve items 1,000 times',
    folios: 3,
    goal: 1_000,
    have: ({ totals }) => totals.improved,
  },
  {
    id: 'ritual100',
    name: 'A candle in every window',
    description: 'Perform 100 rituals',
    folios: 3,
    goal: 100,
    have: ({ totals }) => totals.performed,
  },
  {
    id: 'path4',
    name: 'Every road',
    description: 'Finish a telling on each path',
    folios: 5,
    goal: 4,
    have: ({ pathsDone }) => pathsDone,
  },
  {
    id: 'challenge4',
    name: 'Nothing up my sleeve',
    description: 'Finish every challenge',
    folios: 5,
    goal: 4,
    have: ({ challengesDone }) => challengesDone,
  },
  quickDeed('By heart', 115, 6, 4),
  {
    id: 'boosts40',
    name: 'Out of glyphs',
    description: 'Buy every rank in the glyph shop',
    folios: 4,
    goal: 40,
    have: ({ boostRanks }) => boostRanks,
  },
  {
    id: 'enchant2500',
    name: 'Runes on everything',
    description: 'Cast 2,500 enchantments',
    folios: 3,
    goal: 2_500,
    have: ({ totals }) => totals.enchanted,
  },
  {
    id: 'studies120',
    name: 'A library of your own',
    description: 'Have 120 levels of studies',
    folios: 5,
    goal: 120,
    have: ({ studyLevels }) => studyLevels,
  },
  {
    id: 'rewrite15',
    name: 'Worn at the edges',
    description: 'Rewrite the myth 15 times',
    folios: 5,
    goal: 15,
    have: ({ rewrites }) => rewrites,
  },
  quickDeed('In one sitting', 160, 16, 5),
  {
    id: 'studies240',
    name: 'Nothing left to learn',
    description: 'Raise every study to level 20',
    folios: 10,
    goal: 240,
    have: ({ studyLevels }) => studyLevels,
  },
];
