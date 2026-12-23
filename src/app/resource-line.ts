import { Component, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Resource } from './game.data';
import { GameService } from './game.service';

/** One line of the resource list: the name, how much there is, and how much comes in. */
@Component({
  imports: [AmountPipe],
  selector: 'app-resource-line',
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto 5.5rem;
      gap: 0.5rem;
      padding: 0.25rem 0;
      font-size: 0.9375rem;
      font-variant-numeric: tabular-nums;
    }
    .rate {
      color: var(--muted);
      text-align: right;
    }
  `,
  template: `
    @let rate = game.rate(resource().id);
    <span>{{ resource().name }}</span>
    <span>{{ floor(game.amounts()[resource().id]) | amount }}</span>
    <span class="rate">{{ rate > 0 ? '+' + (rate | amount) + '/s' : '' }}</span>
  `,
})
export class ResourceLine {
  protected readonly game = inject(GameService);
  readonly resource = input.required<Resource>();
  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}
