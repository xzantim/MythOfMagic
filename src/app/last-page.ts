import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { BookService } from './book.service';
import { LAST_PAGE, MARKET_PAINTING, MARKET_PART, SHELF_PAINTING } from './last-page.data';
import { PaintingComponent } from './painting';
import { WholeStory } from './whole-story';

/**
 * The page behind the last one of the collection book, over the whole screen. The player reads it
 * one part at a time. After that comes a summary of their whole game.
 */
@Component({
  imports: [PaintingComponent, WholeStory],
  selector: 'app-last-page',
  styles: `
    dialog {
      box-sizing: border-box;
      width: 100vw;
      max-width: none;
      height: 100dvh;
      max-height: none;
      margin: 0;
      padding: 1.5rem 1.25rem calc(1.5rem + env(safe-area-inset-bottom));
      border: none;
      background: radial-gradient(circle at 50% 20%, #33425a, var(--background) 65%);
      color: var(--text);
      overflow-y: auto;
    }
    .inside {
      display: grid;
      gap: 1.25rem;
      align-content: center;
      justify-items: center;
      max-width: 40rem;
      min-height: 100%;
      margin: 0 auto;
    }
    /* The three groups of the summary fit next to each other. */
    .inside.wide {
      max-width: 60rem;
    }
    app-painting {
      box-sizing: border-box;
      width: min(100%, 84vh);
      border: 1px solid #f4bd5866;
      border-radius: 8px;
      box-shadow: 0 6px 24px #00000080;
      animation: appear 1.2s ease-out;
    }
    /* Room for the longest part, so that the button stays under the finger. */
    .words {
      align-content: center;
      min-height: 13.5rem;
    }
    p {
      max-width: 34rem;
      margin: 0;
      font-family: var(--story-font);
      font-size: 1.3125rem;
      line-height: 1.55;
      animation: appear 1.2s ease-out;
    }
    button {
      min-width: 10rem;
    }
    app-whole-story {
      width: 100%;
    }
    @keyframes appear {
      from {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      p,
      app-painting {
        animation: none;
      }
    }
  `,
  template: `
    <!-- The browser keeps the keyboard inside an open dialog, and Escape closes it. -->
    <dialog #dialog aria-label="The page at the back" (close)="book.sceneOpen.set(false)">
      @if (book.sceneOpen()) {
        <div class="inside" [class.wide]="isRead()">
          @if (isRead()) {
            <app-whole-story />
          } @else {
            @for (picture of [painting()]; track picture) {
              <app-painting [of]="picture" />
            }
            <div class="words" aria-live="polite">
              @for (text of [part()]; track text) {
                <p>{{ text }}</p>
              }
            </div>
          }
          <button type="button" class="special" (click)="next()">
            {{ isRead() ? 'Close the book' : 'Go on' }}
          </button>
        </div>
      }
    </dialog>
  `,
})
export class LastPage {
  protected readonly book = inject(BookService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly index = signal(0);
  protected readonly part = computed(() => LAST_PAGE[this.index()]);
  protected readonly painting = computed(() =>
    this.index() < MARKET_PART ? SHELF_PAINTING : MARKET_PAINTING,
  );
  /** Whether the words are over, and the summary is there. */
  protected readonly isRead = computed(() => this.index() >= LAST_PAGE.length);

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.book.sceneOpen()) {
        this.index.set(0);
        // The tests run without a real browser, which has no dialogs.
        if (!dialog.open) dialog.showModal?.();
      } else if (dialog.open) {
        dialog.close();
      }
    });
  }

  protected next(): void {
    if (this.isRead()) this.book.sceneOpen.set(false);
    else this.index.update((index) => index + 1);
    this.dialog().nativeElement.scrollTop = 0;
  }
}
