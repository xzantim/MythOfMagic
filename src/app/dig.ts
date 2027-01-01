import { ALL_ARTEFACTS, RUINS, RuinId, pickArtefact, ruinIndex } from './archaeology.data';
import { FAMILIARS, FamiliarId, MAX_FAMILIAR_LEVEL } from './familiars.data';
import { KNACKS, KnackId } from './knacks.data';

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
  /** Which artefact it is, so that the ground can show it. Older digs don't have this. */
  artefact?: string;
}

/** A familiar in a dig, with the level that it had at the start. */
export interface Helper {
  id: FamiliarId;
  level: number;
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
  /** Covered tiles that the player can see into, thanks to a familiar, an oil or a ritual. */
  known: number[];
  /** The familiar that came along, with the level that it had at the start. */
  helper: Helper | null;
  /** A second one, for a player with that seal. Older digs don't have this. */
  second?: Helper | null;
  /** Whether a wisp led the player here, which makes them very lucky. */
  trail?: boolean;
  /** How many more times the pickaxe takes only one stroke. */
  lightPicks: number;
}

/** What there is to find, with the tiles that it takes up, written as in Artefact. */
export const FIND_KINDS: {
  id: FindKind;
  name: string;
  picture: string;
  shape: string;
  /** How often it turns up, compared with the others, without and with a lead. */
  weight: number;
  richWeight: number;
}[] = [
  { id: 'shards', name: 'Pot of shards', picture: '🏺', shape: 'XX', weight: 46, richWeight: 38 },
  { id: 'cache', name: 'Cache', picture: '📦', shape: 'XXX', weight: 26, richWeight: 20 },
  // Every artefact has a shape of its own.
  { id: 'artefact', name: 'Artefact', picture: '🗿', shape: '', weight: 12, richWeight: 20 },
  { id: 'page', name: 'Blueprint page', picture: '📜', shape: 'XX/XX', weight: 8, richWeight: 14 },
  { id: 'map', name: 'Lead', picture: '🧭', shape: 'X', weight: 8, richWeight: 8 },
  // Its weight is 0, because luck decides about it before the rest.
  // prettier-ignore
  { id: 'wonder', name: 'Wonder', picture: '🌟', shape: '.X./XXX/.X.', weight: 0, richWeight: 0 },
];

/** The tiles of a shape, as rows and columns from its corner. */
type Shape = [row: number, column: number][];

/** The tiles that a find of this kind takes up. For an artefact, it depends on which one it is. */
export function shapeOf(kind: FindKind, artefact?: string | null): Shape {
  const { shape } =
    ALL_ARTEFACTS.find(({ id }) => kind === 'artefact' && id === artefact) ??
    FIND_KINDS.find(({ id }) => id === kind)!;
  return shape
    .split('/')
    .flatMap((line, row) =>
      [...line].flatMap((spot, column): Shape => (spot === 'X' ? [[row, column]] : [])),
    );
}

/** What one use of each tool takes. */
export const PICK_STROKES = 3;
const LIGHT_PICK_STROKES = 1;
const SLAB_STROKES = 2;
const FIRST_STROKES = 14;
/** Each of these many levels gives one more stroke. */
export const LEVELS_PER_STROKE = 8;
const LEAD_STROKES = 2;
/** An artefact with this many tiles gives one more stroke, so that it's as easy to dig up as a small one. */
const BIG_ARTEFACT = 5;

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
function turn(shape: Shape, times: number): Shape {
  if (times === 0) return shape;
  const highest = Math.max(...shape.map(([row]) => row));
  return turn(
    shape.map(([row, column]): Shape[number] => [column, highest - row]),
    times - 1,
  );
}

/**
 * How many quarter turns to the right a find lies at. The tiles of a find stay in the order of its
 * shape, so the first tile always holds the same part of it.
 *
 * It gives null for an artefact in a dig from an older save, where all of them had the same shape.
 */
export function turnsOf({ kind, artefact, tiles }: Find): number | null {
  const shape = shapeOf(kind, artefact);
  const top = Math.min(...tiles.map(rowOf));
  const left = Math.min(...tiles.map(columnOf));
  const lies = tiles.map((tile) => [rowOf(tile) - top, columnOf(tile) - left]).join();
  return [0, 1, 2, 3].find((times) => turn(shape, times).join() === lies) ?? null;
}

/** Every way that a shape fits on tiles that are still free. */
function placesFor(shape: Shape, taken: Set<number>): number[][] {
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
  /** How lucky the player is. It helps with rare artefacts. */
  luck: number;
  helper?: Helper | null;
  second?: Helper | null;
  trail?: boolean;
  /** How many tiles an oil lights up, whatever is in them. */
  lit?: number;
  /** How many tiles with something in them a ritual shows. */
  shown?: number;
}

