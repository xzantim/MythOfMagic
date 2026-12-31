import { Injectable, computed, inject, signal } from '@angular/core';
import { RESEARCH, ResearchId } from './game.data';
import { JOURNAL_PAGES, JournalPageId } from './journal.data';
import { StoryService } from './story.service';

/** What a save holds about the research journal. */
export interface JournalData {
  /** The highest rank that the player has ever had in each subject. */
  best: Partial<Record<ResearchId, number>>;
  /** The pages that they have opened. */
  read: JournalPageId[];
  /** How many pages they have written. More research may come to the game, and that mustn't take any back. */
  pages?: number;
}

type Ranks = Record<ResearchId, number>;

const NOTHING = Object.fromEntries(RESEARCH.map(({ id }) => [id, 0])) as Ranks;
const ALL_RANKS = RESEARCH.reduce((sum, { costs }) => sum + costs.length, 0);

/**
 * The research journal, which gets a page each time that the player has learned enough. It goes by the
 * best that they have ever done in each subject. Their ranks start again when they rewrite the myth, but they
 * still know what they wrote, so no page is ever lost.
 */
@Injectable({ providedIn: 'root' })
export class JournalService {
  private readonly story = inject(StoryService);
  private readonly best = signal<Ranks>(NOTHING);
  private readonly read = signal<JournalPageId[]>([]);
  /** How many pages there were when the game was last saved. */
  private readonly written = signal(0);

  /** How much of all the research the player has ever learned, in whole percent, rounded down. */
  readonly percent = computed(() => {
    const learned = Object.values(this.best()).reduce((sum, rank) => sum + rank, 0);
    return Math.floor((100 * learned) / ALL_RANKS);
  });
  /** Whether there is anything to write in it yet. */
  readonly isOpen = computed(() => Object.values(this.best()).some((rank) => rank > 0));

  /** The pages that the player has written, in order. It stops at the first that has to wait. */
  readonly pages = computed(() => {
    const next = JOURNAL_PAGES.findIndex(
      ({ percent, after }) => this.percent() < percent || this.story.finished() < after,
    );
    const reached = next === -1 ? JOURNAL_PAGES.length : next;
    return JOURNAL_PAGES.slice(0, Math.max(reached, this.written()));
  });
  /** The page that comes next, or null after the last one. */
  readonly next = computed(() => JOURNAL_PAGES.at(this.pages().length) ?? null);
  readonly isWhole = computed(() => this.next() === null);
  readonly hasNew = computed(() => this.pages().some(({ id }) => this.isNew(id)));

  /** Remembers how far the player has got. Call this whenever their ranks may have gone up. */
  note(ranks: Ranks): void {
    const best = this.best();
    if (RESEARCH.every(({ id }) => ranks[id] <= best[id])) return;
    this.best.set(
      Object.fromEntries(RESEARCH.map(({ id }) => [id, Math.max(ranks[id], best[id])])) as Ranks,
    );
  }

  isNew(id: JournalPageId): boolean {
    return !this.read().includes(id);
  }

  markRead(id: JournalPageId): void {
    if (this.isNew(id)) this.read.update((read) => [...read, id]);
  }

  save(): JournalData {
    return { best: this.best(), read: this.read(), pages: this.pages().length };
  }

  /** Reads a save. One from before there was a journal starts with the ranks that the player has. */
  load(saved: Partial<JournalData> | null | undefined, ranks: Ranks = NOTHING): void {
    const best = RESEARCH.map(({ id, costs }) => {
      const rank = Math.floor(Number(saved?.best?.[id])) || 0;
      return [id, Math.min(Math.max(0, rank), costs.length)];
    });
    this.best.set(Object.fromEntries(best) as Ranks);
    this.note(ranks);
    const written = Math.floor(Number(saved?.pages)) || 0;
    this.written.set(Math.min(Math.max(0, written), JOURNAL_PAGES.length));
    const read: unknown[] = Array.isArray(saved?.read) ? saved.read : [];
    this.read.set(JOURNAL_PAGES.map(({ id }) => id).filter((id) => read.includes(id)));
  }
}
