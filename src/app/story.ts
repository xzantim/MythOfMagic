import {
  Component,
  ElementRef,
  afterNextRender,
  Injector,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ChapterArt } from './chapter-art';
import { ChapterPainting } from './chapter-painting';
import { CHAPTERS, INTRODUCTION_NAME, OPENING_NAMES, PROLOGUE, openingAfter } from './story.data';
import { DeedList } from './deed-list';
import { SEAT_IDS, SeatId } from './divinity.data';
import { DivinityService } from './divinity.service';
import { FolioIndex } from './folio-index';
import { GameService } from './game.service';
import { InterludeService } from './interlude.service';
import type { InterludeId } from './interludes.data';
import { LinnetBook } from './linnet-book';
import { Lodge } from './lodge';
import { ListeningService } from './listening.service';
import { LoreService } from './lore.service';
import { LostTexts } from './lost-texts';
import { PageText } from './page-text';
import { PerkService } from './perk.service';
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

/** A chapter, something between two chapters, or a page about the gods or the Temple in a later book. */
interface Page {
  /** Its picture and its illustration are under this name. */
  name: string;
  title: string;
  /** The number of the chapter, if it is one. */
  chapter?: number;
  /** Its words, if they are here from the start. The others load late, so that the game starts sooner. */
  text?: string[];
  interlude?: InterludeId;
  /** The seat of the god who wrote it. */
  seat?: SeatId;
  /** Which page about the Listening Temple it is, counted from 0. */
  templePage?: number;
  /** Whether somebody has written in the margin. */
  hasNote?: boolean;
}

/** How the book came to the player, before the first chapter. */
const PROLOGUE_NAME = 'The book in the crate';
const WAKING_CHAPTER = 'The Waking';

