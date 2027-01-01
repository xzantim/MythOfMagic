import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { FamilyId } from './game.data';
import { Effects } from './paths.data';
import { PerkService } from './perk.service';
import { CORK_FACTOR, FILTER_SOFTENING, SIMMER_SHARE } from './perks.data';
import {
  CONCENTRATIONS,
  MOST_BOTTLES,
  MOST_FROM_LEVELS,
  MOST_PLACES,
  MOST_POTION_SECONDS,
  POTIONS,
  POTION_SECONDS,
  Potion,
  PotionEffect,
  SOFTER_PER_LEVEL,
  STEPS_UP,
  Step,
  potionFactor,
  potionGains,
  potionKey,
  potionLosses,
  potionName,
  stepCost,
  stepLevel,
} from './potions.data';

/** A potion that is working, and how far it was concentrated. */
export interface ActivePotion {
  potion: Potion;
  step: Step;
}

/** What a save holds about potions. The ordinary bottles are among the other materials. */
export interface PotionData {
  working: { potion: string; step: number; seconds: number }[];
  /** The concentrated bottles, under names such as "tonic1.3". */
  bottles: Record<string, number>;
}
/** In older saves there was one potion of each family, and the player had chosen a use for it. */
type OlderPotionData = Partial<Record<FamilyId, { potion: string; use: string; seconds: number }>>;

/**
 * The potions that work on the player now, and the bottles that they have concentrated. Usually one
 * tonic, one oil and one tincture can work at once. GameService takes the ordinary bottles, because
 * it has the materials.
 */
@Injectable({ providedIn: 'root' })
export class PotionService {
  private readonly perks = inject(PerkService);

  /**
   * The seconds change ten times a second, but this only changes when a potion starts or ends. So
   * Angular doesn't work out every bonus again each time. The one that started first comes first.
   */
  readonly active = signal<ActivePotion[]>([]);
  /** How long each of them still works, by its key. */
  readonly secondsLeft = signal<Record<string, number>>({});
  /** The concentrated bottles that the player has, by the key of the potion. */
  readonly bottles = signal<Record<string, number>>({});
  /** The player's Alchemy level. GameService sets this, because it has the levels. */
  alchemyLevel: Signal<number> = signal(1);

  /** How long one bottle works for this player. */
  readonly bottleSeconds = computed(
    () => POTION_SECONDS * (this.perks.has('goodCorks') ? CORK_FACTOR : 1),
  );
  /** How long until a potion ends, or Infinity if none is working. */
  readonly secondsToChange = computed(() =>
    Math.min(Infinity, ...Object.values(this.secondsLeft())),
  );

  /** What the potions change, each with a name for the Character screen. */
  effectSources(strength: number): { name: string; effects: Partial<Effects> }[] {
    return this.active().map(({ potion, step }) => ({
      name: potionName(potion, step),
      effects: Object.fromEntries(
        [...potionGains(potion, step, strength), ...this.losses(potion, step)].map((effect) => [
          effect.id,
          potionFactor(effect),
        ]),
      ),
    }));
  }

  /** How much smaller the drawbacks of a potion are for this player: 0.3 takes 30% off them. */
  softening(potion: Potion, step: Step): number {
    const above = Math.max(0, this.alchemyLevel() - stepLevel(potion, step));
    const fromLevels = Math.min(MOST_FROM_LEVELS, above * SOFTER_PER_LEVEL);
    return Math.min(1, fromLevels + (this.perks.has('fineFilter') ? FILTER_SOFTENING : 0));
  }

  /** What a potion takes away from this player. */
  losses(potion: Potion, step: Step): PotionEffect[] {
    return potionLosses(potion, step, this.softening(potion, step));
  }

  // --- Drinking ----------------------------------------------------------------------------------

  /** Whether this potion is working, concentrated this far. */
  isActive(potion: Potion, step: Step): boolean {
    return this.active().some((each) => each.potion === potion && each.step === step);
  }

  /** How long this one still works. */
  timeLeft(potion: Potion, step: Step): number {
    return this.secondsLeft()[potionKey(potion, step)] ?? 0;
  }

  /** How many more bottles the player can use before that would be a waste. */
  room(potion: Potion, step: Step): number {
    return Math.floor((MOST_POTION_SECONDS - this.timeLeft(potion, step)) / this.bottleSeconds());
  }

  /**
   * The one that ends when the player uses this potion, if any. The same potion can't work in two
   * strengths at once. Otherwise the one that started first makes room.
   */
  replacedBy(potion: Potion, step: Step, places: number): ActivePotion | null {
    if (this.isActive(potion, step)) return null;
    const same = this.active().filter((each) => each.potion.family === potion.family);
    const other = same.find((each) => each.potion === potion);
    return other ?? (same.length >= places ? same[0] : null);
  }

