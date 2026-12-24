import { Injectable, computed, signal } from '@angular/core';
import { Effects } from './paths.data';
import { AWAKE, AWAKE_STANDING, CIRCLES, GIFTS, OMENS, STANDINGS } from './waking.data';

/** What a save holds about the Waking. */
export interface WakingData {
  drawn: number;
  given: string[];
  woken: boolean;
  omens: number;
}

/**
 * How far the player is with the great ritual. It stays when they rewrite the myth. GameService
 * takes the payments, because it has the materials.
 */
@Injectable({ providedIn: 'root' })
export class WakingService {
  /** How many circles the player has drawn. They go in order. */
  readonly drawn = signal(0);
  /** The ids of the gifts that the player has given. */
  readonly given = signal<string[]>([]);
  /** Whether the player has performed the Waking. */
  readonly woken = signal(false);
  /** How many omens the player has noticed. They come in order too. */
  readonly omens = signal(0);
  /** Whether the scene of the Waking is on the screen. */
  readonly sceneOpen = signal(false);

  /** The circle to draw now, or null once they are all there. */
  readonly nextCircle = computed(() => CIRCLES.at(this.drawn()) ?? null);
  readonly circlesDone = computed(() => this.drawn() === CIRCLES.length);
  readonly giftsDone = computed(() => this.given().length === GIFTS.length);

  /** What the player is by now. */
  readonly standing = computed(() => (this.woken() ? AWAKE_STANDING : STANDINGS[this.drawn()]));

  /** What the circles and the Waking change for good, each with a name for the Character screen. */
  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() => [
    ...CIRCLES.slice(0, this.drawn()).map(({ name, effects }) => ({ name, effects })),
    ...(this.woken() ? [{ name: 'The Waking', effects: AWAKE.effects }] : []),
  ]);

  /** Notices the omens for a level. Returns the texts of the new ones. */
  notice(lowestLevel: number): string[] {
    const before = this.omens();
    const reached = OMENS.filter(({ level }) => level <= lowestLevel).length;
    if (reached <= before) return [];
    this.omens.set(reached);
    return OMENS.slice(before, reached).map(({ text }) => text);
  }

  save(): WakingData {
    return {
      drawn: this.drawn(),
      given: this.given(),
      woken: this.woken(),
      omens: this.omens(),
    };
  }

  /**
   * Reads a save. One from before the Waking existed has nothing here. Its player gets the circles
   * that belong to the tellings they have finished, so the story doesn't go back. `sealLevel` is the
   * level of the last seal that they opened, or 0.
   */
  load(saved: Partial<WakingData> | null | undefined, sealLevel = 0): void {
    const upToSeal = CIRCLES.filter(({ level }) => level <= sealLevel).length;
    const drawn = saved ? readCount(saved.drawn, CIRCLES.length) : upToSeal;
    this.drawn.set(drawn);
    const ids: unknown[] = Array.isArray(saved?.given) ? saved.given : [];
    const canGive = drawn === CIRCLES.length;
    this.given.set(canGive ? GIFTS.map(({ id }) => id).filter((id) => ids.includes(id)) : []);
    this.woken.set(saved?.woken === true && this.giftsDone());
    this.omens.set(
      saved
        ? readCount(saved.omens, OMENS.length)
        : OMENS.filter(({ level }) => level <= sealLevel).length,
    );
    this.sceneOpen.set(false);
  }
}

/** Reads a whole number from a save, or 0 if there is no sensible one. */
function readCount(value: unknown, max: number): number {
  return typeof value === 'number' && value >= 0 ? Math.min(Math.floor(value), max) : 0;
}
