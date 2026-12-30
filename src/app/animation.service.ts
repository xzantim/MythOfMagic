import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import {
  FIRST_REACH,
  FIRST_TOOL_WAIT,
  FIRST_UPKEEP,
  KEEP_BACK,
  KeepBack,
  LEAST_UPKEEP,
  MOST_TOOLS,
  REACH_PER_SEAL,
  REACH_SEALS,
  canAnimate,
} from './animation.data';
import { TASKS, Task, TaskId } from './game.data';
import { InterludeService } from './interlude.service';
import { PerkService } from './perk.service';
import { TOUCH_SHARE } from './perks.data';
import { PrestigeService } from './prestige.service';

/** A tool that the player has given something to do. */
export interface AnimatedTool {
  /** Two tools can do the same task, so the task can't tell them apart. */
  id: number;
  task: Task;
  keep: KeepBack;
  /** Whether it waits when the store of what it makes is full. */
  waitsWhenFull: boolean;
  /** Whether the player lets it rest. */
  isResting: boolean;
}

/** What a save holds about the animated tools. */
export interface AnimationData {
  tools: {
    taskId: TaskId;
    keep: KeepBack;
    waitsWhenFull: boolean;
    isResting: boolean;
    elapsed: number;
  }[];
  /** The seconds until the first scene about them can come. */
  wait: number;
}

/** Knows which tools the player has woken, and how much mana they take. GameService does their work. */
@Injectable({ providedIn: 'root' })
export class AnimationService {
  private readonly prestige = inject(PrestigeService);
  private readonly interludes = inject(InterludeService);
  private readonly perks = inject(PerkService);

  /** The oldest first. If the mana can't carry them all, the newest ones rest. */
  readonly tools = signal<AnimatedTool[]>([]);
  /** How much of each tool's current loop is done, from 0 up to the task's `seconds`. */
  readonly elapsed = signal<Record<number, number>>({});
  /** The seconds until the scene that opens all this can come. */
  readonly wait = signal(FIRST_TOOL_WAIT);
  private lastId = 0;

  /** What research takes off the upkeep, as a share of it. GameService sets this. */
  research: Signal<number> = signal(0);

  /** Whether the player knows how to wake a tool. Once they do, they know it for ever. */
  readonly isOpen = computed(() => this.interludes.has('tools'));

  /** The share of the mana income that each tool takes while it works. */
  readonly upkeep = computed(() =>
    Math.max(
      LEAST_UPKEEP,
      FIRST_UPKEEP *
        Math.max(0, 1 - this.research()) *
        (this.perks.has('lightTouch') ? TOUCH_SHARE : 1) *
        this.prestige.effects().toolUpkeep,
    ),
  );
  /** The share of the mana income that all of them may take together. */
  readonly reach = computed(
    () =>
      FIRST_REACH +
      REACH_PER_SEAL * REACH_SEALS.filter((seal) => this.prestige.seals() >= seal).length,
  );
  /** How many tools the player's mana can carry. */
  readonly places = computed(() =>
    // A hair more, because 0.9 / 0.45 may come out just below 2.
    Math.min(MOST_TOOLS, Math.floor(this.reach() / this.upkeep() + 1e-9)),
  );
  /** The upkeep that one more tool needs, or null if there can't be more. */
  readonly nextUpkeep = computed(() =>
    this.places() < MOST_TOOLS ? this.reach() / (this.places() + 1) : null,
  );
  /** The tools that work, or wait for something to work with. */
  readonly awake = computed(() =>
    this.isOpen()
      ? this.tools()
          .filter(({ isResting }) => !isResting)
          .slice(0, this.places())
      : [],
  );

  /** Gives a new tool something to do, if there's a place for it. */
  add(task: Task): boolean {
    if (!this.isOpen() || !canAnimate(task) || this.tools().length >= this.places()) return false;
    const tool = { id: ++this.lastId, task, keep: KEEP_BACK[0].id, waitsWhenFull: true };
    this.tools.update((tools) => [...tools, { ...tool, isResting: false }]);
    return true;
  }

  /** Changes something about a tool. Another task starts from the beginning. */
  change(id: number, change: Partial<Omit<AnimatedTool, 'id'>>): void {
    if (change.task && !canAnimate(change.task)) return;
    this.tools.update((tools) =>
      tools.map((tool) => (tool.id === id ? { ...tool, ...change } : tool)),
    );
    if (change.task) this.setElapsed(id, 0);
  }

  remove(id: number): void {
    this.tools.update((tools) => tools.filter((tool) => tool.id !== id));
    this.elapsed.update(({ [id]: _, ...others }) => others);
  }

  clear(): void {
    this.tools.set([]);
    this.elapsed.set({});
  }

  setElapsed(id: number, seconds: number): void {
    this.elapsed.update((all) => ({ ...all, [id]: seconds }));
  }

  /** Lets some time pass until the first scene. Returns whether it can come now. */
  passWait(seconds: number): boolean {
    this.wait.update((wait) => Math.max(0, wait - seconds));
    return this.wait() === 0;
  }

  /** Waits again, because the player has just had something else to read. */
  startWait(): void {
    this.wait.set(FIRST_TOOL_WAIT);
  }

  save(): AnimationData {
    return {
      tools: this.tools().map(({ id, task, keep, waitsWhenFull, isResting }) => ({
        taskId: task.id,
        keep,
        waitsWhenFull,
        isResting,
        elapsed: this.elapsed()[id] ?? 0,
      })),
      wait: this.wait(),
    };
  }

  /** Reads a save. Older ones have nothing here, and one that was changed can't get other tasks. */
  load(saved: Partial<AnimationData> | null | undefined): void {
    this.clear();
    const wait = Number(saved?.wait ?? NaN);
    this.wait.set(wait >= 0 ? Math.min(wait, FIRST_TOOL_WAIT) : FIRST_TOOL_WAIT);
    const list: unknown[] = Array.isArray(saved?.tools) ? saved.tools : [];
    for (const value of list) {
      const each = (value ?? {}) as Partial<AnimationData['tools'][number]>;
      const task = TASKS.find(({ id }) => id === each.taskId);
      if (!task || !canAnimate(task) || this.tools().length >= MOST_TOOLS) continue;
      const id = ++this.lastId;
      const tool: AnimatedTool = {
        id,
        task,
        keep: KEEP_BACK.find((choice) => choice.id === each.keep)?.id ?? KEEP_BACK[0].id,
        waitsWhenFull: each.waitsWhenFull !== false,
        isResting: each.isResting === true,
      };
      this.tools.update((tools) => [...tools, tool]);
      const elapsed = Number(each.elapsed);
      this.setElapsed(id, elapsed > 0 && elapsed < task.seconds ? elapsed : 0);
    }
  }
}
