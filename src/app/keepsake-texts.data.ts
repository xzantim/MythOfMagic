import {
  FormId,
  GROOVE_REST,
  HAND_SPEED,
  KEEPSAKE_WICK_SECONDS,
  MarkId,
  POCKET_SPACE,
  COMPASS_SPEED,
} from './keepsake.data';

/** What the player reads about the keepsake. Nothing here may say what the Waking does. */

const percent = (share: number): string => `${Math.round(100 * share)}%`;

export interface Form {
  id: FormId;
  name: string;
  /** With "a" in front, for the log. */
  inText: string;
  text: string;
  /** What it's good at, after the percentage. */
  gives: string;
}

export const FORMS: Form[] = [
  {
    id: 'staff',
    name: 'Staff',
    inText: 'a staff',
    text: 'Long enough to lean on, with a light at the top.',
    gives: 'mana from Magic upgrades, herbs and essence',
  },
  {
    id: 'sickle',
    name: 'Sickle',
    inText: 'a sickle',
    text: 'A curved blade that cuts stems without crushing them.',
    gives: 'materials gathered',
  },
  {
    id: 'hammer',
    name: 'Hammer',
    inText: 'a hammer',
    text: 'It has a heavy head and a handle that doesn’t slip.',
    gives: 'goods from processing, and building output',
  },
  {
    id: 'lantern',
    name: 'Lantern',
    inText: 'a lantern',
    text: 'It lights the workbench from above, so you can see every drop.',
    gives: 'essence, potions and runes',
  },
  {
    id: 'spade',
    name: 'Spade',
    inText: 'a spade',
    text: 'It’s narrow and sharp, for digging between old walls.',
    gives: 'rare finds and luck in digs',
  },
  {
    id: 'pen',
    name: 'Pen',
    inText: 'a pen',
    text: 'You write with the burnt end, and it never needs any ink.',
    gives: 'strength of words on items, and the same off research costs',
  },
];

export interface Mark {
  id: MarkId;
  name: string;
  text: string;
  gives: string;
}

export const MARKS: Mark[] = [
  {
    id: 'perch',
    name: 'Wisp’s perch',
    text: 'A small notch near the top, just wide enough for a wisp to rest on.',
    gives: 'Wandering wisps come twice as often',
  },
  {
    id: 'hand',
    name: 'Another hand',
    text: 'The shape of a second hand, carved below your own grip.',
    gives: `Side tasks are faster, by ${percent(HAND_SPEED)} of the speed of your main task`,
  },
  {
    id: 'corner',
    name: 'Folded corner',
    text: 'A page with one corner folded down, so that you don’t lose your place.',
    gives: 'Each rewrite gives you 1 more folio, or a footnote if you need no more folios',
  },
  {
    id: 'pocket',
    name: 'Deep pocket',
    text: 'A pocket that is much deeper than it is wide.',
    gives: `All your stores hold ${percent(POCKET_SPACE - 1)} more`,
  },
  {
    id: 'wick',
    name: 'Long wick',
    text: 'A candle with a wick as long as the handle. It curls round it three times.',
    gives: `Each candle makes a ritual last ${KEEPSAKE_WICK_SECONDS / 60} minutes longer`,
  },
  {
    id: 'compass',
    name: 'Compass rose',
    text: 'A star with eight points. The longest one points to your workshop, whichever way you turn.',
    gives: `Your familiars’ trips are ${percent(COMPASS_SPEED - 1)} faster`,
  },
  {
    id: 'groove',
    name: 'Rune groove',
    text: 'A groove for your thumb that leads from one rune to the next.',
    gives: `You rest ${percent(1 - GROOVE_REST)} less after each spell`,
  },
  {
    id: 'nest',
    name: 'Warm nest',
    text: 'A nest with three eggs in it. The wood is always warm in that place.',
    gives: 'Eggs are ready to open in half the time',
  },
  {
    id: 'satchel',
    name: 'Packed satchel',
    text: 'A bag with its straps done up, ready to go.',
    gives:
      'You start each telling with 100 of the first cloth, planks and bars, as far as they fit',
  },
];

/** What the player notices about it after each step, starting with the burnt stick. */
export const STEP_NOTES = [
  'This is the stick that you burned on the stove to draw your first circle. When you started the Myth again, everything else that you’d made was gone. The stick was still lying next to the stove. You don’t know why it stayed.',
  'You’ve cut the stick to length and made something useful out of it. One end is still black. You tried to scrape that off, but it’s black all the way through.',
  'You left it in the workshop all winter without a fire. When you picked it up, the handle was warm.',
  'Every plank in the workshop tells you its real name when you ask. You’ve asked the stick as well, and it doesn’t answer.',
  'You’ve looked through the older tellings in your book. None of the eight makers before you had anything that stayed with them.',
  'It has spent a week outside in the rain. The metal hasn’t got a single spot of rust on it, and the wood is as straight as before.',
  'You dropped it down the well, and it sank. The next morning it was lying beside the stove again, and it was dry.',
  'This is the best thing that you’ve ever made. But whenever you hold it, you feel that it isn’t finished yet.',
];
