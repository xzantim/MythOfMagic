import { Component, computed, inject } from '@angular/core';
import { About } from './about';
import { ChapterPainting } from './chapter-painting';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { TellingRules } from './telling-rules';
import { TELLING_PARTS, TELLING_TEXTS } from './telling-texts.data';
import { TELLINGS, TELLINGS_AT_ONCE, TELLING_LEVEL } from './tellings.data';
import { ViewState } from './view-state';

/** Linnet's book: her tellings of the myth, which the player can play after the Waking. */
@Component({
  imports: [About, ChapterPainting, TellingRules],
  selector: 'app-linnet-book',
  styles: `
    /* Twice as wide as high, like the picture, so that nothing jumps when it is there. */
    .painting {
      aspect-ratio: 2;
      max-width: 34rem;
      margin-bottom: 1rem;
      border: 1px solid #f4bd5866;
      border-radius: 8px;
      background: var(--well);
      overflow: hidden;
    }
    section {
      max-width: var(--game-width);
      margin-bottom: 1.75rem;
    }
    section h2 {
      margin-bottom: 0.25rem;
    }
    .about {
      margin: 0 0 0.75rem;
      color: var(--muted);
      font-style: italic;
    }
    .list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
      gap: 0.75rem;
      align-items: start;
    }
    article,
    details {
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
    }
    article {
      display: grid;
      gap: 0.625rem;
      padding: 0.75rem;
      box-shadow: var(--lift);
    }
    article.now {
      border-color: var(--accent);
    }
    article button {
      justify-self: start;
    }
    h3,
    .pitch,
    .aim {
      margin: 0;
    }
    .pitch {
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.35;
    }
    progress {
      width: 100%;
    }
    details {
      border-left: 3px solid var(--accent);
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
    details p {
      max-width: 38rem;
      margin: 0;
      padding: 0.25rem 1rem 0.625rem;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.55;
    }
  `,
  template: `
    <h2>Linnet’s book: {{ prestige.tellingsDone().length }} of {{ total }} pages</h2>
    <app-about topic="linnet">
      Linnet tells the Myth her own way, and it’s never quite the same twice. Each of her tellings
      is a rewrite with a path, a challenge and an earlier maker, all at the same time. Finish one,
      and she writes a page about it. She’ll be writing in it all her life, so many of its pages
      come from years that are still ahead of you. A full book makes you a little faster,
      permanently.
    </app-about>
    <div class="painting"><app-chapter-painting of="The child with the book" /></div>
    @if (!canTell()) {
      <p class="hint">
        You finish her tellings at level {{ level }}, and in this book your skills can’t get that
        far yet. Open the third seal first.
      </p>
    }
    @for (part of parts(); track part.name) {
      <section>
        <h2>{{ part.name }}</h2>
        <p class="about">{{ part.about }}</p>
        @if ($first && prestige.tellingsOpen() < total) {
          <p class="hint">Finish all three of these, and Linnet will have three more.</p>
        }
        <div class="list">
          @for (each of part.tellings; track each.telling.id) {
            @if (each.isDone) {
              <details [open]="each.telling.id === newest">
                <summary>{{ each.telling.name }}</summary>
                @for (paragraph of each.page; track $index) {
                  <p>{{ paragraph }}</p>
                }
              </details>
            } @else {
              @let isNow = each.telling.id === prestige.telling();
              <article [class.now]="isNow">
                <h3>{{ each.telling.name }}</h3>
                <p class="pitch">{{ each.pitch }}</p>
                <app-telling-rules [telling]="each.telling" />
                @if (isNow) {
                  <p class="aim">
                    You’re telling this one now. Get every skill to level {{ level }}, and then
                    rewrite. Your lowest is at {{ game.lowestLevel() }}.
                  </p>
                  <progress
                    aria-label="Lowest skill level"
                    [value]="game.lowestLevel()"
                    [max]="level"
                  ></progress>
                } @else {
                  <button type="button" [disabled]="!canTell()" (click)="choose(each.telling.id)">
                    Tell it this way
                  </button>
                }
              </article>
            }
          }
        </div>
      </section>
    }
  `,
})
export class LinnetBook {
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  private readonly view = inject(ViewState);
  protected readonly total = TELLINGS.length;
  protected readonly level = TELLING_LEVEL;
  /** The page that lies open for a player who came to read it. */
  protected readonly newest = this.prestige.hasNewPages()
    ? this.prestige.tellingsDone().at(-1)
    : undefined;

  /** The parts of the book that the player has got to, the newest first. */
  protected readonly parts = computed(() => {
    const done = this.prestige.tellingsDone();
    const open = TELLINGS.slice(0, this.prestige.tellingsOpen()).map((telling) => ({
      telling,
      ...TELLING_TEXTS[telling.id],
      isDone: done.includes(telling.id),
    }));
    return TELLING_PARTS.map((part, index) => ({
      ...part,
      tellings: open.slice(index * TELLINGS_AT_ONCE, (index + 1) * TELLINGS_AT_ONCE),
    }))
      .filter(({ tellings }) => tellings.length > 0)
      .reverse();
  });

  /** Whether levels go high enough for her in the next run. In a new book they don't at first. */
  protected readonly canTell = computed(() =>
    this.prestige.canTell(this.prestige.seals() + this.game.sealsReady()),
  );

  constructor() {
    this.prestige.seePages();
  }

  /** Goes on to the Rewrite area, which shows what the player loses before anything happens. */
  protected choose(id: string): void {
    this.view.nextTelling.set(id);
    this.view.storyArea.set('rewrite');
    // On a wide screen <main> scrolls, and on a small one the page does.
    for (const page of [document.querySelector('main'), document.documentElement]) {
      page?.scrollTo?.({ top: 0 });
    }
  }
}
