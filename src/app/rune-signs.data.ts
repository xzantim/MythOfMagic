import type { RuneId } from './game.data';
import { away, disc, leaf } from './picture-shapes';
import { Part, RUNE_STONE } from './pictures.data';

/**
 * The sign on every rune. What each one shows is in the notes: PLANT_NOTES, WOOD_NOTES and METAL_NOTES.
 * A new note needs a sign that fits it.
 */
interface Sign {
  /** The strokes of the chisel. */
  line?: string;
  /** What is cut out as a whole, such as a dot. */
  solid?: string;
  /** A shadow of the sign on the stone. */
  shadow?: string;
  /** Thin and worn strokes. */
  isWorn?: boolean;
}

/** Lines that start at one distance from the middle and end at another, all the way round. */
const rays = (count: number, from: number, to: number): string =>
  Array.from({ length: count }, (_, n) => {
    const angle = (n * 360) / count;
    return `M${away(24, 24, angle, from)}L${away(24, 24, angle, to)}`;
  }).join('');

/** In the order of the tiers. */
const PLANT_SIGNS: Sign[] = [
  { line: 'M23 38V10M23 21l8-7M23 29l-8-7' },
  { line: 'M31 10A14.5 14.5 0 0 0 31 38' },
  { line: 'M13 12v24M35 12v24M24 12c5 7 6 11 6 15a6 6 0 0 1-12 0c0-4 4-7 6-15z' },
  { line: rays(6, 0, 14) },
  {
    line: 'M24 9l4.5 10 10.5 1-8 7 2.5 10.5-9.5-5.5-9.5 5.5 2.5-10.5-8-7 10.5-1z',
  },
  { line: 'M14 38C20 30 34 24 31 14c-2-6-12-6-14 0-3 10 11 16 17 24' },
  {
    line: 'M9 12h29M12 12v18a3 3 0 0 0 5.5 0v-3M21.5 12v18a3 3 0 0 0 5.5 0v-3M31 12v18a3 3 0 0 0 5.5 0v-3',
  },
  { line: disc(24, 24, 6) + rays(9, 10, 15) },
  { line: 'M10 30h28M14 30a10 10 0 0 1 20 0' },
  { line: 'M14 14h20v20H14z' },
  {
    line: 'M9 20q6 8 12 0M27 20q6 8 12 0M11 28l-1 3M15 29v3M19 28l1 3M29 28l-1 3M33 29v3M37 28l1 3',
  },
  { line: 'M13 34C12 20 20 8 25 16s-10 14-2 18 14-8 12-18' },
  { line: 'M24 9c9 4 10 17 6 24-3 5-9 5-12 0-4-7-3-20 6-24zM24 17v15' },
  { line: 'M24 9v30M17 16l7-7 7 7M17 32l7 7 7-7' },
  { line: 'M14 38l16-17-6-11-6 11 16 17' },
  { line: 'M26 25q9 4 6 14', solid: disc(21, 19, 8.5) },
  { line: 'M24 8v9M24 17l-7 8M24 17l7 8M17 25l-4 12M17 25l4 12M31 25l-4 12M31 25l4 12' },
  { line: 'M10 25q7-7 14-2 7-5 14 2-6 8-14 8t-14-8zM24 9v28' },
  { line: 'M12 14q6-9 12 0t12 0M12 24q6-9 12 0t12 0', shadow: 'M12 36q12-5 24 0-12 5-24 0z' },
  { line: 'M14 10v28M34 10v28' },
  { line: disc(24, 24, 13) },
  { line: 'M12 9l2 9M24 7v11M36 9l-2 9M11 23h26q-1 14-13 15-12-1-13-15z' },
  { line: 'M10 34h28M24 28V11M17 18l7-7 7 7' },
  { line: 'M9 24q15-18 30 0-15 18-30 0z', solid: disc(24, 24, 4) },
  { line: rays(9, 0, 15) },
  { line: 'M11 34V14l6 5-6 6M21 34V14l7 20V14M36 14v20M33 24h6' },
  { line: 'M24 24V9M24 24l13-7M24 24l13 7M24 24v15M24 24l-13 7' },
];

