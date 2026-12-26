import type { Finish } from './picture-paint';

/** What the things in the ground are made of: the colours of styles.css, and how light falls on them. */
export const FIND_PAINTS = {
  clay: ['#cf7a4b', 'stone'],
  'clay-dark': ['#8f4a2c', 'stone'],
  wood: ['#a8733f', 'wood'],
  'wood-dark': ['#6b4524', 'wood'],
  stone: ['#969488', 'stone'],
  'stone-dark': ['#5d5a54', 'stone'],
  'stone-light': ['#c6c3b5', 'stone'],
  paper: ['#ecdcb4', 'stone'],
  'paper-dark': ['#bfa673', 'stone'],
  weave: ['#b84a58', 'cloth'],
  'weave-dark': ['#742a38', 'cloth'],
  ruby: ['#ff8a70', 'gem'],
  gold: ['#f4bd58', 'metal'],
  'gold-dark': ['#d98f2b', 'metal'],
  shard: ['#8fe3c4', 'glass'],
  light: ['#fff3d6', 'glow'],
  glaze: ['#b8202c', 'glass'],
  dye: ['#cf3a3f', 'stone'],
  'dye-dark': ['#7c1f2a', 'stone'],
  dusk: ['#3a3230', 'cloth'],
  'dusk-light': ['#5a4c42', 'cloth'],
  linen: ['#b8935c', 'cloth'],
  'linen-dark': ['#7d5c36', 'cloth'],
  amber: ['#f09a2c', 'gem'],
  crystal: ['#dcebd8', 'glass'],
  grass: ['#7d9148', 'soft'],
  soot: ['#2b2422', 'stone'],
  // Only a blueprint has these two: nothing else in the ground is blue.
  plan: ['#2f6fc9', 'soft'],
  'plan-line': ['#eaf4ff', 'soft'],
} satisfies Record<string, [string, Finish]>;

type FindPaint = keyof typeof FIND_PAINTS;
/**
 * One shape of a drawing, from the back to the front. With a width, it's a line. A faint one lets
 * half of what is under it through, a cut one is carved into what is under it, and a glint is light on a smooth surface.
 */
export type FindPart = [
  paint: FindPaint | `${FindPaint} ${'faint' | 'cut'}` | 'glint',
  d: string,
  width?: number,
];
