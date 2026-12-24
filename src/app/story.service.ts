import { Injectable, computed, inject, signal } from '@angular/core';
import { CHAPTERS, Chapter } from './story.data';
import { TotalsService } from './totals.service';
import { WakingService } from './waking.service';

type Goal = Chapter['goal']['total'];

/** Turns a number of chapters from before the ones for `added` existed into a number of them all. */
export function placeAmongAll(count: number, added: Goal[]): number {
  const older = CHAPTERS.filter(({ goal }) => !added.includes(goal.total));
  const last = older.at(Math.min(count, older.length) - 1);
  return count > 0 && last ? CHAPTERS.indexOf(last) + 1 : 0;
}

/**
 * Works out how far the story has got. That follows from the totals and the Waking, so it needs no
 * saving.
 */
@Injectable({ providedIn: 'root' })
export class StoryService {
  private readonly totals = inject(TotalsService).totals;
  private readonly waking = inject(WakingService);

  /** Everything that a chapter's goal can ask for. */
  private readonly counts = computed<Record<Chapter['goal']['total'], number>>(() => ({
    ...this.totals(),
    drawn: this.waking.drawn(),
    given: this.waking.given().length,
    woken: this.waking.woken() ? 1 : 0,
  }));

  /** How many chapters are finished. They finish in order, so this stops at the first that isn't. */
  readonly finished = computed(() => {
    const counts = this.counts();
    const next = CHAPTERS.findIndex(({ goal }) => counts[goal.total] < goal.amount);
    return next === -1 ? CHAPTERS.length : next;
  });

  /** The chapter that the player is working towards, or null after the last one. */
  readonly next = computed(() => {
    const chapter = CHAPTERS.at(this.finished());
    if (!chapter) return null;
    const have = Math.floor(this.counts()[chapter.goal.total]);
    return { ...chapter, number: this.finished() + 1, have };
  });

  /**
   * For a save from before some chapters existed: the ones that come before the last chapter that
   * the player had finished. `added` is what the goals of the newer chapters ask for.
   */
  missedChapters(added: Goal[]): Chapter[] {
    const counts = this.counts();
    const older = CHAPTERS.filter(({ goal }) => !added.includes(goal.total));
    const next = older.findIndex(({ goal }) => counts[goal.total] < goal.amount);
    const place = placeAmongAll(next === -1 ? older.length : next, added);
    return CHAPTERS.slice(0, place).filter(({ goal }) => added.includes(goal.total));
  }

  /** How many finished chapters the player has seen on the Story tab. This is saved. */
  readonly read = signal(0);
  readonly hasNew = computed(() => this.finished() > this.read());
}
