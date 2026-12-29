import type { RuinId } from './archaeology.data';
import type { FamiliarId } from './familiars.data';
import type { FamilyId, WordId } from './game.data';
import type { Effects } from './paths.data';

/**
 * The bad dreams: something to face at each of the old valleys, and one at home. A fight plays out by
 * itself, and the player chooses when to cast. Losing costs nothing. The longer texts are in
 * dream-texts.data.ts, so that the browser only fetches them when somebody reads them.
 */

export type DreamId =
  | 'hive'
  | 'mouse'
  | 'pot'
  | 'surveyor'
  | 'sky'
  | 'night'
  | 'nought'
  | 'reader'
  | 'kitchen'
  | 'first';

/** The things that the player can bring to a fight. */
export type DreamAid = 'potion' | 'word' | 'familiar';

/** What helps against a dream. The potion can be of any tier. */
export interface Weakness {
  potion: FamilyId;
  word: WordId;
  familiar: FamiliarId;
}

/** What the player keeps from a dream, which nobody can make. */
export interface Keepsake {
  name: string;
  effects: Partial<Effects>;
  text: string;
}

export interface Dream {
  id: DreamId;
  name: string;
  /** The ruin that it comes out of, if it comes out of one. */
  ruin?: RuinId;
  /** The player is about even with it when their own strength is the same. */
  strength: number;
  weakness: Weakness;
  /** The seconds between two of its big blows. */
  every: number;
  /** How much of the harm that it does comes from the big blows. The rest wears the player down. */
  blows: number;
  /** How much of its strength it gets back when a big blow lands. */
  mends?: number;
  /** The First Dream has none. */
  keepsake?: Keepsake;
}

/** One of the nine that walk about in the valleys. */
export interface ValleyDream extends Dream {
  ruin: RuinId;
  keepsake: Keepsake;
}

/** Tells TypeScript that this is one of the nine, with a ruin and a keepsake. */
export const isValleyDream = (dream: Dream): dream is ValleyDream => dream.keepsake !== undefined;

/** Saves hold the ids, so don't change those. */
export const DREAMS: ValleyDream[] = [
  {
    id: 'hive',
    name: 'The Empty Hive',
    ruin: 'house',
    strength: 20,
    weakness: { potion: 'plants', word: 'glow', familiar: 'hedgehog' },
    every: 10,
    blows: 0.5,
    keepsake: {
      name: 'A jar of Nan’s honey',
      effects: { herbalism: 1.05 },
      text: 'mana from herbs and essence',
    },
  },
  {
    id: 'mouse',
    name: 'The Mouse',
    ruin: 'mill',
    strength: 40,
    weakness: { potion: 'wood', word: 'reap', familiar: 'cat' },
    every: 12,
    blows: 0.65,
    keepsake: {
      name: 'A very large hat',
      effects: { buildings: 1.05 },
      text: 'building output',
    },
  },
  {
    id: 'pot',
    name: 'The Pot That Isn’t Right',
    ruin: 'kilns',
    strength: 60,
    weakness: { potion: 'metals', word: 'temper', familiar: 'salamander' },
    every: 9,
    blows: 0.45,
    mends: 0.06,
    keepsake: {
      name: 'A cup with four paw prints',
      effects: { processing: 1.03 },
      text: 'goods processed',
    },
  },
  {
    id: 'surveyor',
    name: 'The Thirty-First Surveyor',
    ruin: 'milestone',
    strength: 85,
    weakness: { potion: 'wood', word: 'wend', familiar: 'bat' },
    every: 8,
    blows: 0.5,
    keepsake: {
      name: 'A signpost that points home',
      effects: { trips: 1.05 },
      text: 'trip speed',
    },
  },
  {
    id: 'sky',
    name: 'The Sky That Won’t Look',
    ruin: 'hall',
    strength: 110,
    weakness: { potion: 'metals', word: 'wright', familiar: 'spider' },
    every: 14,
    blows: 0.65,
    keepsake: {
      name: 'A bottle of rain',
      effects: { gathering: 1.03 },
      text: 'materials gathered',
    },
  },
  {
    id: 'night',
    name: 'The Sixty-Second Night',
    ruin: 'barrow',
    strength: 140,
    weakness: { potion: 'plants', word: 'stead', familiar: 'stag' },
    every: 11,
    blows: 0.3,
    keepsake: {
      name: 'A small wooden horse',
      effects: { taskSpeed: 1.02 },
      text: 'task speed',
    },
  },
  {
    id: 'nought',
    name: 'The Dropped Nought',
    ruin: 'observatory',
    strength: 170,
    weakness: { potion: 'plants', word: 'ken', familiar: 'owl' },
    every: 7,
    blows: 0.6,
    keepsake: {
      name: 'Ilse’s green pencil',
      effects: { xp: 1.02 },
      text: 'skill XP',
    },
  },
  {
    id: 'reader',
    name: 'The Gloved Reader',
    ruin: 'archive',
    strength: 200,
    weakness: { potion: 'metals', word: 'steep', familiar: 'moth' },
    every: 9,
    blows: 0.5,
    mends: 0.06,
    keepsake: {
      name: 'A pair of grey gloves',
      effects: { refining: 1.03 },
      text: 'essence refined',
    },
  },
  {
    id: 'kitchen',
    name: 'The Cold Kitchen',
    ruin: 'workshop',
    strength: 240,
    weakness: { potion: 'wood', word: 'glow', familiar: 'bee' },
    every: 10,
    blows: 0.55,
    mends: 0.04,
    keepsake: {
      name: 'A cup of tea that stays hot',
      effects: { taskSpeed: 1.02, xp: 1.02 },
      text: 'task speed and skill XP',
    },
  },
];

