import { Component, computed, inject, input } from '@angular/core';
import { CHAPTER_TEXTS } from './chapter-texts.data';
import { SEAT_IDS, SeatId } from './divinity.data';
import { DivinityService } from './divinity.service';
import { GOD_TEXTS } from './god-texts.data';
import { INTERLUDE_TEXTS } from './interlude-texts.data';
import type { InterludeId } from './interludes.data';
import { CHAPTERS } from './story.data';

/** The words of a chapter, of a scene between two, or of a page by one of the gods. The Story tab loads this component inside @defer. */
@Component({
  selector: 'app-page-text',
  styles: `
    p {
      margin: 0 0 0.75rem;
    }
    /* A note that the player wrote beside the chapter in one of their other books. */
    .margin {
      margin: 1rem 0 0.75rem;
      padding-left: 0.875rem;
      border-left: 2px solid var(--accent-deep);
      color: var(--bonus);
      font-style: italic;
    }
  `,
  template: `
    @for (paragraph of text(); track $index) {
      <p>{{ paragraph }}</p>
    }
    @if (margin(); as note) {
      <p class="margin">In the margin, in your own handwriting: “{{ note }}”</p>
    }
  `,
})
export class PageText {
  /** The title of the chapter or the scene. */
  readonly of = input.required<string>();
  /** Which scene it is. A chapter has none. */
  readonly interlude = input<InterludeId>();
  /** Which god wrote it, if one did. */
  readonly seat = input<SeatId>();
  private readonly divinity = inject(DivinityService);
  protected readonly text = computed(() => {
    const seat = this.seat();
    if (seat) return GOD_TEXTS[seat].page.map((paragraph) => this.divinity.tell(paragraph));

    const interlude = this.interlude();
    return interlude ? INTERLUDE_TEXTS[interlude] : CHAPTER_TEXTS[this.of()];
  });
  /** The note in the chapter about a circle, once there is a god on the seat of the same name. */
  protected readonly margin = computed(() => {
    const goal = CHAPTERS.find(({ title }) => title === this.of())?.goal;
    if (goal?.total !== 'drawn') return null;
    const seat = SEAT_IDS[goal.amount - 1];
    return this.divinity.has(seat) ? this.divinity.tell(GOD_TEXTS[seat].margin) : null;
  });
}
