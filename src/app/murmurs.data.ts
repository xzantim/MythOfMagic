import type { FamilyId } from './game.data';

/** What decides which small thing the player can notice now. */
export interface MurmurState {
  /** The kinds of material that the working tools have in hand. */
  working: FamilyId[];
  /** How many chapters are finished, and whether the world is awake yet. */
  chapters: number;
  woken: boolean;
  /** Whether the player has read about ten past three. */
  tenPastThree: boolean;
}

/** From this chapter on, there's something odd about the north. */
const NORTH_CHAPTER = 9;

const inTheNorth = ({ chapters, woken }: MurmurState): boolean =>
  chapters >= NORTH_CHAPTER && !woken;

/** Small things for the log. They change nothing, and nobody explains them. */
export const MURMURS: { text: string; when: (state: MurmurState) => boolean }[] = [
  {
    text: 'The hammer stops when you hold your breath. You try it three times to be sure.',
    when: ({ working }) => working.includes('metals'),
  },
  {
    text: 'Your tea has gone cold again. The spindle is warm.',
    when: ({ working }) => working.includes('plants'),
  },
  {
    text: 'You stop to rest your arm. At the other end of the bench, the plane goes a little faster.',
    when: ({ working }) => working.includes('wood'),
  },
  {
    text: 'You count the lamps on the ridge and get one too many. You count them again, and it’s right.',
    when: inTheNorth,
  },
  {
    text: 'The birds stop. Then they go on, from the middle of the same note.',
    when: inTheNorth,
  },
  {
    text: 'You look up from your work, sure that somebody has asked you a question.',
    when: inTheNorth,
  },
  {
    text: 'At ten past three all your tools stop, for about as long as it takes to breathe in.',
    when: (state) => state.tenPastThree && state.working.length > 0 && !state.woken,
  },
];

/** At least this many seconds of play lie between two of them, and at most twice as many. */
export const MURMUR_WAIT = 15 * 60;

/** Picks one that fits now, but never the last one again. */
export function pickMurmur(state: MurmurState, last: string | null): string | null {
  const fitting = MURMURS.filter(({ text, when }) => text !== last && when(state));
  return fitting[Math.floor(Math.random() * fitting.length)]?.text ?? null;
}
