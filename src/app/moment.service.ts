import { Injectable, computed, inject, signal } from '@angular/core';
import { ArchaeologyService } from './archaeology.service';
import { DivinityService } from './divinity.service';
import { FamiliarService } from './familiar.service';
import { SkillId } from './game.data';
import { ListeningService } from './listening.service';
import {
  AFTER_TUTORIAL_SECONDS,
  FIRST_MOMENT_SECONDS,
  LONGEST_CALM,
  MOMENTS,
  Moment,
  NEAR_SHARE,
  SHORTEST_CALM,
} from './moments.data';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';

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
  private readonly familiars = inject(FamiliarService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly divinity = inject(DivinityService);
  private readonly temple = inject(ListeningService);
  private readonly waking = inject(WakingService);
  private readonly waitingId = signal<string | null>(null);
  /** The ones about the player's familiars, ruins, gods and Temple. They come after the first download. */
  private readonly near = signal<Moment[]>([]);
  private fetching?: Promise<void>;
  readonly waiting = computed(() => {
    if (this.view.moments() === 'off') return null;
    const id = this.waitingId();
    const moment = [...MOMENTS, ...this.near()].find((each) => each.id === id);
    return moment ? this.withNames(moment) : null;
  });
  private secondsToNext = FIRST_MOMENT_SECONDS;
  /** The last one, so that the same thing doesn't happen twice in a row. */
  private lastId: string | null = null;

  /** Fills in what the player has called the gods. */
  private withNames(moment: Moment): Moment {
    const [first, second] = moment.choices.map((choice) => ({
      ...choice,
      text: this.divinity.tell(choice.text),
    }));
    return { ...moment, text: this.divinity.tell(moment.text), choices: [first, second] };
  }

  /** Whether another one can happen now. */
  hasRoom(): boolean {
    return this.view.moments() === 'on' && !this.waitingId();
  }

  /** Lets some time go by while the player works at a skill with the game open. */
  pass(seconds: number, skill: SkillId): void {
    if (!this.hasRoom()) return;
    if (!this.fetching) void this.fetchNear();
    if (this.view.inTutorial()) {
      this.secondsToNext = Math.max(AFTER_TUTORIAL_SECONDS, this.secondsToNext - seconds);
      return;
    }
    this.secondsToNext -= seconds;
    if (this.secondsToNext > 0) return;
    const isOther = ({ id }: Moment) => id !== this.lastId;
    const near = this.nearNow().filter(isOther);
    const fitting =
      near.length > 0 && Math.random() < NEAR_SHARE
        ? near
        : MOMENTS.filter((each) => each.skill === skill && isOther(each));
    this.waitingId.set(fitting[Math.floor(Math.random() * fitting.length)].id);
    this.secondsToNext = SHORTEST_CALM + Math.random() * (LONGEST_CALM - SHORTEST_CALM);
  }

  /** Fetches the ones that aren't in the first download, once. */
  async fetchNear(): Promise<void> {
    this.fetching ??= this.importNear();
    await this.fetching;
    // A save can be waiting for one that isn't there, and then nothing else would ever happen.
    const isThere = [...MOMENTS, ...this.near()].some(({ id }) => id === this.waitingId());
    if (!isThere) this.waitingId.set(null);
  }

  private async importNear(): Promise<void> {
    try {
      const [near, { GOD_MOMENTS }, { TEMPLE_MOMENTS }] = await Promise.all([
        import('./near-moments.data'),
        import('./god-moments.data'),
        import('./listening-moments.data'),
      ]);
      const { COMPANION_MOMENTS, RUIN_MOMENTS } = near;
      this.near.set([...COMPANION_MOMENTS, ...RUIN_MOMENTS, ...GOD_MOMENTS, ...TEMPLE_MOMENTS]);
    } catch {
      // Without a connection there are only the others, until the player opens the game again.
    }
  }

  /** The ones about whoever travels with the player, the ruin where they dug last, their gods and their Temple. */
  private nearNow(): Moment[] {
    const party = this.familiars.party().map(({ familiar }) => familiar.id);
    return this.near().filter(
      ({ familiar, ruin, gods = [], stages = 0, circles = 0, hasSleep }) =>
        (!familiar || party.includes(familiar)) &&
        (!ruin || ruin === this.archaeology.lastRuin()) &&
        gods.every((seat) => this.divinity.has(seat)) &&
        this.temple.finished() >= stages &&
        this.waking.drawn() >= circles &&
        !(hasSleep && this.waking.isSleepless()),
    );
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
    this.waitingId.set(typeof waiting === 'string' ? waiting : null);
    // It may be one of those that come later, or one that has gone.
    if (this.waitingId() && !this.waiting()) void this.fetchNear();
    const isTime = typeof secondsToNext === 'number' && secondsToNext >= 0;
    this.secondsToNext = isTime ? Math.min(secondsToNext, LONGEST_CALM) : FIRST_MOMENT_SECONDS;
  }
}
