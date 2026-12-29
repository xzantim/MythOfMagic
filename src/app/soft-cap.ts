/**
 * For bonuses that never stop growing, but grow more and more slowly once they pass a cap. Up to the
 * cap the player gets all of what they have earned. At twice the cap they get 1.7 times the cap, and
 * at ten times 3.3 times.
 */
export const softCapped = (earned: number, cap: number): number =>
  earned <= cap ? earned : cap * (1 + Math.log(earned / cap));

/**
 * The same for what is taken off a price. That can't pass 100%, so what is left of the price gets
 * smaller and smaller instead: four times the cap leaves half as much as the cap does.
 */
export const softCappedDiscount = (earned: number, cap: number): number =>
  earned <= cap ? earned : 1 - (1 - cap) * Math.sqrt(cap / earned);
