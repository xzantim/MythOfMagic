import type { Part } from './pictures.data';

/**
 * Shapes that many small drawings share: leaves, petals, crystals and fur. Each function returns an
 * outline in the language of SVG paths, or a few painted parts. Angles are in degrees, where 0 is
 * straight up and 90 is to the right.
 */

const fine = (value: number): number => Math.round(value * 10) / 10;

/** The point that lies at a distance from another, and then a little to its side. */
export function away(x: number, y: number, degrees: number, far: number, side = 0): string {
  const angle = (degrees * Math.PI) / 180;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  return `${fine(x + sin * far + cos * side)} ${fine(y - cos * far + sin * side)}`;
}

/** Numbers from 0 to 1 that look random, but are the same each time. */
function dice(seed: number): () => number {
  let state = seed * 7919 + 17;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

export const disc = (x: number, y: number, rx: number, ry = rx): string =>
  `M${fine(x - rx)} ${y}a${rx} ${ry} 0 1 0 ${fine(rx * 2)} 0 ${rx} ${ry} 0 1 0-${fine(rx * 2)} 0z`;

/** A leaf that grows from a point. It can bend to one side. */
export const leaf = (
  x: number,
  y: number,
  long: number,
  wide: number,
  degrees: number,
  bend = 0,
): string => {
  const side = (at: number, by: number) => away(x, y, degrees, long * at, by + bend);
  return `M${x} ${y}C${side(0.25, -wide)} ${side(0.7, -wide * 0.8)} ${away(x, y, degrees, long)}C${side(0.7, wide * 0.8)} ${side(0.25, wide)} ${x} ${y}z`;
};

/** The veins of that leaf, for a fine line. */
export const veins = (
  x: number,
  y: number,
  long: number,
  wide: number,
  degrees: number,
  bend = 0,
): string => {
  let d = `M${x} ${y}Q${away(x, y, degrees, long * 0.5, bend)} ${away(x, y, degrees, long * 0.9)}`;
  for (const at of [0.25, 0.45, 0.63]) {
    const from = away(x, y, degrees, long * at, bend * 0.8);
    for (const side of [-1, 1]) {
      d += `M${from}L${away(x, y, degrees, long * (at + 0.16), side * wide * 0.5 + bend * 0.7)}`;
    }
  }
  return d;
};

/** Petals all around a point. */
export const petals = (
  x: number,
  y: number,
  count: number,
  long: number,
  wide: number,
  from = 0,
): string =>
  Array.from({ length: count }, (_, n) =>
    leaf(x, y, long, wide, from + (360 / count) * n, (n % 2 ? 0.1 : -0.1) * wide),
  ).join('');

/** A crystal that stands on a point, with its bright side to the left. */
export function crystal(x: number, y: number, wide: number, high: number, lean = 0): Part[] {
  const at = (along: number, up: number) =>
    `${fine(x + along * wide + lean * up)} ${fine(y - high * up)}`;
  const tip = at(-0.06, 1);
  return [
    ['dark', `M${at(-0.5, 0.02)}L${at(-0.5, 0.7)}L${tip}L${at(0.5, 0.64)}L${at(0.5, 0)}z`],
    ['tint', `M${at(-0.5, 0.02)}L${at(-0.5, 0.7)}L${at(-0.14, 0.62)}L${at(-0.12, 0)}z`],
    ['light', `M${at(-0.5, 0.7)}L${tip}L${at(-0.14, 0.62)}z`],
    ['tint', `M${tip}L${at(0.24, 0.6)}L${at(-0.14, 0.62)}z`],
    ['shine', `M${at(-0.42, 0.1)}L${at(-0.42, 0.62)}L${at(-0.32, 0.6)}L${at(-0.32, 0.22)}z`],
    ['light fine', `M${at(-0.13, 0.05)}L${at(-0.14, 0.62)}L${at(0.24, 0.6)}L${at(0.25, 0.1)}`],
  ];
}

/** An oval with a coat of fur or prickles. */
export function shag(
  x: number,
  y: number,
  rx: number,
  ry: number,
  count: number,
  deep: number,
  seed = 1,
): string {
  const roll = dice(seed);
  let d = '';
  for (let n = 0; n < count; n++) {
    const point = (at: number, out: number) => {
      const angle = ((n + at) / count) * Math.PI * 2;
      return `${fine(x + Math.sin(angle) * (rx + out))} ${fine(y - Math.cos(angle) * (ry + out))}`;
    };
    const tall = deep * (0.6 + roll() * 0.7);
    d += `${n ? 'L' : 'M'}${point(0, -deep * 0.2)}Q${point(0.2, deep * 0.3)} ${point(0.62 + roll() * 0.3, tall)}`;
  }
  return `${d}z`;
}

/** Short hairs that lie on a coat, each pointing away from the middle, for a fine line. */
export function hairs(
  x: number,
  y: number,
  rx: number,
  ry: number,
  rows: number,
  long: number,
  seed = 1,
): string {
  const roll = dice(seed);
  let d = '';
  for (let row = 1; row <= rows; row++) {
    const count = 6 + row * 5;
    for (let n = 0; n < count; n++) {
      const angle = ((n + roll() * 0.7) / count) * Math.PI * 2;
      const out = row / (rows + 0.6);
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
      const [atX, atY] = [x + sin * rx * out, y - cos * ry * out];
      const tall = long * (0.6 + roll() * 0.6);
      d += `M${fine(atX)} ${fine(atY)}L${fine(atX + sin * tall)} ${fine(atY - cos * tall)}`;
    }
  }
  return d;
}

/** Two eyes that look at you, with a light in each. A pupil can be round or a slit. */
export function eyes(
  left: number,
  right: number,
  y: number,
  r: number,
  iris: 'gold' | 'light' | 'bark' | 'leaf' = 'bark',
  pupil = 0.62,
): Part[] {
  const both = (make: (x: number) => string) => make(left) + make(right);
  return [
    ['night', both((x) => disc(x, y, fine(r * 1.22), fine(r * 1.18)))],
    [iris, both((x) => disc(x, y, r))],
    ['night', both((x) => disc(x, y, fine(r * pupil), fine(r * 0.72)))],
    ['shine', both((x) => disc(fine(x - r * 0.34), fine(y - r * 0.4), fine(r * 0.3)))],
    ['shine', both((x) => disc(fine(x + r * 0.36), fine(y + r * 0.4), fine(r * 0.13)))],
  ];
}