/**
 * The Story tab, where the game opens. It has the great ritual and the page to read now at the top,
 * the older pages folded away below, and areas for everything else about the myth.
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
    NgTemplateOutlet,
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
      max-width: var(--page-width);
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
    /* The summary of the Waking loads late, so this keeps room for it. */
    .summary {
      min-height: 9.75rem;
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
      label="What to look at on the Story tab"
      [options]="areas()"
      [(value)]="view.storyArea"
    />
    @if (view.storyArea() === 'waking') {
      @defer (on immediate) {
        <app-waking-panel />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'lodge') {
      @defer (on immediate) {
        <app-lodge />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'linnet') {
      @defer (on immediate) {
        <app-linnet-book />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'lore') {
      @defer (on immediate) {
        <app-lost-texts />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'secrets') {
      @defer (on immediate) {
        <app-secret-list />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'deeds') {
      @defer (on immediate) {
        <app-deed-list />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'titles') {
      @defer (on immediate) {
        <app-title-list />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'rewrite') {
      @defer (on immediate) {
        <app-rewrite />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'index') {
      @defer (on immediate) {
        <app-folio-index />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.storyArea() === 'studies') {
      @defer (on immediate) {
        <app-study-cards />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else {
      <div class="halves">
        <ng-template #summary>
          <div class="summary" data-tour="waking">
            @defer (on immediate) {
              <app-waking-summary />
            }
          </div>
        </ng-template>
        <!-- Until there's a circle to draw, the story comes first. Only a narrow screen shows this. -->
        @if (hasCircle()) {
          <ng-container [ngTemplateOutlet]="summary" />
        }
        @let page = front();
        <article #article class="page framed" data-tour="chapter">
          <div class="painting">
            @defer (on immediate) {
              <app-chapter-painting [of]="page.name" />
            }
          </div>
          <h2>{{ page.title }}</h2>
          @if (page.text) {
            @for (paragraph of page.text; track $index) {
              <p>{{ paragraph }}</p>
            }
          } @else {
            @defer (on immediate) {
              <app-page-text
                [of]="page.name"
                [interlude]="page.interlude"
                [seat]="page.seat"
                [templePage]="page.templePage"
              />
            } @placeholder {
              <div class="words"></div>
            } @error {
              <p class="hint">This part didn’t load. Reload the page and try again.</p>
            }
          }
          @if (next()) {
            <button type="button" class="special" (click)="turnPage()">Turn the page</button>
          }
        </article>
        @if (!hasCircle()) {
          <ng-container [ngTemplateOutlet]="summary" />
        }
        <div>
          @if (earlier().length > 0) {
            <h2>Earlier</h2>
            @for (chapter of earlier(); track chapter.name) {
              <details #details (toggle)="onToggle(chapter.name, details.open)">
                <summary>
                  <span class="art">
                    @defer (on idle) {
                      <app-chapter-art [of]="chapter.name" />
                    }
                  </span>
                  {{ chapter.title }}
                  @if (chapter.hasNote) {
                    <small>(with a note)</small>
                  }
                </summary>
                @if (open().has(chapter.name)) {
                  <div class="painting">
                    @defer (on immediate) {
                      <app-chapter-painting [of]="chapter.name" />
                    }
                  </div>
                  @if (!chapter.text) {
                    @defer (on immediate) {
                      <app-page-text
                        [of]="chapter.name"
                        [interlude]="chapter.interlude"
                        [seat]="chapter.seat"
                        [templePage]="chapter.templePage"
                      />
                    } @error {
                      <p class="hint">This part didn’t load. Reload the page and try again.</p>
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
  private readonly temple = inject(ListeningService);
  private readonly titles = inject(TitleService);
  private readonly secrets = inject(SecretService);
  private readonly waking = inject(WakingService);
  private readonly divinity = inject(DivinityService);
  private readonly perks = inject(PerkService);
  /** Whether the player has drawn a circle in this book, or can draw the first one. */
  protected readonly hasCircle = computed(() => this.waking.drawn() > 0 || this.game.canDraw());
  /** Whether the player's path has come to its turn. */
  private readonly canTurn = computed(() => this.prestige.canTurn(this.game.lowestLevel()));
  /** Whether there's something new to read in the lodge, or a gift to choose. */
  private readonly hasNewLodge = computed(
    () =>
      this.waking.wakings() > this.divinity.seen() ||
      this.divinity.offer().length > 0 ||
      this.divinity.standing() !== null,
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
    // The papers from the Temple are here too, and somebody can have those before any others.
    ...(this.lore.count() > 0 || this.temple.rooms() > 0
      ? [{ id: 'lore' as const, name: this.lore.hasNew() ? 'Lost texts •' : 'Lost texts' }]
      : []),
    ...(this.secrets.found().length > 0
      ? [{ id: 'secrets' as const, name: this.secrets.hasNew() ? 'Secrets •' : 'Secrets' }]
      : []),
    { id: 'deeds', name: this.prestige.hasNewDeeds() ? 'Deeds •' : 'Deeds' },
    { id: 'titles', name: this.titles.hasNew() ? 'Titles •' : 'Titles' },
    { id: 'rewrite', name: this.canTurn() || this.perks.choice() ? 'Rewrite •' : 'Rewrite' },
    // There is nothing to do here before the first folios, so a new player has less to take in.
    ...(this.prestige.rewrites() > 0 || this.prestige.foliosEarned() > 0
      ? [{ id: 'index' as const, name: 'Index' }]
      : []),
    ...(this.prestige.rewrites() > 0 ? [{ id: 'studies' as const, name: 'Studies' }] : []),
  ]);

  /**
   * What the player can read, oldest first. It starts with the page that opens a new game, and with
   * how the book came to the player. A god writes a
   * page for the next book, and so does the Temple once its rooms are standing. Those come first, until
   * the player has performed the Waking again. From then on they are in their own place, between that
   * chapter and what comes after it.
   */
  private readonly pages = computed<Page[]>(() => {
    const pages: Page[] = [
      { name: INTRODUCTION_NAME, title: INTRODUCTION_NAME },
      { name: PROLOGUE_NAME, title: PROLOGUE_NAME, text: PROLOGUE },
      ...CHAPTERS.slice(0, this.story.finished()).flatMap(({ title, goal }, index) => [
        {
          name: title,
          title: `Chapter ${index + 1}: ${title}`,
          chapter: index + 1,
          hasNote: goal.total === 'drawn' && this.divinity.has(SEAT_IDS[goal.amount - 1]),
        },
        ...this.interludesAfter(index + 1),
      ]),
    ];
    const gods = this.divinity.joined();
    const booksPassed = this.divinity.past().length;
    const templePages = Math.min(booksPassed, this.temple.rooms());
    // How each later book begins comes first, and then who wrote something in it.
    const openings = openingAfter(booksPassed);
    const count = Math.max(gods.length, templePages, openings);
    const later = Array.from({ length: count }, (_, index): Page[] => [
      ...(index < openings
        ? [{ name: OPENING_NAMES[index + 1], title: OPENING_NAMES[index + 1] }]
        : []),
      ...(index < templePages
        ? [
            {
              name: `temple.${index}`,
              title: `From the Temple, book ${index + 2}`,
              templePage: index,
            },
          ]
        : []),
      ...gods.slice(index, index + 1).map((seat) => ({
        name: seat,
        title: `A word from ${this.divinity.nameOf(seat)}`,
        seat,
      })),
    ]).flat();
    const waking = pages.findIndex(({ name }) => name === WAKING_CHAPTER);
    pages.splice(this.waking.woken() && waking > 0 ? waking + 1 : pages.length, 0, ...later);
    return pages;
  });

  /** The name of the page that lies open. */
  private readonly lying = signal<string | null>(null);
  /**
   * The page at the top. Several can come at once, and nobody should have to look for them, so this is
   * the oldest that the player hasn't read, or else the newest. It stays until they turn it: only the
   * page about the crate makes way by itself, because every player has just read that one.
   */
  protected readonly front = computed<Page>(() => {
    const pages = this.pages();
    const lying = pages.find(({ name }) => name === this.lying() && name !== PROLOGUE_NAME);
    return lying ?? this.firstNew() ?? pages.at(-1)!;
  });
  private readonly firstNew = computed(() => this.pages().find((page) => this.isNew(page)));
  /** What the player gets when they turn the page, if there is anything after it. */
  protected readonly next = computed<Page | undefined>(() => {
    const pages = this.pages();
    const front = this.front();
    return (
      pages.find((page) => page !== front && this.isNew(page)) ?? pages[pages.indexOf(front) + 1]
    );
  });
  /** The pages before the one at the top, newest first. */
  protected readonly earlier = computed(() =>
    this.pages().slice(0, this.pages().indexOf(this.front())).reverse(),
  );

  private isNew({ chapter, interlude, seat }: Page): boolean {
    if (chapter) return chapter > this.story.read();
    if (interlude) return this.interludes.isNew(interlude);
    return !!seat && this.divinity.joined().indexOf(seat) >= this.divinity.pagesRead();
  }

  private markRead({ chapter, interlude, seat }: Page): void {
    if (chapter) this.story.markRead(chapter);
    if (interlude) this.interludes.markRead(interlude);
    if (seat) {
      const place = this.divinity.joined().indexOf(seat) + 1;
      this.divinity.pagesRead.update((read) => Math.max(read, place));
    }
  }

  private readonly article = viewChild<ElementRef<HTMLElement>>('article');
  private readonly injector = inject(Injector);

  protected turnPage(): void {
    this.lying.set(this.next()?.name ?? null);
    // The button is at the foot of the page, and the next one begins at the top.
    afterNextRender(() => this.article()?.nativeElement.scrollIntoView?.({ block: 'start' }), {
      injector: this.injector,
    });
  }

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
    // page at the top counts as read. The others wait until the player turns to them.
    effect(() => {
      // An area can go away, such as Studies when the player starts the whole game again.
      const isThere = this.areas().some(({ id }) => id === this.view.storyArea());
      if (!isThere) this.view.storyArea.set('chapters');
      if (this.view.storyArea() !== 'chapters') {
        this.lying.set(null);
        return;
      }
      const front = this.front();
      this.lying.set(front.name);
      this.markRead(front);
    });
  }
}
