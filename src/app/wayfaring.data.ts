import { FamiliarId } from './familiars.data';
import { FamilyId } from './game.data';

export type PlaceId =
  | 'orchard'
  | 'oak'
  | 'hills'
  | 'ditch'
  | 'quarry'
  | 'crossroads'
  | 'market'
  | 'cellar'
  | 'isle'
  | 'pond'
  | 'well'
  | 'scriptorium'
  | 'library'
  | 'garden';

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

/** How long a trip can be. */
export const TRIP_HOURS = [0.5, 1, 2, 4, 8];

export function describeHours(hours: number): string {
  if (hours < 1) return 'half an hour';
  return hours === 1 ? 'an hour' : `${hours} hours`;
}

export const MAX_WAYFARING = 60;
/** The levels that let one more familiar be on its way at once. */
export const TRIP_LEVELS = [1, 20, 50];
/** Level 2 takes this many seconds of trips, level 3 twice as many, and so on. */
export const FIRST_LEVEL_SECONDS = 648;
/** The same, in saves from before there were 14 places. Trips brought more for each hour then. */
export const OLD_FIRST_LEVEL_SECONDS = 480;

/** A trip brings what the player would gather in this share of its time. */
export const TRIP_SHARE = 0.06;
/** Rare materials are all that the night market has, so a trip there finds more of them. */
export const RARE_SHARE = 0.15;
export const MANA_SHARE = 0.112;
export const CANDLES_PER_HOUR = 0.19;
export const FOOTNOTES_PER_HOUR = 0.75;
/** Each Wayfaring level adds this share to what trips bring, and so does a place that they like. */
export const FINDS_PER_LEVEL = 0.01;
export const LIKED_BONUS = 0.5;
/** A familiar learns on a trip too, but slower than beside the player. */
export const TRIP_LEARNING = 0.375;

/**
 * A trip of this many hours finds a lead about two times in three. A longer one does so more
 * often, but never for certain.
 */
