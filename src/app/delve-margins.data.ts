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
    text: '“If the lines are dark enough, the spell doesn’t have to squint.”',
    gives: '−#% rest after a spell',
  },
  {
    id: 'wicks',
    name: 'Longer wicks',
    where: 'Beside the rituals',
    text: '“Dip them once more than you think. Then once more than that.”',
    gives: '+# seconds for each ritual',
    isSeconds: true,
  },
  {
    id: 'star',
    name: 'A tenth star',
    where: 'On the star chart',
    text: '“They left one out. I’ve put it back in.”',
    gives: '+#% strength for Mana shaping',
  },
  {
    id: 'labels',
    name: 'Better labels',
    where: 'On the potion shelf',
    text: '“It works better if you know which one you’re drinking.”',
    gives: '+#% potion strength',
  },
  {
    id: 'trail',
    name: 'Marked trail',
    where: 'On the map of the valley',
    text: '“A black mark on every tenth tree. The fox learned to read them before I did.”',
    gives: '+#% speed for trips, and leads come #% faster',
  },
  {
    id: 'trench',
    name: 'Shored-up trench',
    where: 'In the digging notes',
    text: '“Prop up the sides first. I’ll say no more about it, and nor will the donkey.”',
    gives: '+#% luck in digs',
  },
  {
    id: 'ledger',
    name: 'Tidy ledger',
    where: 'Beside the quests',
    text: '“Write down what you were promised. People are honest, but they’re also busy.”',
    gives: '+#% larger rewards for quests',
  },
  {
    id: 'straw',
    name: 'Straw targets',
    where: 'On the training page',
    text: '“It’s no use hitting the air. The air doesn’t mind.”',
    gives: '+#% training',
  },
  {
    id: 'skin',
    name: 'Second skin',
    where: 'On the workbench',
    text: '“Sleep in it once. After that it knows you.”',
    gives: '+#% to the attributes that your equipment adds',
  },
  {
    id: 'watch',
    name: 'Night watch',
    where: 'By the window',
    text: '“If you’re up anyway, you may as well be the one who’s looking.”',
    gives: '+#% strength against bad dreams, but not the first of them',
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
    text: 'One link was enough to carry home, and that took both hands. It’s a good thing to have in a basket. You never set the basket down where you’ll have to lift it again.',
  },
  20: {
    gives: 'attribute training',
    text: 'You’ve blown it once, very softly, indoors. Everybody in the valley stood up straight, and nobody could say why.',
  },
  30: {
    gives: 'enchantment strength',
    text: 'It fits nothing. But things that are locked get a little nervous when you walk past with it, and an enchantment is mostly a matter of being let in.',
  },
  40: {
    gives: 'mana from Magic upgrades',
    text: 'The lady held it up to you, and you didn’t fit. You’ve hung it on a nail. Some evenings it has a view in it that isn’t the wall.',
  },
  50: {
    gives: 'runes carved',
    text: 'She wore it down to the length of a fingernail. It still writes, and it presses so hard that you can feel the rune on the other side.',
  },
  60: {
    gives: 'potions brewed',
    text: 'You’ve wiped it off the shelf four times. You’ve stopped now, and put a bottle under it.',
  },
  70: {
    gives: 'goods processed',
    text: 'The knight gave it to you itself. “For trying”, it says on the back, in Isaura’s writing, and you find that you’re prouder of it than you’d like.',
  },
  80: {
    gives: 'chance of rare finds',
    text: 'It clicks when there’s something good nearby. It also clicks when there isn’t, but then it sounds sorry.',
  },
  90: {
    gives: 'building output',
    text: 'There’s a name on it, and it’s “Good Dog”. Since it has been on the shelf, nobody has left a gate open.',
  },
  100: {
    gives: 'to every attribute',
    text: 'It hangs by itself, a little apart from the others. You wrote the end of it.',
  },
};

/** What a trophy does, such as "+3% runes carved". */
export const trophyText = ({ floor }: Trophy, amount: number): string =>
  `+${Math.round(amount * 1_000) / 10}% ${TROPHY_TEXTS[floor].gives}`;
