import { RuinId, ruinIndex } from './archaeology.data';

/**
 * The rules of the digging mini game. These are plain functions without anything from Angular: each
 * takes a dig and returns a new one, so they are easy to test. ArchaeologyService keeps the dig in a
 * signal, and the DigSite component draws it.
 */

/** The ground is this many tiles wide, and as many deep. Tiles are numbered from 0, row by row. */
export const DIG_SIZE = 6;
const TILES = DIG_SIZE * DIG_SIZE;

export type FindKind = 'shards' | 'cache' | 'page' | 'artefact' | 'map' | 'wonder';
export type Tool = 'trowel' | 'pick';

export interface Find {
  kind: FindKind;
  tiles: number[];
  /** Whether the point of the pickaxe hit it. */
  chipped: boolean;
}

export interface Dig {
  ruin: RuinId;
  /** Whether the player followed a lead here. Then there is more in the ground. */
  rich: boolean;
  strokesLeft: number;
  strokes: number;
  finds: Find[];
  /** The tiles under a stone slab, which take the trowel two strokes. */
  slabs: number[];
  /** The tiles that the player has uncovered. */
  open: number[];
}

/** What there is to find, with the shape that it has in the ground, as rows and columns from its corner. */
export const FIND_KINDS: {
  id: FindKind;
  name: string;
  picture: string;
  shape: [number, number][];
  /** How often it turns up, compared with the others, without and with a lead. */
  weight: number;
  richWeight: number;
}[] = [
  // prettier-ignore
  { id: 'shards', name: 'Pot of shards', picture: '🏺', shape: [[0, 0], [0, 1]], weight: 46, richWeight: 38 },
  // prettier-ignore
  { id: 'cache', name: 'Cache', picture: '📦', shape: [[0, 0], [0, 1], [0, 2]], weight: 26, richWeight: 20 },
  // prettier-ignore
  { id: 'artefact', name: 'Artefact', picture: '🗿', shape: [[0, 0], [1, 0], [1, 1]], weight: 12, richWeight: 20 },
  // prettier-ignore
  { id: 'page', name: 'Blueprint page', picture: '📜', shape: [[0, 0], [0, 1], [1, 0], [1, 1]], weight: 8, richWeight: 14 },
  { id: 'map', name: 'Scrap of map', picture: '🧭', shape: [[0, 0]], weight: 8, richWeight: 8 },
  // Its weight is 0, because luck decides about it before the rest.
  // prettier-ignore
  { id: 'wonder', name: 'Wonder', picture: '🌟', shape: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], weight: 0, richWeight: 0 },
];

/** What one use of each tool takes. */
export const PICK_STROKES = 3;
const SLAB_STROKES = 2;
const FIRST_STROKES = 14;
/** Each of these many levels gives one more stroke. */
export const LEVELS_PER_STROKE = 8;
const LEAD_STROKES = 2;

export const strokesFor = (level: number, rich: boolean): number =>
  FIRST_STROKES + Math.floor(level / LEVELS_PER_STROKE) + (rich ? LEAD_STROKES : 0);

const rowOf = (tile: number): number => Math.floor(tile / DIG_SIZE);
const columnOf = (tile: number): number => tile % DIG_SIZE;

/** The tiles around a tile: all eight, or without the corners. */
function around(tile: number, corners: boolean): number[] {
  const near: number[] = [];
  for (let other = 0; other < TILES; other++) {
    const rows = Math.abs(rowOf(other) - rowOf(tile));
    const columns = Math.abs(columnOf(other) - columnOf(tile));
    if (corners ? Math.max(rows, columns) === 1 : rows + columns === 1) near.push(other);
  }
  return near;
}

/** Turns a shape by a quarter, some number of times. */
function turn(shape: [number, number][], times: number): [number, number][] {
  if (times === 0) return shape;
  const highest = Math.max(...shape.map(([row]) => row));
  return turn(
    shape.map(([row, column]) => [column, highest - row]),
    times - 1,
  );
}

/**
 * How many quarter turns to the right a find lies at. The tiles of a find stay in the order of its
 * shape, so the first tile always holds the same part of it.
 */
export function turnsOf({ kind, tiles }: Find): number {
  const { shape } = FIND_KINDS.find(({ id }) => id === kind)!;
  const top = Math.min(...tiles.map(rowOf));
  const left = Math.min(...tiles.map(columnOf));
  const lies = tiles.map((tile) => [rowOf(tile) - top, columnOf(tile) - left]).join();
  return Math.max(
    0,
    [0, 1, 2, 3].findIndex((times) => turn(shape, times).join() === lies),
  );
}

