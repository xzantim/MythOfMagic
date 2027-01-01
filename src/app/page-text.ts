import { Component, computed, inject, input } from '@angular/core';
import { CHAPTER_TEXTS } from './chapter-texts.data';
import { SEAT_IDS, SeatId } from './divinity.data';
import { DelveService } from './delve.service';
import { DivinityService } from './divinity.service';
import { GOD_TEXTS } from './god-texts.data';
import { INTERLUDE_TEXTS, PLANE_WITH_BROOM } from './interlude-texts.data';
import { OPENINGS } from './introduction.data';
import { InterludeService } from './interlude.service';
import type { InterludeId } from './interludes.data';
import { tellKeepsake, withLegend } from './keepsake-story.data';
import { KeepsakeService } from './keepsake.service';
import { TEMPLE_PAGES, withTemple } from './listening-world.data';
import { ListeningService } from './listening.service';
import { QuestChainService } from './quest-chain.service';
import { SideStoryId, withSideStories } from './side-stories.data';
import { CHAPTERS, OPENING_NAMES } from './story.data';
import { TotalsService } from './totals.service';
import { WakingService } from './waking.service';
import { WorksService } from './works.service';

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
  /** Which page about the Listening Temple it is, counted from 0, if it's one of those. */
  readonly templePage = input<number>();
  private readonly chains = inject(QuestChainService);
  private readonly delve = inject(DelveService);
  private readonly divinity = inject(DivinityService);
  private readonly interludes = inject(InterludeService);
  private readonly keepsake = inject(KeepsakeService);
  private readonly temple = inject(ListeningService);
  private readonly waking = inject(WakingService);
  private readonly works = inject(WorksService);
  private readonly totals = inject(TotalsService).totals;
  /** The totals change ten times a second, but this changes once. */
  private readonly hasUsedTools = computed(() => this.totals().animated > 0);
  /** The side stories that the player has finished in any telling. */
  private readonly sideStories = computed<SideStoryId[]>(() => [
    ...this.chains.finished().map(({ id }) => id),
    ...(this.delve.ending() ? ['stair'] : []),
    ...(this.hasUsedTools() ? ['tools'] : []),
    ...this.works.known().map((id) => `work.${id}`),
  ]);
  protected readonly text = computed(() => {
    const seat = this.seat();
    if (seat) return GOD_TEXTS[seat].page.map((paragraph) => this.divinity.tell(paragraph));

    const interlude = this.interlude();
    if (interlude === 'broom' && this.interludes.cameBefore('tools', 'broom')) {
      return INTERLUDE_TEXTS.broom.flatMap((paragraph, index) =>
        index === PLANE_WITH_BROOM.at ? [PLANE_WITH_BROOM.text, paragraph] : [paragraph],
      );
    }
    if (interlude) return INTERLUDE_TEXTS[interlude];
    const templePage = this.templePage();
    if (templePage !== undefined) return TEMPLE_PAGES[templePage];
    const title = this.of();
    if (OPENING_NAMES.includes(title)) return OPENINGS[OPENING_NAMES.indexOf(title)];
    const text = withTemple(
      title,
      withSideStories(title, CHAPTER_TEXTS[title], this.sideStories()),
      this.temple.finished(),
      this.temple.choices(),
      this.waking.bestEnding(),
    );
    return withLegend(title, text, this.waking.bestEnding()).map((paragraph) =>
      tellKeepsake(paragraph, this.keepsake),
    );
  });
  /** The note in the chapter about a circle, once there is a god on the seat of the same name. */
  protected readonly margin = computed(() => {
    const goal = CHAPTERS.find(({ title }) => title === this.of())?.goal;
    if (goal?.total !== 'drawn') return null;
    const seat = SEAT_IDS[goal.amount - 1];
    return this.divinity.has(seat) ? this.divinity.tell(GOD_TEXTS[seat].margin) : null;
  });
}
