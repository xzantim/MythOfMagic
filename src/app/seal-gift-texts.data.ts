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
    text: 'A biscuit tin full of candle ends. Somebody has saved them up for you.',
    gives: `Every ${LEVELS_PER_CANDLE} new skill levels give you a candle`,
  },
  {
    id: 'nightLamp',
    name: 'A lamp for the window',
    text: 'Put it in the workshop window when you go out, and the work goes on faster without you.',
    gives: `Your tasks run ${percent(LAMP_SPEED - 1)} faster while you’re away`,
  },
  {
    id: 'cellar',
    name: 'A spare key',
    text: 'It opens a hidden door in the cellar. There’s a second cellar behind it, dry and clean.',
    gives: 'Every level you build for a store gives you two more for free',
  },
  {
    id: 'wispPairs',
    name: 'A saucer of milk',
    text: 'Leave it on the doorstep at night. Wisps can’t drink, but they know when they’re welcome.',
    gives: 'Wandering wisps come three at a time',
  },
  {
    id: 'stoppers',
    name: 'Tight stoppers',
    text: 'Corks that fit so well that not a drop gets out, even with the bottle upside down.',
    gives: 'Your potions don’t run down while you’re away',
  },
  {
    id: 'wicks',
    name: 'Plaited wicks',
    text: 'Each wick is plaited from the threads of the others, so when one candle burns, all of them burn more slowly.',
    gives: 'Each ritual you perform makes every other ritual that’s on last 5 minutes longer',
  },
  {
    id: 'clamp',
    name: 'A third hand',
    text: 'A wooden clamp that never slips. It holds your work still while you use both hands.',
    gives: `Your tasks run ${percent(CLAMP_SPEED - 1)} faster and never fail, apart from refining`,
  },
  {
    id: 'patience',
    name: 'A patient note',
    text: 'A note in your own handwriting. “You were bad at this last time too,” it says. “Keep practising. It gets easier.”',
    gives: 'Your lowest skill gains 50% more XP',
  },
  {
    id: 'callingCards',
    name: 'Calling cards',
    text: 'A box of cards with your name and all your titles on them. People take you more seriously now.',
    gives: `+${percent(XP_PER_TITLE)} skill XP for each title you have`,
  },
  {
    id: 'dreamcatcher',
    name: 'A dreamcatcher',
    text: 'A net of fine thread to hang over the door. Every bad dream you see off leaves some of its strength in it.',
    gives: `+${percent(SPEED_PER_DREAM)} task speed for each bad dream you see off in this book`,
  },
  {
    id: 'oldStones',
    name: 'A nose for old stones',
    text: 'Your familiars often noticed old ruins on their trips. Now they know that you’d like to hear about them.',
    gives: 'Every trip of an hour or longer also finds a lead or a scrap of map',
  },
  {
    id: 'treats',
    name: 'A bag of treats',
    text: 'Small, hard biscuits that smell of fish. Your familiars will do anything for them.',
    gives: 'The familiars you take along help three times as much',
  },
  {
    id: 'blottingPaper',
    name: 'Blotting paper',
    text: 'Press it on a word while the ink is wet, and you have a second copy of the same word.',
    gives: 'The same word works on one more of your items',
  },
  {
    id: 'pencil',
    name: 'A sharp pencil',
    text: 'With a pencil this sharp, you can mark exactly where to cut.',
    gives: 'Every item you make is at least superb',
  },
  {
    id: 'oldFavour',
    name: 'An old favour',
    text: 'You once helped a master builder, and they promised to do you a favour in return.',
    gives: 'Once you own enough of an upgrade or a building, empowering it is free',
  },
  {
    id: 'gloves',
    name: 'Matching gloves',
    text: 'A pair of good leather gloves. Once your hands know a kind of work, they do more of it at the same time.',
    gives: 'When two or more of your tasks train the same skill, those tasks run 25% faster',
  },
  {
    id: 'tea',
    name: 'A flask of tea',
    text: 'It never goes cold, and a mouthful of it keeps you going when you change from one job to the next.',
    gives: 'Momentum counts three times as much: 6% for each different thing you do, up to 30%',
  },
  {
    id: 'openDoor',
    name: 'An open door',
    text: 'The wisps have noticed how you help people, and they come to see you when you’ve done it.',
    gives: 'Every quest you finish brings you a wandering wisp, if there’s room for one',
  },
  {
    id: 'signpost',
    name: 'A signpost',
    text: 'A signpost from the buried crossroads. It always points the way that you ought to take.',
    gives: `Your path splits at the start of a telling, and once you’ve chosen a way, your skills gain ${percent(SIGNPOST_XP - 1)} more XP`,
  },
  {
    id: 'magpie',
    name: 'A magpie’s address',
    text: 'The address of a magpie who collects shiny things, and will share them with you.',
    gives: 'When a task finds something rare, you get five of it instead of one',
  },
  {
    id: 'chalk',
    name: 'Chalk on your cuff',
    text: 'You’ve written the runes of your next spell on your sleeve, so you don’t have to look them up.',
    gives: `You can cast a spell every ${30 * CHALK_REST} minutes instead of every 30`,
  },
];
