import {
  BonusId,
  BuildingLineId,
  FAMILIES,
  FamilyId,
  PerTier,
  RawId,
  ResourceId,
  STEPS,
  TIERS,
  rawId,
} from './game.data';

/** A project for the whole valley. It takes what the player's stores have no room for. */
export interface Work {
  id: FamilyId;
  /** The buildings that bring it most of what it uses. */
  line: BuildingLineId;
  name: string;
  text: string;
  /** What it says instead once the player has performed the Waking, if anything has changed. */
  textAwake?: string;
  /** What each level multiplies, on top of everything else. */
  bonus: { id: BonusId; amount: number };
}

export const WORKS: Work[] = [
  {
    id: 'plants',
    line: 'garden',
    name: 'Apothecary',
    text: 'The village apothecary looks after the people who can’t be woken. They take the plants your gardens can’t store, and teach you what they know.',
    textAwake:
      'Everybody is awake again, but people still catch colds. The apothecary takes the plants your gardens can’t store, and teaches you about them.',
    bonus: { id: 'xp', amount: 0.01 },
  },
  {
    id: 'wood',
    line: 'camp',
    name: 'Log road',
    text: 'The logs your camps can’t store go into a road up the hill to your workshop. What you need gets to you sooner, and so do the people who want to help.',
    bonus: { id: 'taskSpeed', amount: 0.01 },
  },
  {
    id: 'metals',
    line: 'mine',
    name: 'Mana channels',
    text: 'Your mana runs down to the lamps in the village through channels. The ore your mines can’t store lines them, so less of it seeps away.',
    bonus: { id: 'magic', amount: 0.02 },
  },
];

/** What the first level takes, counted in raw materials of tier 1. Each level takes more. */
const FIRST_NEED = 300;
const NEED_GROWTH = 1.6;
/** More levels than anyone needs. It keeps a damaged save from making endless numbers. */
export const MOST_WORK_LEVELS = 200;

/**
 * How much one raw material of each tier counts for. It makes up for the higher buildings being
 * slower, so that a line of old gardens brings about as much as a line of new ones.
 */
export const WORK_WORTH = TIERS.map(
  (tier) => Math.round(1.35 ** (STEPS[tier - 1] - 1) * 10) / 10,
) as PerTier<number>;

/** What it takes to go from this level to the next. */
export const workNeed = (level: number): number => Math.round(FIRST_NEED * NEED_GROWTH ** level);

/** Which work each raw material goes to, and how much one counts for. */
export const WORK_FOR: Partial<Record<ResourceId, { work: FamilyId; worth: number }>> =
  Object.fromEntries(
    FAMILIES.flatMap((family) =>
      TIERS.map((tier): [RawId, { work: FamilyId; worth: number }] => [
        rawId(family, tier),
        { work: family.id, worth: WORK_WORTH[tier - 1] },
      ]),
    ),
  );
