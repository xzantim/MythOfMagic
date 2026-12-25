import { Component, computed, input } from '@angular/core';
import { CHAPTER_PAINTINGS } from './chapter-paintings.data';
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
  /** The title of the chapter, without its number. */
  readonly of = input.required<string>();
  protected readonly painting = computed(() => CHAPTER_PAINTINGS[this.of()]?.());
}
