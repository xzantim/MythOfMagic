import type { DreamId } from './dreams.data';
import type { GuildId } from './guilds.data';
import type { Effects } from './paths.data';
import type { RuinId } from './archaeology.data';

/**
 * After the Waking the player is a god, and can pass the book on to themselves, on the day that they
 * found it. Each time they take another seat in the lodge, until the pantheon is strong enough for the
 * tenth circle. This has nothing to do with the collection book: "a book" here is everything from an
 * empty workshop to the Waking.
 */

/** What the player has finished in the book that they are in now. */
export interface BookProgress {
  woken: boolean;
  dreams: number;
  /** Finished challenges, and tellings in the way of an earlier maker. */
  feats: number;
  ruins: number;
  guilds: number;
}

/** A line of the list that makes a god strong. */
export interface ScoreLine {
  id: keyof BookProgress;
  name: string;
  /** How many count. */
  most: number;
  /** The strength for each. */
  points: number;
}

/**
 * All of it together is 100. The Waking alone gives so much that nine gods are always enough for the
 * tenth circle, and six only just are, with nearly everything finished in each book.
 */
export const SCORE_LINES: ScoreLine[] = [
  { id: 'woken', name: 'The Waking', most: 1, points: 65 },
  { id: 'dreams', name: 'Bad dreams seen off', most: 9, points: 1 },
  { id: 'feats', name: 'Challenges and earlier makers’ tellings', most: 3, points: 2 },
  { id: 'ruins', name: 'Ruins that gave you an artefact', most: 10, points: 1 },
  { id: 'guilds', name: 'Guilds with a finished quest line', most: 5, points: 2 },
];
export const FULL_SCORE = SCORE_LINES.reduce((sum, { most, points }) => sum + most * points, 0);

/** How many of a line count so far. */
export const counted = ({ id, most }: ScoreLine, progress: BookProgress): number =>
  Math.min(most, Number(progress[id]));

/** How strong a god is who finished so much in their book. */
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

/** The seats in the lodge, in the order of the nine circles. Saves hold the ids, so don't change those. */
export const SEAT_IDS = [
  'breath',
  'shadow',
  'names',
  'hearth',
  'weather',
  'bones',
  'doors',
  'sleep',
  'name',
] as const;
export type SeatId = (typeof SEAT_IDS)[number];
/** What the god on each seat looks after: "the god of …". */
export const GOD_OF: Record<SeatId, string> = {
  breath: 'beginnings',
  shadow: 'work',
  names: 'knowledge',
  hearth: 'home',
  weather: 'harvests',
  bones: 'foundations',
  doors: 'roads',
  sleep: 'dreams',
  name: 'prayers',
};

/** How strong the gods must be together before the player can draw the tenth circle. */
export const STRENGTH_NEEDED = 585;
/** From this many gods on, the player can read what the tenth circle needs. */
export const GODS_TO_READ = 3;
/**
 * What each god multiplies the speed of a book by. Their sign on the keepsake adds the rest
 * (keepsake.data.ts), so that a god with a sign makes a book about 1.3 times as fast.
 */
export const BOOST_PER_GOD = 1.23;

/**
 * How many times as much XP the levels need in a book with so many gods in the lodge. The player brings so
 * much along from the first book that the next ones would be over in half the time. By the end the gods
 * are only just quick enough by themselves. The numbers come from pacing.spec.ts, where each book should
 * take about 1.3 times less than the one before it.
 */
const XP_NEEDED = [1, 13, 13, 11, 9, 3, 2, 1, 1, 1];
export const xpNeededWith = (gods: number): number => XP_NEEDED[gods] ?? 1;

/** How many times as many folios and footnotes a rewrite gives with the god of Names. */
export const MARKED_PAGES = 2;
/** How much more every store holds with the god of the Hearth. */
export const DEEP_SHELVES = 3;
/** How much faster trips and leads are with the god of Doors. */
export const SHORT_CUTS = 2;
/** The most that buildings add to the speed of tasks with the god of Bones: 1% for every 10 of them. */
export const STRONG_WALLS = 0.25;
/** How many times as many materials, and as much XP, a skill gives in the weather that suits it. */
export const GOOD_WEATHER = 2;
/** The skills that a kind of weather suits. With the god of Weather, the player picks one. */
export const WEATHER_SKILLS = ['foraging', 'woodcutting', 'mining'] as const;
export type WeatherSkill = (typeof WEATHER_SKILLS)[number];
/** How many gifts each seal has with the god of the Name. */
export const GIFTS_PER_SEAL = 2;
/** What the god of Shadow adds to the speed of every side task, where 1 is the speed of the active one. */
export const EXTRA_HANDS = 0.5;

/** What so many gods multiply together, whoever they are. Digs aren't here, because the player does those. */
export function pantheonEffects(gods: number): Partial<Effects> {
  const boost = BOOST_PER_GOD ** gods;
  return {
    xp: boost,
    taskSpeed: boost,
    gathering: boost,
    refining: boost,
    processing: boost,
    alchemy: boost,
    runecrafting: boost,
    magic: boost,
    herbalism: boost,
    buildings: boost,
    trips: boost,
    leads: boost,
    candles: boost,
  };
}

/** The change that a god brings, for the one that works through these. The others are where the game uses them. */
export const SEAT_EFFECTS: Partial<Record<SeatId, Partial<Effects>>> = {
  doors: { trips: SHORT_CUTS, leads: SHORT_CUTS },
};

/** Books used to be worth 50 to 100 divinity. A god from one of those is as strong as one from now. */
export function strengthFrom(divinity: number): number {
  const [{ points: least }] = SCORE_LINES;
  const share = (divinity - 50) / 50;
  return Math.round(least + (FULL_SCORE - least) * Math.min(1, Math.max(0, share)));
}