/** How much a dig gets from its familiars' knacks, or 0 if none of them can do this. */
export function helpWith({ helper, second }: Pick<Dig, 'helper' | 'second'>, id: KnackId): number {
  const able = [helper, second].find((each) => each && KNACKS[each.id].id === id);
  return able ? KNACKS[able.id].amount(able.level) : 0;
}

/** Takes some things from a list by chance, or all of them if there are fewer. */
function draw<T>(list: T[], count: number, random: () => number): T[] {
  const left = [...list];
  const drawn: T[] = [];
  while (drawn.length < count && left.length > 0) {
    drawn.push(left.splice(Math.floor(random() * left.length), 1)[0]);
  }
  return drawn;
}

/** The tiles that have something in them, and that the player doesn't know about yet. */
export const unknownFinds = (dig: Dig): number[] =>
  dig.finds
    .flatMap((find) => find.tiles)
    .filter((tile) => !dig.open.includes(tile) && !dig.known.includes(tile));

/** Shows the player some more tiles that have something in them. */
export function showFinds(dig: Dig, count: number, random: () => number = Math.random): Dig {
  return { ...dig, known: [...dig.known, ...draw(unknownFinds(dig), count, random)] };
}

/** What the cat likes best. A wonder isn't here, because it shines through the ground already. */
const BEST_FIRST: FindKind[] = ['page', 'artefact', 'cache', 'shards', 'map'];

/** Lets the familiar do its part before the first stroke, and shows what the oil and the ritual do. */
function prepare(dig: Dig, { lit = 0, shown = 0 }: DigPlan, random: () => number): Dig {
  const buried = dig.finds.flatMap(({ tiles }) => tiles);
  const empty = Array.from({ length: TILES }, (_, tile) => tile).filter(
    (tile) => !buried.includes(tile) && !dig.slabs.includes(tile),
  );
  const cleared = draw(dig.slabs, helpWith(dig, 'clearSlabs'), random);
  const best = BEST_FIRST.map((kind) => dig.finds.find((find) => find.kind === kind)).find(Boolean);
  const known = [
    ...draw(dig.slabs, helpWith(dig, 'underSlabs'), random),
    ...draw(best?.tiles ?? [], helpWith(dig, 'markBest'), random),
  ];
  dig = {
    ...dig,
    slabs: dig.slabs.filter((tile) => !cleared.includes(tile)),
    open: draw(empty, helpWith(dig, 'openEmpty'), random),
    known,
  };
  dig = showFinds(dig, helpWith(dig, 'markFinds') + shown, random);
  const dark = Array.from({ length: TILES }, (_, tile) => tile).filter(
    (tile) => !dig.open.includes(tile) && !dig.known.includes(tile),
  );
  return { ...dig, known: [...dig.known, ...draw(dark, lit + helpWith(dig, 'light'), random)] };
}

/**
 * Buries some finds. `random` works like Math.random(), and is an argument so that a test can decide
 * what it gives.
 */
export function createDig(ruin: RuinId, plan: DigPlan, random: () => number = Math.random): Dig {
  const { level, rich, hasPages, hasWonder, luck, helper = null, second = null } = plan;
  const index = ruinIndex(ruin);
  const pick = <T>(list: T[]): T => list[Math.floor(random() * list.length)];
  const favourite: FindKind = hasPages ? 'page' : 'artefact';
  const weightOf = (kind: (typeof FIND_KINDS)[number]) => {
    if (kind.id === 'page' && !hasPages) return 0;
    const weight = rich ? kind.richWeight : kind.weight;
    return kind.id === favourite ? weight * (1 + helpWith({ helper, second }, 'pages')) : weight;
  };
  const all = FIND_KINDS.reduce((sum, kind) => sum + weightOf(kind), 0);

  // First it's decided what is down there, and then where it lies.
  const wanted: Pick<Find, 'kind' | 'artefact'>[] = hasWonder ? [{ kind: 'wonder' }] : [];
  // The deeper ruins hold a little more: four things in the first three, and up to six in the last.
  const count = 4 + (index >= 3 ? 1 : 0) + (index >= 7 ? 1 : 0) + (rich ? 1 : 0) + wanted.length;
  while (wanted.length < count) {
    let left = random() * all;
    const { id: kind } = FIND_KINDS.find((each) => (left -= weightOf(each)) < 0) ?? FIND_KINDS[0];
    const artefact = kind === 'artefact' && pickArtefact(RUINS[index], luck, random()).id;
    wanted.push(artefact ? { kind, artefact } : { kind });
  }

  // The biggest things go in first. The other way round there would often be no room left for them,
  // and the player would find them less often than their weights say.
  const buried = wanted
    .map((each) => ({ each, shape: shapeOf(each.kind, each.artefact) }))
    .sort((a, b) => b.shape.length - a.shape.length);
  const finds: Find[] = [];
  const taken = new Set<number>();
  for (const { each, shape } of buried) {
    const first = Math.floor(random() * 4);
    // Turns it until it fits. If it doesn't fit at all, which hardly ever happens, it isn't there.
    const places = [0, 1, 2, 3]
      .map((times) => placesFor(turn(shape, (first + times) % 4), taken))
      .find(({ length }) => length > 0);
    if (!places) continue;
    const tiles = pick(places);
    for (const tile of tiles) taken.add(tile);
    finds.push({ ...each, tiles, chipped: false });
  }

  const bare = Array.from({ length: TILES }, (_, tile) => tile);
  const slabs = Array.from(
    { length: 3 + index },
    () => bare.splice(Math.floor(random() * bare.length), 1)[0],
  );
  const big = finds.filter(
    ({ kind, tiles }) => kind === 'artefact' && tiles.length >= BIG_ARTEFACT,
  );
  const strokes = strokesFor(level, rich) + big.length + helpWith({ helper, second }, 'strokes');
  const lightPicks = helpWith({ helper, second }, 'lightPicks');
  const ground = { ruin, rich, finds, slabs, open: [], known: [], helper, second, lightPicks };
  if (plan.trail) Object.assign(ground, { trail: true });
  return prepare({ ...ground, strokesLeft: strokes, strokes }, plan, random);
}

