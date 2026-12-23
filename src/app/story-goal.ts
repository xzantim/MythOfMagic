import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { StoryService } from './story.service';
import { TOTALS } from './totals.service';

/** What the next chapter needs, with a progress bar. Shows nothing once the story is finished. */
@Component({
  imports: [AmountPipe],
  selector: 'app-story-goal',
  styles: `
    div {
      display: grid;
      gap: 0.25rem;
      margin-bottom: 0.75rem;
      font-size: 0.875rem;
      font-variant-numeric: tabular-nums;
    }
    progress {
      width: 100%;
      accent-color: var(--accent);
    }
  `,
  template: `
    @if (story.next(); as next) {
      <div>
        <span>
          Chapter {{ next.number }}: {{ next.have | amount }} / {{ next.goal.amount | amount }}
          {{ name() }}
        </span>
        <progress
          aria-label="Progress to the next chapter"
          [value]="next.have"
          [max]="next.goal.amount"
        ></progress>
      </div>
    }
  `,
})
export class StoryGoal {
  protected readonly story = inject(StoryService);
  /** The total's name in the middle of a line, such as "essence refined". */
  protected readonly name = computed(() =>
    TOTALS.find(({ id }) => id === this.story.next()?.goal.total)?.name.toLowerCase(),
  );
}
