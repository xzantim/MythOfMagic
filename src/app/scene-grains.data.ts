/** What a thing in a landscape can be made of. */
export type Grain = 'stone' | 'brick' | 'turf' | 'wood' | 'slate' | 'leaf';

/**
 * The marks that show what something is made of, on a tile that repeats. All of them are filled
 * shapes: the dark ones are the gaps, and the light ones are what the moon catches.
 */
interface GrainTile {
  width: number;
  height: number;
  dark: string;
  light: string;
}

/** A thin mark from one point to another, thicker in the middle, like one touch of a brush. */
const touch = (x: number, y: number, right: number, down: number, thick = 0.5): string =>
  `M${x} ${y}q${right / 2 - thick} ${down / 2 - thick} ${right} ${down} ${-right / 2 - thick} ${-down / 2 + thick} ${-right} ${-down}z`;
/** The same mark at several points. */
const touches = (
  [right, down, thick]: [number, number, number?],
  ...points: [number, number][]
): string => points.map(([x, y]) => touch(x, y, right, down, thick)).join('');
/** A long flat box, for the gaps between bricks and boards. */
const gap = (x: number, y: number, right: number, down: number): string =>
  `M${x} ${y}h${right}v${down}h-${right}z`;
/** A small leaf that points to the lower left or the lower right. */
const leaf = (x: number, y: number, right: number, down: number): string =>
  `M${x} ${y}q${right} 0 ${right} ${down}q${-right} 0 ${-right} ${-down}z`;

export const GRAINS: Record<Grain, GrainTile> = {
  stone: {
    width: 37,
    height: 29,
    dark:
      touches([5, 1, 0.6], [3, 5], [22, 9], [12, 21]) +
      touches([3, 2.4, 0.5], [15, 4], [29, 20], [5, 14]) +
      'M9 9l1.6 3-.4 2.6 1.2 2.4-1.9-2.300.3-2.6zM26 2l-1 2.5 1.4 2-2-1.9zM31 13l1.3 2.8-.7 1.7z',
    light:
      touches([6, 0.6, 0.6], [8, 2], [25, 14], [2, 24], [18, 26]) +
      touches([2.5, 1, 0.5], [17, 12], [32, 6], [11, 17], [27, 24]),
  },
  brick: {
    width: 18,
    height: 12,
    dark:
      gap(0, 3.6, 18, 0.4) +
      gap(0, 7.6, 18, 0.4) +
      gap(0, 11.6, 18, 0.4) +
      gap(3, 0, 0.4, 3.6) +
      gap(9, 0, 0.4, 3.6) +
      gap(15, 0, 0.4, 3.6) +
      gap(0, 4, 0.4, 3.6) +
      gap(6, 4, 0.4, 3.6) +
      gap(12, 4, 0.4, 3.6) +
      gap(4.5, 8, 0.4, 3.6) +
      gap(11, 8, 0.4, 3.6) +
      gap(16, 8, 0.4, 3.6) +
      'M11.4 8H16v3.6h-4.6z',
    light:
      gap(3.4, 0, 5.6, 0.35) +
      gap(9.4, 0, 5.6, 0.35) +
      gap(0.4, 4, 5.6, 0.35) +
      gap(12.4, 4, 5.6, 0.35) +
      gap(4.9, 8, 6.1, 0.35) +
      'M9.4 0H15v3.6H9.4z',
  },
  turf: {
    width: 31,
    height: 19,
    dark:
      touches([0.8, 4, 0.9], [2, 3], [11, 1], [21, 5], [27, 11], [7, 12]) +
      touches([-1, 3.6, 0.9], [6, 2], [16, 9], [25, 3], [13, 13], [30, 2], [3, 9], [20, 13]),
    light:
      touches([1, -3.4, 0.75], [4, 7], [14, 6], [23, 15], [9, 17], [29, 8]) +
      touches([-0.8, -3, 0.75], [18, 5], [12, 11], [27, 18], [2, 17], [8, 8], [21, 11]),
  },
  wood: {
    width: 34,
    height: 14,
    dark:
      gap(0, 4.4, 34, 0.45) +
      gap(0, 9, 34, 0.45) +
      gap(0, 13.55, 34, 0.45) +
      gap(9, 0, 0.4, 4.4) +
      gap(26, 4.8, 0.4, 4.2) +
      gap(15, 9.4, 0.4, 4.2) +
      touches([9, 0.5, 0.35], [12, 2], [2, 6.5], [18, 11.5]) +
      'M20 6.5a1.500.8 0 1 0 3 0 1.500.8 0 1 0-3 0z',
    light:
      gap(0, 0, 34, 0.35) +
      gap(0, 4.85, 34, 0.35) +
      gap(0, 9.45, 34, 0.35) +
      touches([8, -0.4, 0.35], [22, 3], [10, 7.5], [3, 12]),
  },
  slate: {
    width: 16,
    height: 10,
    dark:
      gap(0, 4.5, 16, 0.5) +
      gap(0, 9.5, 16, 0.5) +
      gap(2, 0, 0.35, 4.5) +
      gap(7.5, 0, 0.35, 4.5) +
      gap(12.5, 0, 0.35, 4.5) +
      gap(5, 5, 0.35, 4.5) +
      gap(10, 5, 0.35, 4.5) +
      gap(15, 5, 0.35, 4.5) +
      'M10.35 5H15v4.5h-4.65z',
    light: gap(0, 0, 16, 0.35) + gap(0, 5, 16, 0.35),
  },
  leaf: {
    width: 26,
    height: 20,
    dark:
      leaf(3, 2, 3, 3) +
      leaf(14, 3, -3, 3) +
      leaf(20, 9, 3, 3) +
      leaf(9, 11, 3, 3) +
      leaf(25, 1, -3, 3) +
      leaf(5, 15, -3, 3) +
      leaf(18, 15, -3, 3),
    light:
      leaf(8, 5, -3, 3) +
      leaf(18, 3, 3, 3) +
      leaf(4, 9, -2.6, 2.6) +
      leaf(13, 14, -3, 3) +
      leaf(23, 14, -3, 3) +
      leaf(15, 8, 2.6, 2.6) +
      leaf(9, 17, 2.6, 2.6),
  },
};
