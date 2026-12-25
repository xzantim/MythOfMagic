/**
 * In every book after the first, each seal brings the player a gift that they choose themselves. Most of
 * them change a rule. They have nothing to do with the nine gifts that the player gives for the Waking.
 *
 * This file is in the first download, so what the player reads about each gift is in
 * seal-gift-texts.data.ts, which loads with the lodge. Saves hold the ids, so don't change those.
 */
export const SEAL_GIFT_IDS = [
  'candleEnds',
  'nightLamp',
  'cellar',
  'wispPairs',
  'stoppers',
  'wicks',
  'clamp',
  'patience',
  'callingCards',
  'dreamcatcher',
  'oldStones',
  'treats',
  'blottingPaper',
  'pencil',
  'oldFavour',
  'gloves',
  'tea',
  'openDoor',
  'signpost',
  'magpie',
  'chalk',
] as const;
export type SealGiftId = (typeof SEAL_GIFT_IDS)[number];

/** How many gifts the player chooses from, and how many with A wider table from the lodge. */
export const GIFTS_TO_CHOOSE = 3;
export const WIDER_TABLE = 4;

/** Candle ends: how many new skill levels give a candle. */
export const LEVELS_PER_CANDLE = 25;
/** A warm lamp: how fast tasks are while the player is away. */
export const LAMP_SPEED = 1.25;
/** A spare key: how many levels a store gets at a time. */
export const CELLAR_LEVELS = 3;
/** A saucer of milk: how many wisps come at a time. */
export const WISPS_TOGETHER = 3;
/** Plaited wicks: how much longer the other rituals last, in seconds. */
export const WICK_SECONDS = 5 * 60;
/** A third hand: how much faster tasks are. */
export const CLAMP_SPEED = 1.15;
/** A patient note: what the XP of the lowest skill is multiplied by. */
export const LOWEST_XP = 1.5;
/** Calling cards: the skill XP for each title. */
export const XP_PER_TITLE = 0.01;
/** A dreamcatcher: the task speed for each bad dream seen off in this book. */
export const SPEED_PER_DREAM = 0.05;
/** A nose for old stones: how long a trip must be to find a lead for certain. */
export const SURE_LEAD_HOURS = 1;
/** A bag of treats: how much more the familiars that travel along help. */
export const TREATS = 3;
/** Matching gloves: how fast tasks are that train the same skill together. */
export const GLOVES_SPEED = 1.25;
/** A flask of tea: how much more momentum counts. */
export const TEA_MOMENTUM = 3;
/** A signpost: how much more XP skills gain once the path has split. */
export const SIGNPOST_XP = 1.15;
/** A magpie's address: how many of something rare the player finds at a time. */
export const MAGPIE_FINDS = 5;
/** Chalk on your cuff: the share of the usual rest after a spell. */
export const CHALK_REST = 0.5;
