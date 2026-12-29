import { Injectable, computed, signal } from '@angular/core';
import { STAGE_COUNT, houseEffects, placeOf } from './listening.data';
import type { Effects } from './paths.data';
import { Doing, Goal, countGoals, readGoals } from './quest.service';
import type { Need } from './quests.data';

/** The stage that the player is working on. All three lists are in the order of its jobs. */
export interface StageWork {
  stage: number;
  /** What counts for each job, or null for one that the player can only do at the Temple itself. */
  needs: (Need | null)[];
  /** Whether the player does something else instead, because this telling makes the job impossible. */
  instead: boolean[];
  /** For goods, `done` is what the player has handed over. For clearing, both numbers are seconds. */
  goals: Goal[];
  /** The job that goes on by itself now, such as clearing rubble, or null. */
  clearing: number | null;
  /** The job that El does for the player now, and how many seconds she still needs. */
  helper: { index: number; left: number } | null;
}

/** How often the player had begun again when El last spoke to them about it. */
export interface Met {
  rewritten: number;
  books: number;
}

/** What a save holds about the Listening Temple. The first saves only had the number. */
export interface ListeningData {
  finished: number;
  work: StageWork | null;
  isStale: boolean;
  heard: string[];
  choices: Record<string, string>;
  met: Met | null;
}

/**
 * Remembers how much of the Listening Temple is standing, and everything that El remembers. Nothing
 * ever takes that away again, neither a rewrite nor a new book. It knows nothing about the rest of the
 * game, because PrestigeService needs it. ListeningPlanner decides when the next stage opens, and
 * ListeningSite what it asks for.
 */
@Injectable({ providedIn: 'root' })
export class ListeningService {
  /** How many stages are finished. They come in order. */
  readonly finished = signal(0);
  readonly work = signal<StageWork | null>(null);
  /** Whether a rewrite has changed what the player can make, so that the goals no longer fit. */
  readonly isStale = signal(false);
  /** The scenes that the player has read, so that El never says the same thing twice. */
  readonly heard = signal<string[]>([]);
  /** What the player has chosen here, such as which hook their coat is on. */
  readonly choices = signal<Record<string, string>>({});
  /** null until they meet her. */
  readonly met = signal<Met | null>(null);

