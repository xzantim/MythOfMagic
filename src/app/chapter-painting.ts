import { Component, computed, inject, input } from '@angular/core';
import { CHAPTER_PAINTINGS } from './chapter-paintings.data';
import { GOD_PAINTINGS } from './god-paintings.data';
import { openingPainting } from './introduction.data';
import { KeepsakeService } from './keepsake.service';
import { templePainting } from './listening-props';
import { PaintingComponent } from './painting';
import { OPENING_NAMES } from './story.data';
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
  /**
   * The title of the chapter, without its number, or the seat of the god who wrote the page. A page about
   * the Temple is called "temple.0", "temple.1" and so on.
   */
  readonly of = input.required<string>();
  protected readonly painting = computed(() => {
    const [name, page] = this.of().split('.');
    if (name === 'temple') return templePainting(Number(page));
    return (
      CHAPTER_PAINTINGS[this.of()]?.(this.keepsake.look(), this.waking.bestEnding()) ??
      GOD_PAINTINGS[this.of()]?.() ??
      (OPENING_NAMES.includes(this.of()) ? openingPainting(OPENING_NAMES.indexOf(this.of())) : null)
    );
  });
}
