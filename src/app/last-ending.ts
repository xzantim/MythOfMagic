import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { ENDING_STYLES } from './ending-styles';
import { LAST_ENDING } from './last-ending.data';
import { PaintingComponent } from './painting';
import { WakingService } from './waking.service';

/** What happens once the First Dream is seen off, over the whole screen. The player reads it one part at a time. */
@Component({
  imports: [PaintingComponent],
  selector: 'app-last-ending',
  styles: [
    ENDING_STYLES,
    `
      .words {
        min-height: 16.5rem;
      }
    `,
  ],
  template: `
    <!-- The browser keeps the keyboard inside an open dialog, and Escape closes it. -->
    <dialog #dialog aria-label="The last ending" (close)="waking.endingOpen.set(false)">
      @if (waking.endingOpen()) {
        <div class="inside">
          @for (picture of [part().painting]; track picture) {
            <app-painting [of]="picture" />
          }
          <div class="words" aria-live="polite">
            @for (text of [part().text]; track text) {
              <p>{{ text }}</p>
            }
          </div>
          <button type="button" class="special" (click)="next()">
            {{ isLast() ? 'Take a basket' : 'Go on' }}
          </button>
        </div>
      }
    </dialog>
  `,
})
export class LastEnding {
  protected readonly waking = inject(WakingService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly index = signal(0);
  protected readonly part = computed(() => LAST_ENDING[this.index()]);
  protected readonly isLast = computed(() => this.index() === LAST_ENDING.length - 1);

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.waking.endingOpen()) {
        this.index.set(0);
        // The tests run without a real browser, which has no dialogs.
        if (!dialog.open) dialog.showModal?.();
      } else if (dialog.open) {
        dialog.close();
      }
    });
  }

  protected next(): void {
    if (this.isLast()) this.waking.endingOpen.set(false);
    else this.index.update((index) => index + 1);
    this.dialog().nativeElement.scrollTop = 0;
  }
}
