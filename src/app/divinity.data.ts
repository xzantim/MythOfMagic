import type { DreamId } from './dreams.data';
import type { GuildId } from './guilds.data';
import type { Effects } from './paths.data';
import type { RuinId } from './archaeology.data';
import { LAMPS } from './waking.data';

/**
 * After the Waking the player can pass the book on to themselves, on the day that they found it. What they
 * finished in their own book becomes divinity, which they spend in the lodge. This has nothing to do
 * with the collection book: "a book" here is everything from an empty workshop to the Waking.
 */

/** What the player has finished in the book that they are in now. */
export interface BookProgress {
  woken: boolean;
  dreams: number;
  /** Finished challenges, and tellings in the way of an earlier maker. */
  feats: number;
  paths: number;
  ruins: number;
  guilds: number;
}

/** A line of the list that gives divinity. */
export interface ScoreLine {
  id: keyof BookProgress;
  name: string;
  /** How many count. */
  most: number;
  /** The divinity for each. */
  points: number;
}

/** All of it together is 100, so the score is also the percentage of the book that is done. */
export const SCORE_LINES: ScoreLine[] = [
  { id: 'woken', name: 'The Waking', most: 1, points: 40 },
  { id: 'dreams', name: 'Bad dreams seen off', most: 9, points: 2 },
  { id: 'feats', name: 'Challenges and earlier makers’ tellings', most: 4, points: 3 },
  { id: 'paths', name: 'Different paths finished', most: 5, points: 2 },
  { id: 'ruins', name: 'Ruins that gave you an artefact', most: 10, points: 1 },
  { id: 'guilds', name: 'Guilds with a finished quest line', most: 5, points: 2 },
];
export const FULL_SCORE = SCORE_LINES.reduce((sum, { most, points }) => sum + most * points, 0);

/** How many of a line count so far. */
export const counted = ({ id, most }: ScoreLine, progress: BookProgress): number =>
  Math.min(most, Number(progress[id]));

/** The divinity that a book is worth. */
export const scoreOf = (progress: BookProgress): number =>
  SCORE_LINES.reduce((sum, line) => sum + counted(line, progress) * line.points, 0);

/** The lifetime counts at the start of a book, to see what is new since then. */
export interface BookStart {
  mana: number;
  /** The glyphs that the valley picture had cost. */
  valley: number;
  dreams: Partial<Record<DreamId, number>>;
  ruins: Partial<Record<RuinId, number>>;
  guilds: Partial<Record<GuildId, number>>;
}
export const FIRST_START: BookStart = { mana: 0, valley: 0, dreams: {}, ruins: {}, guilds: {} };

/** How many of the counts have gone up since the start of the book. */
export const grown = <K extends string>(
  now: Partial<Record<K, number>>,
  before: Partial<Record<K, number>>,
): number => Object.keys(now).filter((id) => (now[id as K] ?? 0) > (before[id as K] ?? 0)).length;

/** How much more skill XP each book that the player has passed on gives. */
export const XP_PER_BOOK = 0.5;

export type LodgeId =
  | 'hands'
  | 'pages'
  | 'glyphs'
  | 'habits'
  | 'shelves'
  | 'road'
  | 'helpers'
  | 'ways'
  | 'table'
  | 'lamps'
  | 'lamp';

/** Something to buy in the lodge. It works until the player passes the book on. */
export interface LodgeThing {
  id: LodgeId;
  /** What each rank costs. */
  costs: number[];
}

/** What each rank of Steady hands adds. */
export const HANDS_STEP = 0.2;
/** How many times as many folios and footnotes a rewrite gives with Marked pages. */
export const MARKED_PAGES = 2;
/** The rank that Borrowed glyphs lifts every boost to. */
export const BORROWED_RANK = 3;
/** How much more every store holds with Deep shelves. */
export const DEEP_SHELVES = 3;
/** How much faster trips and leads are with Short cuts. */
export const SHORT_CUTS = 2;
/** What Extra hands adds to the speed of every side task, where 1 is the speed of the active one. */
export const EXTRA_HANDS = 0.5;

/**
 * The prices follow what each thing takes off the time for a book. Task speed and skill XP take off the
 * most, and more materials hardly any.
 *
 * Saves hold the ids, so don't change those. This file is in the first download, so the names and the
 * words are in lodge-things.data.ts, which loads with the lodge.
 */
export const LODGE: LodgeThing[] = [
  { id: 'hands', costs: Array.from({ length: 10 }, (_, rank) => 20 * (rank + 1)) },
  { id: 'road', costs: [20] },
  { id: 'shelves', costs: [20] },
  { id: 'pages', costs: [20] },
  { id: 'table', costs: [30] },
  { id: 'glyphs', costs: [40] },
  { id: 'habits', costs: [40] },
  { id: 'ways', costs: [40] },
  { id: 'helpers', costs: [60] },
  // Two books with a full score pay for all five, and leave nothing for the rest of the lodge.
  { id: 'lamps', costs: Array.from({ length: LAMPS }, () => 40) },
  { id: 'lamp', costs: [100] },
];

/** What the things in the lodge multiply, apart from the ones that work in another way. */
export function lodgeEffects(ranks: Record<LodgeId, number>): Partial<Effects> {
  const hands = 1 + HANDS_STEP * ranks.hands;
  const road = ranks.road > 0 ? SHORT_CUTS : 1;
  return {
    taskSpeed: hands,
    gathering: hands,
    refining: hands,
    processing: hands,
    alchemy: hands,
    runecrafting: hands,
    magic: hands,
    herbalism: hands,
    buildings: hands,
    trips: road,
    leads: road,
  };
}
