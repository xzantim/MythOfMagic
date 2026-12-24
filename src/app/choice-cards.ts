import { Component, input, model } from '@angular/core';

/** One of the things to choose from. */
export interface Choice<T extends string> {
  id: T;
  name: string;
  description: string;
  /** A rule that changes with this choice, in a line of its own. */
  rule?: string;
  rewardText: string;
}

/**
 * Cards where the player picks one, or none by tapping it again. The parent passes the list in and
 * reads the choice back with [(chosen)].
 */
@Component({
  selector: 'app-choice-cards',
  template: `
    <div class="cards">
      @for (choice of choices(); track choice.id) {
        <button
          type="button"
          class="card"
          [class.active]="choice.id === chosen()"
          [attr.aria-pressed]="choice.id === chosen()"
          (click)="chosen.set(choice.id === chosen() ? null : choice.id)"
        >
          <span class="card-name">{{ choice.name }}</span>
          <span>{{ choice.description }}</span>
          @if (choice.rule) {
            <span>{{ choice.rule }}</span>
          }
          <span class="bonus">
            {{ done().includes(choice.id) ? 'Yours permanently:' : 'Reward:' }}
            {{ choice.rewardText }}
          </span>
        </button>
      }
    </div>
  `,
})
export class ChoiceCards<T extends string> {
  readonly choices = input.required<Choice<T>[]>();
  /** The ones that already gave their reward. */
  readonly done = input.required<T[]>();
  readonly chosen = model.required<T | null>();
}
