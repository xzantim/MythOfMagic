import type { Drawing } from './picture-paint';
import { disc, shag } from './picture-shapes';
import { Part, PlantShape, partsOf } from './pictures.data';
import { PLANT_DRAWINGS } from './plant-drawings.data';

const round = (value: number): number => Math.round(value * 100) / 100;

/** The same outline, smaller and in another place. It has to begin with a capital M, as they all do. */
export function shrink(d: string, size: number, x: number, y: number): string {
  return d.replace(/([a-z])([^a-z]*)/gi, (_, command: string, rest: string) => {
    const isPlace = command === command.toUpperCase();
    const kind = command.toUpperCase();
    const numbers = (rest.match(/-?(\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    const moved = numbers.map((value, at) => {
      // An arc has two radii, three numbers that stay as they are, and then a point.
      const part = kind === 'A' ? at % 7 : 5 + (at % 2);
      if (part >= 2 && part <= 4) return value;
      const isDown = kind === 'V' || (kind !== 'H' && part === 6);
      return round(value * size + (isPlace && part >= 5 ? (isDown ? y : x) : 0));
    });
    return command + moved.join(' ');
  });
}

/** One plant in the bed. Its lines have to be thinner too. */
const planted = (plant: Part[], size: number, x: number, y: number): Part[] =>
  plant
    .filter(([paint]) => paint !== 'haze')
    .map(([paint, d, wide]) => {
      const [name, line] = paint.split(' ');
      const placed = shrink(d, size, x, y);
      if (line === 'line') return [paint, placed, (wide ?? 2.5) * size];
      return [line ? `${name} hair` : name, placed] as Part;
    });

const BED: Part[] = [
  ['bark', shag(24, 34, 20, 2.5, 30, 1, 2)],
  ['wood', 'M2 34.5h44v5H2zM5 39h38l-1.5 7h-35z'],
  ['bark fine', 'M2 39.5h44M4 37q9 1 18 0t20 0M16 40v6M32 40v6'],
  ['iron', disc(5, 37, 0.8) + disc(43, 37, 0.8)],
];

const garden = (shape: PlantShape): Drawing['parts'] => {
  const plant = partsOf(shape) ?? (PLANT_DRAWINGS as Partial<Record<string, Part[]>>)[shape]!;
  // Only the top of a root would be above the ground, so the bed is in front of the rest.
  const deep = shape === 'root' ? 5 : 0;
  return [
    ...planted(plant, 0.52, 0, 10.5 + deep),
    ...planted(plant, 0.52, 23.5, 10.5 + deep),
    ...planted(plant, 0.68, 8, 2.5 + deep),
    ...BED,
  ];
};

const SHAPES: PlantShape[] = [
  'sprig',
  'flower',
  'root',
  'fern',
  'vine',
  'thistle',
  'rose',
  'orchid',
  'bell',
  'goblet',
];

/** The gardens on the Buildings tab: a wooden bed with three of the plants that grow there. */
export const GARDEN_DRAWINGS = Object.fromEntries(
  SHAPES.map((shape) => [`${shape}Garden`, garden(shape)]),
) as Record<`${PlantShape}Garden`, Drawing['parts']>;
