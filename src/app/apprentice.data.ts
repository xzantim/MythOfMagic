import type { PictureId } from './pictures.data';

/** The jobs that the apprentice can do. Saves hold the ids, so don't change those. */
export type JobId =
  'buildings' | 'empower' | 'research' | 'craft' | 'improve' | 'enchant' | 'stores';

export interface Job {
  id: JobId;
  name: string;
  picture: PictureId;
  description: string;
  /** What the apprentice has done in this telling: "3 buildings bought". */
  done: (count: number) => string;
}

const counted = (one: string, many: string) => (count: number) =>
  `${count.toLocaleString('en-GB')} ${count === 1 ? one : many}`;

export const JOBS: Job[] = [
  {
    id: 'buildings',
    name: 'Buy buildings',
    picture: 'buildings',
    description: 'Buys buildings on every line, the best ones first',
    done: counted('building bought', 'buildings bought'),
  },
  {
    id: 'empower',
    name: 'Empower buildings',
    picture: 'tower4',
    description: 'Doubles what buildings make as soon as there are enough of them',
    done: counted('time empowered', 'times empowered'),
  },
  {
    id: 'research',
    name: 'Do research',
    picture: 'researchCost',
    description: 'Finishes ranks of research, the lowest ones first',
    done: counted('rank finished', 'ranks finished'),
  },
  {
    id: 'craft',
    name: 'Make items',
    picture: 'staff1',
    description: 'Makes the next item of each kind. A better one goes on by itself, as usual',
    done: counted('item made', 'items made'),
  },
  {
    id: 'improve',
    name: 'Improve items',
    picture: 'itemCost',
    description: 'Improves everything you’re wearing, evenly',
    done: counted('improvement made', 'improvements made'),
  },
  {
    id: 'enchant',
    name: 'Raise enchantments',
    picture: 'enchanting',
    description:
      'Raises the enchantments on everything you’re wearing. You still choose the first one yourself',
    done: counted('level raised', 'levels raised'),
  },
  {
    id: 'stores',
    name: 'Expand stores',
    picture: 'storage',
    description: 'Makes your stores bigger, the smallest one first',
    done: counted('store expanded', 'stores expanded'),
  },
];

/** The share of what the player has that one purchase may cost. */
export const SHARES = [0.1, 0.25, 0.5, 1] as const;
export type Share = (typeof SHARES)[number];
export const FIRST_SHARE: Share = 0.25;

/** The apprentice does something this often, in milliseconds, and at most this much at a time. */
export const TURN_MS = 2_000;
export const MOST_PER_TURN = 25;
