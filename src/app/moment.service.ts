import { Injectable, computed, inject, signal } from '@angular/core';
import { SkillId } from './game.data';
import { FIRST_MOMENT_SECONDS, LONGEST_CALM, MOMENTS, SHORTEST_CALM } from './moments.data';
import { ViewState } from './view-state';

/** What a save holds about the moments. */
export interface MomentData {
  waiting: string | null;
  secondsToNext: number;
}

/**
 * Keeps the time of the small things that happen while the player works. One can wait, for as long as
 * the player likes. GameService works out what the choices give.
 */
@Injectable({ providedIn: 'root' })
export class MomentService {
  private readonly view = inject(ViewState);
  private readonly waitingId = signal<string | null>(null);
  readonly waiting = computed(() =>
    this.view.moments() === 'on'
      ? (MOMENTS.find(({ id }) => id === this.waitingId()) ?? null)
      : null,
  );
  private secondsToNext = FIRST_MOMENT_SECONDS;
  /** The last one, so that the same thing doesn't happen twice in a row. */
  private lastId: string | null = null;

  /** Lets some time go by while the player works at a skill with the game open. */
  pass(seconds: number, skill: SkillId): void {
    if (this.view.moments() === 'off' || this.waitingId()) return;
    this.secondsToNext -= seconds;
    if (this.secondsToNext > 0) return;
    const fitting = MOMENTS.filter((each) => each.skill === skill && each.id !== this.lastId);
    this.waitingId.set(fitting[Math.floor(Math.random() * fitting.length)].id);
    this.secondsToNext = SHORTEST_CALM + Math.random() * (LONGEST_CALM - SHORTEST_CALM);
  }

  /** Ends the one that is waiting. */
  finish(): void {
    this.lastId = this.waitingId();
    this.waitingId.set(null);
  }

  save(): MomentData {
    return { waiting: this.waitingId(), secondsToNext: this.secondsToNext };
  }

  load(saved: Partial<MomentData> | null | undefined): void {
    const { waiting, secondsToNext } = saved ?? {};
    this.waitingId.set(MOMENTS.find(({ id }) => id === waiting)?.id ?? null);
    const isTime = typeof secondsToNext === 'number' && secondsToNext >= 0;
    this.secondsToNext = isTime ? Math.min(secondsToNext, LONGEST_CALM) : FIRST_MOMENT_SECONDS;
  }
}
