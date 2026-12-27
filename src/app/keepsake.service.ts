import { Injectable, computed, signal } from '@angular/core';
import { SEAT_IDS, SeatId } from './divinity.data';
import type { Tier } from './game.data';
import {
  FORM_IDS,
  FormId,
  KeepsakeLook,
  MARKS_TO_CHOOSE,
  MARK_IDS,
  MOST_STEPS,
  MarkId,
  bestLook,
  keepsakeEffects,
} from './keepsake.data';
import type { Effects } from './paths.data';

/** What a save holds about the keepsake. */
export interface KeepsakeData {
  name: string;
  steps: number;
  form: FormId | null;
  /** The tiers of the wood and the metal that it looks like. */
  wood: Tier;
  metal: Tier;
  marks: MarkId[];
  canReshape: boolean;
  /** The gods whose sign is on it, the oldest first. */
  signs: SeatId[];
  /** Whether the player can choose all the marks again in this book. */
  canRemark: boolean;
}

/** What the player has earned for it, for saves that say nothing about it. */
interface Earned {
  steps: number;
  isAwake: boolean;
  signs: SeatId[];
}
const NOTHING: Earned = { steps: 0, isAwake: false, signs: [] };

export const LONGEST_KEEPSAKE_NAME = 24;

/**
 * The one thing that the player keeps from telling to telling, and works on after each seal. It knows
 * nothing about the rest of the game, because several other services need it.
 */
@Injectable({ providedIn: 'root' })
export class KeepsakeService {
  /** The name that the player gave it, or nothing. */
  readonly name = signal('');
  /** How many times they have worked on it. */
  readonly steps = signal(0);
  /** What they have made of it, or null while it's still a burnt stick. */
  readonly form = signal<FormId | null>(null);
  readonly wood = signal<Tier>(1);
  readonly metal = signal<Tier>(1);
  /** The marks that they have chosen, the oldest first. */
  readonly marks = signal<MarkId[]>([]);
  /** Whether they can still give it another form in this telling. */
  readonly canReshape = signal(true);
  /** Whether it has woken up, which happens in the player's first Waking. */
  readonly isAwake = signal(false);
  readonly signs = signal<SeatId[]>([]);
  readonly canRemark = signal(false);

  readonly isFinished = computed(() => this.steps() >= MOST_STEPS);
  /** The best tier of wood and metal that they can choose for it. */
  readonly bestLook = computed(() => bestLook(this.steps()));
  /** How many steps its strength and its marks count for. The Waking is one more. */
  readonly power = computed(() =>
    this.steps() > 0 && this.isAwake() ? this.steps() + 1 : this.steps(),
  );
  /** The marks to choose from now. Empty while every step has its mark. */
  readonly offer = computed<MarkId[]>(() =>
    this.marks().length < this.power()
      ? MARK_IDS.filter((id) => !this.has(id)).slice(0, MARKS_TO_CHOOSE)
      : [],
  );
  readonly effects = computed<Partial<Effects>>(() =>
    keepsakeEffects(this.power(), this.form(), this.signs()),
  );

  has(id: MarkId): boolean {
    return this.marks().includes(id);
  }

  /** What it looks like in the paintings. */
  readonly look = computed<KeepsakeLook>(() => ({
    form: this.form(),
    steps: this.steps(),
    wood: this.wood(),
    metal: this.metal(),
    signs: this.signs(),
    isAwake: this.isAwake(),
  }));

  /** What to call it in the middle of a sentence. */
  readonly called = computed(() => this.name() || 'your keepsake');

  rename(name: string): void {
    this.name.set(name.trim().slice(0, LONGEST_KEEPSAKE_NAME));
  }

  /** Another step, with the newest materials. The colours follow, unless the player chose others. */
  workOn(): void {
    if (this.isFinished()) return;
    const before = this.bestLook();
    const isFirst = this.steps() === 0;
    this.steps.update((steps) => steps + 1);
    for (const look of [this.wood, this.metal]) {
      if (isFirst || look() === before) look.set(this.bestLook());
    }
  }

  /** Gives it a form. The first time is free, and after that it works once in each telling. */
  shape(form: FormId): boolean {
    const before = this.form();
    if (this.steps() === 0 || form === before) return false;
    if (before && !this.canReshape()) return false;
    this.form.set(form);
    if (before) this.canReshape.set(false);
    return true;
  }

  choose(mark: MarkId): boolean {
    if (!this.offer().includes(mark)) return false;
    this.marks.update((marks) => [...marks, mark]);
    return true;
  }

  /** Puts the sign of a god on it, which stays there. */
  addSign(seat: SeatId): void {
    if (!this.signs().includes(seat)) this.signs.update((signs) => [...signs, seat]);
  }

  /** Takes all the marks off, so that the player can choose them again. That works once in each book. */
  clearMarks(): boolean {
    if (!this.canRemark() || this.marks().length === 0) return false;
    this.marks.set([]);
    this.canRemark.set(false);
    return true;
  }

  startTelling(): void {
    this.canReshape.set(true);
  }

  startBook(): void {
    this.canRemark.set(true);
  }

  save(): KeepsakeData {
    return {
      name: this.name(),
      steps: this.steps(),
      form: this.form(),
      wood: this.wood(),
      metal: this.metal(),
      marks: this.marks(),
      canReshape: this.canReshape(),
      signs: this.signs(),
      canRemark: this.canRemark(),
    };
  }

  /**
   * Reads a save. One from before there was a keepsake gets the steps of the seals that are open there,
   * and the player only has to choose the form and the marks. One from before there were signs gets
   * those of all its gods.
   */
  load(saved: Partial<KeepsakeData> | null | undefined, earned: Earned = NOTHING): void {
    const steps = saved ? saved.steps : earned.steps;
    this.isAwake.set(earned.isAwake);
    const signs: unknown[] = Array.isArray(saved?.signs) ? saved.signs : earned.signs;
    this.signs.set(
      [...new Set(signs)].filter((id): id is SeatId =>
        (SEAT_IDS as readonly unknown[]).includes(id),
      ),
    );
    this.canRemark.set(saved?.canRemark === true);
    this.steps.set(whole(steps, 0, MOST_STEPS));
    this.name.set(
      typeof saved?.name === 'string' ? saved.name.slice(0, LONGEST_KEEPSAKE_NAME) : '',
    );
    this.form.set(this.steps() > 0 ? (FORM_IDS.find((id) => id === saved?.form) ?? null) : null);
    const best = this.bestLook();
    this.wood.set(whole(saved?.wood ?? best, 1, best) as Tier);
    this.metal.set(whole(saved?.metal ?? best, 1, best) as Tier);
    const marks: unknown[] = Array.isArray(saved?.marks) ? saved.marks : [];
    this.marks.set(
      [...new Set(marks)]
        .filter((id): id is MarkId => (MARK_IDS as readonly unknown[]).includes(id))
        .slice(0, this.power()),
    );
    this.canReshape.set(saved?.canReshape !== false);
  }
}

/** A whole number between two others, whatever the save says. */
function whole(value: unknown, least: number, most: number): number {
  const number = typeof value === 'number' && Number.isFinite(value) ? Math.floor(value) : least;
  return Math.max(least, Math.min(number, most));
}
