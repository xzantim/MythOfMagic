import type { SeatId } from './divinity.data';
import type { Amounts, Tier } from './game.data';
import type { Effects } from './paths.data';

/**
 * The keepsake: the burnt stick from the first circle, which stays when the player rewrites the myth.
 * They work on it again after each seal. After the first Waking, every god adds a sign to it. These are only the numbers and the rules. What the player reads
 * is in keepsake-texts.data.ts, which loads later.
 */

/** What the player can make of the stick. Saves hold the ids, so don't change those. */
export const FORM_IDS = ['staff', 'sickle', 'hammer', 'lantern', 'spade', 'pen'] as const;
export type FormId = (typeof FORM_IDS)[number];

/** Everything about the keepsake that shows in a picture. */
export interface KeepsakeLook {
  /** Null while it's still a burnt stick. */
  form: FormId | null;
  steps: number;
  /** The tiers of the wood and the metal that it looks like. */
  wood: Tier;
  metal: Tier;
  /** The gods whose sign is on it, the oldest first. */
  signs: SeatId[];
  isAwake: boolean;
}

/** One mark for each time that the player has worked on it. Saves hold these ids too. */
export const MARK_IDS = [
  'perch',
  'hand',
  'corner',
  'pocket',
  'wick',
  'compass',
  'groove',
  'nest',
  'satchel',
] as const;
export type MarkId = (typeof MARK_IDS)[number];
/** How many of the marks are on offer. The ones that the player leaves come back the next time. */
export const MARKS_TO_CHOOSE = 3;

/** How much faster wandering wisps come with Wisp's perch. */
export const PERCH_SPEED = 2;
/** What Another hand adds to the speed of every side task, where 1 is the speed of the active one. */
export const HAND_SPEED = 0.1;
/** The extra folios of each rewrite with Folded corner. */
export const CORNER_FOLIOS = 1;
/** How much more every store holds with Deep pocket. */
export const POCKET_SPACE = 1.1;
/** How much longer a ritual lasts with Long wick, in seconds. */
export const KEEPSAKE_WICK_SECONDS = 2 * 60;
/** How fast trips are with Compass rose. */
export const COMPASS_SPEED = 1.1;
/** The share of the rest after a spell that is left with Rune groove. */
export const GROOVE_REST = 0.8;
/** How fast eggs get ready with Warm nest. */
export const NEST_SPEED = 2;
/** What a telling starts with, with Packed satchel. */
export const SATCHEL: Amounts = { cloth1: 100, plank1: 100, bar1: 100 };

/** What each time adds to everything, whatever the form is. */
export const GENERAL_STEP = 0.01;
/** What each time adds to what the form is good at. */
export const FIELD_STEP = 0.03;
/** What each form is good at. Research costs go down, and the others go up. */
export const FIELD_OF: Record<FormId, (keyof Effects)[]> = {
  staff: ['magic', 'herbalism'],
  sickle: ['gathering'],
  hammer: ['processing', 'buildings'],
  lantern: ['refining', 'alchemy', 'runecrafting'],
  spade: ['rareFinds', 'digLuck'],
  pen: ['researchCost', 'words'],
};
const GENERAL: (keyof Effects)[] = [
  'xp',
  'taskSpeed',
  'gathering',
  'refining',
  'processing',
  'alchemy',
  'runecrafting',
  'magic',
  'herbalism',
  'buildings',
];

/** What each sign multiplies everything by. A god alone gives a bit less, to make up for it. */
export const SIGN_BOOST = 1.055;
/** Everything that a sign makes better, which is the same as what a god does. */
const SIGNED: (keyof Effects)[] = [...GENERAL, 'trips', 'leads', 'candles'];
/** Hearth: how long work goes on while the game is closed, in seconds. */
export const SIGN_AWAY_SECONDS = 24 * 3_600;
/** Shadow: how much longer each thing counts for momentum. */
export const SIGN_MOMENTUM = 2;
/** The powers of the signs that work through these. The others are where the game uses them. */
export const SIGN_EFFECTS: Partial<Record<SeatId, Partial<Effects>>> = {
  names: { words: 1.15, researchCost: 0.85 },
  weather: { rareFinds: 1.25 },
  bones: { itemCost: 0.8 },
  doors: { digLuck: 1.25 },
  sleep: { candles: 1.25 },
  name: { learning: 1.5 },
};

/**
 * The tier that each sign is made of, counted by how many the keepsake has already. They're low, so
 * that the player can add a new god's sign soon after they begin the next book.
 */
const SIGN_TIERS: Tier[] = [2, 2, 3, 3, 4, 4, 5, 5, 6];
const SIGN_AMOUNT = 40;

/** What the next sign costs. */
export function signCost(signs: number): Amounts {
  const tier = SIGN_TIERS[Math.min(signs, SIGN_TIERS.length - 1)];
  return {
    [`plank${tier}`]: SIGN_AMOUNT,
    [`bar${tier}`]: SIGN_AMOUNT,
    [`cloth${tier}`]: SIGN_AMOUNT,
  };
}

/** What the keepsake multiplies after so many steps, with these signs. */
export function keepsakeEffects(
  steps: number,
  form: FormId | null,
  signs: SeatId[] = [],
): Partial<Effects> {
  const effects: Partial<Effects> = {};
  const multiply = (id: keyof Effects, factor: number) => {
    effects[id] = (effects[id] ?? 1) * factor;
  };
  for (const id of GENERAL) multiply(id, 1 + GENERAL_STEP * steps);
  for (const id of form ? FIELD_OF[form] : []) {
    const field = FIELD_STEP * steps;
    multiply(id, id === 'researchCost' ? 1 - field : 1 + field);
  }
  if (signs.length > 0) {
    for (const id of SIGNED) multiply(id, SIGN_BOOST ** signs.length);
  }
  for (const sign of signs) {
    for (const [id, factor] of Object.entries(SIGN_EFFECTS[sign] ?? {})) {
      multiply(id as keyof Effects, factor);
    }
  }
  return effects;
}

/**
 * The tier that each step is made of. The player gets to it about halfway through the telling after
 * the seal, apart from the first one, which they can make straight away.
 */
const STEP_TIERS: Tier[] = [2, 9, 11, 13, 16, 18, 21];
/** How many times the player can work on it. There is one for each seal. */
export const MOST_STEPS = STEP_TIERS.length;

/** What a step costs, counted from 0. It always fits in a store that hasn't been made bigger. */
export function stepCost(step: number): Amounts {
  const tier = STEP_TIERS[step];
  const amount = 20 + 5 * step;
  return { [`plank${tier}`]: amount, [`bar${tier}`]: amount, [`cloth${tier}`]: amount };
}

/** The best wood and metal that the player can choose for how it looks. */
export const bestLook = (steps: number): Tier => (steps > 0 ? STEP_TIERS[steps - 1] : 1);