/** Every way that a shape fits on tiles that are still free. */
function placesFor(shape: [number, number][], taken: Set<number>): number[][] {
  const places: number[][] = [];
  for (let corner = 0; corner < TILES; corner++) {
    const spots = shape.map(([row, column]) => [rowOf(corner) + row, columnOf(corner) + column]);
    if (spots.some(([row, column]) => row >= DIG_SIZE || column >= DIG_SIZE)) continue;
    const tiles = spots.map(([row, column]) => row * DIG_SIZE + column);
    if (!tiles.some((tile) => taken.has(tile))) places.push(tiles);
  }
  return places;
}

/** What GameService decides about a dig before it starts. */
export interface DigPlan {
  level: number;
  rich: boolean;
  /** Without pages left to find, their share goes to the other finds. */
  hasPages: boolean;
  hasWonder: boolean;
}

/**
 * Buries some finds. `random` works like Math.random(), and is an argument so that a test can decide
 * what it gives.
 */
export function createDig(
  ruin: RuinId,
  { level, rich, hasPages, hasWonder }: DigPlan,
  random: () => number = Math.random,
): Dig {
  const index = ruinIndex(ruin);
  const pick = <T>(list: T[]): T => list[Math.floor(random() * list.length)];
  const weightOf = (kind: (typeof FIND_KINDS)[number]) =>
    kind.id === 'page' && !hasPages ? 0 : rich ? kind.richWeight : kind.weight;
  const all = FIND_KINDS.reduce((sum, kind) => sum + weightOf(kind), 0);

  const finds: Find[] = [];
  const taken = new Set<number>();
  if (hasWonder) {
    const { shape } = FIND_KINDS.find(({ id }) => id === 'wonder')!;
    const tiles = pick(placesFor(shape, taken));
    for (const tile of tiles) taken.add(tile);
    finds.push({ kind: 'wonder', tiles, chipped: false });
  }
  // The deeper ruins hold a little more: four things in the first three, and up to six in the last.
  const count = 4 + (index >= 3 ? 1 : 0) + (index >= 7 ? 1 : 0) + (rich ? 1 : 0) + finds.length;
  while (finds.length < count) {
    let left = random() * all;
    const kind = FIND_KINDS.find((each) => (left -= weightOf(each)) < 0) ?? FIND_KINDS[0];
    const places = placesFor(turn(kind.shape, Math.floor(random() * 4)), taken);
    if (places.length === 0) continue; // no room for this shape, so try another
    const tiles = pick(places);
    for (const tile of tiles) taken.add(tile);
    finds.push({ kind: kind.id, tiles, chipped: false });
  }

  const bare = Array.from({ length: TILES }, (_, tile) => tile);
  const slabs = Array.from(
    { length: 3 + index },
    () => bare.splice(Math.floor(random() * bare.length), 1)[0],
  );
  const strokes = strokesFor(level, rich);
  return { ruin, rich, strokesLeft: strokes, strokes, finds, slabs, open: [] };
}

/** The find that a tile belongs to, whether the player knows it or not. */
export const findAt = (dig: Dig, tile: number): Find | undefined =>
  dig.finds.find(({ tiles }) => tiles.includes(tile));

/** The tile where light comes through the ground, if there is a wonder that the player can still uncover. */
export function glimmerAt(dig: Dig): number | null {
  const wonder = dig.finds.find(({ kind }) => kind === 'wonder');
  // The third tile of its shape is the middle one.
  return wonder && !isWhole(dig, wonder) && !isOver(dig) ? wonder.tiles[2] : null;
}

/** How many of the eight tiles around this one have something in them. */
export const hintAt = (dig: Dig, tile: number): number =>
  around(tile, true).filter((near) => findAt(dig, near)).length;

/** Whether all of a find is uncovered. */
export const isWhole = (dig: Dig, { tiles }: Find): boolean =>
  tiles.every((tile) => dig.open.includes(tile));

export const wholeFinds = (dig: Dig): Find[] => dig.finds.filter((find) => isWhole(dig, find));
export const isSwept = (dig: Dig): boolean => wholeFinds(dig).length === dig.finds.length;

