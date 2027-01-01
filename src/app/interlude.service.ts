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
  /** In the order in which they came. The ones that the player hasn't seen yet are at the end. */
  private readonly shown = signal<Shown[]>([]);
  /** How many of them the player has seen on the Story tab. */
  private readonly read = signal(0);
  readonly hasNew = computed(() => this.shown().length > this.read());

  has(id: InterludeId): boolean {
    return this.shown().some((each) => each.id === id);
  }

  /** Whether the player has had this scene, but hasn't seen it on the Story tab yet. */
  isNew(id: InterludeId): boolean {
    return this.shown().findIndex((each) => each.id === id) >= this.read();
  }

  /** Whether the player had one scene before another. That never changes once they've read the second. */
  cameBefore(first: InterludeId, second: InterludeId): boolean {
    const ids = this.shown().map(({ id }) => id);
    return ids.includes(first) && ids.indexOf(first) < ids.indexOf(second);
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
   * `ready` has the ones that wait for something else, and don't have to any more.
   */
  notice(chapters: number, totalLevel: number, ready: InterludeId[] = []): Interlude[] {
    const due = INTERLUDES.filter(
      ({ id, after, before, level, asks }) =>
        !this.has(id) &&
        chapters >= after &&
        (totalLevel >= level || chapters >= before) &&
        (!asks || ready.includes(id)),
    );
    if (due.length === 0) return [];
    const isLate = ({ before }: Interlude) => chapters >= before;
    const late = due
      .filter(isLate)
      .map(({ id, after, place, upTo }) => ({ id, chapter: place ?? upTo ?? after }));
    const news = due.filter((each) => !isLate(each));
    this.shown.update((shown) => [
      // Whoever has a scene left to read still has to find it, so the quiet ones go in before it.
      ...shown.slice(0, this.read()),
      ...late,
      ...shown.slice(this.read()),
      ...news.map(({ id, upTo }) => ({ id, chapter: Math.min(chapters, upTo ?? chapters) })),
    ]);
    this.read.update((read) => read + late.length);
    return news;
  }

  /** The player has this scene open in front of them. They read them in order. */
  markRead(id: InterludeId): void {
    const place = this.shown().findIndex((each) => each.id === id) + 1;
    this.read.update((read) => Math.max(read, place));
  }

  save(): InterludeData {
    return { shown: this.shown(), read: this.read() };
  }

  /** Reads a save. Older ones have nothing here, and notice() brings what the player should have. */
  load(saved: Partial<InterludeData> | null | undefined): void {
    const list: unknown[] = Array.isArray(saved?.shown) ? saved.shown : [];
    const read = Math.max(0, Math.floor(Number(saved?.read)) || 0);
    // A scene can move to a later chapter in an update. Whoever has read it keeps it, in its new place.
    // For everybody else it comes again when its time has come.
    const shown = list
      .filter(isShown)
      .filter(({ id, chapter }, at) => at < read || chapter >= firstChapter(id))
      .map(({ id, chapter }) => ({ id, chapter: Math.max(chapter, firstChapter(id)) }));
    this.shown.set(shown.filter(({ id }, at) => shown.findIndex((each) => each.id === id) === at));
    this.read.set(Math.min(read, this.shown().length));
  }
}

/** How many chapters have to be finished before this scene can come. */
function firstChapter(id: InterludeId): number {
  return INTERLUDES.find((each) => each.id === id)!.after;
}

function isShown(value: unknown): value is Shown {
  const { id, chapter } = (value ?? {}) as Partial<Shown>;
  const interlude = INTERLUDES.find((each) => each.id === id);
  return !!interlude && typeof chapter === 'number' && chapter >= 0 && chapter < interlude.before;
}
