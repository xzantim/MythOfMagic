import { Injectable, signal } from '@angular/core';
import { FamilyId } from './game.data';
import { CART_SEALS, CART_SECONDS, MOST_WORK_LEVELS, WORKS, workNeed } from './works.data';

type PerWork = Record<FamilyId, number>;

/** What a save holds about the works. */
export interface WorksData {
  levels: PerWork;
  done: PerWork;
  /** The works that have ever had a level, in any telling. Older saves don't have this. */
  known?: FamilyId[];
  /** Whether the player has ever given something themself. Older saves don't have this or the carts. */
  hasGiven?: boolean;
  /** The seconds until each cart that is out comes back. */
  carts?: number[];
  /** The works that the player doesn't want the carts to go to. */
  closed?: FamilyId[];
}

const NOTHING: PerWork = { plants: 0, wood: 0, metals: 0 };

/** How far the player's works are in this run. GameService brings the materials. */
@Injectable({ providedIn: 'root' })
export class WorksService {
  readonly levels = signal(NOTHING);
  /** What has been brought for the next level so far. It changes far more often than the levels. */
  readonly done = signal(NOTHING);
  /** The works that have ever had a level. The story remembers them after a rewrite. */
  readonly known = signal<FamilyId[]>([]);
  /** Whether the player has ever given something themself. That's when the first cart comes. */
  readonly hasGiven = signal(false);
  /** The seconds until each cart that is out comes back. */
  readonly carts = signal<number[]>([]);
  /** The works that the player doesn't want the carts to go to. */
  readonly closed = signal<FamilyId[]>([]);

  /** Brings materials, counted as in WORK_WORTH. Returns how many levels that finished. */
  bring(id: FamilyId, worth: number): number {
    const before = this.levels()[id];
    let level = before;
    let done = this.done()[id] + worth;
    while (level < MOST_WORK_LEVELS && done >= workNeed(level)) {
      done -= workNeed(level);
      level++;
    }
    this.done.update((all) => ({ ...all, [id]: done }));
    // Every bonus in the game is worked out again when this changes, so only do it for a new level.
    if (level > before) {
      this.levels.update((all) => ({ ...all, [id]: level }));
      if (!this.known().includes(id)) this.known.update((all) => [...all, id]);
    }
    return level - before;
  }

  sendCart(): void {
    this.carts.update((carts) => [...carts, CART_SECONDS]);
  }

  /** Brings the carts closer to home. Returns how many have come home. */
  passCarts(seconds: number): number {
    const before = this.carts().length;
    if (before === 0) return 0;
    this.carts.update((carts) => carts.map((left) => left - seconds).filter((left) => left > 0));
    return before - this.carts().length;
  }

  /** Lets the carts go to a work, or stops them. */
  toggleCarts(id: FamilyId): void {
    this.closed.update((closed) =>
      closed.includes(id) ? closed.filter((each) => each !== id) : [...closed, id],
    );
  }

  /** Starts all of them again. The story still remembers them, and the carts stay. */
  startTelling(): void {
    this.carts.set([]);
    this.levels.set(NOTHING);
    this.done.set(NOTHING);
  }

  save(): WorksData {
    return {
      levels: this.levels(),
      done: this.done(),
      known: this.known(),
      hasGiven: this.hasGiven(),
      carts: this.carts(),
      closed: this.closed(),
    };
  }

  load(saved: Partial<WorksData> | null | undefined): void {
    const levels = { ...NOTHING };
    const done = { ...NOTHING };
    for (const { id } of WORKS) {
      levels[id] = Math.min(Math.floor(read(saved?.levels?.[id])), MOST_WORK_LEVELS);
      done[id] = Math.min(read(saved?.done?.[id]), workNeed(levels[id]));
    }
    this.levels.set(levels);
    this.done.set(done);
    const known: unknown[] = Array.isArray(saved?.known) ? saved.known : [];
    const closed: unknown[] = Array.isArray(saved?.closed) ? saved.closed : [];
    this.closed.set(WORKS.map(({ id }) => id).filter((id) => closed.includes(id)));
    const carts: unknown[] = Array.isArray(saved?.carts) ? saved.carts : [];
    this.carts.set(
      carts
        .map((left) => Math.min(read(left), CART_SECONDS))
        .filter((left) => left > 0)
        .slice(0, 1 + CART_SEALS.length),
    );
    this.hasGiven.set(saved?.hasGiven === true);
    this.known.set(WORKS.map(({ id }) => id).filter((id) => levels[id] > 0 || known.includes(id)));
  }
}

/** Reads a number from a save, or 0 if there is no sensible one. */
function read(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
}
