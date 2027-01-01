import { Injectable, Injector, computed, inject, signal } from '@angular/core';
import { DivinityService } from './divinity.service';
import { InterludeService } from './interlude.service';
import { sealsForChapter } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { CHAPTERS, Goal } from './story.data';
import { TotalsService } from './totals.service';
import { WakingService } from './waking.service';

/** What the chapters asked for before they were spread out. */
const GOALS_BEFORE = CHAPTERS.map(({ goal, goalBefore }) => goalBefore ?? goal);

/** Turns a number of chapters from before the ones for `added` existed into a number of them all. */
export function placeAmongAll(count: number, added: Goal['total'][]): number {
  const older = GOALS_BEFORE.filter(({ total }) => !added.includes(total));
  const last = older.at(Math.min(count, older.length) - 1);
  return count > 0 && last ? GOALS_BEFORE.indexOf(last) + 1 : 0;
}

/**
 * Works out how far the story has got. That follows from the totals and the Waking. A save also keeps
 * how many chapters were finished, so that the player never loses one when a goal changes.
 */
@Injectable({ providedIn: 'root' })
export class StoryService {
  private readonly totals = inject(TotalsService).totals;
  private readonly waking = inject(WakingService);
  private readonly interludes = inject(InterludeService);
  private readonly divinity = inject(DivinityService);
  private readonly injector = inject(Injector);
  /** The open seals. That service needs this one too, so it can't be here from the start. */
  private readonly seals = computed(() => this.injector.get(PrestigeService).seals());

  /** Everything that a chapter's goal can ask for. */
  private readonly counts = computed<Record<Goal['total'], number>>(() => ({
    ...this.totals(),
    drawn: this.waking.drawn(),
    given: this.waking.given().length,
    woken: this.waking.hasWoken() ? 1 : 0,
    ended: this.waking.epilogue() ? 1 : 0,
  }));

  /** How many chapters were finished when the game was last saved. */
  private readonly kept = signal(0);

  /** How many chapters are finished. They finish in order, so this stops at the first that isn't. */
  readonly finished = computed(() => {
    const counts = this.counts();
    const kept = this.kept();
    const seals = this.seals();
    const next = CHAPTERS.findIndex(
      ({ goal }, index) =>
        index >= kept && (counts[goal.total] < goal.amount || seals < sealsForChapter(index + 1)),
    );
    return next === -1 ? CHAPTERS.length : next;
  });

  /** The chapter that the player is working towards, or null after the last one. */
  readonly next = computed(() => {
    const chapter = CHAPTERS.at(this.finished());
    if (!chapter) return null;
    const have = Math.floor(this.counts()[chapter.goal.total]);
    const number = this.finished() + 1;
    /** The seal that has to be open first, or null if the player is in the right telling. */
    const seal = sealsForChapter(number);
    return { ...chapter, number, have, waitsFor: this.seals() < seal ? seal : null };
  });

  /**
   * For a save from before some chapters existed: the goals of the ones that come before the last chapter that
   * the player had finished. `added` is what the goals of the newer chapters ask for.
   */
  missedChapters(added: Goal['total'][]): Goal[] {
    const older = GOALS_BEFORE.filter(({ total }) => !added.includes(total));
    const place = placeAmongAll(this.reached(older), added);
    return GOALS_BEFORE.slice(0, place).filter(({ total }) => added.includes(total));
  }

  /** Reads how many chapters a save had finished. An older save doesn't say, so its goals do. */
  load(finished: number | undefined): void {
    const count = finished ?? this.reached(GOALS_BEFORE);
    this.kept.set(Math.min(Math.max(0, Math.floor(count)), CHAPTERS.length));
  }

  /** How many of these goals the player has reached, up to the first that they haven't. */
  private reached(goals: Goal[]): number {
    const counts = this.counts();
    const next = goals.findIndex(({ total, amount }) => counts[total] < amount);
    return next === -1 ? goals.length : next;
  }

  /** How many finished chapters the player has seen on the Story tab. This is saved. */
  readonly read = signal(0);
  readonly hasNew = computed(
    () => this.finished() > this.read() || this.interludes.hasNew() || this.divinity.hasNewPage(),
  );

  /** The player has this chapter open in front of them. They read them in order. */
  markRead(chapter: number): void {
    this.read.update((read) => Math.max(read, chapter));
  }
}
