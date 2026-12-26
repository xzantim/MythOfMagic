import { Injectable, computed, inject, signal } from '@angular/core';
import { ArchaeologyService } from './archaeology.service';
import { FamiliarService } from './familiar.service';
import { SkillId } from './game.data';
import {
  AFTER_TUTORIAL_SECONDS,
  FIRST_MOMENT_SECONDS,
  LONGEST_CALM,
  MOMENTS,
  Moment,
  NEAR_SHARE,
  SHORTEST_CALM,
} from './moments.data';
import { COMPANION_MOMENTS, RUIN_MOMENTS } from './near-moments.data';
import { ViewState } from './view-state';

/** What a save holds about the moments. */
export interface MomentData {
  waiting: string | null;
  secondsToNext: number;
}

const ALL_MOMENTS = [...MOMENTS, ...COMPANION_MOMENTS, ...RUIN_MOMENTS];

/**
 * Keeps the time of the small things that happen while the player works. One can wait, for as long as
 * the player likes. GameService works out what the choices give.
 */
@Injectable({ providedIn: 'root' })
export class MomentService {
  private readonly view = inject(ViewState);
  private readonly familiars = inject(FamiliarService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly waitingId = signal<string | null>(null);
  readonly waiting = computed(() =>
    this.view.moments() === 'on'
      ? (ALL_MOMENTS.find(({ id }) => id === this.waitingId()) ?? null)
      : null,
  );
  private secondsToNext = FIRST_MOMENT_SECONDS;
  /** The last one, so that the same thing doesn't happen twice in a row. */
  private lastId: string | null = null;

  /** Whether another one can happen now. */
  hasRoom(): boolean {
    return this.view.moments() === 'on' && !this.waitingId();
  }

  /** Lets some time go by while the player works at a skill with the game open. */
  pass(seconds: number, skill: SkillId): void {
    if (!this.hasRoom()) return;
    if (this.view.inTutorial()) {
      this.secondsToNext = Math.max(AFTER_TUTORIAL_SECONDS, this.secondsToNext - seconds);
      return;
    }
    this.secondsToNext -= seconds;
    if (this.secondsToNext > 0) return;
    const isOther = ({ id }: Moment) => id !== this.lastId;
    const near = this.near().filter(isOther);
    const fitting =
      near.length > 0 && Math.random() < NEAR_SHARE
        ? near
        : MOMENTS.filter((each) => each.skill === skill && isOther(each));
    this.waitingId.set(fitting[Math.floor(Math.random() * fitting.length)].id);
    this.secondsToNext = SHORTEST_CALM + Math.random() * (LONGEST_CALM - SHORTEST_CALM);
  }

  /** The ones about whoever travels with the player, and about the ruin where they dug last. */
  private near(): Moment[] {
    const party = this.familiars.party().map(({ familiar }) => familiar.id);
    return [
      ...COMPANION_MOMENTS.filter(({ familiar }) => party.includes(familiar!)),
      ...RUIN_MOMENTS.filter(({ ruin }) => ruin === this.archaeology.lastRuin()),
    ];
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
    this.waitingId.set(ALL_MOMENTS.find(({ id }) => id === waiting)?.id ?? null);
    const isTime = typeof secondsToNext === 'number' && secondsToNext >= 0;
    this.secondsToNext = isTime ? Math.min(secondsToNext, LONGEST_CALM) : FIRST_MOMENT_SECONDS;
  }
}
