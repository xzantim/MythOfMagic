import type { Effects } from './paths.data';

/**
 * The Long Stair: a dungeon that Isaura Carrow built to get strong on, and never came back up from. These
 * are the few things about it that the whole game needs. The fights are in delve-fight.data.ts, the words in
 * delve-texts.data.ts and the drawings in monster-drawings.data.ts, which the browser only fetches for a
 * player who goes there.
 */

/** Every tenth floor has a boss, and halfway to it there's a smaller one. */
export const FLOORS_PER_BOSS = 10;
/** The player can start after any of these floors that they have cleared. */
export const FLOORS_PER_START = 5;
/** The story must have finished this chapter before a dig turns up the map. */
export const MAP_CHAPTER = 5;

// --- What the player gets ------------------------------------------------------------------------

/** The materials of a floor, as the hours that a familiar would be away for them. */
export const FIRST_HOURS = 0.25;
export const LATER_HOURS = 0.02;
export const firstShards = (floor: number): number => 5 + floor;

/**
 * What one rank of each of Isaura's notes in the margins adds. Ten ranks count in full, and after that each
 * one adds less and less. The words and the prices are in delve-margins.data.ts.
 */
export const NOTE_STEPS = {
  chalk: 0.02,
  wicks: 15,
  star: 0.01,
  labels: 0.01,
  trail: 0.01,
  trench: 0.02,
  ledger: 0.01,
  straw: 0.03,
  skin: 0.02,
  watch: 0.01,
};
export type NoteId = keyof typeof NOTE_STEPS;
export const FULL_RANKS = 10;

/** Something to keep from a boss. Every hundred floors, the same one gets better. */
export interface Trophy {
  floor: number;
  name: string;
  /** What it adds to. Training and the attributes aren't in Effects. */
  gives: keyof Effects | 'training' | 'attributes';
  /** What the first one adds: 0.1 means 10%. */
  step: number;
}
export const FLOORS_PER_TIER = 100;
/** Each later tier, and a laurel, add this share of the first one. */
export const TIER_SHARE = 0.5;
export const LAUREL_SHARE = 0.5;
/** A trophy counts in full up to this many times its first step. After that, it adds less and less. */
export const TROPHY_CAP = 2;
/** What a whole shelf of five adds. */
export const SHELF_SIZE = 5;
export const SHELVES: { name: string; effects: Partial<Effects>; text: string }[] = [
  { name: 'A full lower shelf', effects: { taskSpeed: 1.05 }, text: '+5% task speed' },
  { name: 'A full upper shelf', effects: { xp: 1.1 }, text: '+10% skill XP' },
];
/** What a familiar finds on the Stair in an hour. Whoever goes down themselves finds far more. */
export const scoutedLampblack = (floor: number, hours: number): number =>
  Math.round((2 + 0.2 * floor) * hours);
/** A trip of this many hours finds out about one monster. */
export const HOURS_PER_SCOUT = 3;
export const TROPHIES: Trophy[] = [
  { floor: 10, name: 'A link of the long chain', gives: 'gathering', step: 0.1 },
  { floor: 20, name: 'The sergeant’s whistle', gives: 'training', step: 0.25 },
  { floor: 30, name: 'The key to no cupboard', gives: 'enchanting', step: 0.1 },
  { floor: 40, name: 'An empty frame', gives: 'magic', step: 0.15 },
  { floor: 50, name: 'A stub of chalk', gives: 'runecrafting', step: 0.1 },
  { floor: 60, name: 'The drop that won’t dry', gives: 'alchemy', step: 0.1 },
  { floor: 70, name: 'A straw medal', gives: 'processing', step: 0.1 },
  { floor: 80, name: 'A jar with one tooth', gives: 'rareFinds', step: 0.2 },
  { floor: 90, name: 'A marble collar', gives: 'buildings', step: 0.1 },
  { floor: 100, name: 'The last page, finished', gives: 'attributes', step: 0.1 },
];
