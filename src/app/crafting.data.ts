import { Tier } from './game.data';
import { Effects } from './paths.data';

/** The highest Crafting level. */
export const MAX_CRAFTING = 60;
/** Making an item gives this much XP for each tier, and so does each level of an enchantment. */
const XP_PER_TIER = 10;
/** Sets how much XP a level takes. */
const LEVEL_XP = 2;
/** Each level after the first takes this share off what it costs to make and improve items. */
const CHEAPER_PER_LEVEL = 0.002;
/** Each level after the first makes fine, superb and legendary items this much more likely. */
const LUCK_PER_LEVEL = 0.02;

/** The XP for making an item of this tier, or for enchanting one up to this level. */
export const craftingXp = (tier: number): number => XP_PER_TIER * tier;

/** The XP for some levels of an enchantment in one go. */
export function enchantingXp(from: number, to: number): number {
  let xp = 0;
  for (let level = from; level <= to; level++) xp += craftingXp(level);
  return xp;
}

/** All the XP that it takes to reach a level. Level 1 takes none. */
export const xpForCrafting = (level: number): number => LEVEL_XP * (level ** 3 - level);

export function craftingLevel(xp: number): number {
  let level = 1;
  while (level < MAX_CRAFTING && xpForCrafting(level + 1) <= xp) level++;
  return level;
}

/** What a level does to the price of items. */
export const craftingEffects = (level: number): Partial<Effects> => ({
  itemCost: 1 - CHEAPER_PER_LEVEL * (level - 1),
});

/** How many times as likely a better item is at a level. */
export const craftingLuck = (level: number): number => 1 + LUCK_PER_LEVEL * (level - 1);

/**
 * The XP for what somebody made before there was a Crafting skill. The game only knows how many
 * things that was, so it counts each as one from a third of the way up the tiers they can make.
 */
export const xpFromBefore = (made: number, maxTier: Tier): number =>
  made * craftingXp(Math.ceil(maxTier / 3));
