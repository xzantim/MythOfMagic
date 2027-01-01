import { Injectable, computed, inject } from '@angular/core';
import { DivinityService } from './divinity.service';
import { FeedbackService } from './feedback.service';
import { GameService } from './game.service';
import { ListeningPlanner } from './listening-planner.service';
import { Job, STAGES } from './listening-stages.data';
import { GREETING, SCENES, greet } from './listening-texts.data';
import { EL_SECONDS, STAGE_BONUSES, stepOf } from './listening.data';
import { ListeningService, Met, StageWork } from './listening.service';
import { QuestPlanner } from './quest-planner.service';
import type { Goal } from './quest.service';
import { Need, boonText, dig } from './quests.data';
import { TotalsService } from './totals.service';

/** What somebody is looking for turns up within this many digs. */
const MOST_DIGS = 3;

/** Something to read at the Temple. */
export interface Scene {
  /** null for a greeting, which only fits the moment. */
  id: string | null;
  title: string;
  text: string[];
  /** Whether somebody wrote it down, and what the player makes of it. */
  isPaper?: boolean;
  note?: string;
  close: string;
}

/**
 * Works out what a stage of the Listening Temple asks for, and does what the player taps there. It
 * needs all the stages and texts, so it only loads with the screen of the Temple.
 */
@Injectable({ providedIn: 'root' })
export class ListeningSite {
  private readonly divinity = inject(DivinityService);
  private readonly feedback = inject(FeedbackService);
  private readonly game = inject(GameService);
  private readonly house = inject(ListeningService);
  private readonly planner = inject(ListeningPlanner);
  private readonly quests = inject(QuestPlanner);
  private readonly totals = inject(TotalsService);

  private readonly now = computed<Met>(() => ({
    rewritten: this.totals.totals().rewritten,
    books: this.divinity.past().length,
  }));

  /** What El wants to say first, or null. Only one thing at a time, in the order in which it happened. */
  readonly scene = computed<Scene | null>(() => {
    if (!this.planner.isOpen()) return null;
    const known = { finished: this.house.finished(), choices: this.house.choices() };
    const [now, met] = [this.now(), this.house.met()];
    // Whoever hasn't met her yet has nothing that she could remember.
    if (met && (now.books > met.books || now.rewritten > met.rewritten)) {
      return { id: null, ...GREETING, text: greet(known, met, now) };
    }
    const heard = this.house.heard();
    const next = SCENES.find(({ id, after }) => after <= known.finished && !heard.includes(id));
    return next ? { ...next, text: next.text(known) } : null;
  });

  /** The scenes that the player has read, to read them again. */
  readonly past = computed(() => {
    const known = { finished: this.house.finished(), choices: this.house.choices() };
    const heard = this.house.heard();
    return SCENES.filter(({ id }) => heard.includes(id)).map((scene) => ({
      ...scene,
      text: scene.text(known),
    }));
  });

  readonly canFinish = computed(() => {
    const work = this.house.work();
    if (!work || this.planner.stage() === null || this.house.isStale()) return false;
    return work.goals.every(({ amount, done }) => done >= amount);
  });

  close({ id }: Scene): void {
    if (id) this.house.hear(id);
    this.house.met.set(this.now());
    this.game.save();
  }

  /** Opens the next stage once the player is far enough, and keeps its goals in step with the telling. */
  update(): void {
    const stage = this.planner.stage();
    if (stage === null) return;
    const work = this.house.work();
    const old = work && this.fits(work) ? work : null;
    if (old && !this.house.isStale()) {
      const goals = this.quests.fitWork(old.needs, old.goals);
      if (goals) this.house.work.set({ ...old, goals });
      return;
    }
    this.house.work.set(this.workOn(stage, old));
    this.house.isStale.set(false);
  }

  /** Whether this work belongs to the jobs that its stage has now. A save can be older than those. */
  fits({ stage, needs, goals }: StageWork): boolean {
    const { jobs } = STAGES[stage];
    return (
      goals.length === jobs.length &&
      jobs.every((job, index) => {
        const need = needs[index];
        // The share only changes how much it is.
        const asked = [false, true].map((isInstead) => needOf(job, isInstead, 1));
        return asked.some((each) => (each && need ? isSameKind(each, need) : each === need));
      })
    );
  }

