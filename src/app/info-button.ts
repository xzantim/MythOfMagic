import { Component, inject, input } from '@angular/core';
import { Examined, ExamineService } from './examine.service';

/**
 * A button with an "i" that opens the examine card. It goes below a card that is a button itself,
 * because a button can't hold another one.
 */
@Component({
  selector: 'app-info-button',
  styles: `
    button {
      display: grid;
      place-items: center;
      width: 100%;
      min-width: 44px;
      height: 100%;
      padding: 0;
      /* A list of rows gives it a top edge too. */
      border-top: var(--edge-top, none);
      border-radius: inherit;
    }
    span {
      display: grid;
      place-items: center;
      width: 1.375rem;
      height: 1.375rem;
      border: 1px solid var(--edge);
      border-radius: 50%;
      font-family: var(--story-font);
      font-weight: 700;
      line-height: 1;
    }
  `,
  template: `
    <button
      type="button"
      title="What it’s for"
      [attr.aria-label]="'What it’s for: ' + of().name"
      (click)="examine.show(of())"
    >
      <span aria-hidden="true">i</span>
    </button>
  `,
})
export class InfoButton {
  protected readonly examine = inject(ExamineService);
  /** What the card is about. */
  readonly of = input.required<Examined>();
}
