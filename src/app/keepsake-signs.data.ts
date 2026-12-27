import { SEAT_IDS, SeatId } from './divinity.data';
import { SIGN_AWAY_SECONDS, SIGN_BOOST, SIGN_EFFECTS, SIGN_MOMENTUM } from './keepsake.data';
import { MOMENTUM_SECONDS } from './momentum.service';

/**
 * What the player reads about the signs of the gods on their keepsake. It gives away what the Waking
 * does, so only show it after that.
 */

const percent = (share: number): string => `${Math.round(1_000 * Math.abs(share)) / 10}%`;
const more = (id: SeatId): string => percent(Object.values(SIGN_EFFECTS[id]!)[0] - 1);

/** What every sign gives, on top of its own power. */
export const EACH_SIGN = `${percent(SIGN_BOOST - 1)} speed, XP and everything you make`;

export interface Sign {
  id: SeatId;
  name: string;
  /** What it looks like, which is the same as the emblem of the seat. */
  text: string;
  /** The power of this sign alone. */
  gives: string;
}

/** In the order of the seats. */
export const SIGNS: Sign[] = [
  {
    id: 'breath',
    name: 'Sign of Breath',
    text: 'A breath of wind, cut in three thin lines.',
    gives: 'You start each telling with as much mana as you can hold',
  },
  {
    id: 'shadow',
    name: 'Sign of Shadow',
    text: 'Somebody, with their shadow standing next to them.',
    gives: `Everything you do counts for momentum for ${(SIGN_MOMENTUM * MOMENTUM_SECONDS) / 60} minutes instead of ${MOMENTUM_SECONDS / 60}`,
  },
  {
    id: 'names',
    name: 'Sign of Names',
    text: 'An open book, with one word in it.',
    gives: `Words on your items are ${more('names')} stronger, and research costs ${more('names')} less`,
  },
  {
    id: 'hearth',
    name: 'Sign of the Hearth',
    text: 'A small fire. It feels warm when you touch it.',
    gives: `Work goes on for up to ${SIGN_AWAY_SECONDS / 3_600} hours while the game is closed, instead of 12`,
  },
  {
    id: 'weather',
    name: 'Sign of Weather',
    text: 'A cloud with the sun behind it and rain below.',
    gives: `Rare finds are ${more('weather')} more likely`,
  },
  {
    id: 'bones',
    name: 'Sign of Bones',
    text: 'Two standing stones, with a third one on top.',
    gives: `Items cost ${more('bones')} less to make and improve`,
  },
  {
    id: 'doors',
    name: 'Sign of Doors',
    text: 'A door that stands open, with light behind it.',
    gives: `You have ${more('doors')} more luck in digs`,
  },
  {
    id: 'sleep',
    name: 'Sign of Sleep',
    text: 'The moon, with two stars.',
    gives: `Candles come ${more('sleep')} faster`,
  },
  {
    id: 'name',
    name: 'Sign of the Name',
    text: 'A burning candle, like one that somebody leaves in the window for you.',
    gives: `Familiars that travel along with you learn ${more('name')} faster`,
  },
];
export const signOf = (id: SeatId): Sign => SIGNS.find((sign) => sign.id === id)!;

/** What the player notices about the keepsake once it's awake, with so many signs on it. */
export function awakeNote(signs: number): string {
  if (signs === 0) {
    return 'On the night of the Waking, it woke up together with you. It’s divine now, just as you are. It began as a stick that you burned on the stove, and you made all the rest yourself.';
  }
  if (signs < SEAT_IDS.length) {
    return 'It goes into the crate with the book each time, so that you find them both on the first day. Every god who sits in the lodge was you once, and has held it. That’s why they each put a sign on it.';
  }
  return 'All nine gods have their sign on it, and there’s no room for another. Nine of you have worked on it, each in their own book. Even so, one end is still black, just as it was on the first day.';
}
