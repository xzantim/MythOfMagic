import { Injectable, computed, signal } from '@angular/core';
import { RESOURCES, Task } from './game.data';
import {
  EXTRA_MASTERY,
  MASTERY_EXTRA,
  MASTERY_SPEED,
  MASTERY_XP,
  MAX_MASTERY,
  MaterialId,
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
  /** The work done on each material, in seconds before any bonus to speed. */
  private readonly work = signal<MasteryData>({});
  private readonly levels = computed(() => {
    const work = this.work();
    return new Map(MATERIALS.map((id) => [id, masteryLevel(work[id] ?? 0)]));
  });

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
    return ((this.work()[id] ?? 0) - start) / (workForMastery(level + 1) - start);
  }

  /** What a task's output is multiplied by. */
  extra(task: Task): number {
    return this.level(materialOf(task)) >= EXTRA_MASTERY ? 1 + MASTERY_EXTRA : 1;
  }

  /** Counts some finished loops of a task. Loops that failed teach as much as the others. */
  practise(task: Task, loops: number): void {
    const id = materialOf(task);
    // Work past the highest level counts for nothing, so leave the signal alone.
    if (this.level(id) === MAX_MASTERY) return;
    this.work.update((work) => ({ ...work, [id]: (work[id] ?? 0) + loops * task.seconds }));
  }

  save(): MasteryData {
    return this.work();
  }

  /** Reads a save. Older ones have nothing here, so every material starts at 0. */
  load(saved: MasteryData | null | undefined): void {
    const work: MasteryData = {};
    for (const id of MATERIALS) {
      const value: unknown = saved?.[id];
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) work[id] = value;
    }
    this.work.set(work);
  }

  private countAt(level: number): number {
    return [...this.levels().values()].filter((each) => each >= level).length;
  }
}
