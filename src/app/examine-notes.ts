/**
 * What the player reads when they examine the six things that one tier of a family gives: the plant,
 * log or ore, the second material, and what processing, refining, alchemy and runecrafting make.
 */
export interface TierNotes {
  raw: string;
  second: string;
  processed: string;
  essence: string;
  potion: string;
  rune: string;
}

export const notes = (
  raw: string,
  second: string,
  processed: string,
  essence: string,
  potion: string,
  rune: string,
): TierNotes => ({ raw, second, processed, essence, potion, rune });
