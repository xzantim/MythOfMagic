import { Component, computed, inject, input } from '@angular/core';
import { formatAmount } from './amount.pipe';
import { ResourceId } from './game.data';
import { GameService } from './game.service';

/** How much of a resource the player has and how much fits, beside what a card gives: (120/500). */
@Component({
  selector: 'app-stock',
  styles: `
    :host {
      color: var(--muted);
      white-space: nowrap;
    }
    :host(.full) {
      color: var(--warning);
    }
  `,
  template: `({{ text() }})`,
  host: { '[class.full]': 'game.isFull(of())' },
})
export class Stock {
  protected readonly game = inject(GameService);
  readonly of = input.required<ResourceId>();
  protected readonly text = computed(() => {
    // Round down, as the costs do, so the player never seems to have more than they can use.
    const have = formatAmount(Math.floor(this.game.amounts()[this.of()]));
    const cap = this.game.caps()[this.of()];
    // A few things have no limit, so there is nothing to compare with.
    return cap === Infinity ? have : `${have}/${formatAmount(cap, 'round')}`;
  });
}