const WOOD_SIGNS: Sign[] = [
  { line: 'M24 39V10M24 26l10-11M24 26L14 15' },
  { line: 'M20 9v17M28 9v17M20 26l-8 11M28 26l8 11M24 27v12' },
  { line: 'M12 37l8-26M20 37l8-26M28 37l8-26' },
  { line: 'M10 28h28q-3 9-9 9H19q-6 0-9-9zM24 28V8M24 10l9 12h-9' },
  { line: 'M24 39V29L11 22M24 29l-8-16M24 29V8M24 29l8-16M24 29l13-7' },
  { line: 'M10 38h28M17 38V13M31 38V13M13 13h22M17 26h14' },
  { line: 'M24 9v30M15 30l9 9 9-9M15 14h18' },
  { line: 'M13 37V11l11 12 11-12v26' },
  { line: 'M12 11h24v13c0 8-6 12-12 15-6-3-12-7-12-15zM24 11v28M12 22h24' },
  { line: 'M24 5v37' },
  { line: 'M24 8v32M24 13l8-4M24 19l-8-4M24 25l8-4M24 31l-8-4M24 37l8-4' },
  { line: 'M16 39l3-13q1-9 9-9M19 26l7 13M23 20l11 5M35 20v19', solid: disc(32, 13, 4) },
  { line: 'M12 38L35 10M20 28l-3-11M27 20l10 3M13 24l19 14' },
  { line: 'M14 39V11M34 39V11M10 11h28' },
  { line: 'M24 8v32M24 18L14 10M24 18l10-8M24 30l-10 8M24 30l10 8' },
  { line: 'M13 39l4-12L30 9l7 5-13 18zM17 27l7 5' },
  { line: 'M18 38V11l12 6-12 8 13 13', isWorn: true },
  { line: 'M13 10l9 13M35 38l-9-13' },
  { line: 'M8 30c5-14 9-14 12-5s7 9 9-1 5-10 10-6' },
  { line: 'M24 8v32M19 11l-7 7 7 7-7 7M29 11l7 7-7 7 7 7' },
  { line: 'M24 24c-5-9-14-9-14 0s9 9 14 0 14-9 14 0-9 9-14 0z' },
  { line: 'M13 23h22M16 23c0 8 4 13 8 16 4-3 8-8 8-16M15 18l-2-9 7 4 4-6 4 6 7-4-2 9z' },
  { line: 'M12 38h24M16 38V26h16v12M24 26V14M24 18q7 0 8-8M24 21q-6 0-7-7' },
  { line: 'M24 18v12' },
  {
    line: 'M24 38V16M24 22l-9-5M24 22l9-5M24 29l-11-4M24 29l11-4M24 37l-9 3M24 37l9 3M18 8q4-2 6 3 2-5 6-3',
  },
  { line: 'M12 36L36 12' },
  { line: 'M9 39l16-16M25 23l-1-11M25 23l6-10M25 23l11-4M25 23l11 3' },
];

/** A line that winds outwards from the middle. */
const spiral = (turns: number, gap: number): string =>
  Array.from(
    { length: turns * 12 + 1 },
    (_, n) => `${n ? 'L' : 'M'}${away(24, 24, n * 30, (n * gap) / 12)}`,
  ).join('');

