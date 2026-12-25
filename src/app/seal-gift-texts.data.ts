import {
  CHALK_REST,
  CLAMP_SPEED,
  LAMP_SPEED,
  LEVELS_PER_CANDLE,
  SIGNPOST_XP,
  SPEED_PER_DREAM,
  SealGiftId,
  XP_PER_TITLE,
} from './seal-gifts.data';

/** What the player reads about a gift from a seal. The numbers are in seal-gifts.data.ts, and the drawings in seal-gift-drawings.data.ts. */
export interface SealGift {
  id: SealGiftId;
  name: string;
  text: string;
  gives: string;
}

const percent = (share: number): string => `${Math.round(100 * share)}%`;

/** All of them are from another you, who has wrapped each one in an old page. */
export const SEAL_GIFTS: SealGift[] = [
  {
    id: 'candleEnds',
    name: 'Candle ends',
    text: 'Somebody has been saving them in a biscuit tin. You know exactly who.',
    gives: `Every ${LEVELS_PER_CANDLE} new skill levels give you a candle`,
  },
  {
    id: 'nightLamp',
    name: 'A lamp for the window',
    text: 'Leave it burning when you go out. When you get home, there’s always a bit more done than you remember.',
    gives: `Your tasks run ${percent(LAMP_SPEED - 1)} faster while you’re away`,
  },
  {
    id: 'cellar',
    name: 'A spare key',
    text: 'It fits a door behind the flour sacks. There’s another cellar down there, and somebody has swept it.',
    gives: 'Every level you build for a store gives you two more for free',
  },
  {
    id: 'wispPairs',
    name: 'A saucer of milk',
    text: 'Wisps don’t drink milk. They like to be asked, though, and they bring their friends.',
    gives: 'Wandering wisps come three at a time',
  },
  {
    id: 'stoppers',
    name: 'Tight stoppers',
    text: 'You held a bottle upside down over the good rug, to make sure. Not a drop.',
    gives: 'Your potions don’t run down while you’re away',
  },
  {
    id: 'wicks',
    name: 'Plaited wicks',
    text: 'When you light one, the others sit up straight, like a class when the teacher walks in.',
    gives: 'Each ritual you perform makes every other ritual that’s on last 5 minutes longer',
  },
  {
    id: 'clamp',
    name: 'A third hand',
    text: 'It’s only a wooden clamp, but it has never dropped anything. You can’t say that of the other two.',
    gives: `Your tasks run ${percent(CLAMP_SPEED - 1)} faster and never fail, apart from refining`,
  },
  {
    id: 'patience',
    name: 'A patient note',
    text: '“You were terrible at this last time too,” it says. “Keep going. It gets better on Thursday.”',
    gives: 'Your lowest skill gains 50% more XP',
  },
  {
    id: 'callingCards',
    name: 'Calling cards',
    text: 'There’s a whole box of them, with all your titles on the front in very small letters.',
    gives: `+${percent(XP_PER_TITLE)} skill XP for each title you have`,
  },
  {
    id: 'dreamcatcher',
    name: 'A dreamcatcher',
    text: 'It hangs over the door and shakes a little when there’s something in it. Empty it outside.',
    gives: `+${percent(SPEED_PER_DREAM)} task speed for each bad dream you see off in this book`,
  },
  {
    id: 'oldStones',
    name: 'A nose for old stones',
    text: 'Your familiars were always finding things on the way. They thought you weren’t interested.',
    gives: 'Every trip of an hour or longer also finds a lead or a scrap of map',
  },
  {
    id: 'treats',
    name: 'A bag of treats',
    text: 'They’re small and hard, and they smell of fish. You’ve never had such good company.',
    gives: 'The familiars you take along help three times as much',
  },
  {
    id: 'blottingPaper',
    name: 'Blotting paper',
    text: 'Press it on a word while the ink is wet, and you have the same word again, back to front.',
    gives: 'The same word works on one more of your items',
  },
  {
    id: 'pencil',
    name: 'A sharp pencil',
    text: 'You’ve marked where to cut. It’s a hair to the left of where you’d have put it.',
    gives: 'Every item you make is at least superb',
  },
  {
    id: 'oldFavour',
    name: 'An old favour',
    text: 'Somebody owed you one. You can’t think what you did for them, but it must have been good.',
    gives: 'Once you own enough of an upgrade or a building, empowering it is free',
  },
  {
    id: 'gloves',
    name: 'Matching gloves',
    text: 'A left one and a right one. In your experience that’s rarer than amber.',
    gives: 'When two or more of your tasks train the same skill, those tasks run 25% faster',
  },
  {
    id: 'tea',
    name: 'A flask of tea',
    text: 'It stays hot for as long as you keep moving.',
    gives: 'Momentum counts three times as much: 6% for each different thing you do, up to 30%',
  },
  {
    id: 'openDoor',
    name: 'An open door',
    text: 'Word gets round when you help people. The wisps heard it from the bees.',
    gives: 'Every quest you finish brings you a wandering wisp, if there’s room for one',
  },
  {
    id: 'signpost',
    name: 'A signpost',
    text: 'You must have carried it all the way from the crossroads. There’s still mud on the end.',
    gives: `Your path splits at the start of a telling, and once you’ve chosen a way, your skills gain ${percent(SIGNPOST_XP - 1)} more XP`,
  },
  {
    id: 'magpie',
    name: 'A magpie’s address',
    text: 'Knock twice, it says, and bring something shiny of your own.',
    gives: 'When a task finds something rare, you get five of it instead of one',
  },
  {
    id: 'chalk',
    name: 'Chalk on your cuff',
    text: 'It’s your next spell, written on your own sleeve, in case you forget. You always forget.',
    gives: `You can cast a spell every ${30 * CHALK_REST} minutes instead of every 30`,
  },
];
