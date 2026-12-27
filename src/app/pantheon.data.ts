import { SeatId } from './divinity.data';

/** A seat in the lodge, with what the player reads about the god who takes it. */
export interface Seat {
  id: SeatId;
  /** The name of the seat, after one of the nine circles. */
  name: string;
  /** What the god looks after: "god of …". */
  of: string;
  text: string;
  /** What is different from the next book on. */
  gives: string;
}

/**
 * The nine seats, in the order of the circles. This loads with the lodge. What they change is in
 * divinity.data.ts, and the emblems are in lodge-drawings.data.ts.
 */
export const SEATS: Seat[] = [
  {
    id: 'breath',
    name: 'Breath',
    of: 'beginnings',
    text: 'Remembers how everything was done last time, so that nobody has to work it out again.',
    gives:
      'The extra rule of each seal works before you open the seal, such as potions that don’t run down during a ritual',
  },
  {
    id: 'shadow',
    name: 'Shadow',
    of: 'work',
    text: 'Comes down the hill every day to share the work with you.',
    gives:
      'Your second and third tasks run at full speed instead of half, or at 150% if they were at full speed already',
  },
  {
    id: 'names',
    name: 'Names',
    of: 'knowledge',
    text: 'Knows what everything is called, and writes it in the margins of your book.',
    gives:
      'You can add a fourth rune to each word on your items, under Write on the Crafting tab. Every rewrite gives twice as many folios and footnotes',
  },
  {
    id: 'hearth',
    name: 'Hearth',
    of: 'home',
    text: 'Looks after the fire and the shelves while nobody is at home.',
    gives:
      'Work goes on at full speed while the game is closed, instead of at 70%, and every store holds three times as much',
  },
  {
    id: 'weather',
    name: 'Weather',
    of: 'harvests',
    text: 'Sends rain when the fields need it, and sunshine when it’s time to pick.',
    gives:
      'You choose the weather on the Gather tab. The gathering skill that it suits gives twice as many materials and twice the XP',
  },
  {
    id: 'bones',
    name: 'Bones',
    of: 'foundations',
    text: 'Holds up the hills, and keeps what has been built on them from falling down.',
    gives:
      'Your buildings and stores stay when you rewrite the myth, and every 10 buildings make your tasks 1% faster, up to 25%',
  },
  {
    id: 'doors',
    name: 'Doors',
    of: 'roads',
    text: 'Knows the quickest way to every place in the nine valleys.',
    gives:
      'When your path splits, you get both ways instead of choosing one. Familiars travel twice as fast, and leads come twice as fast',
  },
  {
    id: 'sleep',
    name: 'Sleep',
    of: 'dreams',
    text: 'Watches over everybody who is asleep, and keeps the candles burning.',
    gives: 'One candle is enough for two different rituals',
  },
  {
    id: 'name',
    name: 'the Name',
    of: 'prayers',
    text: 'Hears everyone who asks for help, wherever they are.',
    gives: 'Each seal has two gifts for you instead of one, and you choose from four',
  },
];
export const seatOf = (id: SeatId): Seat => SEATS.find((seat) => seat.id === id)!;

/** What a god is called, also if the player hasn't given them a name. */
export const godName = (name: string, seat: SeatId): string =>
  name || `The god of ${seatOf(seat).of}`;
