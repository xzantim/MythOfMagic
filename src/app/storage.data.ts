import { FAMILIES, FamilyId, RESOURCES, Resource, ResourceId, rawId } from './game.data';
import { MaterialId } from './mastery.data';

export type StoreId = 'mana' | FamilyId | 'rare';

/** Where the player keeps one kind of resource. Making it bigger raises the most that it can hold. */
export interface Store {
  id: StoreId;
  name: string;
  /** What it holds, for "Holds 1,000 mana". */
  holds: string;
  /** The most of each resource that fits before the player has made it bigger. */
  firstSpace: number;
  /** Each level multiplies the space by this. */
  growth: number;
  /**
   * The next level costs this share of what the store holds without any bonuses. That is always
   * less than what fits, so a player can always save up for more space and never gets stuck.
   */
  costShare: number;
}

export const STORES: Store[] = [
  {
    id: 'mana',
    name: 'Mana cistern',
    holds: 'mana',
    firstSpace: 1_000,
    growth: 5,
    costShare: 0.3,
  },
  {
    id: 'plants',
    name: 'Herb loft',
    holds: 'of each plant material',
    firstSpace: 400,
    growth: 1.6,
    costShare: 0.1,
  },
  {
    id: 'wood',
    name: 'Timber yard',
    holds: 'of each wood material',
    firstSpace: 400,
    growth: 1.6,
    costShare: 0.1,
  },
  {
    id: 'metals',
    name: 'Ore vault',
    holds: 'of each metal material',
    firstSpace: 400,
    growth: 1.6,
    costShare: 0.1,
  },
  {
    id: 'rare',
    name: 'Curio cabinet',
    holds: 'of each rare material',
    firstSpace: 100,
    growth: 2,
    costShare: 0.25,
  },
];

/** Each mastery level of a material adds this share to the space for it and what is made from it. */
export const SPACE_PER_MASTERY = 0.02;
/** How much more fits with the Full shelves perk. */
export const SHELF_SPACE = 1.5;
/** Deep foundations starts every store this many levels higher for each rank. */
export const LEVELS_PER_FOUNDATION = 2;
/** From this share on, a store counts as nearly full. */
export const NEARLY_FULL = 0.9;

/** A ward makes everything hold this many times as much, for a while. The screens say "twice". */
export const WARD_FACTOR = 2;
export const WARD_SECONDS = 8 * 3_600;
export const MOST_WARD_SECONDS = 24 * 3_600;
/** The wood essence that a ward costs, of the best tier that the player can refine. */
export const WARD_ESSENCE = 10;

/** What a store holds at a level, before any bonuses. */
export function storeSpace({ firstSpace, growth }: Store, level: number): number {
  return Math.floor(firstSpace * growth ** level);
}

/** How much of each thing that it asks for a store's next level costs. */
export function storePrice(store: Store, level: number): number {
  return Math.ceil(storeSpace(store, level) * store.costShare);
}

/** The lowest level at which an amount fits, without any bonuses. */
export function levelToHold(store: Store, amount: number): number {
  let level = 0;
  while (storeSpace(store, level) < amount) level++;
  return level;
}

/** The store that a resource goes into. */
export const storeOf = ({ group }: Resource): StoreId => group ?? 'mana';

/** What the player masters to fit more of a resource: for pine planks that is pine logs. */
function materialBehind({ id, group, tier, unlock }: Resource): MaterialId | null {
  if (unlock) return id as MaterialId;
  const family = FAMILIES.find((each) => each.id === group);
  return family && tier ? rawId(family, tier) : null;
}

/** For each resource, its store and the material whose mastery gives it more space. */
export const PLACES_FOR: { id: ResourceId; store: StoreId; material: MaterialId | null }[] =
  RESOURCES.map((resource) => ({
    id: resource.id,
    store: storeOf(resource),
    material: materialBehind(resource),
  }));