const LEAD_HOURS = 5;
export const leadChance = (hours: number): number => 1 - Math.exp(-hours / LEAD_HOURS);
/** How often it is a scrap of map instead, while there is a hidden ruin to find. */
export const SCRAP_SHARE = 0.5;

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
      'The gate was locked, so I went underneath. Nobody has picked here in a hundred years. The wasps are furious about me.',
      'There’s a bench with two names cut into it. One of them has been crossed out, very neatly.',
      'The trees lean in if you talk to them. I told them about you. They think you work too hard.',
    ],
  },
  {
    id: 'oak',
    name: 'The fallen oak',
    brings: 'Wood',
    goal: { kind: 'materials', family: 'wood' },
    level: 3,
    likedBy: ['hedgehog', 'bat'],
    notes: [
      'It came down before I was born and it’s still in leaf. Nobody has told it. I didn’t like to.',
      'I counted forty-one kinds of beetle under the bark. Forty now. I was hungry.',
      'Somebody has measured every branch and chalked the length on it. At the very top they’ve chalked “why”.',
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
      'The hills do whisper. It’s mostly about the weather.',
      'I found an axe stuck in a stump. The stump has grown a little door round it, and I think it means to keep it.',
      'One tree has pages instead of leaves. They’re all blank. I checked every one, which is why I’m late.',
    ],
  },
  {
    id: 'ditch',
    name: 'The tinker’s ditch',
    brings: 'Metals and stone',
    goal: { kind: 'materials', family: 'metals' },
    level: 8,
    likedBy: ['salamander', 'spider'],
    notes: [
      'Eleven kettles and no lids. Half a mile on, there was a heap of lids.',
      'The tinker came back for his ladle while I was in there. We agreed we hadn’t seen each other.',
      'There’s a sign that says NO TIPPING. It’s solid silver. Somebody had thrown it away.',
    ],
  },
  {
    id: 'quarry',
    name: 'The drowned quarry',
    brings: 'Metals and stone',
    goal: { kind: 'materials', family: 'metals' },
    level: 10,
    likedBy: ['bat', 'dragon', 'badger'],
    notes: [
      'The water’s so clear I walked straight into it.',
      'There’s a lamp at the bottom, and it’s still lit. I waved. It seemed only polite.',
      'The echo answers before you ask. It says yes, by the way, and to bring a coat.',
    ],
  },
  {
    id: 'crossroads',
    name: 'The pedlar’s crossroads',
    brings: 'Rare materials',
    goal: { kind: 'rares' },
    level: 12,
    likedBy: ['cat', 'squirrel'],
    notes: [
      'The signpost has five arms, but there are only four roads. The pedlar says most of the trade comes up the fifth.',
      'He weighed me against a bag of amber and told me I was a bargain.',
      'I swapped a button for three gems. He looked so pleased, I’ve been worrying about that button ever since.',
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
      'They sell shadows by the yard. I said I was only looking.',
      'One of the traders knew your name and wouldn’t say how. She did give me a fair price.',
      'By dawn every stall had gone. The only footprints in the field were mine.',
    ],
  },
  {
    id: 'cellar',
    name: 'The wax cellar',
    brings: 'Candles for rituals, even past what you can hold',
    goal: { kind: 'candles' },
    level: 20,
    needsRewrite: true,
    likedBy: ['moth'],
    notes: [
      'It’s kept cold so that nothing melts. I wore a sock.',
      'The candles are shelved by how long they’ll burn. Somebody has filed one under “we’ll see”.',
      'There’s a ledger of every candle ever lent out. You owe them four.',
    ],
  },
  {
    id: 'isle',
    name: 'The candlemaker’s isle',
    brings: 'Candles for rituals, even past what you can hold',
    goal: { kind: 'candles' },
    level: 25,
    needsRewrite: true,
    likedBy: ['bee', 'spider', 'toad'],
    notes: [
      'The candlemaker is very old. She says she only sells the ones she has already burned. I was home before I thought to ask how.',
      'She keeps a candle for every story that anybody has finished. Yours is on the shelf, and nobody has lit it yet.',
      'She wanted to know how the book was coming along. I said slowly. She said good.',
    ],
  },
  {
    id: 'pond',
    name: 'The dew pond',
    brings: 'Mana',
    goal: { kind: 'mana' },
    level: 30,
    likedBy: ['snake', 'stag'],
    notes: [
      'It fills itself overnight, and nobody’s sure what with. It fizzes a bit.',
      'A heron has been standing in it since Tuesday. It says that it’s reading.',
      'I had a drink. For about an hour I could tell what the grass was thinking. It was thinking about grass.',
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
      'You can see stars in it at noon. I checked them against your chart, and they aren’t ours.',
      'I dropped a pebble in and waited for the splash. I’m home now, and I’m still listening.',
      'Someone made a wish here once and got it. They’ve kept the lid on ever since.',
    ],
  },
  {
    id: 'scriptorium',
    name: 'The empty scriptorium',
    brings: 'Footnotes for studies',
    goal: { kind: 'footnotes' },
    level: 40,
    needsRewrite: true,
    likedBy: ['owl'],
    notes: [
      'There are twelve desks with a cushion on each. I tried them all. The ninth is the best.',
      'The last scribe left halfway through a word. It starts with “marm”. I haven’t slept.',
      'There’s a list on the wall of things not to do to the manuscripts. Number six is about soup.',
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
      'None of the books here get past the middle of a sentence. I slept on several. They’re quite comfortable.',
      'I found an early version of you. You were taller, and worse at gardening.',
      'There’s one gap on the last shelf. I measured it, and it’s exactly as wide as your book.',
    ],
  },
  {
    id: 'garden',
    name: 'The physic garden',
    brings: 'Plants',
    goal: { kind: 'materials', family: 'plants' },
    level: 52,
    likedBy: ['bee', 'dragon'],
    notes: [
      'Every bed has a label with the plant’s name and what it’s good for. One of them just says “Don’t”.',
      'The gardener grows moonpetals in full sun, to prove a point. The moonpetals aren’t speaking to her.',
      'I was stung by something with a very long name. I’ve written it on the back for you.',
    ],
  },
];

/** How many notes there are to collect. */
export const ALL_NOTES = PLACES.reduce((sum, { notes }) => sum + notes.length, 0);
