import { Component, computed, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';

/**
 * Shows a price in something that isn't in the inventory, such as folios or wisdom. It looks like
 * the Cost component, which needs a resource with a picture, a store and a rate.
 */
@Component({
  imports: [AmountPipe],
  selector: 'app-price',
  styles: `
    :host {
      display: grid;
      gap: 0.1875rem;
      box-sizing: border-box;
      border-top: 1px solid var(--line);
      background: #0a131c80;
      color: var(--text);
    }
    :host(.ready) {
      border-top-color: #f4bd5880;
      background: linear-gradient(#f4bd5817, transparent), #0a131c99;
    }
    .short {
      color: var(--warning);
    }
  `,
  template: `
    <span class="caption">Cost</span>
    <span [class.short]="!isReady()">
      {{ isReady() ? '' : (floor(have()) | amount) + ' / ' }}{{ amount() | amount: 'round' }}
      {{ amount() === 1 ? one() : (many() ?? one() + 's') }}
    </span>
  `,
  host: { '[class.ready]': 'isReady()' },
})
export class Price {
  readonly amount = input.required<number>();
  /** How much of it the player has. */
  readonly have = input.required<number>();
  /** What it is called, such as "folio". */
  readonly one = input.required<string>();
  /** The name for more than one, if that isn't just an s more. */
  readonly many = input<string>();
  protected readonly isReady = computed(() => this.have() >= this.amount());
  protected readonly floor = Math.floor;
}
