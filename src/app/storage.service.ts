import { Injectable, computed, signal } from '@angular/core';
import { SWAP_SECONDS } from './swap.data';
import { MOST_WARD_SECONDS, STORES, StoreId, WARD_FACTOR, WARD_SECONDS } from './storage.data';

/** What a save holds about storage. */
export interface StorageData {
  levels: Record<StoreId, number>;
  wardSeconds: number;
  /** How long until the next swap with the perk for it. */
  swapSeconds: number;
}

export type StoreLevels = Record<StoreId, number>;
export const NO_STORES: StoreLevels = { mana: 0, plants: 0, wood: 0, metals: 0, rare: 0 };

/** More levels than anyone needs. It keeps a damaged save from making endless numbers. */
const MOST_LEVELS = 200;

/** How big the player's stores are in this run. GameService works out what fits, with all bonuses. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  readonly levels = signal(NO_STORES);
  /** How much longer the ward lasts. */
  readonly wardSeconds = signal(0);
  /** How long until the player can swap again, with the perk A fair swap. */
  readonly swapSeconds = signal(0);
  /** The same as a yes or no, which changes far less often. */
  readonly isSwapReady = computed(() => this.swapSeconds() === 0);
  /**
   * The seconds change ten times a second, but this only changes when a ward starts or ends. So
   * Angular doesn't work out again what every store holds each time.
   */
  readonly wardFactor = computed(() => (this.wardSeconds() > 0 ? WARD_FACTOR : 1));
  /** A ward can be made longer until it would last more than a day. */
  readonly canWard = computed(() => this.wardSeconds() + WARD_SECONDS <= MOST_WARD_SECONDS);
  /** How long until the ward ends, or Infinity without one. */
  readonly secondsToChange = computed(() => this.wardSeconds() || Infinity);

  raise(id: StoreId, by = 1): void {
    this.levels.update((levels) => ({ ...levels, [id]: levels[id] + by }));
  }

  /** Makes the stores that are smaller than this as big as this. */
  raiseTo(least: StoreLevels): void {
    this.levels.update((levels) => {
      const next = { ...levels };
      for (const { id } of STORES) next[id] = Math.max(levels[id], least[id]);
      return next;
    });
  }

  ward(): void {
    this.wardSeconds.update((left) => left + WARD_SECONDS);
  }

  /** Lets some time go by. */
  pass(seconds: number): void {
    for (const clock of [this.wardSeconds, this.swapSeconds]) {
      if (clock() > 0) clock.update((left) => Math.max(0, left - seconds));
    }
  }

  save(): StorageData {
    return {
      levels: this.levels(),
      wardSeconds: this.wardSeconds(),
      swapSeconds: this.swapSeconds(),
    };
  }

  load(saved: Partial<StorageData> | null | undefined): void {
    const levels = { ...NO_STORES };
    for (const { id } of STORES) levels[id] = Math.floor(read(saved?.levels?.[id], MOST_LEVELS));
    this.levels.set(levels);
    this.wardSeconds.set(read(saved?.wardSeconds, MOST_WARD_SECONDS));
    this.swapSeconds.set(read(saved?.swapSeconds, SWAP_SECONDS));
  }
}

/** Reads a number from a save, or 0 if there is no sensible one. */
function read(value: unknown, most: number): number {
  return typeof value === 'number' && value >= 0 ? Math.min(value, most) : 0;
}
