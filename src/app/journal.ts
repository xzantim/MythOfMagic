import { Component, computed, inject } from '@angular/core';
import { About } from './about';
import { GameService } from './game.service';
import { journalSheet } from './journal-painting.data';
import { JOURNAL_PAGES, JournalPageId } from './journal.data';
import { JOURNAL_TEXTS } from './journal-texts.data';
import { JournalService } from './journal.service';
import { PaintingComponent } from './painting';

/**
 * The research journal, with the newest page first. Its words are in a big file, so the Research tab only loads
 * this inside @defer.
 */
@Component({
  imports: [About, PaintingComponent],
  selector: 'app-journal',
  styles: `
    :host {
      display: block;
      max-width: 38rem;
    }
    progress {
      width: 100%;
    }
    .fact {
      display: flex;
      gap: 0.75rem;
      justify-content: space-between;
      margin: 0;
      font-variant-numeric: tabular-nums;
    }
    details {
      margin: 0.5rem 0;
      border: 1px solid var(--line);
      border-left: 3px solid var(--accent);
      border-radius: 4px;
      background: linear-gradient(100deg, #f4bd5814, transparent 60%), var(--surface);
    }
    summary {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      min-height: 44px;
      padding: 0 0.75rem;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.25;
      cursor: pointer;
    }
    summary::before {
      content: var(--arrow-right);
    }
    details[open] > summary::before {
      content: var(--arrow-down);
    }
    .new,
    .at {
      margin-left: auto;
      color: var(--muted);
      font-family: system-ui, sans-serif;
      font-size: 0.8125rem;
    }
    .new {
      padding: 0.0625rem 0.5rem;
      border-radius: 999px;
      background: var(--chosen);
      color: var(--bonus);
    }
    blockquote,
    .scene {
      margin: 0;
      padding: 0.25rem 1rem 0.5rem;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.55;
    }
    blockquote {
      color: var(--paper);
      font-style: italic;
    }
    blockquote p,
    .scene p {
      margin: 0 0 0.75rem;
    }
    dl {
      margin: 0 0 0.75rem;
      font-variant-numeric: tabular-nums;
    }
    dl div {
      display: flex;
      flex-wrap: wrap;
      gap: 0 1rem;
      justify-content: space-between;
      padding: 0.25rem 0;
      border-bottom: 1px solid var(--line);
    }
    dd {
      margin: 0;
    }
    app-painting {
      margin: 0.25rem 1rem 1rem;
      border-radius: 8px;
    }
  `,
  template: `
    <h2>Your research journal</h2>
    <app-about topic="journal">
      You write down what you find out here, and the more research you learn, the more pages you
      have. It goes by the most ranks you’ve ever had in each subject. When you rewrite the myth,
      the notebook goes with everything else. But you write it out again from memory, so you never
      lose a page.
    </app-about>
    <p class="fact">
      <strong>All the research there is</strong>
      <strong>{{ journal.percent() }}%</strong>
    </p>
    <progress
      aria-label="All the research there is"
      [value]="journal.percent()"
      max="100"
    ></progress>
    <p class="fact">
      <span>{{ waitsFor() }}</span>
      <span>{{ journal.pages().length }} of {{ all }} pages</span>
    </p>
    @if (isSomeHidden()) {
      <p class="hint">
        There’s research that you haven’t come across yet. It turns up when you’ve got something to
        use it for, such as a familiar, a dig, a ritual or a tool that works by itself.
      </p>
    }
    @for (page of pages(); track page.id) {
      <details (toggle)="opened($event, page.id)">
        <summary>
          {{ page.title }}
          @if (journal.isNew(page.id)) {
            <span class="new">New</span>
          } @else {
            <span class="at">{{ page.percent }}%</span>
          }
        </summary>
        <blockquote>
          @for (note of page.text.notes; track $index) {
            <p>{{ note }}</p>
          }
          @if (page.text.table; as table) {
            <dl>
              @for (row of table; track $index) {
                <div>
                  <dt>{{ row[0] }}</dt>
                  <dd>{{ row[1] }}</dd>
                </div>
              }
            </dl>
          }
          @for (note of page.text.more; track $index) {
            <p>{{ note }}</p>
          }
        </blockquote>
        <div class="scene">
          @for (paragraph of page.text.scene; track $index) {
            <p>{{ paragraph }}</p>
          }
        </div>
        @if (page.id === 'known') {
          <app-painting [of]="sheet" />
        }
      </details>
    }
  `,
})
export class Journal {
  protected readonly game = inject(GameService);
  protected readonly journal = inject(JournalService);
  protected readonly all = JOURNAL_PAGES.length;
  protected readonly sheet = journalSheet();

  protected readonly pages = computed(() =>
    this.journal
      .pages()
      .map((page) => ({ ...page, text: JOURNAL_TEXTS[page.id] }))
      .reverse(),
  );
  /** Whether some subjects still wait for something else. Without those the journal can't be finished. */
  protected readonly isSomeHidden = computed(
    () => !this.journal.isWhole() && this.game.openResearch().length < this.game.research.length,
  );
  protected readonly waitsFor = computed(() => {
    const next = this.journal.next();
    if (!next) return 'The journal is finished.';
    if (this.journal.percent() < next.percent) return `Your next page comes at ${next.percent}%.`;
    return `Your next page comes after chapter ${next.after}.`;
  });

  protected opened(event: Event, id: JournalPageId): void {
    if ((event.target as HTMLDetailsElement).open) this.journal.markRead(id);
  }
}
