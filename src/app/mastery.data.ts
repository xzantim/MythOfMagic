import { RawId, SecondId, Task } from './game.data';

/** Everything that can be gathered. Whatever the player makes from it counts towards its mastery too. */
export type MaterialId = RawId | SecondId;

/** The highest mastery level of a material. */
export const MAX_MASTERY = 50;
/** From this level, tasks with the material give this share more. */
export const EXTRA_MASTERY = 10;
export const MASTERY_EXTRA = 0.2;
/** Each material that reaches this level adds this share to the XP of every skill. */
export const XP_MASTERY = 25;
export const MASTERY_XP = 0.01;
/** Each material that reaches the highest level adds this share to the speed of every task. */
export const MASTERY_SPEED = 0.01;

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
