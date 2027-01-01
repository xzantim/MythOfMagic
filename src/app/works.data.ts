import {
  BonusId,
  BuildingLineId,
  FAMILIES,
  FamilyId,
  PerTier,
  ResourceId,
  STEPS,
  TASKS,
  TIERS,
  listAmounts,
  rawId,
  secondId,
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
  /** What gets finished every few levels, one after the other. */
  marks: string[];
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
    marks: [
      'The apothecary has a new shelf, and already it’s full.',
      'There’s a bench outside the apothecary now, for whoever has to wait.',
      'Somebody has painted the apothecary’s door green. Nobody will say who.',
      'The apothecary has started lending out its books. Yours came back with notes in it.',
    ],
  },
  {
    id: 'wood',
    line: 'camp',
    name: 'Log road',
    text: 'The logs your camps can’t store go into a road up the hill to your workshop. What you need gets to you sooner, and so do the people who want to help.',
    bonus: { id: 'taskSpeed', amount: 0.01 },
    marks: [
      'The log road has reached the next bend.',
      'The log road has a handrail on the steep part now.',
      'Children race each other down the log road after supper.',
      'The log road is dry, even after a week of rain. People have come to look at it.',
    ],
  },
  {
    id: 'metals',
    line: 'mine',
    name: 'Mana channels',
    text: 'Your mana runs down to the lamps in the village through channels. The ore your mines can’t store lines them, so less of it seeps away.',
    bonus: { id: 'magic', amount: 0.02 },
    marks: [
      'One more street in the village has a lamp now.',
      'The channels run past the mill, and the miller can work late.',
      'The lamp by the bridge has stopped flickering.',
      'Somebody has put flowers along the channels. They close at night, and glow a little.',
    ],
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

/** Every few levels a work finishes something that people notice. */
export const LEVELS_PER_MARK = 5;
/** How long the player’s Magic and towers would need for the mana that comes with it. */
export const MARK_MANA_SECONDS = 15 * 60;

/** What it takes to go from this level to the next. */
export const workNeed = (level: number): number => Math.round(FIRST_NEED * NEED_GROWTH ** level);

/** Goods count for the materials that went into them, and this much more for the trouble. */
const MADE_WORTH = 1.25;

type Use = { work: FamilyId; worth: number; isRaw?: true };

/** Which work everything in the stores of plants, wood and metals goes to, and how much one counts for. */
export const WORK_FOR: Partial<Record<ResourceId, Use>> = Object.fromEntries(
  FAMILIES.flatMap((family) =>
    TIERS.flatMap((tier): [ResourceId, Use][] => {
      const worth = WORK_WORTH[tier - 1];
      return [
        [rawId(family, tier), { work: family.id, worth, isRaw: true }],
        [secondId(family, tier), { work: family.id, worth }],
      ];
    }),
  ),
);
// The tasks are in the order in which the goods are made: essence comes before the runes that need it.
for (const { family, produces, cost = {} } of TASKS) {
  if (WORK_FOR[produces]) continue;
  const used = listAmounts(cost).reduce(
    (sum, { id, amount }) => sum + amount * (WORK_FOR[id]?.worth ?? 0),
    0,
  );
  WORK_FOR[produces] = { work: family, worth: Math.round(used * MADE_WORTH * 10) / 10 };
}

// --- The carts -------------------------------------------------------------------------------------

/** A cart takes this share of what the store holds, when something is full, and is back after this long. */
export const CART_SHARE = 0.25;
export const CART_SECONDS = 3_600;
/** The seals that have to be open for the second and the third cart. The first comes with the first gift. */
export const CART_SEALS = [3, 6];
