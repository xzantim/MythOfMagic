import { Injectable, computed, inject, signal } from '@angular/core';
import { DelveService } from './delve.service';
import { Effects } from './paths.data';
import {
  FIRST_PATTERN,
  MOST_ROUNDS,
  SECTIONS,
  SHAPINGS,
  SHAPING_REST,
  Shaping,
  ShapingExtra,
  ShapingId,
  shapingFactor,
  shapingSeconds,
} from './shaping.data';

/** What a save holds about shaping. A game that is going on isn't saved. */
export interface ShapingData {
  active: { id: ShapingId; rounds: number; seconds: number } | null;
  rest: number;
  /** The most rounds that the player has ever finished in one go. */
  best: number;
}

/** A shaping that works on the player now. */
export interface ActiveShaping {
  shaping: Shaping;
  rounds: number;
}

/** A game that is going on. */
export interface ShapingRun {
  shaping: Shaping;
  /** The sections that light up, in order, from 0. */
  pattern: number[];
  /** How many of them the player has repeated in this round. */
  at: number;
  /** How many rounds they have finished. */
  rounds: number;
  /** The section that they should have pressed, once they have pressed another. */
  missed: number | null;
}

/** What came of pressing a section. */
export type Press = 'right' | 'round' | 'wrong';

/**
 * The game in which the player repeats a pattern on the star chart, and the bonus that they get for
 * it. Like PotionService, it knows nothing about the rest of the game, because many services need it.
 */
@Injectable({ providedIn: 'root' })
export class ShapingService {
  private readonly delve = inject(DelveService);
  /** What the tenth star in the margin multiplies a shaping by. */
  readonly strength = computed(() => 1 + this.delve.note('star'));

  /** Unlike secondsLeft(), this only changes when a shaping starts or ends. */
  readonly active = signal<ActiveShaping | null>(null);
  readonly secondsLeft = signal(0);
  /** How long until the player can shape again, in seconds. */
  readonly rest = signal(0);
  readonly isRested = computed(() => this.rest() <= 0);
  readonly best = signal(0);
  readonly run = signal<ShapingRun | null>(null);

  /** How long until the bonus ends, or Infinity if there is none. */
  readonly secondsToChange = computed(() => (this.active() ? this.secondsLeft() : Infinity));

  /** What the bonus changes, with a name for the Character screen. */
  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() => {
    const active = this.active();
    if (!active || !('effect' in active.shaping.changes)) return [];
    const { shaping, rounds } = active;
    const { effect } = active.shaping.changes;
    return [
      {
        name: shaping.name,
        effects: { [effect]: shapingFactor(shaping, rounds, this.strength()) },
      },
    ];
  });

  /** What the bonus does to something that isn't in Effects. */
  private readonly extras = computed<Record<ShapingExtra, number>>(() => {
    const extras = { mastery: 1, quests: 1, research: 1, attributes: 1 };
    const active = this.active();
    if (active && 'extra' in active.shaping.changes) {
      extras[active.shaping.changes.extra] = shapingFactor(
        active.shaping,
        active.rounds,
        this.strength(),
      );
    }
    return extras;
  });

  extra(id: ShapingExtra): number {
    return this.extras()[id];
  }

  // --- The game ----------------------------------------------------------------------------------

  start(shaping: Shaping): boolean {
    if (this.run() || !this.isRested()) return false;
    let pattern: number[] = [];
    while (pattern.length < FIRST_PATTERN) pattern = withOneMore(pattern);
    this.run.set({ shaping, pattern, at: 0, rounds: 0, missed: null });
    return true;
  }

  /** The player presses a section. Returns null if there is nothing to press for. */
  press(section: number): Press | null {
    const run = this.run();
    if (!run || run.missed !== null || run.at >= run.pattern.length) return null;
    const wanted = run.pattern[run.at];
    if (section !== wanted) {
      this.run.set({ ...run, missed: wanted });
      return 'wrong';
    }
    const at = run.at + 1;
    const isRound = at === run.pattern.length;
    this.run.set({ ...run, at, rounds: run.rounds + (isRound ? 1 : 0) });
    return isRound ? 'round' : 'right';
  }

  /** Makes the pattern one longer, after a round that the player has finished. */
  nextRound(): void {
    const run = this.run();
    if (!run || run.at < run.pattern.length) return;
    this.run.set({ ...run, pattern: withOneMore(run.pattern), at: 0 });
  }

  /**
   * Ends the game. With at least one round, the player gets the bonus, which takes the place of the
   * last one, and has to rest. Without any, everything stays as it was. Returns the game.
   */
  settle(): ShapingRun | null {
    const run = this.run();
    this.run.set(null);
    if (!run || run.rounds === 0) return run;
    this.active.set({ shaping: run.shaping, rounds: run.rounds });
    this.secondsLeft.set(shapingSeconds(run.rounds));
    this.rest.set(SHAPING_REST);
    this.best.update((best) => Math.max(best, run.rounds));
    return run;
  }

  // --- Time and saving ---------------------------------------------------------------------------

  /** Lets some time go by, also while the game is closed. */
  pass(seconds: number): void {
    if (this.rest() > 0) this.rest.update((rest) => Math.max(0, rest - seconds));
    if (!this.active()) return;
    const left = this.secondsLeft() - seconds;
    this.secondsLeft.set(Math.max(0, left));
    if (left <= 0) this.active.set(null);
  }

  /** A rewrite ends the bonus, like that of a potion. The player can shape again straight away. */
  startTelling(): void {
    this.run.set(null);
    this.active.set(null);
    this.secondsLeft.set(0);
    this.rest.set(0);
  }

  save(): ShapingData {
    const active = this.active();
    return {
      active: active && {
        id: active.shaping.id,
        rounds: active.rounds,
        seconds: this.secondsLeft(),
      },
      rest: this.rest(),
      best: this.best(),
    };
  }

  /** Reads a save. Older ones have nothing here. */
  load(saved: Partial<ShapingData> | null | undefined): void {
    this.startTelling();
    const shaping = SHAPINGS.find(({ id }) => id === saved?.active?.id);
    const rounds = Math.floor(readNumber(saved?.active?.rounds, MOST_ROUNDS));
    const seconds = readNumber(saved?.active?.seconds, shapingSeconds(rounds));
    if (shaping && rounds > 0 && seconds > 0) {
      this.active.set({ shaping, rounds });
      this.secondsLeft.set(seconds);
    }
    this.rest.set(readNumber(saved?.rest, SHAPING_REST));
    this.best.set(Math.floor(readNumber(saved?.best, MOST_ROUNDS)));
  }
}

/** Adds a section. Never the same one twice in a row, because that is hard to see. */
function withOneMore(pattern: number[]): number[] {
  const last = pattern.at(-1);
  if (last === undefined) return [Math.floor(Math.random() * SECTIONS)];
  const step = 1 + Math.floor(Math.random() * (SECTIONS - 1));
  return [...pattern, (last + step) % SECTIONS];
}

const readNumber = (value: unknown, most: number): number =>
  typeof value === 'number' && value > 0 ? Math.min(value, most) : 0;
