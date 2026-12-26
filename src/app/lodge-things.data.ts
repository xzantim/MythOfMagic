import { LODGE, LodgeId, LodgeThing } from './divinity.data';

/** Something to buy in the lodge, with what the player reads about it. */
export interface LodgeOffer extends LodgeThing {
  name: string;
  text: string;
  /** What it does, for one rank. */
  gives: string;
}

const WORDS: Record<LodgeId, Omit<LodgeOffer, keyof LodgeThing>> = {
  hands: {
    name: 'Steady hands',
    text: 'Your older self stands beside you while you work, and steadies your hands.',
    gives: '+20% task speed, mana, building output and materials of every kind',
  },
  road: {
    name: 'Short cuts',
    text: 'A map of the nine valleys, with all the quickest ways marked on it.',
    gives: 'Familiars travel twice as fast, and leads come twice as fast',
  },
  shelves: {
    name: 'Deep shelves',
    text: 'Shelves that go back much further than the wall behind them.',
    gives: 'Every store holds three times as much',
  },
  pages: {
    name: 'Marked pages',
    text: 'In every book, you’ve marked the pages that were worth reading.',
    gives: 'Every rewrite gives twice as many folios and footnotes',
  },
  table: {
    name: 'A wider table',
    text: 'A bigger table in the lodge, so there’s room for more parcels from the seals.',
    gives: 'You choose from four gifts at each seal instead of three',
  },
  glyphs: {
    name: 'Borrowed glyphs',
    text: 'Glyphs from your last book, which still work in this one.',
    gives: 'Every glyph boost is at least rank 3',
  },
  habits: {
    name: 'Old habits',
    text: 'Your hands remember the rules that you worked with last time.',
    gives:
      'The extra rule of each seal works before you open the seal, such as potions that don’t run down during a ritual',
  },
  helpers: {
    name: 'Extra hands',
    text: 'One of your older selves comes down the hill every day to share the work.',
    gives:
      'Your second and third tasks run at full speed instead of half, or at 150% if they were at full speed already',
  },
  ways: {
    name: 'Both ways',
    text: 'You’ve been down both paths before, so this time you can follow the two of them together.',
    gives: 'When your path splits, you get both ways instead of choosing one',
  },
  lamps: {
    name: 'The five lamps',
    text: 'Five lamps in the grass outside the ninth circle. They show you what’s out there in the dark, and they give you courage.',
    gives:
      'One lamp on the tenth circle, which you can draw once all five are lit, and 15% more strength against what’s outside it',
  },
  lamp: {
    name: 'A lamp outside',
    text: 'One big lamp on the far side of the gate, so that you can see what you’re fighting.',
    gives:
      '25% more strength against the First Dream, which you can only meet once all five lamps are lit',
  },
};

/** Everything in the lodge. The prices are in divinity.data.ts, and the drawings in lodge-drawings.data.ts. */
export const LODGE_OFFERS: LodgeOffer[] = LODGE.map((thing) => ({ ...thing, ...WORDS[thing.id] }));