/** The strokes that a tool takes on a tile, or null if it can't be used there. */
export function strokeCost(dig: Dig, tool: Tool, tile: number): number | null {
  if (tool === 'pick') {
    // The point can go in where the ground is open already. Something has to be left to break.
    const closed = [tile, ...around(tile, false)].some((each) => !dig.open.includes(each));
    return closed ? PICK_STROKES : null;
  }
  if (dig.open.includes(tile)) return null;
  return dig.slabs.includes(tile) ? SLAB_STROKES : 1;
}

export function canStrike(dig: Dig, tool: Tool, tile: number): boolean {
  const cost = strokeCost(dig, tool, tile);
  return cost !== null && cost <= dig.strokesLeft && !isSwept(dig);
}

/**
 * Uncovers a tile, or with the pickaxe also the four beside it. Its point chips what it hits. A
 * wonder comes out whole at the first touch, because losing one to a bad guess would be cruel.
 */
export function strike(dig: Dig, tool: Tool, tile: number): Dig {
  if (!canStrike(dig, tool, tile)) return dig;
  const hit = tool === 'pick' ? [tile, ...around(tile, false)] : [tile];
  const wonder = dig.finds.find(({ kind }) => kind === 'wonder');
  if (wonder && hit.some((each) => wonder.tiles.includes(each))) hit.push(...wonder.tiles);
  const chips = tool === 'pick' && !dig.open.includes(tile);
  return {
    ...dig,
    strokesLeft: dig.strokesLeft - strokeCost(dig, tool, tile)!,
    open: [...new Set([...dig.open, ...hit])],
    finds: dig.finds.map((find) =>
      chips && find.kind !== 'wonder' && find.tiles.includes(tile)
        ? { ...find, chipped: true }
        : find,
    ),
  };
}

/** A dig is over when everything is found, or when the strokes left are too few for any tile. */
export function isOver(dig: Dig): boolean {
  for (let tile = 0; tile < TILES; tile++) {
    if (canStrike(dig, 'trowel', tile) || canStrike(dig, 'pick', tile)) return false;
  }
  return true;
}

/** The share of the tiles with something in them that the player uncovered, from 0 to 1. */
export function shareFound({ finds, open }: Dig): number {
  const tiles = finds.flatMap((find) => find.tiles);
  return tiles.filter((tile) => open.includes(tile)).length / tiles.length;
}

/**
 * Plays a whole dig the way that the crew does. They finish what they have started on, but they
 * don't read the numbers, so a player who does finds more.
 */
export function digByCrew(dig: Dig, random: () => number = Math.random): Dig {
  while (!isOver(dig)) {
    const closed = Array.from({ length: TILES }, (_, tile) => tile).filter((tile) =>
      canStrike(dig, 'trowel', tile),
    );
    if (closed.length === 0) break; // only the pickaxe would still work, and they don't carry one
    const started = dig.finds.filter(
      (find) => !isWhole(dig, find) && find.tiles.some((tile) => dig.open.includes(tile)),
    );
    const beside = closed.filter((tile) =>
      around(tile, false).some((near) =>
        started.some(({ tiles }) => tiles.includes(near) && dig.open.includes(near)),
      ),
    );
    const glimmer = glimmerAt(dig);
    const light = closed.filter((tile) => tile === glimmer);
    const choices = [light, beside, closed].find((tiles) => tiles.length > 0)!;
    dig = strike(dig, 'trowel', choices[Math.floor(random() * choices.length)]);
  }
  return dig;
}

/** Reads a dig from a save, or returns null if it isn't one that could go on. */
export function readDig(saved: unknown): Dig | null {
  const dig = saved as Dig | null | undefined;
  const isTile = (tile: unknown) =>
    Number.isInteger(tile) && Number(tile) >= 0 && Number(tile) < TILES;
  const areTiles = (tiles: unknown) => Array.isArray(tiles) && tiles.every(isTile);
  const valid =
    !!dig &&
    ruinIndex(dig.ruin) >= 0 &&
    [dig.strokes, dig.strokesLeft].every((strokes) => Number.isInteger(strokes) && strokes >= 0) &&
    dig.strokes > 0 &&
    areTiles(dig.slabs) &&
    areTiles(dig.open) &&
    Array.isArray(dig.finds) &&
    dig.finds.length > 0 &&
    dig.finds.every(
      (find) =>
        FIND_KINDS.some(({ id }) => id === find?.kind) &&
        areTiles(find.tiles) &&
        find.tiles.length > 0,
    );
  return valid ? dig : null;
}
