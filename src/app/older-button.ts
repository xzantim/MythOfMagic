import { Component, booleanAttribute, inject, input } from '@angular/core';
import { ViewState } from './view-state';

/** How many of the newest cards a long list shows. */
const NEWEST_SHOWN = 12;
/** Fewer older cards than this aren't worth a button. */
const WORTH_FOLDING = 4;

/** What a long list shows, and the cards that are folded away. */
export interface Folded<T> {
  shown: T[];
  older: T[];
}

/**
 * Keeps the newest cards of a list that starts with the oldest. `keep` says which older ones stay
 * anyway, such as a task that is running.
 */
export function foldOlder<T>(
  list: T[],
  isOpen: boolean,
  keep: (each: T) => boolean = () => false,
): Folded<T> {
  const first = list.length - NEWEST_SHOWN;
  const older = list.filter((each, index) => index < first && !keep(each));
  if (older.length < WORTH_FOLDING) return { shown: list, older: [] };
  return {
    shown: isOpen ? list : list.filter((each) => !older.includes(each)),
    older,
  };
}

/** The button above a long list that shows or hides its older cards. Shows nothing without any. */
@Component({
  selector: 'app-older-button',
  styles: `
    :host {
      display: block;
    }
    button {
      width: 100%;
      max-width: var(--game-width);
      margin-bottom: 0.75rem;
      border-color: var(--line);
      background: none;
      box-shadow: none;
      color: var(--muted);
      font-size: 0.875rem;
      text-align: left;
    }
    .ready {
      margin-left: 0.5rem;
      color: var(--bonus);
    }
    .small .ready {
      display: block;
      margin: 0;
    }
    button.small {
      width: auto;
      margin: 0;
      padding-inline: 0.5rem;
      font-size: 0.8125rem;
      white-space: nowrap;
    }
  `,
  template: `
    <!-- During the tutorial everything shows, so there's nothing to open. -->
    @if (count() > 0 && !view.inTutorial()) {
      <button
        type="button"
        [class.small]="small()"
        [attr.aria-expanded]="view.showOlder()"
        (click)="view.showOlder.set(!view.showOlder())"
      >
        @if (small()) {
          {{ count() }} older<span class="unseen"> materials</span>
        } @else {
          {{ view.showOlder() ? 'Hide older materials' : 'Older materials' }} ({{ count() }})
        }
        <span aria-hidden="true">{{ view.showOlder() ? '▴' : '▾' }}</span>
        @if (ready() > 0 && !view.showOlder()) {
          <span class="ready">{{ ready() }} ready</span>
        }
      </button>
    }
  `,
})
export class OlderButton {
  protected readonly view = inject(ViewState);
  readonly count = input.required<number>();
  /** How many of those the player has the materials for now, so that nobody misses them. */
  readonly ready = input(0);
  /** Whether it shares a row with other buttons, as on a phone. */
  readonly small = input(false, { transform: booleanAttribute });
}
