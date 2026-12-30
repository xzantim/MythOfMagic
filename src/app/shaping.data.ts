import { Effects } from './paths.data';
import { softCappedDiscount } from './soft-cap';

/** What can only be shaped, and not changed by a path, a potion or anything else in Effects. */
export type ShapingExtra = 'mastery' | 'quests' | 'research' | 'attributes';

/** Something that the player can shape their mana towards. */
export interface Shaping {
  id: ShapingId;
  name: string;
  /** What it does, for the end of "+12% ...". */
  text: string;
  /** The colour of the light in the chart. */
  light: string;
  changes: { effect: keyof Effects } | { extra: ShapingExtra };
  /** Speed and XP help with everything, so they get half as much. So does the mana for the tools. */
  isStrong?: boolean;
  /** The number goes down instead of up. */
  isCost?: boolean;
}

export type ShapingId =
  | 'hand'
  | 'mind'
  | 'basket'
  | 'flame'
  | 'loom'
  | 'touch'
  | 'hearth'
  | 'valley'
  | 'page'
  | 'ink'
  | 'road'
  | 'wick'
  | 'back'
  | 'helper';

export const SHAPINGS: Shaping[] = [
  {
    id: 'hand',
    name: 'The Quick Hand',
    text: 'task speed',
    light: '#ffd166',
    changes: { effect: 'taskSpeed' },
    isStrong: true,
  },
  {
    id: 'mind',
    name: 'The Open Mind',
    text: 'skill XP',
    light: '#9db8ff',
    changes: { effect: 'xp' },
    isStrong: true,
  },
  {
    id: 'basket',
    name: 'The Full Basket',
    text: 'materials gathered',
    light: '#a5e07a',
    changes: { effect: 'gathering' },
  },
  {
    id: 'flame',
    name: 'The Clear Flame',
    text: 'essence refined',
    light: '#d3a4ff',
    changes: { effect: 'refining' },
  },
  {
    id: 'loom',
    name: 'The Steady Loom',
    text: 'goods processed',
    light: '#f7b267',
    changes: { effect: 'processing' },
  },
  {
    id: 'touch',
    name: 'The Knowing Touch',
    text: 'mastery gained',
    light: '#8fe3c4',
    changes: { extra: 'mastery' },
  },
  {
    id: 'hearth',
    name: 'The Humming Hearth',
    text: 'building output',
    light: '#ff9f7a',
    changes: { effect: 'buildings' },
  },
  {
    id: 'valley',
    name: 'The Grateful Valley',
    text: 'quest rewards',
    light: '#ffe08a',
    changes: { extra: 'quests' },
  },
  {
    id: 'page',
    name: 'The Borrowed Page',
    text: 'research costs',
    light: '#7cc8f2',
    changes: { effect: 'researchCost' },
    isCost: true,
  },
  {
    id: 'ink',
    name: 'The Deeper Ink',
    text: 'research strength',
    light: '#b7a6ff',
    changes: { extra: 'research' },
  },
  {
    id: 'road',
    name: 'The Short Road',
    text: 'trip speed',
    light: '#c3e88d',
    changes: { effect: 'trips' },
  },
  {
    id: 'wick',
    name: 'The Patient Wick',
    text: 'candle speed',
    light: '#ffc46b',
    changes: { effect: 'candles' },
  },
  {
    id: 'back',
    name: 'The Straight Back',
    text: 'all five attributes',
    light: '#8fe3c4',
    changes: { extra: 'attributes' },
    isStrong: true,
  },
  {
    id: 'helper',
    name: 'The Willing Hand',
    text: 'mana for your tools',
    light: '#a9b9ff',
    changes: { effect: 'toolUpkeep' },
    isStrong: true,
    isCost: true,
  },
];

/** The chart has this many sections, each with a constellation. */
export const SECTIONS = 9;
/** How many sections light up in the first round. Each round adds one. */
export const FIRST_PATTERN = 3;

/** How long the player rests after a shaping, in seconds. */
export const SHAPING_REST = 15 * 60;
/** Each of the first rounds adds this much, and each one after those adds less. */
const ROUND_STEP = 0.04;
const FULL_ROUNDS = 10;
const LATER_STEP = 0.01;
const STRONG_SHARE = 0.5;
/** A shaping lasts this long, and as long again for each round. */
const LENGTH_STEP = 5 * 60;
/** Nobody can remember more rounds than this. It only keeps a broken save within reason. */
export const MOST_ROUNDS = 200;

/** How strong a shaping is after some rounds: 0.12 means 12%. Something else can make it stronger. */
export function shapingPower({ isStrong, isCost }: Shaping, rounds: number, more = 1): number {
  const full = Math.min(rounds, FULL_ROUNDS);
  const sum = (full * ROUND_STEP + (rounds - full) * LATER_STEP) * more;
  const power = isCost ? softCappedDiscount(sum, FULL_ROUNDS * ROUND_STEP) : sum;
  return isStrong ? power * STRONG_SHARE : power;
}

/** What a shaping multiplies by. */
export const shapingFactor = (shaping: Shaping, rounds: number, more = 1): number =>
  1 + (shaping.isCost ? -1 : 1) * shapingPower(shaping, rounds, more);

/** How long a shaping lasts, in seconds. */
export const shapingSeconds = (rounds: number): number =>
  rounds > 0 ? LENGTH_STEP * (1 + rounds) : 0;

/** What a shaping does, such as "+12% materials gathered". */
export function shapingText(shaping: Shaping, rounds: number, more = 1): string {
  const percent = Math.round(shapingPower(shaping, rounds, more) * 1_000) / 10;
  return `${shaping.isCost ? '−' : '+'}${percent}% ${shaping.text}`;
}
