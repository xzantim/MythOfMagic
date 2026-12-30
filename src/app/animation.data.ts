import type { FamilyId, Task } from './game.data';

/** How fast an animated tool works, next to the player at the same task. Nothing makes this higher. */
export const TOOL_SPEED = 0.5;
/** The share of the mana income that one tool takes while it works, before any reward. */
export const FIRST_UPKEEP = 0.6;
/** No rewards bring it lower than this. */
export const LEAST_UPKEEP = 0.15;
/** The most that all tools may take together: at first, and from these seals on. */
export const FIRST_REACH = 0.9;
export const REACH_PER_SEAL = 0.05;
export const REACH_SEALS = [3, 6];
/** However low the upkeep gets, nobody can look after more tools than this. */
export const MOST_TOOLS = 5;
/** How much of its material a tool keeps back with the middle choice. */
export const KEPT_BACK = 100;
/** How long the scene with the first tool waits after the player is ready for it, or after another scene. */
export const FIRST_TOOL_WAIT = 3 * 60;
/** A long time away goes in steps of this many seconds while a tool is awake, so that it can wait and go on. */
export const TOOL_STEP = 60;

/** What a tool leaves in the store: nothing, a hundred, or half of what fits. */
export type KeepBack = 'nothing' | 'hundred' | 'half';
export const KEEP_BACK: { id: KeepBack; name: string }[] = [
  { id: 'hundred', name: '100' },
  { id: 'nothing', name: 'Nothing' },
  { id: 'half', name: 'Half' },
];

/** Which tool does the work with each kind of material. */
export const TOOL_NAMES: Record<FamilyId, string> = {
  plants: 'spindle',
  wood: 'plane',
  metals: 'hammer',
};

/** The tool that does a task, for the log: "the plane". */
export const toolName = ({ family }: Task): string => `the ${TOOL_NAMES[family]}`;

/** Tools can weave cloth, saw planks and smelt bars, and nothing else. */
export const canAnimate = (task: Task): boolean => task.skill === 'processing';
