import { Component, computed, input } from '@angular/core';
import { EXAMINE_NOTES } from './examine.data';
import { useOf } from './uses.data';

/** What the player sees when they look closely at something. */
@Component({
  selector: 'app-examine-text',
  template: `
    <p>{{ text() }}</p>
    @if (use(); as use) {
      <p class="use"><strong>What it’s for:</strong> {{ use }}</p>
    }
  `,
  styles: `
    p {
      margin: 0;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.5;
    }
    .use {
      margin-top: 0.75rem;
      font-family: inherit;
      font-size: 1rem;
    }
  `,
})
export class ExamineText {
  readonly of = input.required<string>();
  protected readonly text = computed(() => EXAMINE_NOTES[this.of()]);
  protected readonly use = computed(() => useOf(this.of()));
}
