import { Injectable, computed, signal } from '@angular/core';
import type { DeedState } from './deeds.data';
import {
  FAMILIARS,
  Familiar,
  FamiliarId,
  MAX_FAMILIAR_LEVEL,
  SECOND_TRAIT_LEVEL,
  SURE_TO_FIND,
  Trait,
  familiarLevel,
  travelForLevel,
} from './familiars.data';
import { SkillId } from './game.data';
import type { Effects } from './paths.data';

type SecondsEach = Partial<Record<FamiliarId, number>>;

/** What a save holds about the familiars. */
export interface FamiliarData {
  found: FamiliarId[];
  companion: FamiliarId | null;
  travelled: SecondsEach;
  tracked: SecondsEach;
  seen: number;
}

/** The creatures that the player has found. They stay when the player rewrites the myth. */
@Injectable({ providedIn: 'root' })
export class FamiliarService {
  /** In the order that the player found them. */
  readonly found = signal<FamiliarId[]>([]);
  /** The one that travels with the player. Only this one helps, and learns. */
  readonly companionId = signal<FamiliarId | null>(null);
  readonly companion = computed(
    () => FAMILIARS.find(({ id }) => id === this.companionId()) ?? null,
  );
  /** How many of them the player has seen in the list. */
  readonly seen = signal(0);
  readonly hasNew = computed(() => this.found().length > this.seen());

  /** How long each one has travelled with the player while they worked, in seconds. */
  private readonly travelled = signal<SecondsEach>({});
  /** How long the player has worked near the home of each one that they haven't found, in seconds. */
  private readonly tracked = signal<SecondsEach>({});
  private readonly levels = computed(() => {
    const travelled = this.travelled();
    return new Map(FAMILIARS.map(({ id }) => [id, familiarLevel(travelled[id] ?? 0)]));
  });
  readonly highestLevel = computed(() => Math.max(0, ...this.found().map((id) => this.level(id))));
  private readonly companionLevel = computed(() => {
    const id = this.companionId();
    return id ? this.level(id) : 0;
  });

  /** What the companion changes. */
  readonly effects = computed<Partial<Effects>>(() => {
    const effects: Partial<Effects> = {};
    for (const trait of this.companion()?.traits ?? []) {
      const factor = 1 + this.traitBonus(this.companion()!, trait, this.companionLevel());
      // A price goes down instead: +25% means 1 / 1.25, which is 20% off.
      const isPrice = trait.effect === 'itemCost' || trait.effect === 'researchCost';
      effects[trait.effect] = isPrice ? 1 / factor : factor;
    }
    return effects;
  });

  level(id: FamiliarId): number {
    return this.levels().get(id)!;
  }

  /** How far a familiar is towards its next level, from 0 to 1. */
  progress(id: FamiliarId): number {
    const level = this.level(id);
    if (level === MAX_FAMILIAR_LEVEL) return 1;
    const start = travelForLevel(level);
    return ((this.travelled()[id] ?? 0) - start) / (travelForLevel(level + 1) - start);
  }

  /** How much a trait adds at a level: 0.1 is 10%. The second one adds nothing at first. */
  traitBonus({ traits }: Familiar, trait: Trait, level: number): number {
    return trait === traits[1] && level < SECOND_TRAIT_LEVEL ? 0 : trait.perLevel * level;
  }

  /** How close the player is to finding one: 0 to 1 is less work than the average, 1 to 2 is more. */
  trackedShare({ id, home }: Familiar): number {
    return home ? (this.tracked()[id] ?? 0) / home.seconds : 0;
  }

  /** Takes a familiar along, or leaves it at home if it is the companion already. */
  toggle({ id }: Familiar): void {
    if (!this.found().includes(id)) return;
    this.companionId.update((companion) => (companion === id ? null : id));
  }

  /** Lets the companion learn from some work. Returns it if it reached a new level. */
  travel(seconds: number): Familiar | null {
    const companion = this.companion();
    if (!companion || this.companionLevel() === MAX_FAMILIAR_LEVEL) return null;
    const { id } = companion;
    const before = this.companionLevel();
    this.travelled.update((all) => ({ ...all, [id]: (all[id] ?? 0) + seconds }));
    return this.companionLevel() > before ? companion : null;
  }

  /** Looks for familiars that live near some work. Returns the ones that the player finds. */
  search(skill: SkillId, level: number, seconds: number): Familiar[] {
    const near = FAMILIARS.filter(
      ({ id, home }) => home?.skill === skill && level >= home.level && !this.found().includes(id),
    );
    if (near.length === 0) return [];
    this.tracked.update((all) => {
      const next = { ...all };
      for (const { id } of near) next[id] = (next[id] ?? 0) + seconds;
      return next;
    });
    // Math.exp(-seconds / average) is the chance of still not finding it. That way, one long loop
    // gives the same chance as many short ones that take as long together.
    const found = near.filter(
      (each) =>
        this.trackedShare(each) >= SURE_TO_FIND ||
        Math.random() > Math.exp(-seconds / each.home!.seconds),
    );
    for (const { id } of found) this.meet(id);
    return found;
  }

  /** Lets the familiars in that come by themselves. Returns the new ones. */
  welcome(state: DeedState): Familiar[] {
    const coming = FAMILIARS.filter(
      ({ id, comes }) => !this.found().includes(id) && comes?.(state),
    );
    for (const { id } of coming) this.meet(id);
    return coming;
  }

  /** The first one starts to travel with the player straight away. */
  private meet(id: FamiliarId): void {
    if (this.found().length === 0) this.companionId.set(id);
    this.found.update((found) => [...found, id]);
  }

  save(): FamiliarData {
    return {
      found: this.found(),
      companion: this.companionId(),
      travelled: this.travelled(),
      tracked: this.tracked(),
      seen: this.seen(),
    };
  }

  /** Reads a save. Older ones have nothing here, so the player hasn't found any yet. */
  load(saved: Partial<FamiliarData> | null | undefined): void {
    const ids = FAMILIARS.map(({ id }) => id);
    const found: unknown[] = Array.isArray(saved?.found) ? saved.found : [];
    this.found.set(
      [...new Set(found)].filter((id) => ids.includes(id as FamiliarId)) as FamiliarId[],
    );
    this.companionId.set(this.found().find((id) => id === saved?.companion) ?? null);
    this.travelled.set(readSeconds(saved?.travelled));
    this.tracked.set(readSeconds(saved?.tracked));
    const seen = saved?.seen;
    this.seen.set(typeof seen === 'number' && seen >= 0 ? seen : 0);
  }
}

/** Copies the sensible numbers from a save. */
function readSeconds(saved: SecondsEach | undefined): SecondsEach {
  const seconds: SecondsEach = {};
  for (const { id } of FAMILIARS) {
    const value: unknown = saved?.[id];
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) seconds[id] = value;
  }
  return seconds;
}