/**
 * The dig of the tutorial, which is always the same. The wisp shows two tiles of the hearthstone with
 * the nine circles, so that every new player finds something that belongs to the story. The cache is
 * right beside it, because its materials bring the first chapter closer.
 */
export function createFirstDig(): Dig {
  const strokes = strokesFor(1, false) + 1; // the stone is a big artefact
  return {
    ruin: 'house',
    rich: false,
    strokesLeft: strokes,
    strokes,
    finds: [
      { kind: 'artefact', artefact: 'hearthstone', tiles: [13, 19, 20, 21, 22], chipped: false },
      { kind: 'shards', tiles: [9, 10], chipped: false },
      { kind: 'cache', tiles: [14, 15, 16], chipped: false },
      { kind: 'shards', tiles: [24, 30], chipped: false },
    ],
    slabs: [0, 5, 35],
    open: [],
    known: [20, 21],
    helper: null,
    second: null,
    lightPicks: 0,
  };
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

/** The strokes that the pickaxe takes now. */
export const pickStrokes = ({ lightPicks }: Dig): number =>
  lightPicks > 0 ? LIGHT_PICK_STROKES : PICK_STROKES;

/** The strokes that a tool takes on a tile, or null if it can't be used there. */
export function strokeCost(dig: Dig, tool: Tool, tile: number): number | null {
  if (tool === 'pick') {
    // The point can go in where the ground is open already. Something has to be left to break.
    const closed = [tile, ...around(tile, false)].some((each) => !dig.open.includes(each));
    return closed ? pickStrokes(dig) : null;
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
  const next: Dig = {
    ...dig,
    strokesLeft: dig.strokesLeft - strokeCost(dig, tool, tile)!,
    lightPicks: tool === 'pick' ? Math.max(0, dig.lightPicks - 1) : dig.lightPicks,
    open: [...new Set([...dig.open, ...hit])],
    finds: dig.finds.map((find) =>
      chips && find.kind !== 'wonder' && find.tiles.includes(tile)
        ? { ...find, chipped: true }
        : find,
    ),
  };
  // The badger gives a stroke back for each find, up to a number of them.
  const paid = (each: Dig) => Math.min(wholeFinds(each).length, helpWith(dig, 'strokeBack'));
  const back = paid(next) - paid(dig);
  return back > 0
    ? { ...next, strokesLeft: Math.min(next.strokes, next.strokesLeft + back) }
    : next;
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
  if (!valid) return null;
  // A dig from before familiars could help has none of these.
  const { helper, known, lightPicks } = dig;
  const isHelper = (each: Helper | null | undefined) =>
    FAMILIARS.some(({ id }) => id === each?.id) &&
    Number.isInteger(each!.level) &&
    each!.level >= 1 &&
    each!.level <= MAX_FAMILIAR_LEVEL;
  return {
    ...dig,
    helper: isHelper(helper) ? helper : null,
    second: isHelper(dig.second) && dig.second!.id !== helper?.id ? dig.second : null,
    known: areTiles(known) ? known : [],
    lightPicks: Number.isInteger(lightPicks) && lightPicks > 0 ? lightPicks : 0,
  };
}
