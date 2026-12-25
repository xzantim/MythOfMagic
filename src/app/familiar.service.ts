import { Injectable, computed, inject, signal } from '@angular/core';
import type { DeedState } from './deeds.data';
import { DivinityService } from './divinity.service';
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
import { Effects, combineEffects } from './paths.data';
import { PerkService } from './perk.service';
import { SECOND_FAMILIAR_SHARE } from './perks.data';
import { TREATS } from './seal-gifts.data';

type SecondsEach = Partial<Record<FamiliarId, number>>;

/** What a save holds about the familiars. */
export interface FamiliarData {
  found: FamiliarId[];
  companion: FamiliarId | null;
  second: FamiliarId | null;
  travelled: SecondsEach;
  tracked: SecondsEach;
  seen: number;
}

/** The creatures that the player has found. They stay when the player rewrites the myth. */
@Injectable({ providedIn: 'root' })
export class FamiliarService {
  private readonly perks = inject(PerkService);
  private readonly divinity = inject(DivinityService);

  /** In the order that the player found them. */
  readonly found = signal<FamiliarId[]>([]);
  /** The one that travels with the player. It helps, and learns. */
  readonly companionId = signal<FamiliarId | null>(null);
  readonly companion = computed(
    () => FAMILIARS.find(({ id }) => id === this.companionId()) ?? null,
  );
  /** The second one that travels along, for a player with that perk. */
  private readonly chosenSecond = signal<FamiliarId | null>(null);
  readonly secondId = computed(() =>
    this.perks.has('secondFamiliar') ? this.chosenSecond() : null,
  );
  /** Whether they all stay at home and don't help, as they do in Nan Aldery's telling. */
  readonly resting = signal(false);
  /** Everyone who travels with the player, and how much of their bonus counts. */
  readonly party = computed(() => {
    const party: { familiar: Familiar; share: number }[] = [];
    if (this.resting()) return party;
    const add = (wanted: FamiliarId | null, share: number) => {
      const familiar = FAMILIARS.find(({ id }) => id === wanted);
      if (familiar) party.push({ familiar, share });
    };
    add(this.companionId(), 1);
    add(this.secondId(), SECOND_FAMILIAR_SHARE);
    return party;
  });
  /** How many of them the player has seen in the list. */
  readonly seen = signal(0);
  readonly hasNew = computed(() => this.found().length > this.seen());

  /** How long each one has travelled with the player while they worked, in seconds. */
  private readonly travelled = signal<SecondsEach>({});
  /** How long the player has worked near the home of each one that they haven't found, in seconds. */
  private readonly tracked = signal<SecondsEach>({});
  /** While no level changes this doesn't count as a change, so the bonuses aren't worked out again. */
  private readonly levels = computed(
    () => {
      const travelled = this.travelled();
      return new Map(FAMILIARS.map(({ id }) => [id, familiarLevel(travelled[id] ?? 0)]));
    },
    { equal: (before, after) => FAMILIARS.every(({ id }) => before.get(id) === after.get(id)) },
  );
  readonly highestLevel = computed(() => Math.max(0, ...this.found().map((id) => this.level(id))));

  /** What everyone who travels along changes. */
  readonly effects = computed(() => {
    const treats = this.divinity.hasGift('treats') ? TREATS : 1;
    return combineEffects(
      this.party().map(({ familiar, share }) => this.effectsOf(familiar, share * treats)),
    );
  });

  /** What a familiar changes with a share of its bonus. */
  effectsOf(familiar: Familiar, share: number): Partial<Effects> {
    const effects: Partial<Effects> = {};
    for (const trait of familiar.traits) {
      const factor = 1 + share * this.traitBonus(familiar, trait, this.level(familiar.id));
      // A price goes down instead: +25% means 1 / 1.25, which is 20% off.
      const isPrice = trait.effect === 'itemCost' || trait.effect === 'researchCost';
      effects[trait.effect] = isPrice ? 1 / factor : factor;
    }
    return effects;
  }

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

  /** Takes a familiar along, or leaves it at home if it travels with the player already. */
  toggle({ id }: Familiar): void {
    if (!this.found().includes(id)) return;
    if (id === this.companionId()) {
      // The second one takes its place.
      this.companionId.set(this.secondId());
      this.chosenSecond.set(null);
    } else if (id === this.secondId()) {
      this.chosenSecond.set(null);
    } else if (this.companionId() && this.perks.has('secondFamiliar')) {
      this.chosenSecond.set(id);
    } else {
      this.companionId.set(id);
      this.chosenSecond.set(null);
    }
  }

  /** Forgets that a familiar was the second one. A player without that perk can send it on a trip. */
  leaveParty(id: FamiliarId): void {
    if (this.chosenSecond() === id) this.chosenSecond.set(null);
  }

  /** Lets everyone who travels along learn from some work. Returns the ones with a new level. */
  travel(seconds: number): Familiar[] {
    const grown: Familiar[] = [];
    for (const { familiar, share } of this.party()) {
      const { id } = familiar;
      const before = this.level(id);
      if (before === MAX_FAMILIAR_LEVEL) continue;
      this.travelled.update((all) => ({ ...all, [id]: (all[id] ?? 0) + seconds * share }));
      if (this.level(id) > before) grown.push(familiar);
    }
    return grown;
  }

  /** Lets one familiar learn without the player, such as on a trip. */
  learn(id: FamiliarId, seconds: number): void {
    const most = travelForLevel(MAX_FAMILIAR_LEVEL);
    this.travelled.update((all) => ({ ...all, [id]: Math.min(most, (all[id] ?? 0) + seconds) }));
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
      second: this.chosenSecond(),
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
    const second = this.found().find((id) => id === saved?.second);
    this.chosenSecond.set(second && second !== this.companionId() ? second : null);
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
