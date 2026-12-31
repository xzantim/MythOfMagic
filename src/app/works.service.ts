import { Injectable, signal } from '@angular/core';
import { FamilyId } from './game.data';
import { MOST_WORK_LEVELS, WORKS, workNeed } from './works.data';

type PerWork = Record<FamilyId, number>;

/** What a save holds about the works. */
export interface WorksData {
  levels: PerWork;
  done: PerWork;
}

const NOTHING: PerWork = { plants: 0, wood: 0, metals: 0 };

/** How far the player's works are in this run. GameService brings the materials. */
@Injectable({ providedIn: 'root' })
export class WorksService {
  readonly levels = signal(NOTHING);
  /** What has been brought for the next level so far. It changes far more often than the levels. */
  readonly done = signal(NOTHING);

  /** Brings materials, counted as in WORK_WORTH. Returns how many levels that finished. */
  bring(id: FamilyId, worth: number): number {
    const before = this.levels()[id];
    let level = before;
    let done = this.done()[id] + worth;
    while (level < MOST_WORK_LEVELS && done >= workNeed(level)) {
      done -= workNeed(level);
      level++;
    }
    this.done.update((all) => ({ ...all, [id]: done }));
    // Every bonus in the game is worked out again when this changes, so only do it for a new level.
    if (level > before) this.levels.update((all) => ({ ...all, [id]: level }));
    return level - before;
  }

  save(): WorksData {
    return { levels: this.levels(), done: this.done() };
  }

  load(saved: Partial<WorksData> | null | undefined): void {
    const levels = { ...NOTHING };
    const done = { ...NOTHING };
    for (const { id } of WORKS) {
      levels[id] = Math.min(Math.floor(read(saved?.levels?.[id])), MOST_WORK_LEVELS);
      done[id] = Math.min(read(saved?.done?.[id]), workNeed(levels[id]));
    }
    this.levels.set(levels);
    this.done.set(done);
  }
}

/** Reads a number from a save, or 0 if there is no sensible one. */
function read(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
}
