import type { FamiliarId } from './familiars.data';
import { Effects } from './paths.data';
import type { Place } from './wayfaring.data';

/** A familiar in a colour that almost none of them have. */
export interface RareColour {
  familiar: FamiliarId;
  name: string;
  tint: string;
  /** What it changes, wherever the familiar is. A price goes down, so that is less than 1. */
  effects: Partial<Effects>;
  rewardText: string;
}

const rare = (
  familiar: FamiliarId,
  name: string,
  tint: string,
  effect: keyof Effects,
  factor: number,
  rewardText: string,
): RareColour => ({ familiar, name, tint, effects: { [effect]: factor }, rewardText });

/** One for every familiar. Each gives a little of what that familiar is best at, permanently. */
export const RARE_COLOURS: RareColour[] = [
  rare('hedgehog', 'Silver hedgehog', '#ccd6e6', 'gathering', 1.02, '+2% materials gathered'),
  rare('squirrel', 'Snow squirrel', '#eef3fb', 'processing', 1.02, '+2% goods processed'),
  rare('bat', 'Sunset bat', '#f2876a', 'rareFinds', 1.02, '+2% chance of rare finds'),
  rare('salamander', 'Blue salamander', '#4da6ff', 'refining', 1.02, '+2% essence refined'),
  rare('spider', 'Golden spider', '#ecc44a', 'itemCost', 0.98, '−2% item costs'),
  rare('moth', 'Midnight moth', '#6272d6', 'magic', 1.02, '+2% mana from Magic upgrades'),
  rare('cat', 'Red ink cat', '#d6485c', 'equipment', 1.01, '+1% equipment strength'),
  rare('stag', 'Golden stag', '#f2c65e', 'xp', 1.01, '+1% skill XP'),
  rare('owl', 'Snowy owl', '#f3f6fa', 'researchCost', 0.98, '−2% research costs'),
  rare('dragon', 'Ruby dragon', '#e4475c', 'buildings', 1.02, '+2% building output'),
  rare('snake', 'Amethyst snake', '#b683ec', 'enchanting', 1.01, '+1% enchantment strength'),
  rare('bee', 'Copper bee', '#e07f4e', 'taskSpeed', 1.01, '+1% task speed'),
  rare('toad', 'Blue toad', '#4f92e6', 'alchemy', 1.02, '+2% potions brewed'),
  rare('badger', 'Honey badger', '#e8ab3f', 'runecrafting', 1.02, '+2% runes carved'),
  rare('beetle', 'Rose beetle', '#ef7fa6', 'digLuck', 1.02, '+2% luck in digs'),
];
export const RARE_COLOUR_OF = new Map(RARE_COLOURS.map((each) => [each.familiar, each]));

/** How many eggs fit in the nest, and how long each takes to hatch, in seconds. */
export const NEST_SIZE = 3;
export const HATCH_SECONDS = 4 * 3_600;

/** A trip of this many hours finds an egg about two times in three, with room in the nest. */
const EGG_HOURS = 8;
export const eggChance = (hours: number): number => 1 - Math.exp(-hours / EGG_HOURS);

/** How likely a rare colour is. After a run of eggs without one, the last of these is certain. */
export const RARE_CHANCE = 1 / 8;
export const SURE_RARE = 15;
/** How often an egg holds a familiar that likes the place it comes from. */
export const LOCAL_SHARE = 0.75;
/** What a familiar learns from a young one, in seconds of travelling. */
export const YOUNG_LEARNING = 45 * 60;

/** The familiar in an egg, out of the ones that it could be. `roll` and `pick` are from 0 to 1. */
export function pickFamiliar(
  options: FamiliarId[],
  { likedBy }: Pick<Place, 'likedBy'>,
  roll: number,
  pick: number,
): FamiliarId | null {
  const local = options.filter((id) => likedBy.includes(id));
  const from = local.length > 0 && roll < LOCAL_SHARE ? local : options;
  return from[Math.floor(pick * from.length)] ?? null;
}
