import { Component, computed, input } from '@angular/core';

/** With fewer cards than this, the last one is easy to reach without a button. */
const CARDS_WORTH_A_JUMP = 5;

/** Scrolls to a card, by its data-tour. */
export function scrollToCard(name: string): void {
  const card = document.querySelector<HTMLElement>(`main [data-tour="${name}"]`);
  const isCalm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // The tests have no real screen to scroll.
  card?.scrollIntoView?.({ block: 'center', behavior: isCalm ? 'auto' : 'smooth' });
  // Then the next press of Tab goes on from there.
  card?.focus({ preventScroll: true });
}

/**
 * A button above a long list that scrolls to the card that the player most likely wants. The lists
 * start with the lowest level, so that card is near the end.
 */
@Component({
  selector: 'app-jump-down',
  styles: `
    :host {
      display: block;
    }
    button {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      margin-bottom: 0.75rem;
      text-align: left;
    }
    button::after {
      content: var(--arrow-down);
    }
    /* On a phone it shares a row with other buttons: below a skill, or beside how many to buy. */
    @media (max-width: 600px) {
      :host-context(:is(.skill, .amounts)) button {
        width: 100%;
        margin: 0;
        padding-inline: 0.75rem;
        white-space: nowrap;
      }
      :host-context(.skill) .label {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      :host-context(:is(.amounts, .packed)) .name {
        display: none;
      }
      /* Only the arrow. Screen readers still say the words. */
      :host-context(.tight) button {
        justify-content: center;
        min-width: 44px;
        padding: 0;
      }
      :host-context(.tight) .label {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
    }
  `,
  template: `
    @if (isNeeded()) {
      <button type="button" [title]="label() + ': ' + name()" (click)="jump()">
        <span class="label"
          >{{ label() }}<span class="name">: {{ name() }}</span></span
        >
      </button>
    }
  `,
})
export class JumpDown {
  /** The data-tour of the card to go to, or undefined if there is none. */
  readonly to = input.required<string | undefined>();
  readonly name = input.required<string | undefined>();
  /** How many cards the list has up to that one. */
  readonly count = input.required<number>();
  readonly label = input('Newest');

  protected readonly isNeeded = computed(() => !!this.to() && this.count() >= CARDS_WORTH_A_JUMP);

  protected jump(): void {
    scrollToCard(this.to()!);
  }
}
