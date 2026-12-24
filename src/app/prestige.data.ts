import { Tier } from './game.data';
import type { PictureId } from './pictures.data';

/** The highest level and tier before any seal has raised them. */
export const FIRST_LEVEL_CAP = 99;
export const FIRST_MAX_TIER: Tier = 9;

/** A step that the player opens by rewriting the myth, once they have reached its goal. */
export interface Seal {
  /** Every skill must be at least this level. */
  level: number;
  /** The story must have finished this chapter. */
  chapter: number;
  /** The highest level that skills can reach once this seal is open. */
  levelCap: number;
  /** The highest tier that the player can use once this seal is open. */
  maxTier: Tier;
  /** What the player gets, for the list of seals. */
  opens: string;
}

/** The seals in order. They are earned, never bought, so nobody can get stuck short of glyphs. */
export const SEALS: Seal[] = [
  { level: 55, chapter: 9, levelCap: 99, maxTier: 9, opens: 'Opens the glyph shop' },
  {
    level: 89,
    chapter: 15,
    levelCap: 115,
    maxTier: 11,
    opens: 'Raises the level limit to 115 and opens tiers 10 and 11',
  },
  {
    level: 115,
    chapter: 18,
    levelCap: 130,
    maxTier: 12,
    opens: 'Raises the level limit to 130 and opens tier 12',
  },
  {
    level: 130,
    chapter: 21,
    levelCap: 145,
    maxTier: 13,
    opens: 'Raises the level limit to 145 and opens tier 13',
  },
  {
    level: 145,
    chapter: 25,
    levelCap: 160,
    maxTier: 14,
    opens: 'Raises the level limit to 160 and opens tier 14',
  },
  {
    level: 160,
    chapter: 28,
    levelCap: 175,
    maxTier: 15,
    opens: 'Raises the level limit to 175 and opens tier 15',
  },
  {
    level: 175,
    chapter: 32,
    levelCap: 200,
    maxTier: 16,
    opens: 'Raises the level limit to 200, the highest there is, and opens tier 16',
  },
];

export type BoostId = 'insight' | 'resonance' | 'haste' | 'bounty';

/** Something to buy with glyphs. It lasts for ever, through every rewriting. */
export interface Boost {
  id: BoostId;
  name: string;
  /** The drawing beside its name. */
  picture: PictureId;
  description: string;
  /** What the bonus multiplies by when the player has this many ranks. */
  multiplier: (rank: number) => number;
}

export const MAX_BOOST_RANK = 10;
export const BOOSTS: Boost[] = [
  {
    id: 'insight',
    name: 'Insight',
    picture: 'xp',
    description: 'Skill XP ×1.25',
    multiplier: (rank) => 1.25 ** rank,
  },
  {
    id: 'resonance',
    name: 'Resonance',
    picture: 'magic',
    description: 'Output of Magic, herbs and buildings ×1.5',
    multiplier: (rank) => 1.5 ** rank,
  },
  {
    id: 'haste',
    name: 'Haste',
    picture: 'taskSpeed',
    description: 'Task speed +10%',
    multiplier: (rank) => 1 + 0.1 * rank,
  },
  {
    id: 'bounty',
    name: 'Bounty',
    picture: 'gathering',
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
