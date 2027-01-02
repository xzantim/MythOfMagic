import { Injectable, WritableSignal, computed, signal } from '@angular/core';
import { RESOURCES, Task } from './game.data';
import {
  EXTRA_MASTERY,
  MASTERY_EXTRA,
  MASTERY_FAILURES,
  MASTERY_MORE,
  MASTERY_QUICK,
  MASTERY_SPARED,
  MASTERY_SPEED,
  MASTERY_XP,
  MAX_MASTERY,
  MORE_MASTERY,
  MaterialId,
  QUICK_MASTERY,
  SPARING_MASTERY,
  STEADY_MASTERY,
  XP_MASTERY,
  masteryLevel,
  materialOf,
  workForMastery,
} from './mastery.data';

export type MasteryData = Partial<Record<MaterialId, number>>;

/** Only what can be gathered has an unlock level, so this finds every material. */
export const MATERIALS = RESOURCES.filter(({ unlock }) => unlock).map(({ id }) => id as MaterialId);

/** How well the player knows each material. It stays when they rewrite the myth. */
@Injectable({ providedIn: 'root' })
export class MasteryService {
  /**
   * The work done on each material, in seconds before any bonus to speed. Every loop of a task
   * changes one of these, so each material has a signal of its own. That is quicker than copying
   * one long list.
   */
  private readonly work = new Map(MATERIALS.map((id) => [id, signal(0)]));
  /**
   * The level of each material. The work changes with every loop, but a level seldom does. So this
   * isn't computed() from the work: Angular would work out the stores and the bonuses again each time.
   */
  private readonly levels = signal(this.levelsNow());

  /** What all the levels of all the materials add up to. */
  readonly total = computed(() => [...this.levels().values()].reduce((sum, each) => sum + each, 0));
  /** How many materials give their bonus to every skill's XP, and to every task's speed. */
  readonly countForXp = computed(() => this.countAt(XP_MASTERY));
  readonly countForSpeed = computed(() => this.countAt(MAX_MASTERY));
  readonly xpBonus = computed(() => 1 + MASTERY_XP * this.countForXp());
  readonly speedBonus = computed(() => 1 + MASTERY_SPEED * this.countForSpeed());

  level(id: MaterialId): number {
    return this.levels().get(id) ?? 0;
  }

  /** How far a material is towards its next level, from 0 to 1. */
  progress(id: MaterialId): number {
    const level = this.level(id);
    if (level === MAX_MASTERY) return 1;
    const start = workForMastery(level);
    return (this.workOn(id)() - start) / (workForMastery(level + 1) - start);
  }

  /** What a task's output is multiplied by. */
  extra(task: Task): number {
    const level = this.level(materialOf(task));
    if (level >= MORE_MASTERY) return 1 + MASTERY_MORE;
    return level >= EXTRA_MASTERY ? 1 + MASTERY_EXTRA : 1;
  }

  /** What a task's speed is multiplied by, besides what helps every task. */
  quickness(task: Task): number {
    return this.level(materialOf(task)) >= QUICK_MASTERY ? 1 + MASTERY_QUICK : 1;
  }

  /** What a task's chance of failing is multiplied by. */
  failures(task: Task): number {
    return this.level(materialOf(task)) >= STEADY_MASTERY ? MASTERY_FAILURES : 1;
  }

  /** The share of a task's loops that use no materials. */
  spared(task: Task): number {
    return this.level(materialOf(task)) >= SPARING_MASTERY ? MASTERY_SPARED : 0;
  }

  /** Counts some work on a material, in seconds before any bonus to speed. */
  practise(id: MaterialId, seconds: number): void {
    // Work past the highest level counts for nothing, so leave the signal alone.
    if (this.level(id) === MAX_MASTERY) return;
    const work = this.workOn(id);
    work.update((done) => done + seconds);
    const level = masteryLevel(work());
    if (level !== this.level(id)) this.levels.update((levels) => new Map(levels).set(id, level));
  }

  save(): MasteryData {
    const data: MasteryData = {};
    for (const [id, work] of this.work) if (work() > 0) data[id] = work();
    return data;
  }

  /** Reads a save. Older ones have nothing here, so every material starts at 0. */
  load(saved: MasteryData | null | undefined): void {
    for (const [id, work] of this.work) {
      const value: unknown = saved?.[id];
      work.set(typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);
    }
    this.levels.set(this.levelsNow());
  }

  private workOn(id: MaterialId): WritableSignal<number> {
    return this.work.get(id)!; // never undefined, because every material has one
  }

  private levelsNow(): Map<MaterialId, number> {
    return new Map([...this.work].map(([id, work]) => [id, masteryLevel(work())]));
  }

  private countAt(level: number): number {
    return [...this.levels().values()].filter((each) => each >= level).length;
  }
}