const METAL_SIGNS: Sign[] = [
  { line: 'M17 13l14 24M31 13L17 37M24 9v30' },
  { line: 'M24 19v20', solid: 'M12 10h24v9H12z' },
  { line: 'M27 9A15 15 0 0 0 27 39A20 20 0 0 1 27 9zM8 24h30' },
  { line: disc(24, 24, 13), solid: disc(24, 24, 3.5) },
  { line: 'M12 13h24v8H12v8h24v8H12' },
  { solid: 'M13 13h22v22H13z' },
  { line: 'M12 12h24M12 20h15M12 28h22M12 36h9' },
  { line: 'M12 39V14h11v25M12 14V9M17.5 14V9M23 14V9M27 36q3-6 6 0t6-1M27 28q3-6 6 0t6-1' },
  { line: 'M9 24h30', solid: 'M15 22a9 9 0 0 1 18 0z', shadow: 'M20 27h8l7 15q-11 3-22 0z' },
  {
    line: 'M14 39V18a10 9 0 0 1 20 0v21M11 28h26',
    solid: disc(10, 26, 2.3) + disc(10, 30, 2.3) + disc(38, 26, 2.3) + disc(38, 30, 2.3),
  },
  { line: 'M17 37V11l9 8-9 7', shadow: 'M18 38L31 17l7 10-10 3-7 9z' },
  { line: 'M18 14a4 4 0 1 0-4 4h20a4 4 0 1 0-4-4v20a4 4 0 1 0 4-4H14a4 4 0 1 0 4 4z' },
  { line: 'M9 30c4-18 10-19 10-11s-5 15 0 11 4-10 7-4 4 4 5-1 3-2 8 3M13 37h20' },
  { line: 'M13 33c4-3 2-19 11-21 9 2 7 18 11 21zM24 12V8', solid: disc(24, 37.5, 2.8) },
  { line: disc(24, 24, 15) + 'M24 34c-11-8-9-16-5-16 3 0 5 2 5 5 0-3 2-5 5-5 4 0 6 8-5 16z' },
  { solid: disc(24, 25, 5) },
  { line: 'M14 9h13l8 8v22H14zM27 9v8h8' },
  { line: 'M10 37q14 0 16-13T37 9' },
  { line: spiral(3, 4.8) },
  { line: 'M31 38V11l-12 6 12 8-13 13' },
  { line: 'M24 6c10 10 13 15 13 21a13 13 0 0 1-26 0c0-7 7-10 13-21zM20 38V26h8v12' },
  { line: 'M15 39V9M11 9h8M15 26h18v13M15 33h18' },
  { line: 'M14 32V9h20v23zM16 36l-2 4M24 36v4M32 36l2 4', solid: disc(30, 21, 1.6) },
  {},
  { line: 'M24 27v7M24 34l-6 6M24 34l6 6M24 29l-9-9M24 29l9-9M15 9h18v9H15z' },
  { line: 'M14 14l20 20M34 14L14 34' },
  { line: 'M10 36l11-10 5 4 14-17' },
];

/** So that the three kinds can be told apart: a leaf, a twig and two rivets. */
const MARKS: Record<'plant' | 'wood' | 'metal', Part[]> = {
  plant: [['leaf', leaf(9, 41, 11, 3, 28) + leaf(9, 41, 9, 2.5, 72)]],
  wood: [
    ['wood', 'M3 38l13 4-1 3-13-4z'],
    ['leaf', leaf(8, 40, 8, 2.5, 20)],
  ],
  metal: [['gold', disc(8, 40, 2.6) + disc(14.5, 43, 2.6)]],
};

function draw(kind: keyof typeof MARKS, { line, solid, shadow, isWorn }: Sign): Part[] {
  const parts: Part[] = [...RUNE_STONE];
  if (shadow) parts.push(['night', shadow]);
  if (solid) parts.push(['night line', solid], ['tint', solid]);
  if (line && isWorn) parts.push(['night fine', line], ['tint fine', line]);
  else if (line) parts.push(['night line', line], ['tint line', line], ['light fine', line]);
  return [...parts, ...MARKS[kind]];
}

const drawAll = (kind: keyof typeof MARKS, signs: Sign[]) =>
  signs.map((sign, index) => [`${kind}Rune${index + 1}`, draw(kind, sign)]);

export const RUNE_DRAWINGS = Object.fromEntries([
  ...drawAll('plant', PLANT_SIGNS),
  ...drawAll('wood', WOOD_SIGNS),
  ...drawAll('metal', METAL_SIGNS),
]) as Record<RuneId, Part[]>;
