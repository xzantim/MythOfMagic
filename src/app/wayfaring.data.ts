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
  | 'garden'
  | 'moonwell'
  | 'stair';

/** What a familiar looks for in a place. */
export type Goal =
  | { kind: 'materials'; family: FamilyId }
  | { kind: 'rares' }
  | { kind: 'candles' }
  | { kind: 'mana' }
  /** Half plants, half mana. */
  | { kind: 'herbsAndMana' }
  | { kind: 'footnotes' }
  /** Lampblack, and what the monsters on the Long Stair can't stand. */
  | { kind: 'scouting' };

/** Somewhere that a familiar can go. */
export interface Place {
  id: PlaceId;
  name: string;
  /** What there is to bring home, for the player. */
  brings: string;
  goal: Goal;
  /** The Wayfaring level that opens it. */
  level: number;
  /** The places with candles and footnotes wait for the first rewrite. */
  needsRewrite?: boolean;
  /** The Long Stair waits until the player has been down there themselves. */
  needsStair?: boolean;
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
      'The gate was locked, so I dug a tunnel underneath. Nobody has picked any fruit here for a hundred years.',
      'There’s an old bench with two names carved into it. I hope they were happy.',
      'The apples at the top are the best ones. I had to wait for the wind to bring them down.',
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
      'This oak fell over before I was born, and it still has green leaves. Some of its roots must be in the ground.',
      'I counted forty-one kinds of beetle under the bark. I’ve eaten one, so now there are forty.',
      'Somebody has measured every branch and written the length on it in chalk. I think they wanted to build a ship.',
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
      'The hills really do whisper. I listened for an hour. They were talking about the weather.',
      'There’s an axe stuck in a tree stump here. It has been there for so long that the wood has grown round it.',
      'There’s a tree here that has sheets of paper instead of leaves. I looked at every one, and they’re all blank. That’s why I’m late.',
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
      'I found eleven kettles in the ditch, all without lids. The lids were in a heap half a mile further on.',
      'The tinker came back for his ladle while I was there. He gave me half of his cheese.',
      'There’s a sign here that says NO RUBBISH. Somebody had thrown it into the ditch with the rest.',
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
      'The water in the quarry is so clear that I didn’t see it, and I walked straight in.',
      'There’s a lamp at the bottom of the lake, and it’s still burning. The miners must have left it behind when the water came.',
      'There’s a very good echo here. I shouted your name, and it came back six times.',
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
      'Four roads meet here, but there are five arms on the signpost. The pedlar says that the fifth one points to Moonwell Pass, and that the road is only there on some nights.',
      'The pedlar offered to buy me for a bag of amber. I said no.',
      'I swapped a button for three gems. The pedlar looked so pleased that I’m worried about that button now.',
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
      'You can buy shadows here, by the yard. I said that I was happy with my own.',
      'One of the traders knew your name. She says that everyone at the market has heard of you.',
      'When it got light, the whole market had disappeared. The only footprints in the field were mine.',
    ],
  },
  {
    id: 'cellar',
    name: 'The wax cellar',
    brings: 'Candles for rituals, even beyond your limit',
    goal: { kind: 'candles' },
    level: 20,
    needsRewrite: true,
    likedBy: ['moth', 'beetle'],
    notes: [
      'The cellar is cold, so the candles don’t melt. I had to borrow a sock.',
      'The candles are sorted by how long they burn. The one at the very end has been lit since before the house was built.',
      'There’s a book here with a list of every candle that was ever borrowed. You still owe them four.',
    ],
  },
  {
    id: 'isle',
    name: 'The candlemaker’s isle',
    brings: 'Candles for rituals, even beyond your limit',
    goal: { kind: 'candles' },
    level: 25,
    needsRewrite: true,
    likedBy: ['bee', 'spider', 'toad'],
    notes: [
      'The candlemaker is very old. She remembers when these hills were an island.',
      'She has a candle for every story that anybody has ever finished telling. Yours is on the shelf, and it isn’t lit yet.',
      'She asked me how you were getting on with the book. I told her that it takes time. She said that it always does.',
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
      'The pond fills itself up overnight, with dew and a little mana. It tickles your nose when you drink it.',
      'There was a heron standing in the water. It was there when I came and it hadn’t moved when I left.',
      'I had a drink from it, and for an hour I could understand what the frogs were saying.',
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
      'You can see stars at the bottom of the well, even at noon. I compared them with your chart, and they aren’t the same as ours.',
      'I dropped a pebble in and waited for the splash. I waited until supper time, and I never heard one.',
      'Somebody once made a wish here and it came true. After that they put a lid on the well, to be safe.',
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
      'There are twelve desks here, with a cushion on each of them. I tried them all, and the ninth is the most comfortable.',
      'The last scribe stopped in the middle of a word. It starts with “marm”. I think that they went to have breakfast.',
      'There’s a list of rules on the wall. Number six says that you mustn’t eat soup while you’re copying.',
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
      'Every book here stops in the middle of a sentence. The librarian says that their authors are still thinking.',
      'I found the first draft of your story. You’re much taller in it.',
      'There’s one gap on the last shelf. I measured it, and your book would fit exactly.',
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
      'There’s a label beside every plant, with its name and what it’s good for. One of them only says “Don’t touch”.',
      'The gardener has taught her moonpetals to open by day. It took her thirty years.',
      'Something with a very long name stung me. I’ve written it down for you, in case the swelling doesn’t go away.',
    ],
  },
  {
    id: 'moonwell',
    name: 'Moonwell Pass',
    brings: 'Plants and mana',
    goal: { kind: 'herbsAndMana' },
    level: 56,
    likedBy: ['moth', 'toad'],
    notes: [
      'So it’s real. There’s snow on both sides, and a well in the middle with the moon in it. I looked up to compare, and there wasn’t a moon in the sky.',
      'I counted three hundred kinds of herbs round the well before it got dark. Eleven of them glow, so I went on counting.',
      'Moonbells grow here with sunflowers all round them. In between there’s a flower that opens a new bell every hour. You could try that in your garden.',
      'Somebody has cut four runes into the edge of the well: plant, metal, plant, plant. When I read them out, all your potions at home lasted longer.',
      'Each herb has a flat stone next to it with the name of a valley on it. I know the names of our nine, and none of them is here.',
      'If you put your ear to the water, you can hear somebody breathing, very slowly and a long way down. I said good night to them.',
    ],
  },
  {
    id: 'stair',
    name: 'The Long Stair',
    brings: 'Lampblack, and news about what waits further down',
    goal: { kind: 'scouting' },
    level: 1,
    needsStair: true,
    likedBy: ['beetle'],
    // The player writes about this place themselves.
    notes: [],
  },
];

/** How many notes there are to collect. */
export const ALL_NOTES = PLACES.reduce((sum, { notes }) => sum + notes.length, 0);
