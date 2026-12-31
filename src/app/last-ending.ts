import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { ENDING_STYLES } from './ending-styles';
import { DivinityService } from './divinity.service';
import { JournalService } from './journal.service';
import { tellKeepsake } from './keepsake-story.data';
import { KeepsakeService } from './keepsake.service';
import { LAST_ENDINGS, LAST_WORDS } from './last-ending.data';
import { ListeningService } from './listening.service';
import { PaintingComponent } from './painting';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';

/** How the last ritual ends, over the whole screen. The player reads it one part at a time. */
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
    <dialog #dialog aria-label="The last ending" (close)="close()">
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
            {{ isLast() ? lastWords() : 'Go on' }}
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
  private readonly divinity = inject(DivinityService);
  private readonly journal = inject(JournalService);
  private readonly keepsake = inject(KeepsakeService);
  private readonly temple = inject(ListeningService);
  private readonly view = inject(ViewState);
  private readonly parts = computed(() => {
    const gods = this.divinity.gods();
    const night = {
      people: gods.length + (this.divinity.isFull() ? 0 : 1),
      gods: gods.map(({ seat }) => seat),
      name: gods.find(({ name }) => name)?.name ?? '',
      isTempleWhole: this.temple.isWhole(),
      isJournalWhole: this.journal.isWhole(),
    };
    return LAST_ENDINGS[this.waking.ending()](night, this.keepsake.look()).map((part) => ({
      ...part,
      text: tellKeepsake(part.text, this.keepsake),
    }));
  });
  protected readonly part = computed(() => this.parts()[this.index()]);
  protected readonly isLast = computed(() => this.index() === this.parts().length - 1);
  protected readonly lastWords = computed(() => LAST_WORDS[this.waking.ending()]);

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

  protected close(): void {
    this.waking.closeEnding();
  }

  /** Goes on to the epilogue, unless the world has to be saved first. */
  private finish(): void {
    const isFirstTime = !this.waking.epilogue();
    this.close();
    if (!isFirstTime || !this.waking.epilogue()) return;
    this.view.activeTab.set('Story');
    this.view.storyArea.set('chapters');
  }

  protected next(): void {
    if (this.isLast()) this.finish();
    else this.index.update((index) => index + 1);
    this.dialog().nativeElement.scrollTop = 0;
  }
}
