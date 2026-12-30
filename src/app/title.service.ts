import { Injectable, computed, signal } from '@angular/core';
import { combineEffects } from './paths.data';
import { ALL_TITLES, EXTRA_TITLES, Title, TitleState } from './titles.data';

export interface TitleData {
  earned: string[];
  seen: number;
  worn: string | null;
}

/** The titles that the player has earned. They stay through every rewrite. */
@Injectable({ providedIn: 'root' })
export class TitleService {
  /** The ids, the newest last. */
  readonly earned = signal<string[]>([]);
  /** How many count for the collection book: all but the ones for the endings and for the tools. */
  readonly counted = computed(
    () => this.earned().filter((id) => !EXTRA_TITLES.some((title) => title.id === id)).length,
  );
  /** How many of them the player has seen on the Story tab. */
  readonly seen = signal(0);
  readonly hasNew = computed(() => this.earned().length > this.seen());
  /** The id of the title that the player goes by, if they have chosen one. It's only for show. */
  readonly worn = signal<string | null>(null);
  readonly wornTitle = computed(() => ALL_TITLES.find(({ id }) => id === this.worn()) ?? null);

  /** What all of them change together. It doesn't matter which one the player goes by. */
  readonly effects = computed(() =>
    combineEffects(
      ALL_TITLES.filter(({ id }) => this.earned().includes(id)).map(({ effects }) => effects),
    ),
  );

  /** Gives the player every title that they have just earned, and returns those. */
  award(state: TitleState): Title[] {
    const earned = this.earned();
    if (earned.length === ALL_TITLES.length) return [];
    const added = ALL_TITLES.filter(
      ({ id, goal, have }) => !earned.includes(id) && have(state) >= goal,
    );
    if (added.length === 0) return [];
    this.earned.set([...earned, ...added.map(({ id }) => id)]);
    // Whoever has none yet goes by the first one straight away.
    if (!this.worn()) this.worn.set(added[0].id);
    return added;
  }

  /** Goes by a title, or by none after a second tap on the same one. */
  wear(id: string): void {
    if (this.earned().includes(id)) this.worn.update((worn) => (worn === id ? null : id));
  }

  save(): TitleData {
    return { earned: this.earned(), seen: this.seen(), worn: this.worn() };
  }

  load(saved: Partial<TitleData> | null | undefined): void {
    const ids: unknown[] = Array.isArray(saved?.earned) ? saved.earned : [];
    // In the order of the save, because the newest one comes last.
    const known = new Set(ids.filter((id) => ALL_TITLES.some((title) => title.id === id)));
    this.earned.set([...known] as string[]);
    const seen = saved?.seen;
    this.seen.set(typeof seen === 'number' && seen >= 0 ? Math.min(seen, known.size) : 0);
    this.worn.set(this.earned().find((id) => id === saved?.worn) ?? null);
  }
}
