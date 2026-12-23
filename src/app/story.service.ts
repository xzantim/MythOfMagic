import { Injectable, computed, inject, signal } from '@angular/core';
import { CHAPTERS } from './story.data';
import { TotalsService } from './totals.service';

/** Works out how far the story has got. That follows from the totals, so it needs no saving. */
@Injectable({ providedIn: 'root' })
export class StoryService {
  private readonly totals = inject(TotalsService).totals;

  /** How many chapters are finished. They finish in order, so this stops at the first that isn't. */
  readonly finished = computed(() => {
    const totals = this.totals();
    const next = CHAPTERS.findIndex(({ goal }) => totals[goal.total] < goal.amount);
    return next === -1 ? CHAPTERS.length : next;
  });

  /** The chapter that the player is working towards, or null after the last one. */
  readonly next = computed(() => {
    const chapter = CHAPTERS.at(this.finished());
    if (!chapter) return null;
    const have = Math.floor(this.totals()[chapter.goal.total]);
    return { ...chapter, number: this.finished() + 1, have };
  });

  /** How many finished chapters the player has seen on the Story tab. This is saved. */
  readonly read = signal(0);
  readonly hasNew = computed(() => this.finished() > this.read());
}