  /** What a stage asks for now. What the player has already done for it stays done. */
  private workOn(stage: number, old: StageWork | null): StageWork {
    const { jobs } = STAGES[stage];
    const share = this.planner.share();
    const instead = jobs.map(
      (job) => 'need' in job && !!job.instead && !this.quests.canDo(job.need),
    );
    const needs = jobs.map((job, index) => needOf(job, instead[index], share));
    const asked = this.quests.questGoals(needs.filter((need) => need !== null));
    const goals = jobs.map((job, index): Goal => {
      const goal: Goal = needs[index]
        ? asked.shift()!
        : { amount: siteAmount(job, share), done: 0 };
      if (!old) return goal;
      const { amount, done } = old.goals[index];
      // Where it turns up was decided when the stage opened.
      if ('site' in job && job.site === 'find') return { amount, done };
      // With huge numbers, the share of a finished job can come out just below all of it.
      const isDone = done >= amount;
      return { ...goal, done: isDone ? goal.amount : Math.floor((goal.amount * done) / amount) };
    });
    return {
      stage,
      needs,
      instead,
      goals,
      clearing: old?.clearing ?? null,
      helper: old?.helper ?? null,
    };
  }

  /** Hands over as much as the player has. */
  bring(index: number): void {
    const work = this.house.work();
    const goal = work?.goals[index];
    if (!goal?.resource || work?.needs[index]?.kind !== 'give' || this.house.isStale()) return;
    const have = Math.floor(this.game.amounts()[goal.resource]);
    const amount = Math.min(have, goal.amount - goal.done);
    if (amount <= 0 || !this.game.pay({ [goal.resource]: amount })) return;
    this.house.advance(index, amount);
    this.game.save();
  }

  clear(index: number): void {
    if (this.jobAt(index, 'clear')) this.house.startClearing(index);
    this.game.save();
  }

  /** Listens, reads or lights something. */
  attend(index: number): void {
    if (!['listen', 'decode', 'light'].some((site) => this.jobAt(index, site))) return;
    this.house.advance(index, 1);
    this.game.save();
  }

  /** Leaves something to El, who takes longer. */
  ask(index: number): void {
    if (this.house.work()?.helper) return;
    for (const site of ['listen', 'find'] as const) {
      if (this.jobAt(index, site)) this.house.askEl(index, EL_SECONDS[site]);
    }
    this.game.save();
  }

  /** Puts something where the player wants it. It stays there for good. */
  place(index: number, choice: string): void {
    const job = this.jobAt(index, 'place');
    if (!job || !('thing' in job)) return;
    this.house.choose(job.thing, choice);
    this.house.advance(index, 1);
    this.game.save();
  }

  /** The job at this place of the open stage, if it's of this kind and still to do. */
  private jobAt(index: number, site: string) {
    const work = this.house.work();
    const goal = work?.goals[index];
    if (!work || !goal || goal.done >= goal.amount) return null;
    const job = STAGES[work.stage].jobs[index];
    return 'site' in job && job.site === site ? job : null;
  }

  /** Finishes the stage. Returns its number, counted from 0, or null if there's still work to do. */
  finish(): number | null {
    if (!this.canFinish()) return null;
    const stage = this.planner.finish();
    if (stage === null) return null;
    const gained = bonusText(stage);
    this.feedback.gained(gained);
    this.game.addLog(`The Listening Temple: ${STAGES[stage].title}. ${gained}.`);
    this.update();
    this.game.save();
    return stage;
  }
}

/** What a stage gives, in words. */
export const bonusText = (stage: number): string => {
  const bonus = STAGE_BONUSES[stage];
  return `${boonText(bonus, stepOf(bonus))}, permanently`;
};

/** What counts for a job, or null for one that the player does at the Temple. */
function needOf(job: Job, isInstead: boolean, share: number): Need | null {
  if ('site' in job) return job.site === 'find' ? dig(digsFor(share), job.ruin) : null;
  const need = (isInstead && job.instead) || job.need;
  if ('minutes' in need) return { ...need, minutes: need.minutes * share };
  return 'count' in need ? { ...need, count: Math.max(1, Math.round(need.count * share)) } : need;
}

/** Whether two needs ask for the same thing, however much of it. */
function isSameKind(one: Need, other: Need): boolean {
  const kindOf = (need: Need) =>
    Object.entries(need)
      .filter(([key, value]) => key !== 'minutes' && key !== 'count' && value !== undefined)
      .map((entry) => entry.join())
      .sort()
      .join(' ');
  return kindOf(one) === kindOf(other);
}

const digsFor = (share: number): number =>
  share < 1 ? 1 : 1 + Math.floor(Math.random() * MOST_DIGS);

const siteAmount = (job: Job, share: number): number =>
  'site' in job && job.site === 'clear' ? Math.round(job.minutes * 60 * share) : 1;
