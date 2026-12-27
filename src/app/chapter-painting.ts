import { Component, computed, input } from '@angular/core';
import { CHAPTER_PAINTINGS } from './chapter-paintings.data';
import { GOD_PAINTINGS } from './god-paintings.data';
import { PaintingComponent } from './painting';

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
  /** The title of the chapter, without its number, or the seat of the god who wrote the page. */
  readonly of = input.required<string>();
  protected readonly painting = computed(() =>
    (CHAPTER_PAINTINGS[this.of()] ?? GOD_PAINTINGS[this.of()])?.(),
  );
}
