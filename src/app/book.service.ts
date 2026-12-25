import { Injectable, computed, signal } from '@angular/core';
import { BOOK_PAGES, BookPage, BookPageId, BookState } from './book.data';
import { ITEM_LINES, ItemLineId, WORDS, WordId } from './game.data';
import { Effects } from './paths.data';

/** What a save holds about the collection book. */
export interface BookData {
  full: BookPageId[];
  words: WordId[];
  legends: ItemLineId[];
  /** Whether the player has turned to the page at the back. */
  ended: boolean;
}

/**
 * The collection book. Most of what is in it belongs to other services. This one remembers the full
 * pages, so that they stay full when an update adds something new to collect. It also remembers the
 * words and the legendary items, because the items themselves are gone after a rewrite.
 */
@Injectable({ providedIn: 'root' })
export class BookService {
  readonly full = signal<BookPageId[]>([]);
  readonly words = signal<WordId[]>([]);
  readonly legends = signal<ItemLineId[]>([]);
  /** Whether the player has turned to the page behind the last one, which is the second ending. */
  readonly ended = signal(false);
  /** Whether that page is on the screen. */
  readonly sceneOpen = signal(false);
  /** Every page is full, so the player can turn to the one at the back. It never closes again. */
  readonly isComplete = computed(() => this.ended() || this.full().length === BOOK_PAGES.length);

  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() =>
    BOOK_PAGES.filter(({ id }) => this.full().includes(id)).map(({ name, effects }) => ({
      name: `Collection book: ${name}`,
      effects,
    })),
  );

  addWord(id: WordId): void {
    if (!this.words().includes(id)) this.words.update((ids) => [...ids, id]);
  }

  addLegend(line: ItemLineId): void {
    if (!this.legends().includes(line)) this.legends.update((lines) => [...lines, line]);
  }

  /** Marks the pages that have just become full, and returns those. */
  fill(state: BookState): BookPage[] {
    const full = this.full();
    if (full.length === BOOK_PAGES.length) return [];
    const added = BOOK_PAGES.filter(
      ({ id, goal, have }) => !full.includes(id) && have(state) >= goal,
    );
    if (added.length > 0) this.full.set([...full, ...added.map(({ id }) => id)]);
    return added;
  }

  /** Turns to the page at the back. */
  openLastPage(): void {
    if (!this.isComplete()) return;
    this.ended.set(true);
    this.sceneOpen.set(true);
  }

  save(): BookData {
    return {
      full: this.full(),
      words: this.words(),
      legends: this.legends(),
      ended: this.ended(),
    };
  }

  /** Reads a save. Older ones have nothing here. */
  load(saved: Partial<BookData> | null | undefined): void {
    // In the order of the save, without anything unknown or anything twice.
    const known = <T>(all: T[], list: unknown): T[] =>
      Array.isArray(list)
        ? all.filter((id) => list.includes(id)).sort((a, b) => list.indexOf(a) - list.indexOf(b))
        : [];
    this.full.set(
      known(
        BOOK_PAGES.map(({ id }) => id),
        saved?.full,
      ),
    );
    this.words.set(
      known(
        WORDS.map(({ id }) => id),
        saved?.words,
      ),
    );
    this.legends.set(known(ITEM_LINES, saved?.legends));
    this.ended.set(saved?.ended === true);
    this.sceneOpen.set(false);
  }
}
