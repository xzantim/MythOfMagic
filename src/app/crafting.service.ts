import { Injectable, computed, signal } from '@angular/core';
import {
  MAX_CRAFTING,
  craftingEffects,
  craftingLevel,
  craftingLuck,
  xpForCrafting,
} from './crafting.data';

/** What a save holds about Crafting. */
export interface CraftingData {
  xp: number;
}

/**
 * How good the player is at making things. It stays when they rewrite the myth, and it isn't one of
 * the skills that the seals and the story look at. GameService gives the XP.
 */
@Injectable({ providedIn: 'root' })
export class CraftingService {
  private readonly xp = signal(0);

  readonly level = computed(() => craftingLevel(this.xp()));
  /** How far the player is towards the next level, or null at the highest one. */
  readonly progress = computed(() => {
    const level = this.level();
    if (level === MAX_CRAFTING) return null;
    const start = xpForCrafting(level);
    return { xp: this.xp() - start, needed: xpForCrafting(level + 1) - start };
  });
  readonly effects = computed(() => craftingEffects(this.level()));
  /** How many times as likely it is that an item turns out better than usual. */
  readonly luck = computed(() => craftingLuck(this.level()));

  learn(xp: number): void {
    this.xp.update((all) => all + xp);
  }

  save(): CraftingData {
    return { xp: this.xp() };
  }

  /** Reads a save. Older ones have nothing here. */
  load(saved: Partial<CraftingData> | null | undefined): void {
    const xp = saved?.xp;
    this.xp.set(typeof xp === 'number' && Number.isFinite(xp) ? Math.max(0, xp) : 0);
  }
}
