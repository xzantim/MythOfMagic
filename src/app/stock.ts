import { Component, computed, inject, input } from '@angular/core';
import { formatAmount } from './amount.pipe';
import { ResourceId } from './game.data';
import { GameService } from './game.service';

/** How much of a resource the player has and how much fits, beside what a card gives: (120/500). */
@Component({
  selector: 'app-stock',
  styles: `
    /* It goes to the next line as a whole, and only breaks at the <wbr> if the card is narrower than that. */
    :host {
      display: inline-block;
      max-width: 100%;
      color: var(--muted);
    }
    /* On a phone or a tablet the mana is always at the top of the screen. A computer has room for both. */
    @media (max-width: 900px) {
      :host(.mana) {
        display: none;
      }
    }
    :host(.full) {
      color: var(--warning);
    }
  `,
  template: `({{ have() }}<wbr />{{ limit() }})`,
  host: { '[class.full]': 'game.isFull(of())', '[class.mana]': "of() === 'mana'" },
})
export class Stock {
  protected readonly game = inject(GameService);
  readonly of = input.required<ResourceId>();
  // Round down, as the costs do, so the player never seems to have more than they can use.
  protected readonly have = computed(() =>
    formatAmount(Math.floor(this.game.amounts()[this.of()])),
  );
  /** How much fits, or an empty text for the few things without a limit. */
  protected readonly limit = computed(() => {
    const cap = this.game.caps()[this.of()];
    return cap === Infinity ? '' : `/${formatAmount(cap, 'round')}`;
  });
}
