import { Injectable, computed, inject, signal } from '@angular/core';
import {
  HATCH_SECONDS,
  NEST_SIZE,
  RARE_CHANCE,
  RARE_COLOURS,
  RARE_COLOUR_OF,
  RareColour,
  SURE_RARE,
  pickFamiliar,
} from './eggs.data';
import { FAMILIARS, FamiliarId } from './familiars.data';
import { FamiliarService } from './familiar.service';
import { Effects } from './paths.data';
import type { Picture } from './pictures.data';
import { PLACES, PlaceId } from './wayfaring.data';

export interface Egg {
  /** Where it comes from. */
  place: PlaceId;
  /** How long until it can hatch. At 0 it waits for the player. */
  secondsLeft: number;
  /** Whether it's sure to hold a rare colour. Only the void has eggs like that. */
  rare?: true;
}

/** What came out of an egg. */
export interface Hatched {
  familiar: FamiliarId;
  /** The rare colour, if it has one. */
  rare: RareColour | null;
}

/** What a save holds about the eggs. */
export interface EggData {
  nest: Egg[];
  hatched: number;
  sinceRare: number;
  rare: FamiliarId[];
  /** The ones that the player would rather see in their ordinary colour. */
  plain: FamiliarId[];
}

/**
 * The eggs that familiars bring home from trips, and the rare colours that the player has found. All
 * of it stays when the player rewrites the myth.
 */
@Injectable({ providedIn: 'root' })
export class EggService {
  private readonly familiars = inject(FamiliarService);

  readonly nest = signal<Egg[]>([]);
  /** How many eggs have ever hatched. */
  readonly hatched = signal(0);
  /** How many of those came after the last rare colour. */
  private readonly sinceRare = signal(0);
  private readonly rareIds = signal<FamiliarId[]>([]);
  private readonly plainIds = signal<FamiliarId[]>([]);

  readonly rare = computed(() =>
    RARE_COLOURS.filter(({ familiar }) => this.rareIds().includes(familiar)),
  );
  readonly hasRoom = computed(() => this.nest().length < NEST_SIZE);
  /** Whether the player has ever had an egg. */
  readonly isKnown = computed(() => this.hatched() + this.nest().length > 0);
  /** How many eggs only wait for the player to open them. */
  readonly ready = computed(
    () => this.nest().filter(({ secondsLeft }) => secondsLeft === 0).length,
  );

  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() =>
    this.rare().map(({ name, effects }) => ({ name, effects })),
  );

  /** How many of the familiars that the player knows have no rare colour yet. */
  readonly missingRare = computed(
    () => this.familiars.found().filter((id) => !this.rareIds().includes(id)).length,
  );
  /** How many eggs in the nest are sure to hold one. */
  readonly sureEggs = computed(() => this.nest().filter(({ rare }) => rare).length);

  /** How a familiar looks: its own picture, or the rare colour if the player has it and likes it. */
  look(id: FamiliarId): FamiliarId | Picture {
    const isRare = this.rareIds().includes(id) && !this.plainIds().includes(id);
    return isRare ? this.drawingOf(RARE_COLOUR_OF.get(id)!) : id;
  }

  drawingOf({ familiar, tint }: RareColour): Picture {
    return { shape: familiar, tint };
  }

  isShown(id: FamiliarId): boolean {
    return !this.plainIds().includes(id);
  }

  toggleShown(id: FamiliarId): void {
    this.plainIds.update((plain) =>
      plain.includes(id) ? plain.filter((each) => each !== id) : [...plain, id],
    );
  }

  /** Puts an egg in the nest. The ones from the void lie close together, so they always fit. */
  add(place: PlaceId, rare = false): void {
    if (!rare && !this.hasRoom()) return;
    const egg: Egg = { place, secondsLeft: HATCH_SECONDS, ...(rare ? { rare } : {}) };
    this.nest.update((nest) => [...nest, egg]);
  }

  /** Keeps the eggs warm for a while. Returns how many can hatch now that couldn't before. */
  pass(seconds: number): number {
    const waiting = this.nest().filter(({ secondsLeft }) => secondsLeft > 0);
    if (waiting.length === 0) return 0;
    this.nest.update((nest) =>
      nest.map((egg) => ({ ...egg, secondsLeft: Math.max(0, egg.secondsLeft - seconds) })),
    );
    return waiting.filter(({ secondsLeft }) => secondsLeft <= seconds).length;
  }

  /** Opens an egg that is ready. Nobody comes out that the player hasn't met. */
  hatch(egg: Egg): Hatched | null {
    if (egg.secondsLeft > 0 || !this.nest().includes(egg)) return null;
    const met = this.familiars.found();
    if (met.length === 0) return null;
    const place = PLACES.find(({ id }) => id === egg.place)!;
    const missing = met.filter((id) => !this.rareIds().includes(id));
    const isRare =
      missing.length > 0 &&
      (egg.rare === true || Math.random() < RARE_CHANCE || this.sinceRare() + 1 >= SURE_RARE);
    const familiar = pickFamiliar(isRare ? missing : met, place, Math.random(), Math.random())!;
    this.nest.update((nest) => nest.filter((each) => each !== egg));
    this.hatched.update((hatched) => hatched + 1);
    this.sinceRare.update((since) => (isRare ? 0 : since + 1));
    if (isRare) this.rareIds.update((ids) => [...ids, familiar]);
    return { familiar, rare: isRare ? RARE_COLOUR_OF.get(familiar)! : null };
  }

  save(): EggData {
    return {
      nest: this.nest(),
      hatched: this.hatched(),
      sinceRare: this.sinceRare(),
      rare: this.rareIds(),
      plain: this.plainIds(),
    };
  }

  /** Reads a save, without anything that isn't right in it. Older ones have nothing here. */
  load(saved: Partial<EggData> | null | undefined): void {
    const count = (value: unknown) =>
      typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
    // In the order of the save, without anything unknown or anything twice.
    const familiars = (list: unknown): FamiliarId[] =>
      Array.isArray(list)
        ? FAMILIARS.map(({ id }) => id)
            .filter((id) => list.includes(id))
            .sort((a, b) => list.indexOf(a) - list.indexOf(b))
        : [];
    const nest: Partial<Egg>[] = Array.isArray(saved?.nest) ? saved.nest : [];
    this.nest.set(
      nest
        .filter((egg) => PLACES.some(({ id }) => id === egg?.place))
        // Only the sure ones can go over what fits.
        .filter((egg, at) => at < NEST_SIZE || egg.rare === true)
        .map(({ place, secondsLeft, rare }) => ({
          ...(rare === true ? { rare } : {}),
          place: place!,
          secondsLeft:
            typeof secondsLeft === 'number' && secondsLeft >= 0
              ? Math.min(secondsLeft, HATCH_SECONDS)
              : HATCH_SECONDS,
        })),
    );
    this.hatched.set(count(saved?.hatched));
    this.sinceRare.set(count(saved?.sinceRare));
    this.rareIds.set(familiars(saved?.rare));
    this.plainIds.set(familiars(saved?.plain));
  }
}
