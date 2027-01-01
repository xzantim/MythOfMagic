import { DestroyRef, Injectable, computed, inject } from '@angular/core';
import { FeedbackService } from './feedback.service';
import { FestivalService } from './festival.service';
import { Festival } from './festivals.data';
import { GameService } from './game.service';
import { MomentumService } from './momentum.service';
import { PrestigeService } from './prestige.service';
import { QuestPlanner } from './quest-planner.service';
import { Goal } from './quest.service';
import { QuestIdea } from './quests.data';
import { ViewState } from './view-state';

/** How often to look whether a festival has started, in milliseconds. */
const UPDATE_MS = 1_000;

/** Starts the quests of a festival, and hands out what they give. FestivalService only keeps count. */
@Injectable({ providedIn: 'root' })
export class FestivalPlanner {
  private readonly game = inject(GameService);
  private readonly festivals = inject(FestivalService);
  private readonly planner = inject(QuestPlanner);
  private readonly prestige = inject(PrestigeService);
  private readonly momentum = inject(MomentumService);
  private readonly feedback = inject(FeedbackService);
  private readonly view = inject(ViewState);

  /** The valleys only invite somebody whom they have heard of. */
  readonly isOpen = this.planner.isOpen;

  /** For each quest of the festival that is on, whether the player can hand it in. */
  readonly ready = computed(() => {
    const round = this.festivals.round();
    if (!round) return [];
    const { quests } = this.festivals.current()!.festival;
    return round.quests.map(
      ({ goals, isDone }, index) => !isDone && this.planner.isDone(quests[index].needs, goals),
    );
  });
  /** Whether there is something new to see or to hand in. */
  readonly hasNew = computed(
    () => this.ready().includes(true) || this.festivals.fresh().length > 0,
  );
  /** Whether a candle can start a festival now. The player can do that after the first rewrite. */
  readonly canLight = computed(
    () =>
      this.isOpen() &&
      this.prestige.rewrites() > 0 &&
      this.prestige.candles() >= 1 &&
      !this.festivals.current(),
  );

  constructor() {
    this.update();
    const timer = setInterval(() => this.update(), UPDATE_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  update(): void {
    this.festivals.look();
    const current = this.festivals.current();
    if (!current || !this.isOpen()) return;
    const { festival, key } = current;
    const round = this.festivals.round();
    if (!round || round.isStale) this.open(festival, key);
    else {
      const fitted = round.quests.map((quest, index) => {
        const goals = quest.isDone
          ? null
          : this.planner.fitWork(festival.quests[index].needs, quest.goals);
        return goals ? { ...quest, goals } : quest;
      });
      if (fitted.some((quest, index) => quest !== round.quests[index])) {
        this.festivals.setRound(festival, { ...round, quests: fitted });
      }
    }
    // The tutorial goes first. After that the player still hears about it.
    const isBusy = this.view.inTutorial() || this.view.waitingNews() !== 'none';
    if (this.festivals.heard() === key || isBusy) return;
    this.festivals.heard.set(key);
    const text = 'See Festival on the Explore tab.';
    this.game.addLog(`The valley is celebrating: ${festival.name}. ${text}`);
    this.game.celebrate('festival', festival.name, `The valley is celebrating. ${text}`, true);
  }

  /**
   * Works out what the quests ask for. One that the player didn't finish the last time goes on where
   * it was, and after a rewrite the finished ones stay finished.
   */
  private open(festival: Festival, key: string): void {
    const last = this.festivals.rounds()[festival.id];
    const quests = festival.quests.map(({ needs }, index) => {
      const goals = this.planner.goalsOf({ needs });
      const before = last?.quests[index];
      return {
        goals: before && !before.isDone ? keepShare(goals, before.goals) : goals,
        isDone: before?.isDone === true && last?.key === key,
      };
    });
    this.festivals.setRound(festival, { key, quests });
  }

  /** What a quest would give now. Once it's ready, that says what there is no room for as well. */
  rewardText(quest: QuestIdea, isReady: boolean): string {
    const reward = this.planner.festivalRewardFor(quest);
    return isReady ? this.planner.textNow(reward) : reward.text;
  }

  /** Hands in a quest. Returns what the player got, or null if it isn't done yet. */
  finish(index: number): string | null {
    if (!this.ready()[index]) return null;
    const quest = this.festivals.current()!.festival.quests[index];
    const reward = this.planner.festivalRewardFor(quest, true);
    const gained = this.planner.textNow(reward);
    this.festivals.finish(index);
    reward.take();
    this.momentum.add('request');
    this.game.thankWithWisp();
    this.feedback.gained(gained);
    this.game.addLog(`Festival quest done: ${quest.title}. ${gained}.`);
    this.game.save();
    return gained;
  }

  /** Burns a candle to start a festival at any time of the year. */
  light(festival: Festival): void {
    if (!this.canLight()) return;
    this.prestige.burnCandle();
    this.festivals.light(festival);
    this.update();
    this.game.save();
  }

  putOut(): void {
    this.festivals.putOut();
    this.update();
    this.game.save();
  }
}

/** New goals, where the player is as far as they were with the old ones. */
export function keepShare(goals: Goal[], before: Goal[]): Goal[] {
  return goals.map((goal, index) => {
    const { amount, done } = before[index];
    return { ...goal, done: amount > 0 ? Math.floor((goal.amount * done) / amount) : 0 };
  });
}
