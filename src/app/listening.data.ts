import type { Effects } from './paths.data';

/**
 * The Listening House: a ruin that the player rebuilds in a hundred small stages, over nine books. It
 * never starts again. These are only the numbers and the rules, because the first download has them.
 * What the stages are called and ask for is in listening-stages.data.ts, which loads late.
 */

/** Everything that one finished stage makes a little better. */
export type StageBonus = Extract<
  keyof Effects,
  | 'gathering'
  | 'processing'
  | 'refining'
  | 'alchemy'
  | 'runecrafting'
  | 'buildings'
  | 'magic'
  | 'herbalism'
  | 'xp'
  | 'taskSpeed'
  | 'trips'
  | 'leads'
  | 'candles'
  | 'digLuck'
  | 'rareFinds'
  | 'learning'
>;

/** What a stage adds. The ones for the same thing add up. */
export const STAGE_STEP = 0.01;
/** These two help with everything, so they get half. */
export const STRONG_STEP = 0.005;
const STRONG: StageBonus[] = ['xp', 'taskSpeed'];
export const stepOf = (bonus: StageBonus): number =>
  STRONG.includes(bonus) ? STRONG_STEP : STAGE_STEP;

/**
 * The bonus of every stage, room by room. There is one room for each book on the way to a full
 * pantheon, and a later book is shorter, so its room has fewer stages. A save only holds how many
 * stages are finished, so don't change their order.
 */
export const ROOM_BONUSES: StageBonus[][] = [
  // The Threshold.
  [
    ...(['gathering', 'processing', 'magic', 'processing', 'buildings'] as const),
    ...(['alchemy', 'digLuck', 'xp', 'refining', 'trips'] as const),
    ...(['leads', 'magic', 'rareFinds', 'buildings', 'runecrafting'] as const),
    ...(['herbalism', 'runecrafting', 'taskSpeed', 'candles', 'learning'] as const),
  ],
  // The Sundial Court.
  [
    ...(['gathering', 'runecrafting', 'magic', 'processing', 'herbalism'] as const),
    ...(['xp', 'buildings', 'alchemy', 'refining', 'leads'] as const),
    ...(['candles', 'taskSpeed', 'digLuck', 'trips'] as const),
  ],
  // The Almanac Room.
  [
    ...(['processing', 'candles', 'xp', 'refining', 'buildings', 'leads'] as const),
    ...(['learning', 'rareFinds', 'magic', 'runecrafting', 'gathering', 'taskSpeed'] as const),
  ],
  // The Kitchen.
  [
    ...(['buildings', 'refining', 'processing', 'xp', 'alchemy', 'magic'] as const),
    ...(['herbalism', 'gathering', 'rareFinds', 'taskSpeed', 'candles'] as const),
  ],
  // The Rain Loft.
  [
    ...(['buildings', 'gathering', 'alchemy', 'runecrafting', 'trips'] as const),
    ...(['leads', 'herbalism', 'xp', 'refining', 'magic'] as const),
  ],
  // The Undercroft.
  [
    ...(['digLuck', 'processing', 'alchemy', 'leads', 'rareFinds'] as const),
    ...(['runecrafting', 'taskSpeed', 'refining', 'buildings'] as const),
  ],
  // The Crossing.
  ['processing', 'runecrafting', 'trips', 'xp', 'leads', 'learning', 'magic', 'trips'],
  // The Night Ward.
  ['processing', 'alchemy', 'refining', 'rareFinds', 'herbalism', 'taskSpeed', 'xp', 'candles'],
  // The Round Room.
  ['gathering', 'buildings', 'runecrafting', 'xp', 'magic', 'herbalism', 'taskSpeed', 'gathering'],
];
export const STAGE_BONUSES = ROOM_BONUSES.flat();
export const STAGE_COUNT = STAGE_BONUSES.length;

/**
 * How many stages the player can play so far. The rest have no texts and no pictures yet, so the
 * House waits there.
 */
export const STAGES_READY = 20;

/** The House opens once this many chapters are finished: the one in which essence brings writing back. */
export const HOUSE_CHAPTER = 6;
/** A book has this many tellings, and its stages are spread over them. */
const TELLINGS_PER_BOOK = 8;

/** Which room a stage is in, and which one of its stages it is. Everything here counts from 0. */
export function placeOf(stage: number): { room: number; place: number } {
  let place = stage;
  let room = 0;
  while (room < ROOM_BONUSES.length - 1 && place >= ROOM_BONUSES[room].length) {
    place -= ROOM_BONUSES[room].length;
    room++;
  }
  return { room, place };
}

/** How many seals must be open in the book that a stage belongs to. */
export function sealsForStage(stage: number): number {
  const { room, place } = placeOf(stage);
  return Math.floor((TELLINGS_PER_BOOK * place) / ROOM_BONUSES[room].length);
}

/** How far the player is with everything that opens a stage. */
export interface HouseTimes {
  /** Finished chapters of the story. */
  chapters: number;
  /** The books that the player has passed on. */
  booksPassed: number;
  /** Open seals, and whether they have performed the Waking, in the book that they are in. */
  seals: number;
  woken: boolean;
}

export const isHouseOpen = ({ chapters }: HouseTimes): boolean => chapters >= HOUSE_CHAPTER;

/** Whether the player is far enough for a stage. The very last one also waits for the ninth Waking. */
export function isStageOpen(stage: number, times: HouseTimes): boolean {
  if (stage >= STAGE_COUNT || !isHouseOpen(times)) return false;
  const { room } = placeOf(stage);
  if (times.booksPassed !== room) return times.booksPassed > room;
  return times.seals >= sealsForStage(stage) && (stage < STAGE_COUNT - 1 || times.woken);
}

/** What a stage from an earlier book asks for, so that nobody who has many books already falls behind. */
export const CATCH_UP_SHARE = 0.4;
export const shareOf = (stage: number, booksPassed: number): number =>
  placeOf(stage).room < booksPassed ? CATCH_UP_SHARE : 1;

/** What so many finished stages multiply. */
export function houseEffects(finished: number): Partial<Effects> {
  const effects: Partial<Effects> = {};
  // Whole numbers of stages first, because 0.01 added up a few times isn't quite right for a computer.
  const counts = new Map<StageBonus, number>();
  for (const bonus of STAGE_BONUSES.slice(0, finished)) {
    counts.set(bonus, (counts.get(bonus) ?? 0) + 1);
  }
  for (const [bonus, count] of counts) effects[bonus] = 1 + count * stepOf(bonus);
  return effects;
}
