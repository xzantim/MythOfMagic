import { Injectable, computed, inject, signal } from '@angular/core';
import { FamilyId, RESOURCE_NAMES } from './game.data';
import { Effects } from './paths.data';
import { PerkService } from './perk.service';
import { CORK_FACTOR } from './perks.data';
import {
  MOST_POTION_SECONDS,
  POTIONS,
  POTION_SECONDS,
  POTION_USES,
  Potion,
  PotionUse,
  potionBonus,
} from './potions.data';

/** A potion that is working, and how the player used it. */
export interface ActivePotion {
  potion: Potion;
  use: PotionUse;
}

/** What a save holds about each kind of potion. */
export type PotionData = Partial<
  Record<FamilyId, { potion: string; use: string; seconds: number }>
>;

type ActivePotions = Partial<Record<FamilyId, ActivePotion>>;
type SecondsLeft = Partial<Record<FamilyId, number>>;

/**
 * The potions that work on the player now: at most one tonic, one oil and one tincture. GameService
 * takes the bottles, because it has the materials.
 */
@Injectable({ providedIn: 'root' })
export class PotionService {
  private readonly perks = inject(PerkService);

  /**
   * The seconds change ten times a second, but this only changes when a potion starts or ends. So
   * Angular doesn't work out every bonus again each time.
   */
  readonly active = signal<ActivePotions>({});
  readonly secondsLeft = signal<SecondsLeft>({});

  /** How long one bottle works for this player. */
  readonly bottleSeconds = computed(
    () => POTION_SECONDS * (this.perks.has('goodCorks') ? CORK_FACTOR : 1),
  );
  /** How long until a potion ends, or Infinity if none is working. */
  readonly secondsToChange = computed(() =>
    Math.min(Infinity, ...Object.values(this.secondsLeft())),
  );
  /**
   * What the potions change, each with a name for the Character screen. PrestigeService knows how
   * strong they are, and whether a bottle works in both ways at once.
   */
  effectSources(
    strength: number,
    bothWays: boolean,
  ): { name: string; effects: Partial<Effects> }[] {
    return Object.values(this.active()).map(({ potion, use }) => {
      const effects: Partial<Effects> = {};
      const uses = bothWays ? POTION_USES.filter(({ family }) => family === use.family) : [use];
      for (const each of uses) {
        const factor = 1 + potionBonus(each, potion.tier) * strength;
        for (const effect of each.improves) effects[effect] = factor;
      }
      return { name: RESOURCE_NAMES[potion.id], effects };
    });
  }

  /** Whether this potion is working, in this way. */
  isActive(potion: Potion, use: PotionUse): boolean {
    const active = this.active()[potion.family.id];
    return active?.potion === potion && active.use === use;
  }

  /** How many more bottles the player can use before that would be a waste. */
  room(potion: Potion, use: PotionUse): number {
    // Another potion of the same kind ends the one that is working, so its time doesn't count.
    const left = this.isActive(potion, use) ? (this.secondsLeft()[potion.family.id] ?? 0) : 0;
    return Math.floor((MOST_POTION_SECONDS - left) / this.bottleSeconds());
  }

  drink(potion: Potion, use: PotionUse, bottles: number): void {
    const { id } = potion.family;
    const left = this.isActive(potion, use) ? (this.secondsLeft()[id] ?? 0) : 0;
    this.active.update((all) => ({ ...all, [id]: { potion, use } }));
    this.secondsLeft.update((all) => ({ ...all, [id]: left + bottles * this.bottleSeconds() }));
  }

  /** Makes every potion that is working last longer, up to the most that the player can drink ahead. */
  extend(seconds: number): void {
    this.secondsLeft.update((all) =>
      Object.fromEntries(
        Object.entries(all).map(([id, left]) => [
          id,
          Math.max(left, Math.min(MOST_POTION_SECONDS, left + seconds)),
        ]),
      ),
    );
  }

  /** Lets some time go by. */
  pass(seconds: number): void {
    const before = this.secondsLeft();
    const ids = Object.keys(before) as FamilyId[];
    if (ids.length === 0) return;
    const after: SecondsLeft = {};
    for (const id of ids) {
      const left = before[id]! - seconds;
      if (left > 0) after[id] = left;
    }
    this.secondsLeft.set(after);
    if (Object.keys(after).length < ids.length) {
      this.active.update((all) => {
        const next = { ...all };
        for (const id of ids) if (after[id] === undefined) delete next[id];
        return next;
      });
    }
  }

  save(): PotionData {
    const data: PotionData = {};
    for (const { potion, use } of Object.values(this.active())) {
      const { id } = potion.family;
      data[id] = { potion: potion.id, use: use.id, seconds: this.secondsLeft()[id] ?? 0 };
    }
    return data;
  }

  /** Reads a save. Older ones have nothing here, so no potion is working. */
  load(saved: PotionData | null | undefined): void {
    const active: ActivePotions = {};
    const secondsLeft: SecondsLeft = {};
    for (const each of Object.values(saved ?? {})) {
      const potion = POTIONS.find(({ id }) => id === each?.potion);
      const use = POTION_USES.find(({ id }) => id === each?.use);
      const seconds: unknown = each?.seconds;
      if (!potion || !use || use.family !== potion.family.id) continue;
      if (typeof seconds !== 'number' || !(seconds > 0)) continue;
      active[use.family] = { potion, use };
      secondsLeft[use.family] = Math.min(seconds, MOST_POTION_SECONDS);
    }
    this.active.set(active);
    this.secondsLeft.set(secondsLeft);
  }
}
