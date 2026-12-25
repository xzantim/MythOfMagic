import { Component, computed, effect, inject, signal } from '@angular/core';
import { ChapterArt } from './chapter-art';
import { ChapterPainting } from './chapter-painting';
import { CHAPTERS, PROLOGUE } from './story.data';
import { DeedList } from './deed-list';
import { DivinityService } from './divinity.service';
import { FolioIndex } from './folio-index';
import { GameService } from './game.service';
import { InterludeService } from './interlude.service';
import type { InterludeId } from './interludes.data';
import { LinnetBook } from './linnet-book';
import { Lodge } from './lodge';
import { LoreService } from './lore.service';
import { LostTexts } from './lost-texts';
import { PageText } from './page-text';
import { PrestigeService } from './prestige.service';
import { Rewrite } from './rewrite';
import { SecretList } from './secret-list';
import { SecretService } from './secret.service';
import { StoryService } from './story.service';
import { StudyCards } from './study-cards';
import { Switch } from './switch';
import { TitleList } from './title-list';
import { TitleService } from './title.service';
import { TotalsList } from './totals-list';
import { StoryArea, ViewState } from './view-state';
import { WakingPanel } from './waking-panel';
import { WakingSummary } from './waking-summary';
import { WakingService } from './waking.service';

/** A chapter, or something between two chapters. */
interface Page {
  /** Its picture and its illustration are under this name. */
  name: string;
  title: string;
  /** Its words, if they are here from the start. The others load late, so that the game starts sooner. */
  text?: string[];
  interlude?: InterludeId;
}

/** How the book came to the player, before the first chapter. */
const PROLOGUE_NAME = 'The book in the crate';

/**
 * The Story tab, where the game opens. It has the great ritual and the newest chapter at the top,
 * the older chapters folded away below, and areas for everything else about the myth.
 */
