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
    }
  `,
  template: `
    @if (story.next(); as next) {
      <div>
        @if (next.goal.total === 'ended') {
          <span>Chapter {{ next.number }} waits behind the tenth circle.</span>
        } @else if (next.waitsFor) {
          <span>
            Chapter {{ next.number }} belongs to a later telling. Rewrite the myth to open seal
            {{ next.waitsFor }}.
          </span>
        } @else {
          <span>
            Chapter {{ next.number }}: {{ floor(next.have) | amount }} /
            {{ next.goal.amount | amount: 'round' }}
            {{ name() }}
          </span>
          <progress
            aria-label="Progress to the next chapter"
            [value]="next.have"
            [max]="next.goal.amount"
          ></progress>
        }
      </div>
    }
  `,
})
export class StoryGoal {
  protected readonly story = inject(StoryService);
  protected readonly floor = Math.floor;
  /** What the goal counts, in the middle of a line, such as "essence refined". */
  protected readonly name = computed(() => {
    const { total: goal, amount } = this.story.next()?.goal ?? {};
    if (goal === 'drawn') {
      return `${amount === 1 ? 'circle' : 'circles'} of the Waking drawn`;
    }
    if (goal === 'given') return 'gifts given for the Waking';
    if (goal === 'rewritten') return 'rewrite of the myth';
    if (goal === 'woken') return 'Waking performed';
    return TOTALS.find(({ id }) => id === goal)?.name.toLowerCase();
  });
}
