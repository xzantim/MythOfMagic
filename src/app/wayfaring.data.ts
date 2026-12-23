import { FamiliarId } from './familiars.data';
import { FamilyId } from './game.data';

export type PlaceId = 'orchard' | 'hills' | 'quarry' | 'market' | 'isle' | 'well' | 'library';

/** What a familiar looks for in a place. */
export type Goal =
  | { kind: 'materials'; family: FamilyId }
  | { kind: 'rares' }
  | { kind: 'candles' }
  | { kind: 'mana' }
  | { kind: 'footnotes' };

/** Somewhere that a familiar can go. */
export interface Place {
  id: PlaceId;
  name: string;
  /** What there is to bring home, for the player. */
  brings: string;
  goal: Goal;
  /** The Wayfaring level that opens it. */
  level: number;
  /** Candles and footnotes are no use before the first rewrite. */
  needsRewrite?: boolean;
  /** These familiars know the way, and bring more. */
  likedBy: FamiliarId[];
  /** Each trip brings one of these back, until the player has them all. */
  notes: string[];
}

export type TripHours = 1 | 4 | 8;
export const TRIP_HOURS: TripHours[] = [1, 4, 8];

export const MAX_WAYFARING = 60;
/** The levels that let one more familiar be on its way at once. */
export const TRIP_LEVELS = [1, 20, 50];
/** Level 2 takes this many seconds of trips, level 3 twice as many, and so on. */
const FIRST_LEVEL_SECONDS = 8 * 60;

/** A trip brings what the player would gather in this share of its time. */
export const TRIP_SHARE = 0.08;
/** Rare materials are all that the night market has, so a trip there finds more of them. */
export const RARE_SHARE = 0.2;
export const MANA_SHARE = 0.15;
export const CANDLES_PER_HOUR = 0.25;
export const FOOTNOTES_PER_HOUR = 1;
/** Each Wayfaring level adds this share to what trips bring, and so does a place that they like. */
export const FINDS_PER_LEVEL = 0.01;
export const LIKED_BONUS = 0.5;
/** A familiar learns on a trip too, but slower than beside the player. */
export const TRIP_LEARNING = 0.5;

/** All the seconds of trips that it takes to reach a level. */
export const tripsForLevel = (level: number): number =>
  (FIRST_LEVEL_SECONDS * level * (level - 1)) / 2;

export function wayfaringLevel(seconds: number): number {
  let level = 1;
  while (level < MAX_WAYFARING && tripsForLevel(level + 1) <= seconds) level++;
  return level;
}

export const PLACES: Place[] = [
  {
    id: 'orchard',
    name: 'The walled orchard',
    brings: 'Plants',
    goal: { kind: 'materials', family: 'plants' },
    level: 1,
    likedBy: ['hedgehog', 'stag'],
    notes: [
      'The gate was locked, so I went under it. Nobody has picked here for a hundred years.',
      'There is a bench with two names cut into it. Somebody has crossed one out, gently.',
      'The trees lean towards you if you hum. I did not stop humming until I was home.',
    ],
  },
  {
    id: 'hills',
    name: 'The whispering hills',
    brings: 'Wood',
    goal: { kind: 'materials', family: 'wood' },
    level: 5,
    likedBy: ['squirrel', 'owl'],
    notes: [
      'The hills do whisper. It is mostly about the weather.',
      'I found an axe stuck in a stump. The stump has grown a door around it.',
      'One tree has pages for leaves. They are blank. I looked at every single one.',
    ],
  },
  {
    id: 'quarry',
    name: 'The drowned quarry',
    brings: 'Metals and stone',
    goal: { kind: 'materials', family: 'metals' },
    level: 10,
    likedBy: ['bat', 'dragon'],
    notes: [
      'The water is so clear that I walked into it.',
      'Somebody left their lamp burning at the bottom. It is still burning.',
      'The echo here answers before you ask. It said to tell you hello.',
    ],
  },
  {
    id: 'market',
    name: 'The night market',
    brings: 'Rare materials',
    goal: { kind: 'rares' },
    level: 15,
    likedBy: ['salamander', 'snake'],
    notes: [
      'They sell shadows by the yard. I said that I was only looking.',
      'A trader knew your name, and would not say how. She gave me a fair price.',
      'Every stall was gone by dawn. The field had no footprints but mine.',
    ],
  },
  {
    id: 'isle',
    name: "The candlemaker's isle",
    brings: 'Candles for rituals, even past what you can hold',
    goal: { kind: 'candles' },
    level: 25,
    needsRewrite: true,
    likedBy: ['bee', 'spider'],
    notes: [
      'The candlemaker is very old. She says that she only sells what she has already burned.',
      'There is a candle here for every story that anybody finished. Yours has not been lit.',
      'She asked how the book is coming along. I said slowly. She said good.',
    ],
  },
  {
    id: 'well',
    name: 'The starlit well',
    brings: 'Mana',
    goal: { kind: 'mana' },
    level: 35,
    likedBy: ['moth'],
    notes: [
      'You can see the stars in it at noon. They are not our stars.',
      'I dropped a pebble in. I am still waiting for the sound.',
      'Somebody wished here once and it worked, so now nobody dares to.',
    ],
  },
  {
    id: 'library',
    name: 'The library of first drafts',
    brings: 'Footnotes for studies',
    goal: { kind: 'footnotes' },
    level: 45,
    needsRewrite: true,
    likedBy: ['cat'],
    notes: [
      'Every book here ends in the middle of a sentence. I slept on several.',
      'I found an early version of you. You were taller, and worse at gardening.',
      'The last shelf has one gap, exactly as wide as your book.',
    ],
  },
];

/** How many notes there are to collect. */
export const ALL_NOTES = PLACES.reduce((sum, { notes }) => sum + notes.length, 0);
