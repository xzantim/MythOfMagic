import { FLOORS_PER_BOSS, type NoteId, type Trophy } from './delve.data';

/**
 * Lampblack is the soot that the monsters on the Long Stair were drawn with. The player writes with it in the
 * margins of what they already do. What a rank adds is in delve.data.ts, because the whole game needs that.
 */

/** What a cleared floor leaves behind. */
export const LAMPBLACK_BASE = 2;
export const LAMPBLACK_PER_FLOOR = 0.25;
/** The first time, there's this much more of it. */
export const FIRST_LAMPBLACK = 3;
/** Whoever fights by itself on a floor that the player has cleared before is less thorough. */
export const SWEPT_LAMPBLACK = 0.6;
/**
 * The share of all this that is left on a floor that the player has cleared before. Their last ten floors have
 * all of it. Far above those there's hardly anything, or it would pay best to run through the first five all day.
 */
export const leftOn = (floor: number, best: number): number =>
  floor > best - FLOORS_PER_BOSS ? 1 : (floor / best) ** 2;
export const lampblackOn = (floor: number): number => LAMPBLACK_BASE + LAMPBLACK_PER_FLOOR * floor;

/** Every rank makes the next one dearer, whichever note it is for. */
export const FIRST_PRICE = 5;
const PRICE_GROWTH = 1.22;
export const notePrice = (ranks: number): number => Math.ceil(FIRST_PRICE * PRICE_GROWTH ** ranks);

export interface MarginNote {
  id: NoteId;
  name: string;
  /** Where in the game it is written. */
  where: string;
  /** Isaura's own words. */
  text: string;
  /** What it does, with # for the number. */
  gives: string;
  isSeconds?: boolean;
}

export const MARGIN_NOTES: MarginNote[] = [
  {
    id: 'chalk',
    name: 'Darker chalk',
    where: 'In the spell book',
    text: '“Draw the lines darker. A spell works better when it’s easy to read.”',
    gives: '−#% rest time after a spell',
  },
  {
    id: 'wicks',
    name: 'Longer wicks',
    where: 'Beside the rituals',
    text: '“Dip the wicks one more time than you think you need to. Then do it once more.”',
    gives: '+# seconds for each ritual',
    isSeconds: true,
  },
  {
    id: 'star',
    name: 'A tenth star',
    where: 'On the star chart',
    text: '“They left one out, so I’ve added it.”',
    gives: '+#% strength for Mana shaping',
  },
  {
    id: 'labels',
    name: 'Better labels',
    where: 'On the potion shelf',
    text: '“Potions work better if you know which one you’re drinking.”',
    gives: '+#% potion strength',
  },
  {
    id: 'trail',
    name: 'Marked trail',
    where: 'On the map of the valley',
    text: '“There’s a black mark on every tenth tree, so you can’t get lost. The fox worked it out before I’d finished.”',
    gives: '+#% trip speed, and leads come #% faster',
  },
  {
    id: 'trench',
    name: 'Shored-up trench',
    where: 'In the digging notes',
    text: '“Prop up the sides first. I learned that the hard way, and so did the donkey.”',
    gives: '+#% luck in digs',
  },
  {
    id: 'ledger',
    name: 'Tidy ledger',
    where: 'Beside the quests',
    text: '“Write down what you were promised. People are honest, but they forget.”',
    gives: '+#% quest rewards',
  },
  {
    id: 'straw',
    name: 'Straw targets',
    where: 'On the training page',
    text: '“You won’t learn much from hitting the air. Hit something.”',
    gives: '+#% training',
  },
  {
    id: 'skin',
    name: 'Second skin',
    where: 'On the workbench',
    text: '“Wear new things to bed once. After that, they’ll fit.”',
    gives: '+#% to the attributes from your equipment',
  },
  {
    id: 'watch',
    name: 'Night watch',
    where: 'By the window',
    text: '“If you can’t sleep anyway, you may as well keep watch.”',
    gives: '+#% strength against bad dreams, except the first of them',
  },
];

/** What a note does with some ranks, such as "+3% potion strength". */
export function noteText({ gives, isSeconds }: MarginNote, amount: number): string {
  const shown = isSeconds ? Math.round(amount) : Math.round(amount * 1_000) / 10;
  return gives.replaceAll('#', `${shown}`);
}

/** What the trophies add to, and what the player thinks of when they look at them. */
export const TROPHY_TEXTS: Record<number, { gives: string; text: string }> = {
  10: {
    gives: 'materials gathered',
    text: 'You could only carry one link home, and it took both hands. After that, a full basket hardly weighs anything.',
  },
  20: {
    gives: 'attribute training',
    text: 'You blew it once, very softly, indoors. Everybody in the valley stood up straight, and nobody knew why.',
  },
  30: {
    gives: 'enchantment strength',
    text: 'It doesn’t fit any cupboard you know. Hold it near a lock, though, and the lock clicks open. It has the same effect on things you want to enchant.',
  },
  40: {
    gives: 'mana from Magic upgrades',
    text: 'The lady held it up to you, and your face didn’t fit. Now it hangs on your wall, and some evenings you can see a view through it.',
  },
  50: {
    gives: 'runes carved',
    text: 'Isaura wore it down to the size of a fingernail. It still writes, and it presses so hard that you can feel the rune on the other side.',
  },
  60: {
    gives: 'potions brewed',
    text: 'You’ve wiped it off the shelf four times, and it always comes back. Now you keep a bottle under it and use the water in your potions.',
  },
  70: {
    gives: 'goods processed',
    text: 'The knight handed it to you itself. “For trying”, it says on the back, in Isaura’s writing. You’re prouder of it than you expected to be.',
  },
  80: {
    gives: 'chance of rare finds',
    text: 'The tooth clicks when there’s something valuable nearby. Now and then it’s wrong, but it’s always worth a look.',
  },
  90: {
    gives: 'building output',
    text: 'The words “Good Dog” are engraved on it. Since you put it on the shelf, nobody in the valley has left a gate open.',
  },
  100: {
    gives: 'to every attribute',
    text: 'It hangs a little apart from the other trophies. The last words on it are yours.',
  },
};

/** What a trophy does, such as "+3% runes carved". */
export const trophyText = ({ floor }: Trophy, amount: number): string =>
  `+${Math.round(amount * 1_000) / 10}% ${TROPHY_TEXTS[floor].gives}`;
