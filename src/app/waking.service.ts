import { Injectable, computed, signal } from '@angular/core';
import { ENDING_IDS, EndingId } from './endings.data';
import { CHAPTERS } from './story.data';
import { SEALS } from './prestige.data';
import { Effects } from './paths.data';
import {
  AWAKE,
  AWAKE_STANDING,
  CIRCLES,
  DOORS,
  FREE_STANDING,
  GIFTS,
  GIFT_EFFECTS,
  OMENS,
  SLEEP,
  STANDINGS,
} from './waking.data';

/** What a save holds about the Waking. */
export interface WakingData {
  drawn: number;
  given: string[];
  woken: boolean;
  omens: number;
  /** The name that the player wrote in the last circle, if they wrote one. */
  name: string;
  thirdSide: boolean;
  /** How often the player has performed it, in all their books together. */
  wakings: number;
  /** Whether they have drawn the tenth circle in this book. */
  tenth: boolean;
  /** The endings that the player has seen, in all their books together. */
  endings: EndingId[];
  /** Whether they have opened the gate in this book, and so had its ending. */
  settled: boolean;
}

export const LONGEST_NAME = 24;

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
  /** Whether the player has performed the Waking in this book. */
  readonly woken = signal(false);
  /** How often they have performed it in all, with the books that they have passed on. */
  readonly wakings = signal(0);
  /** Whether they have ever performed it. What opens after the Waking stays open in later books. */
  readonly hasWoken = computed(() => this.woken() || this.wakings() > 0);
  /** How many omens the player has noticed. They come in order too. */
  readonly omens = signal(0);
  /** The name that the player wrote in the middle of the last circle. */
  readonly name = signal('');
  /** Whether the player has found the third way out of the Circle of Doors. */
  readonly thirdSide = signal(false);
  /** Whether the player is drawing the next circle now. */
  readonly drawing = signal(false);
  /** Whether the scene of the Waking is on the screen. */
  readonly sceneOpen = signal(false);

  /** Whether the player has drawn the tenth circle in this book. */
  readonly tenth = signal(false);
  /** Whether the ending behind the tenth circle is on the screen. */
  readonly endingOpen = signal(false);
  /** Which of the endings that is. */
  readonly ending = signal<EndingId>('good');
  readonly endings = signal<EndingId[]>([]);
  readonly settled = signal(false);
  /** Whether the cycle is over. After a disaster it isn't. */
  readonly hasEnded = computed(() => this.endings().some((id) => id !== 'disaster'));
  /** The best ending that the player has seen, or null. */
  readonly bestEnding = computed(
    () => ENDING_IDS.filter((id) => this.endings().includes(id)).at(-1) ?? null,
  );
  /** Whether the gods have let go of the world, and there are stars where the dark was. */
  readonly hasLetGo = computed(() => ['good', 'utopian'].includes(this.bestEnding() ?? ''));
  /** Whether the player holds up the world in this book. */
  readonly isHolding = computed(() => this.woken() && !(this.settled() && this.hasLetGo()));
  /** Whether the player needs no sleep any more. */
  readonly isSleepless = computed(() => this.drawn() > SLEEP);
  /** Whether the player can read the epilogue. It waits until they have closed the ending. */
  readonly epilogue = signal(false);

  /** The circle to draw now, or null once all nine are there. */
  readonly nextCircle = computed(() => CIRCLES.at(this.drawn()) ?? null);
  readonly circlesDone = computed(() => this.drawn() === CIRCLES.length);
  readonly giftsDone = computed(() => this.given().length === GIFTS.length);

  /** What the player is by now. */
  readonly standing = computed(() => {
    if (this.isHolding()) return AWAKE_STANDING;
    return this.woken() ? FREE_STANDING : STANDINGS[this.drawn()];
  });

  /** What the circles and the Waking change for good, each with a name for the Character screen. */
  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() => [
    ...CIRCLES.slice(0, this.drawn()).map(({ name, effects }) => ({ name, effects })),
    ...GIFTS.filter(({ id }) => this.given().includes(id)).map(({ name }) => ({
      name,
      effects: GIFT_EFFECTS,
    })),
    ...(this.woken() ? [{ name: 'The Waking', effects: AWAKE.effects }] : []),
  ]);

  /** Performs the Waking, which GameService has taken the payment for. */
  wake(): void {
    this.woken.set(true);
    this.wakings.update((count) => count + 1);
    this.sceneOpen.set(true);
  }

  /** Puts an ending on the screen, and remembers it. */
  showEnding(id: EndingId): void {
    this.endings.update((ids) => (ids.includes(id) ? ids : [...ids, id]));
    this.ending.set(id);
    this.endingOpen.set(true);
  }

  closeEnding(): void {
    this.endingOpen.set(false);
    if (this.hasEnded()) this.epilogue.set(true);
  }

  /**
   * Begins the ritual again. The self that left by the third side stays, and so does the name,
   * because it's still the same person who will write it.
   */
  startBook(): void {
    this.load({
      wakings: this.wakings(),
      thirdSide: this.thirdSide(),
      name: this.name(),
      endings: this.endings(),
    });
  }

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
      name: this.name().trim(),
      thirdSide: this.thirdSide(),
      wakings: this.wakings(),
      tenth: this.tenth(),
      endings: this.endings(),
      settled: this.settled(),
    };
  }

  /**
   * Reads a save. One from before the Waking existed has nothing here. Its player gets the circles
   * that belong to the tellings they have finished, so the story doesn't go back. `sealLevel` is the
   * level of the last seal that they opened, or 0.
   */
  load(saved: Partial<WakingData> | null | undefined, sealLevel = 0): void {
    const chapters = SEALS.filter(({ level }) => level <= sealLevel).at(-1)?.chapter ?? 0;
    const upToSeal = CHAPTERS.slice(0, chapters).filter(
      ({ goal }) => goal.total === 'drawn',
    ).length;
    const drawn = saved ? readCount(saved.drawn, CIRCLES.length) : upToSeal;
    this.drawn.set(drawn);
    const ids: unknown[] = Array.isArray(saved?.given) ? saved.given : [];
    const canGive = drawn === CIRCLES.length;
    this.given.set(canGive ? GIFTS.map(({ id }) => id).filter((id) => ids.includes(id)) : []);
    this.woken.set(saved?.woken === true && this.giftsDone());
    // A save from before books could be passed on can have at most one.
    const wakings = readCount(saved?.wakings, Number.MAX_SAFE_INTEGER);
    this.wakings.set(Math.max(wakings, this.woken() ? 1 : 0));
    this.tenth.set(saved?.tenth === true && this.circlesDone() && this.hasWoken());
    this.omens.set(
      saved
        ? readCount(saved.omens, OMENS.length)
        : OMENS.filter(({ level }) => level <= sealLevel).length,
    );
    this.name.set(typeof saved?.name === 'string' ? saved.name.slice(0, LONGEST_NAME) : '');
    this.thirdSide.set(saved?.thirdSide === true && (drawn > DOORS || this.hasWoken()));
    const seen: unknown[] = Array.isArray(saved?.endings) ? saved.endings : [];
    this.endings.set(ENDING_IDS.filter((id) => seen.includes(id)));
    this.settled.set(saved?.settled === true && this.tenth());
    this.epilogue.set(this.hasEnded());
    this.drawing.set(false);
    this.sceneOpen.set(false);
    this.endingOpen.set(false);
  }
}

/** Reads a whole number from a save, or 0 if there is no sensible one. */
function readCount(value: unknown, max: number): number {
  return typeof value === 'number' && value >= 0 ? Math.min(Math.floor(value), max) : 0;
}
