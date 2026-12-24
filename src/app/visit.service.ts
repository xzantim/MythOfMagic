import { Injectable, computed, signal } from '@angular/core';
import type { Effects } from './paths.data';

/** Each day in a row after the first adds this much task speed, up to the most. */
export const VISIT_STEP = 0.02;
export const MOST_VISIT_BONUS = 0.12;
/** There's a gift each time the player has come back for this many days in a row. */
export const GIFT_DAYS = 7;

export interface VisitData {
  day: number | null;
  streak: number;
  best: number;
}

/**
 * Turns a moment into the number of its day, which goes up by one at midnight where the player is.
 * Taking the difference of two dates directly goes wrong when the clocks change, because a day then
 * has 23 or 25 hours.
 */
export function dayNumber(time: number): number {
  const date = new Date(time);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

/** Counts the days in a row that the player has opened the game, which makes their tasks faster. */
@Injectable({ providedIn: 'root' })
export class VisitService {
  /** The last day that counted, as a day number, or null in a new game. */
  private readonly day = signal<number | null>(null);
  /** How many days in a row the player has been here, with today. */
  readonly streak = signal(0);
  /** The most that this has ever been, for the titles. */
  readonly best = signal(0);

  readonly bonus = computed(() => bonusFor(this.streak()));
  readonly nextBonus = computed(() => bonusFor(this.streak() + 1));
  readonly effects = computed<Partial<Effects>>(() => ({ taskSpeed: 1 + this.bonus() }));
  /** How many days of this week the player has: from 1 up to GIFT_DAYS, and then from 1 again. */
  readonly dayOfWeek = computed(() =>
    this.streak() === 0 ? 0 : ((this.streak() - 1) % GIFT_DAYS) + 1,
  );

  /** Counts today, if that hasn't happened yet. Returns whether it did. */
  checkIn(time: number): boolean {
    const today = dayNumber(time);
    const last = this.day();
    if (today === last) return false;
    this.day.set(today);
    // Someone who flies west, or sets their clock right, can be back in yesterday. That's not a new
    // day, but they haven't missed one either.
    if (last !== null && today < last) return false;
    this.streak.update((streak) => (last !== null && today === last + 1 ? streak + 1 : 1));
    this.best.update((best) => Math.max(best, this.streak()));
    return true;
  }

  save(): VisitData {
    return { day: this.day(), streak: this.streak(), best: this.best() };
  }

  load(saved: Partial<VisitData> | null | undefined): void {
    const day = saved?.day;
    const isKnown = typeof day === 'number' && Number.isInteger(day);
    this.day.set(isKnown ? day : null);
    this.streak.set(isKnown ? readDays(saved?.streak) : 0);
    this.best.set(Math.max(this.streak(), readDays(saved?.best)));
  }
}

function bonusFor(streak: number): number {
  return Math.min(MOST_VISIT_BONUS, VISIT_STEP * Math.max(0, streak - 1));
}

function readDays(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : 0;
}
