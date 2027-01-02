import { Injectable, signal } from '@angular/core';
import { ERRAND_BY_ID, ERRAND_WAIT } from './errands.data';
import { RESOURCES, ResourceId } from './game.data';

/** The errand that waits on the board. What it asks for stays the same, also once the player gets better. */
export interface Errand {
  id: string;
  resource: ResourceId;
  amount: number;
}

export interface ErrandData {
  now: Errand | null;
  /** When the next one may come, in milliseconds, or null before the first. */
  next: number | null;
  last: string | null;
}

const MINUTE = 60_000;

/** Keeps the errand, and when the next one comes. QuestPlanner decides what it is. */
@Injectable({ providedIn: 'root' })
export class ErrandService {
  readonly now = signal<Errand | null>(null);
  private next: number | null = null;
  /** The errand before this one, so that the same one doesn't come twice in a row. */
  last: string | null = null;

  /** Whether it's time for another one. The first time, this only starts the wait. */
  isDue(): boolean {
    if (this.now()) return false;
    if (this.next === null) this.wait();
    return Date.now() >= this.next!;
  }

  bring(errand: Errand): void {
    this.now.set(errand);
    this.last = errand.id;
  }

  /** The errand goes, because it's done or because the player doesn't want it. */
  clear(): void {
    this.now.set(null);
    this.wait();
  }

  /** What it asks for may be out of reach now. */
  startTelling(): void {
    if (this.now()) this.clear();
  }

  private wait(): void {
    const [least, most] = ERRAND_WAIT;
    this.next = Date.now() + (least + Math.random() * (most - least)) * MINUTE;
  }

  save(): ErrandData {
    return { now: this.now(), next: this.next, last: this.last };
  }

  /** Reads a save. Older ones have no errands, so the wait for the first one starts later. */
  load(saved: Partial<ErrandData> | null | undefined): void {
    const { id, resource, amount } = saved?.now ?? {};
    const isGood =
      ERRAND_BY_ID.has(String(id)) &&
      RESOURCES.some((each) => each.id === resource) &&
      typeof amount === 'number' &&
      Number.isFinite(amount) &&
      amount > 0;
    this.now.set(isGood ? { id: id!, resource: resource!, amount } : null);
    const next = saved?.next;
    // If the computer's clock was ahead then, nobody has to wait for that long.
    const latest = Date.now() + ERRAND_WAIT[1] * MINUTE;
    this.next = typeof next === 'number' && Number.isFinite(next) ? Math.min(next, latest) : null;
    this.last = typeof saved?.last === 'string' ? saved.last : null;
  }
}
