import { Component, computed, inject } from '@angular/core';
import { SCENES } from './listening-texts.data';
import { ListeningService } from './listening.service';
import type { LostText } from './lore.data';
import { LostTextView } from './lost-text-view';

const PAPERS = SCENES.filter(({ isPaper }) => isPaper);
/** How many members of the Society left something behind at the Listening Temple. */
export const PAPER_COUNT = PAPERS.length;

/**
 * What the player has found at the Listening Temple, among the other lost texts. The collection book
 * doesn't count these, because the endings depend on how full it is. The words are in a big file, so the
 * lost texts only load this inside @defer.
 */
@Component({
  imports: [LostTextView],
  selector: 'app-listening-papers',
  styles: `
    section {
      max-width: 38rem;
      margin-bottom: 1.5rem;
    }
    h2 {
      margin-bottom: 0.5rem;
    }
  `,
  template: `
    @if (papers().length > 0) {
      <section>
        <h2>Found at the Temple</h2>
        @for (paper of papers(); track paper.id) {
          <app-lost-text [text]="paper" isKnown />
        }
        @if (missing()) {
          <p class="hint">{{ missing() }} more to find at the Temple on the hill.</p>
        }
      </section>
    }
  `,
})
export class ListeningPapers {
  private readonly temple = inject(ListeningService);
  protected readonly papers = computed<LostText[]>(() => {
    const known = { finished: this.temple.finished(), choices: this.temple.choices() };
    return PAPERS.filter(({ id }) => this.temple.heard().includes(id)).map(
      ({ id, title, text, note }) => ({ id, title, lines: text(known), note }),
    );
  });
  protected readonly missing = computed(() => PAPER_COUNT - this.papers().length);
}
