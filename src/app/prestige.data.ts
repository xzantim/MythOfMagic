/** The highest level before any seal has raised it. */
export const FIRST_LEVEL_CAP = 99;

/** A step that the player opens by rewriting the myth, once they have reached its goal. */
export interface Seal {
  /** Every skill must be at least this level. */
  level: number;
  /** The story must have finished this chapter. */
  chapter: number;
  /** The highest level that skills can reach once this seal is open. */
  levelCap: number;
  /** What the player gets, for the list of seals. */
  opens: string;
}

/** The seals in order. They are earned, never bought, so nobody can get stuck short of glyphs. */
export const SEALS: Seal[] = [
  { level: 55, chapter: 5, levelCap: 99, opens: 'Opens the glyph shop' },
  { level: 89, chapter: 7, levelCap: 99, opens: 'Opens the way to new tiers, coming soon' },
];

export type BoostId = 'insight' | 'resonance' | 'haste' | 'bounty';

/** Something to buy with glyphs. It lasts for ever, through every rewriting. */
export interface Boost {
  id: BoostId;
  name: string;
  description: string;
  /** What the bonus multiplies by when the player has this many ranks. */
  multiplier: (rank: number) => number;
}

export const MAX_BOOST_RANK = 10;
export const BOOSTS: Boost[] = [
  {
    id: 'insight',
    name: 'Insight',
    description: 'Skill XP ×1.25',
    multiplier: (rank) => 1.25 ** rank,
  },
  {
    id: 'resonance',
    name: 'Resonance',
    description: 'Magic, herbs and buildings make ×1.5',
    multiplier: (rank) => 1.5 ** rank,
  },
  {
    id: 'haste',
    name: 'Haste',
    description: 'Task speed +10%',
    multiplier: (rank) => 1 + 0.1 * rank,
  },
  {
    id: 'bounty',
    name: 'Bounty',
    description: 'Materials from tasks +10%',
    multiplier: (rank) => 1 + 0.1 * rank,
  },
];

/**
 * How many glyphs all the mana ever made is worth. Twice as many glyphs take 16 times the mana,
 * which is about how much more each run makes than the last.
 */
export function glyphsFor(lifetimeMana: number): number {
  return Math.floor(3 * (lifetimeMana / 1e8) ** 0.25);
}

/** The first rank costs 1 glyph, the second 2, and so on. */
export const boostCost = (rank: number): number => rank + 1;
