import { Effects } from './paths.data';

export type VoiceId = 'hand' | 'hearth' | 'memory';
export type RefrainId =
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
  | 'runesong';

/** Its four refrains count double when the player lets it lead. */
export interface Voice {
  id: VoiceId;
  name: string;
}

/** A line that the myth keeps coming back to. Its levels last for ever, but wake up in each run. */
export interface Refrain {
  id: RefrainId;
  name: string;
  voice: VoiceId;
  /** What it makes better, for the end of "+10% ...". */
  text: string;
  /** The number that it multiplies. For a cost it divides instead, so that prices go down. */
  effect: keyof Effects;
  isCost?: boolean;
}

export const MAX_REFRAIN_LEVEL = 20;
/** Each level that is awake adds this share, and twice as much if its voice leads. */
export const REFRAIN_STEP = 0.02;
export const LEAD_FACTOR = 2;
/** The second level takes twice as long to wake as the first, the third three times, and so on. */
const FIRST_WAKE_SECONDS = 5 * 60;

export const VOICES: Voice[] = [
  { id: 'hand', name: 'Hand' },
  { id: 'hearth', name: 'Hearth' },
  { id: 'memory', name: 'Memory' },
];

export const REFRAINS: Refrain[] = [
  {
    id: 'quicksilver',
    name: 'Quicksilver',
    voice: 'hand',
    text: 'task speed',
    effect: 'taskSpeed',
  },
  { id: 'gleaning', name: 'Gleaning', voice: 'hand', text: 'gathered', effect: 'gathering' },
  { id: 'clearFire', name: 'Clear fire', voice: 'hand', text: 'essence', effect: 'refining' },
  { id: 'trueGrain', name: 'True grain', voice: 'hand', text: 'processed', effect: 'processing' },
  { id: 'lamplight', name: 'Lamplight', voice: 'hearth', text: 'from Magic', effect: 'magic' },
  { id: 'herbsmoke', name: 'Herbsmoke', voice: 'hearth', text: 'from herbs', effect: 'herbalism' },
  {
    id: 'rooftree',
    name: 'Rooftree',
    voice: 'hearth',
    text: 'from buildings',
    effect: 'buildings',
  },
  {
    id: 'fairTrade',
    name: 'Fair trade',
    voice: 'hearth',
    text: 'items for the same price',
    effect: 'itemCost',
    isCost: true,
  },
  { id: 'oldLessons', name: 'Old lessons', voice: 'memory', text: 'skill XP', effect: 'xp' },
  { id: 'luckyFind', name: 'Lucky find', voice: 'memory', text: 'rare finds', effect: 'rareFinds' },
  {
    id: 'marginNotes',
    name: 'Margin notes',
    voice: 'memory',
    text: 'research for the same price',
    effect: 'researchCost',
    isCost: true,
  },
  { id: 'runesong', name: 'Runesong', voice: 'memory', text: 'enchantments', effect: 'enchanting' },
];

/** The echoes that the next level costs: 1 for the first, 2 for the second, and so on. */
export const refrainCost = (level: number): number => level + 1;

/** The echoes that a refrain has cost by the time it has this level. */
export const echoesSpentOn = (level: number): number => (level * (level + 1)) / 2;

/** How many seconds into a run this level wakes up. */
export const wakesAt = (level: number): number => FIRST_WAKE_SECONDS * echoesSpentOn(level);

/** The highest level that is awake this many seconds into a run. */
export function awakeLevel(runSeconds: number): number {
  let level = 0;
  while (level < MAX_REFRAIN_LEVEL && wakesAt(level + 1) <= runSeconds) level++;
  return level;
}