  /** A hundred stages, so this is the same number for now. */
  readonly percent = computed(() => Math.floor((100 * this.finished()) / STAGE_COUNT));
  readonly isWhole = computed(() => this.finished() >= STAGE_COUNT);
  /** The stage to work on, counted from 0, or null once the Temple is whole. */
  readonly next = computed(() => (this.isWhole() ? null : this.finished()));
  /** How many rooms are finished. */
  readonly rooms = computed(() => {
    const finished = this.finished();
    return finished === 0 ? 0 : placeOf(finished).room + (this.isWhole() ? 1 : 0);
  });

  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() =>
    this.finished() === 0
      ? []
      : [{ name: 'The Listening Temple', effects: houseEffects(this.finished()) }],
  );

  finishStage(): void {
    this.finished.update((count) => Math.min(STAGE_COUNT, count + 1));
    this.work.set(null);
    this.isStale.set(false);
  }

  /**
   * Counts something that the player has done anywhere, if the stage asks for it. Returns whether that
   * was the last of a job.
   */
  count(done: Doing, amount = 1): boolean {
    const work = this.work();
    if (!work) return false;
    let changed = false;
    let isLast = false;
    const goals = work.goals.map((goal, index) => {
      const need = work.needs[index];
      const next = need && countGoals([need], [goal], done, amount);
      if (!next) return goal;
      changed = true;
      isLast ||= next[0].done >= next[0].amount;
      return next[0];
    });
    if (changed) this.work.set({ ...work, goals });
    return isLast;
  }

  /** Brings one job further. */
  advance(index: number, amount: number): void {
    this.work.update(
      (work) =>
        work && {
          ...work,
          goals: work.goals.map((goal, at) =>
            at === index ? { ...goal, done: Math.min(goal.amount, goal.done + amount) } : goal,
          ),
        },
    );
  }

  startClearing(index: number): void {
    this.work.update((work) => work && { ...work, clearing: index });
  }

  /** El does one job at a time, and the player can still do it first. */
  askEl(index: number, seconds: number): void {
    this.work.update((work) => work && { ...work, helper: { index, left: seconds } });
  }

  /** Lets some seconds pass at the Temple, beside anything else. Returns what there is to tell. */
  pass(seconds: number): string | null {
    const work = this.work();
    if (!work || (work.clearing === null && !work.helper)) return null;
    const news: string[] = [];
    if (work.clearing !== null) {
      this.advance(work.clearing, seconds);
      if (this.isDone(work.clearing)) {
        this.work.update((now) => now && { ...now, clearing: null });
        news.push('The rubble at the Listening Temple is cleared.');
      }
    }
    if (work.helper) {
      const { index } = work.helper;
      const left = work.helper.left - seconds;
      const isFirst = !this.isDone(index);
      if (isFirst && left <= 0) {
        this.advance(index, Infinity);
        news.push('El has done a job for you at the Listening Temple.');
      }
      const helper = isFirst && left > 0 ? { index, left } : null;
      this.work.update((now) => now && { ...now, helper });
    }
    return news.join(' ') || null;
  }

  private isDone(index: number): boolean {
    const { amount, done } = this.work()!.goals[index];
    return done >= amount;
  }

  hear(scene: string): void {
    if (!this.heard().includes(scene)) this.heard.update((heard) => [...heard, scene]);
  }

  choose(thing: string, choice: string): void {
    this.choices.update((choices) => ({ ...choices, [thing]: choice }));
  }

  /** Starts a new telling. Everything stays, but the goals have to be worked out again. */
  startTelling(): void {
    this.isStale.set(true);
  }

  save(): ListeningData {
    return {
      finished: this.finished(),
      work: this.work(),
      isStale: this.isStale(),
      heard: this.heard(),
      choices: this.choices(),
      met: this.met(),
    };
  }

  /** Reads a save. One from before there was a Temple has nothing here. */
  load(saved: Partial<ListeningData> | null | undefined): void {
    this.finished.set(Math.min(STAGE_COUNT, readCount(saved?.finished)));
    this.work.set(readWork(saved?.work, this.finished()));
    this.isStale.set(saved?.isStale === true);
    const heard: unknown[] = Array.isArray(saved?.heard) ? saved.heard : [];
    this.heard.set(heard.filter((id) => typeof id === 'string'));
    const choices = Object.entries(saved?.choices ?? {});
    this.choices.set(Object.fromEntries(choices.filter(([, id]) => typeof id === 'string')));
    const met = saved?.met;
    this.met.set(met ? { rewritten: readCount(met.rewritten), books: readCount(met.books) } : null);
  }
}

const readCount = (value: unknown): number =>
  typeof value === 'number' && value > 0 ? Math.floor(value) : 0;

/** Reads the stage that the player was on, or nothing if it's broken. Then it starts again. */
function readWork(saved: StageWork | null | undefined, finished: number): StageWork | null {
  if (!saved || saved.stage !== finished) return null;
  const { needs, instead, goals, clearing, helper } = saved;
  if (![needs, instead, goals].every((list) => Array.isArray(list))) return null;
  const isRight = needs.every((need) => need === null || typeof need?.kind === 'string');
  if (!isRight || needs.length !== goals.length || needs.length === 0) return null;
  const read = readGoals(needs as Need[], goals);
  // A goal of nothing would count as done.
  if (read.some(({ amount }) => amount === 0)) return null;
  return {
    stage: finished,
    needs,
    instead: needs.map((_, index) => instead[index] === true),
    goals: read,
    clearing: typeof clearing === 'number' && read[clearing] ? clearing : null,
    helper:
      helper && read[helper.index] && helper.left > 0
        ? { index: helper.index, left: helper.left }
        : null,
  };
}
