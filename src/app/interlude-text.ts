import { Component, computed, input } from '@angular/core';
import { INTERLUDE_TEXTS } from './interlude-texts.data';
import type { InterludeId } from './interludes.data';

/** The words of a scene between two chapters. The Story tab loads this component inside @defer. */
@Component({
  selector: 'app-interlude-text',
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
export class InterludeText {
  readonly of = input.required<InterludeId>();
  protected readonly text = computed(() => INTERLUDE_TEXTS[this.of()]);
}