@Component({
  imports: [
    ChapterArt,
    ChapterPainting,
    DeedList,
    FolioIndex,
    LinnetBook,
    Lodge,
    LostTexts,
    PageText,
    Rewrite,
    SecretList,
    StudyCards,
    Switch,
    TitleList,
    TotalsList,
    WakingPanel,
    WakingSummary,
  ],
  selector: 'app-story',
  styles: `
    article {
      margin-bottom: 1.5rem;
    }
    article h2 {
      margin-bottom: 1rem;
      font-size: 1.625rem;
    }
    p {
      margin: 0 0 0.75rem;
    }
    details {
      max-width: 38rem;
      border-top: 1px solid var(--line);
    }
    details p {
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.55;
    }
    /* Twice as wide as high, like the picture, so that the words don't jump when it is there. */
    .painting {
      aspect-ratio: 2;
      margin-bottom: 1rem;
      border: 1px solid #f4bd5866;
      border-radius: 8px;
      background: var(--well);
      box-shadow: 0 6px 18px #00000066;
      overflow: hidden;
    }
    /* Almost as wide as the gold frame around the page. */
    article .painting {
      margin: -0.5rem -0.375rem 1.125rem;
    }
    /* Room for the picture, so that the words don't jump when it is there. */
    .art {
      display: inline-block;
      width: 2.25rem;
      height: 2.25rem;
      margin: 0 0.625rem 0 0.25rem;
      vertical-align: middle;
    }
    /* About as high as the words that are on their way. */
    .words {
      min-height: 24rem;
    }
    summary {
      min-height: 44px;
      align-content: center;
      font-family: var(--story-font);
      font-size: 1.125rem;
      cursor: pointer;
    }
    .totals {
      margin-top: 1.5rem;
    }
    /* On a wide screen the chapter is on the left, and the rest beside it. */
    @media (min-width: 1100px) {
      .halves {
        grid-template-rows: auto 1fr;
      }
      article {
        grid-row: 1 / 3;
        grid-column: 1;
      }
    }
  `,
  template: `
    <app-switch
      areas
      data-tour="story-areas"
      label="The story, the Waking, the lodge, Linnet’s book, lost texts, secrets, deeds, titles, rewriting, the Index or studies"
      [options]="areas()"
      [(value)]="view.storyArea"
    />
    @if (view.storyArea() === 'waking') {
      @defer (on immediate) {
        <app-waking-panel />
      } @placeholder {
        <p class="hint">You sweep the floor first.</p>
      } @error {
        <p class="hint">The chalk has gone missing. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'lodge') {
      @defer (on immediate) {
        <app-lodge />
      } @placeholder {
        <p class="hint">You wipe your boots.</p>
      } @error {
        <p class="hint">Nobody comes to the door. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'linnet') {
      @defer (on immediate) {
        <app-linnet-book />
      } @placeholder {
        <p class="hint">Linnet is looking for her pencil.</p>
      } @error {
        <p class="hint">Linnet has lent her book to somebody. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'lore') {
      @defer (on immediate) {
        <app-lost-texts />
      } @placeholder {
        <p class="hint">You put the pages in order.</p>
      } @error {
        <p class="hint">The pages are out of order. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'secrets') {
      @defer (on immediate) {
        <app-secret-list />
      } @placeholder {
        <p class="hint">You look over your shoulder first.</p>
      } @error {
        <p class="hint">The secrets are keeping to themselves. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'deeds') {
      @defer (on immediate) {
        <app-deed-list />
      } @placeholder {
        <p class="hint">You count on your fingers.</p>
      } @error {
        <p class="hint">You lost count. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'titles') {
      @defer (on immediate) {
        <app-title-list />
      } @placeholder {
        <p class="hint">You clear your throat.</p>
      } @error {
        <p class="hint">Nobody can read the writing. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'rewrite') {
      @defer (on immediate) {
        <app-rewrite />
      } @placeholder {
        <p class="hint">You sharpen the pen.</p>
      } @error {
        <p class="hint">The ink has dried up. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'index') {
      @defer (on immediate) {
        <app-folio-index />
      } @placeholder {
        <p class="hint">You run a finger down the list.</p>
      } @error {
        <p class="hint">The Index has lost its place. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'studies') {
      @defer (on immediate) {
        <app-study-cards />
      } @placeholder {
        <p class="hint">You clear a space on the desk.</p>
      } @error {
        <p class="hint">Your notes are out of order. Reload the page and try again.</p>
      }
    } @else {
      <div class="halves">
        <app-waking-summary data-tour="waking" />
        @let newest = chapters()[0];
        <article class="page framed" data-tour="chapter">
          <div class="painting">
            @defer (on immediate) {
              <app-chapter-painting [of]="newest.name" />
            }
          </div>
          <h2>{{ newest.title }}</h2>
          @if (newest.text) {
            @for (paragraph of newest.text; track $index) {
              <p>{{ paragraph }}</p>
            }
          } @else {
            @defer (on immediate) {
              <app-page-text [of]="newest.name" [interlude]="newest.interlude" />
            } @placeholder {
              <div class="words"></div>
            } @error {
              <p class="hint">The ink isn’t dry yet. Reload the page and try again.</p>
            }
          }
        </article>
        <div>
          @if (chapters().length > 1) {
            <h2>Earlier</h2>
            @for (chapter of chapters().slice(1); track chapter.title) {
              <details #details (toggle)="onToggle(chapter.name, details.open)">
                <summary>
                  <span class="art">
                    @defer (on idle) {
                      <app-chapter-art [of]="chapter.name" />
                    }
                  </span>
                  {{ chapter.title }}
                </summary>
                @if (open().has(chapter.name)) {
                  <div class="painting">
                    @defer (on immediate) {
                      <app-chapter-painting [of]="chapter.name" />
                    }
                  </div>
                  @if (!chapter.text) {
                    @defer (on immediate) {
                      <app-page-text [of]="chapter.name" [interlude]="chapter.interlude" />
                    } @error {
                      <p class="hint">The ink isn’t dry yet. Reload the page and try again.</p>
                    }
                  }
                }
                @for (paragraph of chapter.text; track $index) {
                  <p>{{ paragraph }}</p>
                }
              </details>
            }
          }
          <details class="totals">
            <summary>Your lifetime totals</summary>
            <app-totals-list />
          </details>
        </div>
      </div>
    }
  `,
})
export class Story {
  private readonly story = inject(StoryService);
  private readonly game = inject(GameService);
  private readonly interludes = inject(InterludeService);
  protected readonly view = inject(ViewState);
  private readonly prestige = inject(PrestigeService);
  private readonly lore = inject(LoreService);
  private readonly titles = inject(TitleService);
  private readonly secrets = inject(SecretService);
  private readonly waking = inject(WakingService);
  private readonly divinity = inject(DivinityService);
  /** Whether the player's path has come to its turn. */
  private readonly canTurn = computed(() => this.prestige.canTurn(this.game.lowestLevel()));
  /** Whether there's something new to read in the lodge, or a gift to choose. */
  private readonly hasNewLodge = computed(
    () => this.waking.wakings() > this.divinity.seen() || this.divinity.offer().length > 0,
  );
  /** A dot marks the areas that have something new, or something to do. */
  protected readonly areas = computed<{ id: StoryArea; name: string }[]>(() => [
    { id: 'chapters', name: this.story.hasNew() ? 'Story •' : 'Story' },
    { id: 'waking', name: this.game.canDraw() || this.game.canWake() ? 'Waking •' : 'Waking' },
    ...(this.waking.hasWoken()
      ? [
          {
            id: 'lodge' as const,
            name: this.hasNewLodge() ? 'Lodge •' : 'Lodge',
          },
        ]
      : []),
    ...(this.prestige.tellingsOpen() > 0
      ? [{ id: 'linnet' as const, name: this.prestige.hasNewPages() ? 'Linnet •' : 'Linnet' }]
      : []),
    ...(this.lore.count() > 0
      ? [{ id: 'lore' as const, name: this.lore.hasNew() ? 'Lost texts •' : 'Lost texts' }]
      : []),
    ...(this.secrets.found().length > 0
      ? [{ id: 'secrets' as const, name: this.secrets.hasNew() ? 'Secrets •' : 'Secrets' }]
      : []),
    { id: 'deeds', name: this.prestige.hasNewDeeds() ? 'Deeds •' : 'Deeds' },
    { id: 'titles', name: this.titles.hasNew() ? 'Titles •' : 'Titles' },
    { id: 'rewrite', name: this.canTurn() ? 'Rewrite •' : 'Rewrite' },
    // There is nothing to do here before the first folios, so a new player has less to take in.
    ...(this.prestige.rewrites() > 0 || this.prestige.foliosEarned() > 0
      ? [{ id: 'index' as const, name: 'Index' }]
      : []),
    ...(this.prestige.rewrites() > 0 ? [{ id: 'studies' as const, name: 'Studies' }] : []),
  ]);

