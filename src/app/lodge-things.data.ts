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
    text: 'Now and then another you, who has done all this before, gives your elbow a nudge.',
    gives: '+20% task speed, mana, building output and materials of every kind',
  },
  road: {
    name: 'Short cuts',
    text: 'A map of the nine valleys, with the good stiles marked and one bull underlined twice.',
    gives: 'Familiars travel twice as fast, and leads come twice as fast',
  },
  shelves: {
    name: 'Deep shelves',
    text: 'They go back a good deal further than the wall does. Mind the step.',
    gives: 'Every store holds three times as much',
  },
  pages: {
    name: 'Marked pages',
    text: 'You’ve turned down the corners for yourself. Arden would be furious.',
    gives: 'Every rewrite gives twice as many folios and footnotes',
  },
  table: {
    name: 'A wider table',
    text: 'There was a leaf folded away underneath it the whole time. It only pinched your fingers once.',
    gives: 'You choose from four gifts at each seal instead of three',
  },
  glyphs: {
    name: 'Borrowed glyphs',
    text: 'They’re your own from last time, and still warm. You needn’t bring them back.',
    gives: 'Every glyph boost is at least rank 3',
  },
  habits: {
    name: 'Old habits',
    text: 'Your hands know a few things that nobody has taught you yet.',
    gives:
      'The extra rule of each seal works before you open the seal, such as potions that don’t run down during a ritual',
  },
  helpers: {
    name: 'Extra hands',
    text: 'You’ve sent yourself down the hill for the afternoon. You’d forgotten how slowly you used to saw.',
    gives:
      'Your second and third tasks run at full speed instead of half, or at 150% if they were at full speed already',
  },
  ways: {
    name: 'Both ways',
    text: 'You know where the left turning goes by now. This time you can look down the right one too.',
    gives: 'When your path splits, you get both ways instead of choosing one',
  },
  lamps: {
    name: 'The five lamps',
    text: 'They’re on the fence outside the ninth circle, and somebody has to go round with a taper. Take a flask, because it’s cold up there.',
    gives:
      'One lamp on the tenth circle, which you can draw once all five are lit, and 15% more strength against what’s outside it',
  },
  lamp: {
    name: 'A lamp outside',
    text: 'It hangs on the far side of the gate, so that you can see what you’re dealing with.',
    gives:
      '25% more strength against the First Dream, which you can only meet once all five lamps are lit',
  },
};

/** Everything in the lodge. The prices are in divinity.data.ts, and the drawings in lodge-drawings.data.ts. */
export const LODGE_OFFERS: LodgeOffer[] = LODGE.map((thing) => ({ ...thing, ...WORDS[thing.id] }));
