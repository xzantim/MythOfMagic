import { Injectable, computed, signal } from '@angular/core';
import { DECORATIONS, Decoration, DecorationId } from './valley.data';

/** What a save has about the valley. */
export interface ValleyData {
  owned: DecorationId[];
  /** What the player has, but doesn't want to see. */
  away: DecorationId[];
}

/** The ids that exist, each once, in the order of the list. */
const known = (saved: unknown): DecorationId[] =>
  Array.isArray(saved) ? DECORATIONS.map(({ id }) => id).filter((id) => saved.includes(id)) : [];

/** Remembers what the player has put in the picture of their valley. PrestigeService sells it. */
@Injectable({ providedIn: 'root' })
export class ValleyService {
  readonly owned = signal<DecorationId[]>([]);
  readonly away = signal<DecorationId[]>([]);
  /** What the picture shows. */
  readonly shown = computed(() => this.owned().filter((id) => !this.away().includes(id)));
  /** The glyphs that all of it has cost. */
  readonly spent = computed(() =>
    DECORATIONS.filter(({ id }) => this.owned().includes(id)).reduce(
      (sum, { cost }) => sum + cost,
      0,
    ),
  );

  add(decoration: Decoration): void {
    if (this.owned().includes(decoration.id)) return;
    this.owned.update((owned) => [...owned, decoration.id]);
    this.show(decoration);
  }

  /** Puts a decoration away, or puts it back. */
  toggle(decoration: Decoration): void {
    if (this.shown().includes(decoration.id)) this.away.update((away) => [...away, decoration.id]);
    else this.show(decoration);
  }

  save(): ValleyData {
    return { owned: this.owned(), away: this.away() };
  }

  load(saved: Partial<ValleyData> | null | undefined): void {
    this.owned.set(known(saved?.owned));
    this.away.set(known(saved?.away).filter((id) => this.owned().includes(id)));
  }

  /** Shows it. A new sky takes the place of the one before. */
  private show({ id, sky }: Decoration): void {
    const others = sky ? DECORATIONS.filter((each) => each.sky && each.id !== id) : [];
    this.away.update((away) => [
      ...new Set([
        ...away.filter((each) => each !== id),
        ...others.map((each) => each.id).filter((each) => this.owned().includes(each)),
      ]),
    ]);
  }
}
