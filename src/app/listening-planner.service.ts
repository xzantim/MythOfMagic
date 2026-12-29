import { Injectable, computed, inject } from '@angular/core';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import { HouseTimes, STAGES_READY, isHouseOpen, isStageOpen, shareOf } from './listening.data';
import { ListeningService } from './listening.service';
import { PrestigeService } from './prestige.service';
import { StoryService } from './story.service';
import { WakingService } from './waking.service';

/**
 * Knows when each stage of the Listening House opens. ListeningService only keeps count. What a stage
 * asks for is in ListeningSite, which loads late. This is in the first download, so it stays small.
 */
@Injectable({ providedIn: 'root' })
export class ListeningPlanner {
  private readonly divinity = inject(DivinityService);
  private readonly game = inject(GameService);
  private readonly house = inject(ListeningService);
  private readonly prestige = inject(PrestigeService);
  private readonly story = inject(StoryService);
  private readonly waking = inject(WakingService);

  private readonly times = computed<HouseTimes>(() => ({
    chapters: this.story.finished(),
    booksPassed: this.divinity.past().length,
    seals: this.prestige.seals(),
    woken: this.waking.woken(),
  }));
  /** Whether the player has found out what the stones on the hill are. */
  readonly isOpen = computed(() => isHouseOpen(this.times()));
  /** The stage that the player can work on, counted from 0, or null while they have to wait. */
  readonly stage = computed(() => {
    const next = this.house.next();
    if (next === null || next >= STAGES_READY) return null;
    return isStageOpen(next, this.times()) ? next : null;
  });
  /** Whether El has something that the player hasn't seen yet. Its goals only count from then on. */
  readonly hasNews = computed(
    () => this.stage() !== null && (!this.house.work() || this.house.isStale()),
  );
  /** Whether the player has done everything, or only has to bring what they have. */
  readonly isReady = computed(() => {
    const work = this.house.work();
    if (!work || this.stage() === null || this.house.isStale()) return false;
    const amounts = this.game.amounts();
    return work.goals.every(({ amount, done, resource }, index) => {
      const isGoods = work.needs[index]?.kind === 'give' && !!resource;
      return done >= amount || (isGoods && amounts[resource] >= amount - done);
    });
  });
  /** How much that stage asks for, where 1 is all of it. */
  readonly share = computed(() => shareOf(this.stage() ?? 0, this.times().booksPassed));

  /** Finishes the open stage. Returns its number, counted from 0, or null if none is open. */
  finish(): number | null {
    const stage = this.stage();
    if (stage === null) return null;
    this.house.finishStage();
    this.game.save();
    return stage;
  }
}
