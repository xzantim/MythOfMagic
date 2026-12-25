import { Injectable, computed, signal } from '@angular/core';
import {
  CROSS_CHANCE,
  CROSS_SECONDS,
  FAMILY_FACTOR,
  GARDEN_PLANTS,
  GARDEN_SIZES,
  LONGEST_PASS,
  PLANT_BY_ID,
  Plant,
  PlantId,
  SEEDS,
  SEED_MINUTES,
  WIDEST,
  areFamily,
  crossOf,
} from './garden.data';
import { Effects } from './paths.data';

/** What stands on a plot. */
export interface Plot {
  plant: PlantId;
  /** When it is fully grown, on the garden's own clock. */
  ripeAt: number;
}

/** What a save holds about the garden. */
export interface GardenData {
  /** The plants that the player can sow. */
  known: PlantId[];
  /** One for each plot, in rows of six, whatever size the garden is. */
  plots: (Plot | null)[];
  clock: number;
  /** How long the player has foraged since they could find seeds, in seconds. */
  foraged: number;
  hasLooked: boolean;
}

/** What the garden has to tell the player. */
export interface GardenNews {
  found: Plant[];
  crossed: Plant[];
}

const PLOTS = WIDEST * WIDEST;
const NO_PLOTS: (Plot | null)[] = Array(PLOTS).fill(null);
const NO_NEWS: GardenNews = { found: [], crossed: [] };
const isSame = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** The numbers of the plots around one, corners included. */
const AROUND = NO_PLOTS.map((_, plot) =>
  NO_PLOTS.map((_, other) => other).filter((other) => {
    const rows = Math.abs(Math.floor(other / WIDEST) - Math.floor(plot / WIDEST));
    const columns = Math.abs((other % WIDEST) - (plot % WIDEST));
    return other !== plot && rows <= 1 && columns <= 1;
  }),
);

/**
 * The player's garden. Plants grow by themselves, also while the player is away, and stay once they
 * are fully grown. Everything stays when the player rewrites the myth.
 */
@Injectable({ providedIn: 'root' })
export class GardenService {
  private readonly knownIds = signal<PlantId[]>([]);
  readonly known = computed(() => GARDEN_PLANTS.filter(({ id }) => this.knownIds().includes(id)));
  readonly plots = signal(NO_PLOTS);
  /** The garden's own time, in seconds. */
  readonly clock = signal(0);
  private readonly foraged = signal(0);
  /** Whether the player has looked at the garden since something last changed. */
  readonly hasLooked = signal(true);

  readonly isOpen = computed(() => this.knownIds().length > 0);
  readonly hasNew = computed(() => this.isOpen() && !this.hasLooked());
  readonly crosses = computed(() => this.known().filter(({ parents }) => parents).length);
  readonly size = computed(
    () => GARDEN_SIZES.filter(({ crosses }) => this.crosses() >= crosses).at(-1)!.size,
  );
  /** The next size and how many crosses it takes, or null after the last. */
  readonly nextSize = computed(
    () => GARDEN_SIZES.find(({ crosses }) => crosses > this.crosses()) ?? null,
  );
  /** The numbers of the plots that the player has. */
  readonly open = computed(() =>
    NO_PLOTS.map((_, plot) => plot).filter(
      (plot) => plot % WIDEST < this.size() && Math.floor(plot / WIDEST) < this.size(),
    ),
  );

  /** What is fully grown on each plot, or an empty text. Unlike clock(), this rarely changes. */
  private readonly ripe = computed(
    () =>
      this.plots().map((plot) => (plot && plot.ripeAt <= this.clock() ? plot.plant : '')) as (
        PlantId | ''
      )[],
    { equal: isSame },
  );

