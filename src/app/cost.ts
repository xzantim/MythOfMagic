import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Amounts, listAmounts } from './game.data';
import { GameService } from './game.service';

/**
 * Shows a cost, one resource per line. A resource that the player is short of is marked, and shows
 * how much they have: 3 / 20 Oak planks.
 */
@Component({
  imports: [AmountPipe],
  selector: 'app-cost',
  styles: `
    :host {
      display: block;
      padding-top: 0.25rem;
      border-top: 1px solid var(--line);
    }
    span {
      display: block;
    }
    .short {
      color: var(--warning);
    }
  `,
  template: `
    @for (line of lines(); track line.id) {
      @let have = floor(game.amounts()[line.id]);
      <span [class.short]="have < line.amount">
        {{ have < line.amount ? (have | amount) + ' / ' : '' }}{{ line.amount | amount }}
        {{ line.name }}
      </span>
    }
  `,
})
export class Cost {
  protected readonly game = inject(GameService);
  /** Set by the parent's template: <app-cost [cost]="..." />. */
  readonly cost = input.required<Amounts>();
  protected readonly lines = computed(() => listAmounts(this.cost()));
  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}
