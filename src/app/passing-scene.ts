import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ScoreLine } from './divinity.data';
import { ENDING_STYLES } from './ending-styles';
import { KeepsakeService } from './keepsake.service';
import { SCORE_DRAWINGS } from './lodge-drawings.data';
import { passingOn } from './lodge-paintings.data';
import { PaintingComponent } from './painting';
import { Drawing, PictureComponent } from './picture';
import { ScoreWheel } from './score-wheel';

/** How long the wheel waits for each thing that comes out of the book. */
const EACH_MS = 450;

/** A book that has just been passed on: what was finished in it, and the god that the player became. */
export interface PassedBook {
  lines: (ScoreLine & { have: number })[];
  name: string;
  /** The emblem of the seat. */
  drawing: Drawing;
  /** How many gods there are now. */
  gods: number;
}

/**
 * The moment after the player has passed the book on, over the whole screen. What they finished rises
 * out of the book, one thing after another, and fills the wheel. The game has done everything by then,
 * so they can close it whenever they like.
 */
@Component({
  imports: [PaintingComponent, PictureComponent, ScoreWheel],
  selector: 'app-passing-scene',
  styles: [
    ENDING_STYLES,
    `
      .inside {
        gap: 1rem;
      }
      .stage {
        position: relative;
        display: grid;
        justify-items: center;
        width: min(100%, 64vh);
      }
      app-painting {
        width: 100%;
      }
      /* It lies over the foot of the painting, like a seal on a letter. */
      app-score-wheel {
        z-index: 1;
        width: 11.5rem;
        margin-top: -2.75rem;
        border-radius: 50%;
        background-color: #0e1a25e6;
        box-shadow: 0 6px 24px #000000a6;
      }
      /* From the book in the painting, up in a curve, and down into the wheel. */
      .rising {
        position: absolute;
        z-index: 2;
        top: 24%;
        left: 50%;
        width: 2.25rem;
        height: 2.25rem;
        margin: -1.125rem;
        opacity: 0;
        filter: drop-shadow(0 0 8px var(--accent));
        animation: rise 1.3s ease-in-out both;
      }
      @keyframes rise {
        0% {
          opacity: 0;
          transform: scale(0.3);
        }
        35% {
          opacity: 1;
          transform: translate(var(--aside), -3.5rem) scale(1.15);
        }
        85% {
          opacity: 1;
        }
        100% {
          opacity: 0;
          transform: translate(0, 8.5rem) scale(0.4);
        }
      }
      .words {
        display: grid;
        gap: 0.5rem;
        min-height: 0;
        text-align: center;
      }
      .sum {
        display: flex;
        gap: 0.625rem;
        align-items: center;
        justify-content: center;
        color: var(--bonus);
        font-family: inherit;
        font-size: 1.0625rem;
      }
      .sum app-picture {
        flex: none;
        width: 2.5rem;
        height: 2.5rem;
      }
      @media (prefers-reduced-motion: reduce) {
        .rising {
          display: none;
        }
      }
    `,
  ],
  template: `
    <dialog #dialog aria-label="You pass the book on" (close)="done.emit()">
      @if (book(); as book) {
        <div class="inside">
          <div class="stage">
            <app-painting [of]="painting()" />
            @for (each of rising(); track each.id) {
              <app-picture
                class="rising"
                [of]="each.drawing"
                [style.--aside.rem]="each.aside"
                [style.animation-delay.ms]="each.after"
              />
            }
            <app-score-wheel [lines]="counted()" />
          </div>
          <div class="words">
            <p>
              You put the book in the crate of old almanacs, where your younger self will find it.
              Then you walk back up the hill.
            </p>
            <p class="sum">
              <app-picture [of]="book.drawing" />
              <span
                ><strong>{{ book.name }}</strong> sits down in the lodge.
                {{
                  book.gods === 1
                    ? 'There’s one god there now.'
                    : 'There are ' + book.gods + ' gods there now.'
                }}</span
              >
            </p>
          </div>
          <button type="button" class="special" (click)="done.emit()">Find the book</button>
        </div>
      }
    </dialog>
  `,
})
export class PassingScene {
  /** The book, or null while there is nothing to show. */
  readonly book = input.required<PassedBook | null>();
  readonly done = output();
  private readonly keepsake = inject(KeepsakeService);
  protected readonly painting = computed(() => passingOn(this.keepsake.look()));
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  /** How many lines have reached the wheel. */
  private readonly arrived = signal(0);
  private timer: ReturnType<typeof setInterval> | undefined;

  /** The lines that gave something, because nothing rises for the others. */
  private readonly given = computed(() =>
    (this.book()?.lines ?? []).filter(({ have }) => have > 0),
  );
  protected readonly rising = computed(() =>
    this.given().map(({ id }, index) => ({
      id,
      drawing: SCORE_DRAWINGS[id],
      // By turns to the left and to the right.
      aside: (index % 2 ? 1 : -1) * (1.5 + index * 0.6),
      after: index * EACH_MS,
    })),
  );
  protected readonly counted = computed(() => {
    const there = this.given().slice(0, this.arrived());
    return (this.book()?.lines ?? []).map((line) => ({
      ...line,
      have: there.includes(line) ? line.have : 0,
    }));
  });

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.book()) {
        this.start();
        // The tests run without a real browser, which has no dialogs.
        if (!dialog.open) dialog.showModal?.();
      } else {
        clearInterval(this.timer);
        if (dialog.open) dialog.close();
      }
    });
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  private start(): void {
    clearInterval(this.timer);
    const all = this.given().length;
    const isStill = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.arrived.set(isStill ? all : 0);
    if (isStill) return;
    // The first one needs two steps to get there.
    let steps = -2;
    this.timer = setInterval(() => {
      steps++;
      this.arrived.set(Math.max(0, steps));
      if (steps >= all) clearInterval(this.timer);
    }, EACH_MS);
  }
}
