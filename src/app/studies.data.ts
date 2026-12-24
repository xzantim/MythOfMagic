import { Effects } from './paths.data';

export type SchoolId = 'hand' | 'hearth' | 'memory';
export type StudyId =
  | 'quicksilver'
  | 'gleaning'
  | 'clearFire'
  | 'trueGrain'
  | 'lamplight'
  | 'herbsmoke'
  | 'rooftree'
  | 'fairTrade'
  | 'oldLessons'
  | 'luckyFind'
  | 'marginNotes'
  | 'runecraft';

/** Its four studies count double while the player has a pact with it. */
export interface School {
  id: SchoolId;
  name: string;
}

/** A subject that lasts through every rewriting. The player forgets its levels when a run starts, and recalls them one by one. */
export interface Study {
  id: StudyId;
  name: string;
  school: SchoolId;
  /** What it makes better, for the end of "+10% ...". */
  text: string;
  /** The number that it multiplies. For a cost it divides instead, so that prices go down. */
  effect: keyof Effects;
  isCost?: boolean;
}

export const MAX_STUDY_LEVEL = 20;
/** Each level that is recalled adds this share, and twice as much with a pact. */
export const STUDY_STEP = 0.02;
export const PACT_FACTOR = 2;
/** The second level takes twice as long to recall as the first, the third three times, and so on. */
const FIRST_RECALL_SECONDS = 5 * 60;

export const SCHOOLS: School[] = [
  { id: 'hand', name: 'School of the Hand' },
  { id: 'hearth', name: 'School of the Hearth' },
  { id: 'memory', name: 'School of Memory' },
];

export const STUDIES: Study[] = [
  {
    id: 'quicksilver',
    name: 'Quicksilver',
    school: 'hand',
    text: 'task speed',
    effect: 'taskSpeed',
  },
  {
    id: 'gleaning',
    name: 'Gleaning',
    school: 'hand',
    text: 'materials gathered',
    effect: 'gathering',
  },
  {
    id: 'clearFire',
    name: 'Clear fire',
    school: 'hand',
    text: 'essence refined',
    effect: 'refining',
  },
  {
    id: 'trueGrain',
    name: 'True grain',
    school: 'hand',
    text: 'goods processed',
    effect: 'processing',
  },
  {
    id: 'lamplight',
    name: 'Lamplight',
    school: 'hearth',
    text: 'mana from Magic',
    effect: 'magic',
  },
  {
    id: 'herbsmoke',
    name: 'Herbsmoke',
    school: 'hearth',
    text: 'mana from herbs and essence',
    effect: 'herbalism',
  },
  {
    id: 'rooftree',
    name: 'Rooftree',
    school: 'hearth',
    text: 'building output',
    effect: 'buildings',
  },
  {
    id: 'fairTrade',
    name: 'Fair trade',
    school: 'hearth',
    text: 'items for the same price',
    effect: 'itemCost',
    isCost: true,
  },
  { id: 'oldLessons', name: 'Old lessons', school: 'memory', text: 'skill XP', effect: 'xp' },
  {
    id: 'luckyFind',
    name: 'Lucky find',
    school: 'memory',
    text: 'rare finds',
    effect: 'rareFinds',
  },
  {
    id: 'marginNotes',
    name: 'Margin notes',
    school: 'memory',
    text: 'research for the same price',
    effect: 'researchCost',
    isCost: true,
  },
  {
    id: 'runecraft',
    name: 'Spellbinding',
    school: 'memory',
    text: 'enchantment strength',
    effect: 'enchanting',
  },
];

/** The footnotes that the next level costs: 1 for the first, 2 for the second, and so on. */
export const studyCost = (level: number): number => level + 1;

/** The footnotes that a study has cost by the time it has this level. */
export const footnotesSpentOn = (level: number): number => (level * (level + 1)) / 2;

/** How many seconds into a run the player recalls this level. */
export const recalledAt = (level: number): number => FIRST_RECALL_SECONDS * footnotesSpentOn(level);

/** The highest level that the player recalls this many seconds into a run. */
export function recalledLevel(runSeconds: number): number {
  let level = 0;
  while (level < MAX_STUDY_LEVEL && recalledAt(level + 1) <= runSeconds) level++;
  return level;
}
