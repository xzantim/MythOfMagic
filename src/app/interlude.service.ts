import { Injectable, computed, signal } from '@angular/core';
import { INTERLUDES, Interlude, InterludeId } from './interludes.data';

/** A scene that the player can read, and how many chapters were finished when it came. */
interface Shown {
  id: InterludeId;
  chapter: number;
}

/** What a save holds about the scenes between the chapters. */
export interface InterludeData {
  shown: Shown[];
  read: number;
}

/** Keeps the scenes between the chapters that the player has had so far. A rewrite keeps them too. */
@Injectable({ providedIn: 'root' })
export class InterludeService {
  /** In the order in which they came. */
  private readonly shown = signal<Shown[]>([]);
  /** How many of them the player has seen on the Story tab. */
  private readonly read = signal(0);
  readonly hasNew = computed(() => this.shown().length > this.read());

  has(id: InterludeId): boolean {
    return this.shown().some((each) => each.id === id);
  }

  /** The ones that came when this many chapters were finished. */
  afterChapter(chapter: number): Interlude[] {
    return this.shown()
      .filter((each) => each.chapter === chapter)
      .map(({ id }) => INTERLUDES.find((each) => each.id === id)!);
  }

  /**
   * Brings the scenes whose time has come, and returns the ones to tell the player about. Whoever is
   * past the chapter that a scene comes before gets it quietly, in its own place among the others.
   */
  notice(chapters: number, totalLevel: number): Interlude[] {
    const due = INTERLUDES.filter(
      ({ id, after, before, level }) =>
        !this.has(id) && chapters >= after && (totalLevel >= level || chapters >= before),
    );
    if (due.length === 0) return [];
    const isLate = ({ before }: Interlude) => chapters >= before;
    const late = due.filter(isLate).map(({ id, after }) => ({ id, chapter: after }));
    const news = due.filter((each) => !isLate(each));
    this.shown.update((shown) => [
      ...late,
      ...shown,
      ...news.map(({ id }) => ({ id, chapter: chapters })),
    ]);
    this.read.update((read) => read + late.length);
    return news;
  }

  markRead(): void {
    this.read.set(this.shown().length);
  }

  save(): InterludeData {
    return { shown: this.shown(), read: this.read() };
  }

  /** Reads a save. Older ones have nothing here, and notice() brings what the player should have. */
  load(saved: Partial<InterludeData> | null | undefined): void {
    const list: unknown[] = Array.isArray(saved?.shown) ? saved.shown : [];
    const shown = list.filter(isShown);
    this.shown.set(shown.filter(({ id }, at) => shown.findIndex((each) => each.id === id) === at));
    const read = Number(saved?.read);
    this.read.set(read > 0 ? Math.min(Math.floor(read), this.shown().length) : 0);
  }
}

function isShown(value: unknown): value is Shown {
  const { id, chapter } = (value ?? {}) as Partial<Shown>;
  const interlude = INTERLUDES.find((each) => each.id === id);
  return (
    !!interlude &&
    typeof chapter === 'number' &&
    chapter >= interlude.after &&
    chapter < interlude.before
  );
}