  /** The plots that give something. Only the best one of each kind counts. */
  readonly working = computed(() => {
    const best = new Map<PlantId, { plot: number; plant: Plant; factor: number }>();
    this.ripe().forEach((id, plot) => {
      if (!id) return;
      const factor = this.factorAt(plot);
      if (factor > (best.get(id)?.factor ?? 0)) {
        best.set(id, { plot, plant: PLANT_BY_ID.get(id)!, factor });
      }
    });
    return [...best.values()];
  });
  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() =>
    this.working().map(({ plant: { name, effect, amount }, factor }) => {
      const share = amount * factor;
      return {
        name: `${name} in your garden`,
        effects: { [effect]: effect === 'itemCost' ? 1 - share : 1 + share },
      };
    }),
  );

  isKnown(id: PlantId): boolean {
    return this.knownIds().includes(id);
  }

  isRipe(plot: number): boolean {
    return this.ripe()[plot] !== '';
  }

  /** What the bonus of the plant on a plot is multiplied by. */
  factorAt(plot: number): number {
    const ripe = this.ripe();
    const plant = PLANT_BY_ID.get(ripe[plot] as PlantId);
    const hasFamily =
      !!plant &&
      AROUND[plot].some((other) => ripe[other] && areFamily(plant, PLANT_BY_ID.get(ripe[other])!));
    return hasFamily ? FAMILY_FACTOR : 1;
  }

  /** The new plants that could come up on an empty plot. */
  private crossesFor(plot: number): PlantId[] {
    const ripe = this.ripe();
    const around = [...new Set(AROUND[plot].map((other) => ripe[other]).filter((id) => id !== ''))];
    const growing = this.plots().map((each) => each?.plant);
    return around
      .flatMap((a, index) => around.slice(index + 1).map((b) => crossOf(a, b)?.id))
      .filter((id) => id !== undefined)
      .filter((id) => !this.isKnown(id) && !growing.includes(id));
  }

  /** The empty plots where something new could come up. */
  readonly promising = computed(() =>
    this.open().filter((plot) => !this.plots()[plot] && this.crossesFor(plot).length > 0),
  );

  /** Whether the player can sow something here. */
  isFree(plot: number): boolean {
    return this.open().includes(plot) && !this.plots()[plot];
  }

  private put(plot: number, content: Plot | null): void {
    this.plots.update((plots) => plots.map((each, index) => (index === plot ? content : each)));
  }

  private grow(plot: number, id: PlantId): void {
    const ripeAt = this.clock() + PLANT_BY_ID.get(id)!.minutes * 60;
    this.put(plot, { plant: id, ripeAt });
  }

  sow(plot: number, id: PlantId): void {
    if (this.isFree(plot) && this.isKnown(id)) this.grow(plot, id);
  }

  digUp(plot: number): void {
    this.put(plot, null);
  }

  /** Moves a plant to another plot. If something stands there, the two change places. */
  move(from: number, to: number): void {
    if (!this.open().includes(from) || !this.open().includes(to)) return;
    const plots = [...this.plots()];
    [plots[from], plots[to]] = [plots[to], plots[from]];
    this.plots.set(plots);
  }

  /** How long until a plant is fully grown, in seconds. */
  secondsLeft(plot: number): number {
    return Math.max(0, (this.plots()[plot]?.ripeAt ?? 0) - this.clock());
  }

  /** Lets time pass. Returns what the player should hear about. */
  pass(seconds: number, isForaging: boolean): GardenNews {
    const found = isForaging ? this.lookForSeeds(seconds) : [];
    if (!this.isOpen()) return NO_NEWS;
    const crossed: Plant[] = [];
    let left = Math.min(seconds, LONGEST_PASS);
    while (left > 0) {
      // Whole numbers, because the small errors of adding fractions could keep this going for ever.
      const next = (Math.floor(this.clock() / CROSS_SECONDS) + 1) * CROSS_SECONDS;
      const isLast = this.clock() + left < next || this.isStill();
      left = isLast ? left : left - (next - this.clock());
      this.clock.set(isLast ? this.clock() + left : next);
      crossed.push(...this.meetNew());
      if (isLast) break;
      this.crossAll();
    }
    if (found.length + crossed.length > 0) this.hasLooked.set(false);
    return { found, crossed };
  }

  /** Whether nothing grows and nothing new can come up, so that time makes no difference. */
  private isStill(): boolean {
    const isGrowing = this.plots().some((plot, index) => plot && !this.isRipe(index));
    return !isGrowing && this.promising().length === 0;
  }

  private lookForSeeds(seconds: number): Plant[] {
    if (this.foraged() >= SEED_MINUTES.at(-1)! * 60) return [];
    this.foraged.update((foraged) => foraged + seconds);
    const count = SEED_MINUTES.filter((minutes) => minutes * 60 <= this.foraged()).length;
    const found = SEEDS.slice(0, count).filter(({ id }) => !this.isKnown(id));
    this.learn(found);
    return found;
  }

  private learn(plants: Plant[]): void {
    if (plants.length === 0) return;
    this.knownIds.update((known) => [...known, ...plants.map(({ id }) => id)]);
  }

  /** The player gets to know a new plant when it is fully grown. */
  private meetNew(): Plant[] {
    const ids = this.ripe().filter((id): id is PlantId => id !== '' && !this.isKnown(id));
    const plants = [...new Set(ids)].map((id) => PLANT_BY_ID.get(id)!);
    this.learn(plants);
    return plants;
  }

  /** Gives every empty plot a chance of something new. */
  private crossAll(): void {
    for (const plot of this.promising()) {
      // One that has just come up somewhere else doesn't come up twice.
      const ids = this.crossesFor(plot);
      if (ids.length === 0 || Math.random() >= CROSS_CHANCE) continue;
      this.grow(plot, ids[Math.floor(Math.random() * ids.length)]);
    }
  }

  save(): GardenData {
    return {
      known: this.known().map(({ id }) => id),
      plots: this.plots(),
      clock: this.clock(),
      foraged: this.foraged(),
      hasLooked: this.hasLooked(),
    };
  }

  /** Reads a save, without anything that isn't right in it. Older ones have nothing here. */
  load(saved: Partial<GardenData> | null | undefined): void {
    const isTime = (value: unknown): value is number =>
      Number.isFinite(value) && Number(value) >= 0;
    const known: unknown[] = Array.isArray(saved?.known) ? saved.known : [];
    this.knownIds.set(GARDEN_PLANTS.map(({ id }) => id).filter((id) => known.includes(id)));
    this.clock.set(isTime(saved?.clock) ? saved.clock : 0);
    this.foraged.set(isTime(saved?.foraged) ? saved.foraged : 0);
    this.hasLooked.set(saved?.hasLooked !== false);
    const plots: unknown[] = Array.isArray(saved?.plots) ? saved.plots : [];
    this.plots.set(
      NO_PLOTS.map((_, index) => {
        const { plant, ripeAt } = (plots[index] ?? {}) as Partial<Plot>;
        const kind = plant && PLANT_BY_ID.get(plant);
        if (!kind || !isTime(ripeAt) || !this.open().includes(index)) return null;
        return { plant: kind.id, ripeAt: Math.min(ripeAt, this.clock() + kind.minutes * 60) };
      }),
    );
  }
}
