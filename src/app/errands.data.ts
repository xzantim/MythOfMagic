import type { FamilyId } from './game.data';
import { Need, Quest, QuestReward, give } from './quests.data';
import { PEOPLE } from './quest-list.data';

/**
 * Small jobs beside the quests, for goods that the player has left behind. They come one at a time, now
 * and then, and the player hands one in straight from the board. They give less than a quest does, and
 * don't count towards the gifts from the valleys.
 */

/** How many quests the player finishes before the first errand, so that they know how quests work. */
export const QUESTS_BEFORE_ERRANDS = 3;
/** An errand asks for goods this many tiers below the best that the player can make. */
export const ERRAND_TIERS_BELOW = [1, 2] as const;
/** The least and the most minutes that one takes. */
export const ERRAND_MINUTES = [2, 4] as const;
/** The share of a quick quest's reward that one gives. */
export const ERRAND_SHARE = 0.4;
/** The least and the most minutes between the end of one errand and the next. */
export const ERRAND_WAIT = [20, 40] as const;

type ErrandForm = 'raw' | 'second' | 'made';
/** An errand always needs one thing. */
export interface ErrandIdea extends Quest {
  needs: [Extract<Need, { kind: 'give' }>];
}

const errand = (
  id: string,
  who: string,
  title: string,
  family: FamilyId,
  form: ErrandForm,
  reward: Extract<QuestReward, 'mana' | 'xp' | `goods.${string}`>,
): ErrandIdea => ({
  id: `errand.${id}`,
  person: PEOPLE.find((person) => person.id === who)!,
  title,
  reward,
  // How many minutes it takes is decided when it comes.
  needs: [give(family, form, 1) as ErrandIdea['needs'][0]],
});

/** Saves hold the ids, and so does errand-texts.data.ts, so don't change those. */
// prettier-ignore
export const ERRANDS: ErrandIdea[] = [
  errand('geese1', 'geese', 'Nests', 'plants', 'raw', 'mana'),
  errand('fence1', 'fence', 'The gap by the gate', 'wood', 'raw', 'goods.plants'),
  errand('lamps1', 'lamps', 'Lamp number nine', 'metals', 'raw', 'xp'),
  errand('shelves1', 'shelves', 'One more shelf', 'wood', 'made', 'mana'),
  errand('tools1', 'tools', 'A patch for the barn', 'wood', 'second', 'goods.wood'),
  errand('well1', 'well', 'The bucket handle', 'metals', 'made', 'mana'),
  errand('cough1', 'cough', 'A jar for the bag', 'plants', 'second', 'xp'),
  errand('wheel1', 'wheel', 'A wedge', 'wood', 'raw', 'mana'),
  errand('kiln1', 'kiln', 'Something for the glaze', 'metals', 'second', 'goods.metals'),
  errand('kettle1', 'kettle', 'A small hole', 'metals', 'made', 'goods.metals'),
  errand('signpost1', 'signpost', 'Soup for twelve', 'plants', 'raw', 'mana'),
  errand('clock1', 'clock', 'A cloth for the cogs', 'plants', 'made', 'xp'),
  errand('loom1', 'loom', 'Practice cloth', 'plants', 'made', 'mana'),
  errand('moon1', 'moon', 'A cot with a short leg', 'wood', 'made', 'xp'),
  errand('cistern1', 'cistern', 'Form 12, small repairs', 'metals', 'second', 'goods.metals'),
  errand('stars1', 'stars', 'A den', 'wood', 'raw', 'goods.wood'),
  errand('post1', 'post', 'A hole in the bag', 'plants', 'made', 'goods.plants'),
  errand('books1', 'books', 'Book ends', 'metals', 'raw', 'xp'),
];
export const ERRAND_BY_ID = new Map(ERRANDS.map((each) => [each.id, each]));
export const isErrand = ({ id }: Pick<Quest, 'id'>): boolean => ERRAND_BY_ID.has(id);
