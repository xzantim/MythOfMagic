import { Component, computed, input } from '@angular/core';
import { CHAPTER_TEXTS } from './chapter-texts.data';
import { INTERLUDE_TEXTS } from './interlude-texts.data';
import type { InterludeId } from './interludes.data';

/** The words of a chapter, or of a scene between two. The Story tab loads this component inside @defer. */
@Component({
  selector: 'app-page-text',
  styles: `
    p {
      margin: 0 0 0.75rem;
    }
  `,
  template: `
    @for (paragraph of text(); track $index) {
      <p>{{ paragraph }}</p>
    }
  `,
})
export class PageText {
  /** The title of the chapter or the scene. */
  readonly of = input.required<string>();
  /** Which scene it is. A chapter has none. */
  readonly interlude = input<InterludeId>();
  protected readonly text = computed(() => {
    const interlude = this.interlude();
    return interlude ? INTERLUDE_TEXTS[interlude] : CHAPTER_TEXTS[this.of()];
  });
}
