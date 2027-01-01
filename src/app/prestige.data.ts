import { Tier } from './game.data';
import type { PictureId } from './pictures.data';

/** The highest level and tier before any seal has raised them. */
export const FIRST_LEVEL_CAP = 99;
export const FIRST_MAX_TIER: Tier = 10;

/** The level that the first seal asked for in saves from before folios existed. */
export const FIRST_SEAL_LEVEL_BEFORE = 55;

/** A step that the player opens by rewriting the myth, once they have reached its goal. */
export interface Seal {
  /** The average level of all the skills must be at least this. */
  level: number;
  /**
   * No skill may be below this. It's never less than the last circle that the story needs before the
   * seal, so nobody can leave a skill out and then be stuck there.
   */
  lowest: number;
  /** The story must have finished this chapter. */
  chapter: number;
  /**
   * The highest level that skills can reach once this seal is open: the one just before a tier that
   * it doesn't open. It's higher than the next seal's level, so that a strong skill can make up for a
   * weak one.
   */
  levelCap: number;
  /** The highest tier that the player can use once this seal is open. */
  maxTier: Tier;
  /** What the player gets, for the list of seals. */
  opens: string;
  /** The rule that changes for ever once this seal is open. */
  rule: string;
}

/** What a rewrite looks at: the average level of the player's skills, and their lowest. */
export interface SkillLevels {
  average: number;
  lowest: number;
}

/** Whether the player's skills are good enough for a seal. The story has to be far enough too. */
export const isStrongEnough = ({ average, lowest }: SkillLevels, seal: Seal): boolean =>
  average >= seal.level && lowest >= seal.lowest;

/** How many seals it takes for each of those rules. The other services look at these. */
export const SEALS_FOR = {
  sideTask: 1,
  secondHelper: 2,
  refills: 3,
  sweepCandles: 4,
  stillPotions: 5,
  bothChoices: 6,
  fullWisps: 7,
};
/** A familiar that comes home makes each potion last this much longer, for each hour of its trip. */
export const REFILL_SECONDS = 10 * 60;
/** The share of a candle for finding everything in a dig with a lead. */
export const SWEEP_CANDLE = 0.25;

/** The seals in order. They are earned, never bought, so nobody can get stuck short of glyphs. */
export const SEALS: Seal[] = [
  {
    level: 41,
    lowest: 35,
    chapter: 9,
    levelCap: 99,
    maxTier: 10,
    opens: 'Opens the glyph shop',
    rule: 'You can run a second task alongside the first, at half speed.',
  },
  {
    level: 89,
    lowest: 80,
    chapter: 15,
    levelCap: 119,
    maxTier: 12,
    opens: 'Raises the level limit to 119 and opens tiers 11 and 12',
    rule: 'Two familiars can help in the same dig.',
  },
  {
    level: 115,
    lowest: 105,
    chapter: 18,
    levelCap: 134,
    maxTier: 14,
    opens: 'Raises the level limit to 134 and opens tiers 13 and 14',
    rule: 'When a familiar comes home, the potions you’re using last 10 minutes longer for each hour it was away.',
  },
  {
    level: 130,
    lowest: 125,
    chapter: 21,
    levelCap: 149,
    maxTier: 17,
    opens: 'Raises the level limit to 149 and opens tiers 15, 16 and 17',
    rule: 'Finding everything in a dig with a lead gives you a quarter of a candle.',
  },
  {
    level: 145,
    lowest: 140,
    chapter: 25,
    levelCap: 164,
    maxTier: 20,
    opens: 'Raises the level limit to 164 and opens tiers 18, 19 and 20',
    rule: 'Your potions don’t run down while a ritual is on.',
  },
  {
    level: 160,
    lowest: 155,
    chapter: 28,
    levelCap: 179,
    maxTier: 23,
    opens: 'Raises the level limit to 179 and opens tiers 21, 22 and 23',
    rule: 'In small events, you get the rewards of both choices.',
  },
  {
    level: 175,
    lowest: 170,
    chapter: 32,
    levelCap: 200,
    maxTier: 27,
    opens: 'Raises the level limit to 200, the highest there is, and opens tiers 24 to 27',
    rule: 'Wandering wisps bring all their gifts at once, instead of just one.',
  },
];

/**
 * How many seals must be open for a chapter: all those that ask for an earlier one. So each telling has its own
 * part of the story, and nobody reads about a material long before they can find it.
 */
export const sealsForChapter = (number: number): number =>
  SEALS.filter(({ chapter }) => chapter < number).length;

/** How many seals must be open before a skill can reach this level. */
export const sealsForLevel = (level: number): number =>
  level <= FIRST_LEVEL_CAP ? 0 : SEALS.findIndex(({ levelCap }) => levelCap >= level) + 1;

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
