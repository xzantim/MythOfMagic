import { RawId, SecondId, Task } from './game.data';

/** Everything that can be gathered. Whatever the player makes from it counts towards its mastery too. */
export type MaterialId = RawId | SecondId;

/** The highest mastery level of a material. */
export const MAX_MASTERY = 50;
/** From this level, tasks with the material are this much faster. */
export const QUICK_MASTERY = 5;
export const MASTERY_QUICK = 0.05;
/** From this level, tasks with the material give this share more, and from the second one this share. */
export const EXTRA_MASTERY = 10;
export const MASTERY_EXTRA = 0.2;
export const MORE_MASTERY = 40;
export const MASTERY_MORE = 0.4;
/** From this level, this share of the failures is left. */
export const STEADY_MASTERY = 15;
export const MASTERY_FAILURES = 0.5;
/** From this level, this share of the loops uses no materials. They still take their mana. */
export const SPARING_MASTERY = 35;
export const MASTERY_SPARED = 0.1;
/** Each material that reaches this level adds this share to the XP of every skill. */
export const XP_MASTERY = 25;
export const MASTERY_XP = 0.01;
/** Each material that reaches the highest level adds this share to the speed of every task. */
export const MASTERY_SPEED = 0.01;

/** A level of mastery that brings something. */
export interface MasteryStep {
  level: number;
  /** What it does, in a few words. */
  text: string;
  /** What the log says when the player gets there. */
  news: string;
  /** The others only make the log, or the player would hear about every material all the time. */
  isBig?: boolean;
}

const percent = (share: number): string => `${Math.round(share * 100)}%`;

/** Everything that mastery of a material brings, in order. */
export const MASTERY_STEPS: MasteryStep[] = [
  {
    level: QUICK_MASTERY,
    text: `its tasks are ${percent(MASTERY_QUICK)} faster`,
    news: 'Tasks with this material are faster now.',
  },
  {
    level: EXTRA_MASTERY,
    text: `its tasks give ${percent(MASTERY_EXTRA)} more`,
    news: 'Tasks with this material give more now.',
    isBig: true,
  },
  {
    level: STEADY_MASTERY,
    text: 'its tasks fail half as often',
    news: 'Tasks with this material fail less often now.',
  },
  {
    level: XP_MASTERY,
    text: `+${percent(MASTERY_XP)} XP in every skill`,
    news: 'Every skill gains XP faster now.',
    isBig: true,
  },
  {
    level: SPARING_MASTERY,
    text: `1 in ${1 / MASTERY_SPARED} of its loops uses no materials`,
    news: 'Making things from this material sometimes uses none of it now.',
  },
  {
    level: MORE_MASTERY,
    text: `its tasks give ${percent(MASTERY_MORE)} more, instead of ${percent(MASTERY_EXTRA)}`,
    news: 'Tasks with this material give even more now.',
    isBig: true,
  },
  {
    level: MAX_MASTERY,
    text: `+${percent(MASTERY_SPEED)} speed for every task`,
    news: 'Every task is faster now.',
    isBig: true,
  },
];

/** Work on a material, in seconds, that the first level takes. The second takes twice as long, and so on. */
const FIRST_LEVEL_WORK = 90;

/** The material that a task is about: 'refine.plant3' and 'gather.plant3' are both about 'plant3'. */
export function materialOf(task: Task): MaterialId {
  return task.id.split('.')[1] as MaterialId;
}

/** All the work that it takes to reach a level. */
export const workForMastery = (level: number): number =>
  (FIRST_LEVEL_WORK * level * (level + 1)) / 2;

/** The mastery level that some work gives. */
export function masteryLevel(work: number): number {
  let level = 0;
  while (level < MAX_MASTERY && workForMastery(level + 1) <= work) level++;
  return level;
}