  /** What the player can read, newest first. The last one is how the book came to them. */
  protected readonly chapters = computed<Page[]>(() =>
    [
      { name: PROLOGUE_NAME, title: PROLOGUE_NAME, text: PROLOGUE },
      ...CHAPTERS.slice(0, this.story.finished()).flatMap(({ title }, index) => [
        { name: title, title: `Chapter ${index + 1}: ${title}` },
        ...this.interludesAfter(index + 1),
      ]),
    ].reverse(),
  );

  /** The scenes that came after a chapter. */
  private interludesAfter(chapter: number): Page[] {
    return this.interludes
      .afterChapter(chapter)
      .map(({ id, title }) => ({ name: title, title, interlude: id }));
  }

  /** The older chapters that lie open. Only these get their illustration. */
  protected readonly open = signal<ReadonlySet<string>>(new Set());

  protected onToggle(name: string, isOpen: boolean): void {
    this.open.update((names) => {
      const next = new Set(names);
      if (isOpen) next.add(name);
      else next.delete(name);
      return next;
    });
  }

  constructor() {
    // An effect runs again whenever a signal that it reads changes. While the chapters are open, the
    // player sees a new chapter as soon as it is finished, so it counts as read.
    effect(() => {
      // An area can go away, such as Studies when the player starts the whole game again.
      const isThere = this.areas().some(({ id }) => id === this.view.storyArea());
      if (!isThere) this.view.storyArea.set('chapters');
      if (this.view.storyArea() === 'chapters') this.story.markRead();
    });
  }
}
