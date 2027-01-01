import {
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ENDING_STYLES } from './ending-styles';
import { OPENINGS, openingPainting } from './introduction.data';
import { PaintingComponent } from './painting';
import { SoundService } from './sound.service';
import { OPENING_NAMES, openingAfter } from './story.data';

/**
 * What a book opens with, over the whole screen, until the player closes it. Afterwards it's a page on
 * the Story tab.
 */
@Component({
  imports: [PaintingComponent],
  selector: 'app-introduction',
  styles: [
    ENDING_STYLES,
    `
      dialog {
        padding-bottom: 0;
      }
      .inside {
        gap: 1rem;
      }
      /* Small enough that all the words fit under it on most screens. */
      .night {
        display: grid;
        width: min(100%, 52vh);
      }
      .night app-painting {
        grid-area: 1 / 1;
        width: 100%;
      }
      .night .lit {
        animation: light-up 2.4s 1s ease-in both;
      }
      /* Angular only finds keyframes in the same block, so the ones in ENDING_STYLES don't count. */
      @keyframes light-up {
        from {
          opacity: 0;
        }
      }
      h2 {
        /* Inside the game, a heading has a line under it that starts on the left. */
        margin: 0;
        padding: 0;
        background: none;
        font-size: 1.75rem;
        outline: none;
      }
      .words {
        display: grid;
        gap: 0.75rem;
        min-height: 0;
      }
      p {
        max-width: 38rem;
        font-size: 1.1875rem;
        line-height: 1.5;
      }
      /* Always in sight, also where the words are longer than the screen. */
      .foot {
        position: sticky;
        bottom: 0;
        box-sizing: border-box;
        width: 100%;
        padding: 0.75rem 0 calc(1rem + env(safe-area-inset-bottom));
        background: linear-gradient(transparent, var(--background) 0.75rem);
        text-align: center;
      }
      /* A phone on its side has room beside the picture, and not below it. */
      @media (max-height: 500px) and (min-width: 601px) {
        .inside {
          grid-template-columns: 2fr 3fr;
          gap: 0.5rem 1.25rem;
          max-width: 56rem;
        }
        .night {
          grid-row: 1 / 3;
          align-self: start;
          width: 100%;
        }
        h2 {
          justify-self: start;
        }
        p {
          font-size: 1.0625rem;
          line-height: 1.4;
        }
        .foot {
          grid-column: 1 / -1;
        }
      }
      @media (max-width: 600px) {
        dialog {
          padding-top: 1rem;
        }
        .night {
          width: 100%;
        }
        p {
          font-size: 1.0625rem;
          line-height: 1.45;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .night .lit {
          animation: none;
        }
      }
    `,
  ],
  template: `
    <!-- The browser keeps the keyboard inside an open dialog, and Escape closes it. -->
    <dialog #dialog aria-labelledby="introduction" (close)="finish()">
      <div class="inside">
        <!-- The lamp goes on a moment after the night is there. -->
        <div class="night">
          <app-painting [of]="dark()" />
          <app-painting class="lit" [of]="painting()" />
        </div>
        <!-- Without this, the keyboard would start at the button, below the words. -->
        <h2 id="introduction" tabindex="-1" autofocus>{{ name() }}</h2>
        <div class="words">
          @for (paragraph of text(); track $index) {
            <p>{{ paragraph }}</p>
          }
        </div>
        <div class="foot">
          <button type="button" class="special" (click)="finish()">Look in the crate</button>
        </div>
      </div>
    </dialog>
  `,
})
export class Introduction implements OnDestroy {
  /** How many books the player has passed on before this one. */
  readonly book = input(0);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  /** The player has read it, and the game is there again. */
  readonly closed = output();
  private readonly opening = computed(() => openingAfter(this.book()));
  protected readonly name = computed(() => OPENING_NAMES[this.opening()]);
  protected readonly text = computed(() => OPENINGS[this.opening()]);
  protected readonly dark = computed(() => openingPainting(this.opening(), false));
  protected readonly painting = computed(() => openingPainting(this.opening()));
  private isDone = false;

  constructor() {
    const sounds = inject(SoundService);
    afterNextRender(() => {
      // The tests run without a real browser, which has no dialogs.
      this.dialog().nativeElement.showModal?.();
      sounds.play('lamp');
    });
  }

  /** Closing the dialog brings the player here as well, so this can happen twice. */
  protected finish(): void {
    if (this.isDone) return;
    this.isDone = true;
    this.closed.emit();
  }

  ngOnDestroy(): void {
    this.dialog().nativeElement.close?.();
  }
}
