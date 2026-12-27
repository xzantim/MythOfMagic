import { Component, computed, inject, input } from '@angular/core';
import { CHAPTER_PAINTINGS } from './chapter-paintings.data';
import { GOD_PAINTINGS } from './god-paintings.data';
import { KeepsakeService } from './keepsake.service';
import { PaintingComponent } from './painting';
import { WakingService } from './waking.service';

/**
 * The illustration of a chapter. The drawings are a big file, so the Story tab only loads this
 * component inside @defer, and keeps room for it.
 */
@Component({
  imports: [PaintingComponent],
  selector: 'app-chapter-painting',
  template: `
    @if (painting(); as of) {
      <app-painting [of]="of" />
    }
  `,
})
export class ChapterPainting {
  private readonly keepsake = inject(KeepsakeService);
  private readonly waking = inject(WakingService);
  /** The title of the chapter, without its number, or the seat of the god who wrote the page. */
  readonly of = input.required<string>();
  protected readonly painting = computed(
    () =>
      CHAPTER_PAINTINGS[this.of()]?.(this.keepsake.look(), this.waking.bestEnding()) ??
      GOD_PAINTINGS[this.of()]?.(),
  );
}