  /** Lets a potion work. `places` is how many of each kind can do that at once. */
  drink(potion: Potion, step: Step, bottles: number, places = 1): void {
    const key = potionKey(potion, step);
    const left = this.timeLeft(potion, step);
    if (!this.isActive(potion, step)) {
      const other = this.replacedBy(potion, step, places);
      if (other) {
        this.secondsLeft.update((all) => {
          const { [potionKey(other.potion, other.step)]: _, ...rest } = all;
          return rest;
        });
      }
      this.active.update((all) => [...all.filter((each) => each !== other), { potion, step }]);
    }
    this.secondsLeft.update((all) => ({ ...all, [key]: left + bottles * this.bottleSeconds() }));
  }

  /** Whether any potion that is working can last this much longer, so that none of it is wasted. */
  canExtend(seconds: number): boolean {
    return this.active().some(
      ({ potion, step }) => this.timeLeft(potion, step) + seconds <= MOST_POTION_SECONDS,
    );
  }

  /** Makes every potion that is working last longer, up to the most that the player can drink ahead. */
  extend(seconds: number): void {
    this.secondsLeft.update((all) =>
      Object.fromEntries(
        Object.entries(all).map(([key, left]) => [
          key,
          Math.max(left, Math.min(MOST_POTION_SECONDS, left + seconds)),
        ]),
      ),
    );
  }

  /** Lets some time go by. */
  pass(seconds: number): void {
    const before = this.secondsLeft();
    const keys = Object.keys(before);
    if (keys.length === 0) return;
    const after: Record<string, number> = {};
    for (const key of keys) {
      const left = before[key] - seconds;
      if (left > 0) after[key] = left;
    }
    this.secondsLeft.set(after);
    if (Object.keys(after).length < keys.length) {
      this.active.update((all) => all.filter((each) => potionKey(each.potion, each.step) in after));
    }
  }

  // --- Concentrating -----------------------------------------------------------------------------

  /** How many concentrated bottles the player has of this. */
  count(potion: Potion, step: Step): number {
    return this.bottles()[potionKey(potion, step)] ?? 0;
  }

  /** How many more of them fit on the shelf. */
  space(potion: Potion, step: Step): number {
    return Math.max(0, MOST_BOTTLES - this.count(potion, step));
  }

  /** Whether the player's level is high enough to concentrate a potion this far. */
  canReach(potion: Potion, step: Step): boolean {
    return this.alchemyLevel() >= stepLevel(potion, step);
  }

  /** What one bottle takes from this player's store. */
  cost(potion: Potion, step: Step) {
    return stepCost(potion, step, this.perks.has('slowSimmer') ? SIMMER_SHARE : 1);
  }

  /** Puts concentrated bottles on the shelf, or takes them off with a negative number. */
  change(potion: Potion, step: Step, bottles: number): void {
    const key = potionKey(potion, step);
    this.bottles.update((all) => {
      const { [key]: before = 0, ...rest } = all;
      const after = before + bottles;
      return after > 0 ? { ...rest, [key]: after } : rest;
    });
  }

  // --- Saving ------------------------------------------------------------------------------------

  save(): PotionData {
    return {
      working: this.active().map(({ potion, step }) => ({
        potion: potion.id,
        step,
        seconds: this.timeLeft(potion, step),
      })),
      bottles: this.bottles(),
    };
  }

  /** Reads a save. The oldest ones have nothing here, so no potion is working. */
  load(saved: PotionData | OlderPotionData | null | undefined): void {
    const { working, bottles } = (saved ?? {}) as Partial<PotionData>;
    const older = Object.values((saved ?? {}) as OlderPotionData);
    const list: unknown[] = Array.isArray(working) ? working : older;
    this.active.set([]);
    this.secondsLeft.set({});
    for (const each of list as ({ potion?: string; step?: number; seconds?: number } | null)[]) {
      const potion = POTIONS.find(({ id }) => id === each?.potion);
      // An older save has no step, because it only had ordinary potions.
      const concentration = CONCENTRATIONS.find(({ step }) => step === (each?.step ?? 0));
      const seconds: unknown = each?.seconds;
      if (!potion || !concentration || typeof seconds !== 'number' || !(seconds > 0)) continue;
      const { step } = concentration;
      const same = this.active().filter(({ potion: { family } }) => family === potion.family);
      if (same.length >= MOST_PLACES || same.some((other) => other.potion === potion)) continue;
      this.active.update((all) => [...all, { potion, step }]);
      this.secondsLeft.update((all) => ({
        ...all,
        [potionKey(potion, step)]: Math.min(seconds, MOST_POTION_SECONDS),
      }));
    }
    const shelf: Record<string, number> = {};
    for (const potion of POTIONS) {
      for (const { step } of STEPS_UP) {
        const key = potionKey(potion, step);
        const count: unknown = bottles?.[key];
        if (typeof count !== 'number' || !(count >= 1)) continue;
        shelf[key] = Math.min(MOST_BOTTLES, Math.floor(count));
      }
    }
    this.bottles.set(shelf);
  }
}
