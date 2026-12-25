import { Injectable, computed, signal } from '@angular/core';
import {
  BookStart,
  FIRST_START,
  FULL_SCORE,
  LODGE,
  LodgeId,
  LodgeThing,
  XP_PER_BOOK,
  lodgeEffects,
} from './divinity.data';
import { Effects, PATHS, PathId } from './paths.data';

/** A book that the player has passed on. */
export interface PastBook {
  /** The name that the player wrote in the last circle, if they wrote one. */
  name: string;
  /** The divinity that it was worth. */
  score: number;
}

/** What a save holds about divinity. */
export interface DivinityData {
  past: PastBook[];
  lodge: Record<LodgeId, number>;
  start: BookStart;
  paths: PathId[];
  feats: number;
  seen: number;
}

const EMPTY_LODGE: Record<LodgeId, number> = {
  hands: 0,
  pages: 0,
  glyphs: 0,
  habits: 0,
  shelves: 0,
  road: 0,
  helpers: 0,
  ways: 0,
};
/** Longer names than this can't come from the game. */
const LONGEST_NAME = 24;

/**
 * The books that the player has passed on, what they bought in the lodge, and what they have finished
 * in the book they are in now. It knows nothing about the rest of the game, because several other
 * services need it.
 */
@Injectable({ providedIn: 'root' })
export class DivinityService {
  /** The books that the player has passed on, the oldest first. */
  readonly past = signal<PastBook[]>([]);
  /** How many ranks the player has of each thing in the lodge. */
  readonly lodge = signal(EMPTY_LODGE);
  /** How things stood when this book began. */
  readonly start = signal(FIRST_START);
  /** The paths that the player has finished in this book. */
  readonly paths = signal<PathId[]>([]);
  /** How many challenges and tellings of earlier makers they have finished in it. */
  readonly feats = signal(0);
  /** How many Wakings there had been when the player last looked at the lodge. */
  readonly seen = signal(0);

  /** Whether the player is in their second book, or a later one. */
  readonly isLater = computed(() => this.past().length > 0);
  /** All of it comes back with every new book, so this is what the player has to spend in each. */
  readonly earned = computed(() => this.past().reduce((sum, { score }) => sum + score, 0));
  readonly left = computed(() => {
    const ranks = this.lodge();
    const spent = LODGE.flatMap(({ id, costs }) => costs.slice(0, ranks[id]));
    return this.earned() - spent.reduce((sum, cost) => sum + cost, 0);
  });

  /** How much faster the player learns, because they have done it before. */
  readonly xpFactor = computed(() => 1 + XP_PER_BOOK * this.past().length);

  /** What all of it changes, with names for the Character screen. Nothing at all in a first book. */
  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() => {
    if (!this.isLater()) return [];
    return [
      { name: 'Your earlier books', effects: { xp: this.xpFactor() } },
      { name: 'The lodge', effects: lodgeEffects(this.lodge()) },
    ];
  });

  has(id: LodgeId): boolean {
    return this.lodge()[id] > 0;
  }

  /** What the next rank costs, or null after the last one. */
  cost({ id, costs }: LodgeThing): number | null {
    return costs.at(this.lodge()[id]) ?? null;
  }

  canBuy(thing: LodgeThing): boolean {
    const cost = this.cost(thing);
    return cost !== null && cost <= this.left();
  }

  buy(thing: LodgeThing): boolean {
    if (!this.canBuy(thing)) return false;
    this.lodge.update((ranks) => ({ ...ranks, [thing.id]: ranks[thing.id] + 1 }));
    return true;
  }

  /** Remembers what the player has just finished by rewriting the myth. */
  finishTelling(path: PathId | null, feats: number): void {
    if (path && !this.paths().includes(path)) this.paths.update((paths) => [...paths, path]);
    this.feats.update((count) => count + feats);
  }

  /** Puts a book with the others, and starts the next one. All the divinity can be spent again. */
  passOn(book: PastBook, start: BookStart): void {
    this.past.update((past) => [...past, book]);
    this.lodge.set(EMPTY_LODGE);
    this.start.set(start);
    this.paths.set([]);
    this.feats.set(0);
  }

  save(): DivinityData {
    return {
      past: this.past(),
      lodge: this.lodge(),
      start: this.start(),
      paths: this.paths(),
      feats: this.feats(),
      seen: this.seen(),
    };
  }

  /** Reads a save. One from before there was divinity is still in its first book, and `before` says what is done there. */
  load(
    saved: Partial<DivinityData> | null | undefined,
    before: { paths: PathId[]; feats: number } = { paths: [], feats: 0 },
  ): void {
    const past: Partial<PastBook>[] = Array.isArray(saved?.past) ? saved.past : [];
    this.past.set(
      past.map((book) => ({
        name: typeof book?.name === 'string' ? book.name.slice(0, LONGEST_NAME) : '',
        score: readCount(book?.score, FULL_SCORE),
      })),
    );
    const lodge = { ...EMPTY_LODGE };
    for (const { id, costs } of LODGE) lodge[id] = readCount(saved?.lodge?.[id], costs.length);
    this.lodge.set(lodge);
    const start = saved?.start;
    this.start.set({
      mana: readAmount(start?.mana),
      valley: readCount(start?.valley),
      dreams: readCounts(start?.dreams),
      ruins: readCounts(start?.ruins),
      guilds: readCounts(start?.guilds),
    });
    const paths: unknown[] = Array.isArray(saved?.paths) ? saved.paths : before.paths;
    this.paths.set(PATHS.map(({ id }) => id).filter((id) => paths.includes(id)));
    this.feats.set(saved ? readCount(saved.feats) : before.feats);
    this.seen.set(readCount(saved?.seen));
  }
}

function readAmount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
}

/** Reads a whole number from a save, or 0 if there is no sensible one. */
function readCount(value: unknown, max = Number.MAX_SAFE_INTEGER): number {
  return Math.min(Math.floor(readAmount(value)), max);
}

function readCounts<K extends string>(saved: unknown): Partial<Record<K, number>> {
  const entries = Object.entries(saved ?? {}).map(([id, count]) => [id, readCount(count)]);
  return Object.fromEntries(entries);
}
