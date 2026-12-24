import { Component, inject, input } from '@angular/core';
import { ViewState } from './view-state';

/** Turns a list around, so that the last one comes first, and leaves out the oldest ones. */
export function newestFirst<T>(list: T[], most: number, showOlder: boolean): T[] {
  const reversed = [...list].reverse();
  return showOlder ? reversed : reversed.slice(0, most);
}

/**
 * The button under a list of cards that shows or hides the older tiers. With sixteen tiers the
 * player would otherwise scroll past a dozen cards that they hardly use any more.
 */
@Component({
  selector: 'app-older-tiers',
  template: `
    @if (count() > 0) {
      <button
        type="button"
        class="all"
        [attr.aria-expanded]="view.showOlder()"
        (click)="view.showOlder.set(!view.showOlder())"
      >
        {{ view.showOlder() ? 'Hide the older ones' : 'Show ' + count() + ' older' }}
      </button>
    }
  `,
})
export class OlderTiers {
  protected readonly view = inject(ViewState);
  /** How many are folded away, or would be. */
  readonly count = input.required<number>();
}
