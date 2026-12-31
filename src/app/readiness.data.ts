import { FULL_SCORE } from './divinity.data';
import { EndingId } from './endings.data';
import { LAMPS } from './waking.data';

/** What a full pantheon is worth: nine gods who have finished everything. */
export const MOST_STRENGTH = LAMPS * FULL_SCORE;

/** How ready the player must be for each good ending, in percent. Below the first it's moderate. */
export const READY_FOR_GOOD = 70;
export const READY_FOR_UTOPIAN = 95;

/**
 * How the last ritual ends for a pantheon that is strong enough. One that isn't ends in disaster. The best
 * ending needs the whole research journal as well: see ReadinessService.
 */
export function endingFor(ready: number): EndingId {
  if (ready >= READY_FOR_UTOPIAN) return 'utopian';
  return ready >= READY_FOR_GOOD ? 'good' : 'moderate';
}

/** What the player reads about the endings on the tenth circle, once they have seen them. */
export const ENDING_NAMES: Record<EndingId, string> = {
  disaster: 'The last one awake',
  moderate: 'The night watch',
  good: 'Good company',
  utopian: 'Room for everyone',
};
