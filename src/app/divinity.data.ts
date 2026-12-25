import type { DreamId } from './dreams.data';
import type { GuildId } from './guilds.data';
import type { Effects } from './paths.data';
import type { PictureId } from './pictures.data';
import type { RuinId } from './archaeology.data';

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
  | 'lamp';

/** Something to buy in the lodge. It works until the player passes the book on. */
export interface LodgeThing {
  id: LodgeId;
  name: string;
  picture: PictureId;
  text: string;
  /** What it does, for one rank. */
  gives: string;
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

/** Saves hold the ids, so don't change those. */
export const LODGE: LodgeThing[] = [
  {
    id: 'hands',
    name: 'Steady hands',
    picture: 'taskSpeed',
    text: 'Now and then another you, who has done all this before, gives your elbow a nudge.',
    gives: '+20% task speed, mana, building output and materials of every kind',
    costs: Array.from({ length: 10 }, (_, rank) => 20 * (rank + 1)),
  },
  {
    id: 'road',
    name: 'Short cuts',
    picture: 'trips',
    text: 'A map of the nine valleys, with the good stiles marked and one bull underlined twice.',
    gives: 'Familiars travel twice as fast, and leads come twice as fast',
    costs: [30],
  },
  {
    id: 'shelves',
    name: 'Deep shelves',
    picture: 'storage',
    text: 'They go back a good deal further than the wall does. Mind the step.',
    gives: 'Every store holds three times as much',
    costs: [30],
  },
  {
    id: 'pages',
    name: 'Marked pages',
    picture: 'learning',
    text: 'You’ve turned down the corners for yourself. Arden would be furious.',
    gives: 'Every rewrite gives twice as many folios and footnotes',
    costs: [40],
  },
  {
    id: 'table',
    name: 'A wider table',
    picture: 'processing',
    text: 'There was a leaf folded away underneath it the whole time. It only pinched your fingers once.',
    gives: 'You choose from four gifts at each seal instead of three',
    costs: [40],
  },
  {
    id: 'glyphs',
    name: 'Borrowed glyphs',
    picture: 'magic',
    text: 'They’re your own from last time, and still warm. You needn’t bring them back.',
    gives: 'Every glyph boost is at least rank 3',
    costs: [50],
  },
  {
    id: 'habits',
    name: 'Old habits',
    picture: 'steadiness',
    text: 'Your hands know a few things that nobody has taught you yet.',
    gives:
      'The extra rule of each seal works before you open the seal, such as potions that don’t run down during a ritual',
    costs: [60],
  },
  {
    id: 'helpers',
    name: 'Extra hands',
    picture: 'tools5',
    text: 'You’ve sent yourself down the hill for the afternoon. You’d forgotten how slowly you used to saw.',
    gives:
      'Your second and third tasks run at full speed instead of half, or at 150% if they were at full speed already',
    costs: [60],
  },
  {
    id: 'ways',
    name: 'Both ways',
    picture: 'leads',
    text: 'You know where the left turning goes by now. This time you can look down the right one too.',
    gives: 'When your path splits, you get both ways instead of choosing one',
    costs: [70],
  },
  {
    id: 'lamp',
    name: 'A lamp outside',
    picture: 'candles',
    text: 'It hangs on the far side of the gate, so that you can see what you’re dealing with.',
    gives: '25% more strength against the First Dream, which is outside the tenth circle',
    costs: [100],
  },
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