/** How strong every dream is the first time that it comes back, and how much stronger each time. */
export const RETURN_STRENGTH = 260;
export const RETURN_GROWTH = 1.15;
/** What each time after the first adds to a keepsake, as a share of what it gave at first. */
export const KEEPSAKE_STEP = 0.2;

/** How strong a dream is for a player who has seen it off this many times. */
export const dreamStrength = ({ strength }: Dream, wins: number): number =>
  wins === 0 ? strength : Math.round(RETURN_STRENGTH * RETURN_GROWTH ** (wins - 1));

/** What a keepsake multiplies after this many wins. */
export function keepsakeEffects({ keepsake }: ValleyDream, wins: number): Partial<Effects> {
  if (wins === 0) return {};
  const share = 1 + KEEPSAKE_STEP * (wins - 1);
  return Object.fromEntries(
    Object.entries(keepsake.effects).map(([id, factor]) => [id, 1 + (factor - 1) * share]),
  );
}

/** The same in words, such as "+5% building output". */
export function keepsakeText(dream: ValleyDream, wins: number): string {
  const [factor] = Object.values(keepsakeEffects(dream, Math.max(1, wins)));
  const percent = Math.round((factor - 1) * 1_000) / 10;
  return `+${percent}% ${dream.keepsake.text}`;
}

/**
 * The one that the nine circles have been keeping out. It's behind the tenth circle, and it isn't in
 * the list above, so whatever counts to nine still does. The pantheon does more than half
 * of the work here, because the gods are what opens this ending. Equipment only makes it easier.
 */
export const FIRST_DREAM: Dream = {
  id: 'first',
  name: 'The First Dream',
  strength: 2_400,
  weakness: { potion: 'wood', word: 'stead', familiar: 'dragon' },
  every: 10,
  blows: 0.5,
};
/** What each point of the pantheon's strength adds to the player's, against the First Dream. */
export const PANTHEON_SHARE = 2;

/** How many bottles a potion takes. The player only uses them up if they win. */
export const DREAM_BOTTLES = 5;
/** What each right choice multiplies the player's strength by. */
export const AID_FACTOR = 1.2;
/** What each spell that the player knows adds. */
export const SPELL_STRENGTH = 0.01;
/** What each tier of equipment counts for, and each level of the familiar. A skill level counts for 1. */
export const TIER_STRENGTH = 2;
export const FAMILIAR_STRENGTH = 0.5;
/** What each point of Will counts for. Not against the First Dream, where the gods decide. */
export const WILL_STRENGTH = 0.2;

/** How long an even fight takes to win and to lose without casting, in seconds. */
export const WIN_SECONDS = 48;
export const LOSE_SECONDS = 46;
/** How long before a big blow the dream shows that it's coming. A shield lasts as long. */
export const WARNING_SECONDS = 3;
/** How long the dream is off balance after a blow that met a shield. A strike counts double then. */
export const OPEN_SECONDS = 4;
/** The wait between two casts. */
export const CAST_SECONDS = 3;
/** What one strike takes from a dream that is just as strong as the player. */
export const STRIKE = 0.04;
/** How much courage a player gets back at once. */
export const CALM = 0.045;

/** The strength, compared with the dream's, that wins without casting, and by casting well. */
export const EASY_RATIO = 1.15;
export const FAIR_RATIO = 0.8;
export const HARD_RATIO = 0.55;
