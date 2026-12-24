import { Component, computed, input } from '@angular/core';
import { EXAMINE_NOTES } from './examine.data';

/** What the player sees when they look closely at something. */
@Component({
  selector: 'app-examine-text',
  template: `<p>{{ text() }}</p>`,
  styles: `
    p {
      margin: 0;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.5;
    }
  `,
})
export class ExamineText {
  readonly of = input.required<string>();
  protected readonly text = computed(() => EXAMINE_NOTES[this.of()]);
}
