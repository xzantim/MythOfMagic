import { Component, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Resource } from './game.data';
import { GameService } from './game.service';
import { NEARLY_FULL } from './storage.data';

/** One line of the resource list: the name, how much there is, how much fits, and how much comes in. */
@Component({
  imports: [AmountPipe],
  selector: 'app-resource-line',
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto 5.5rem;
      gap: 0.5rem;
      padding: 0.25rem 0 0.1875rem;
      font-size: 0.9375rem;
      font-variant-numeric: tabular-nums;
    }
    .cap,
    .rate {
      color: var(--muted);
    }
    .rate {
      text-align: right;
    }
    .rate.risky {
      color: var(--warning);
    }
    /* A thin line under the text that shows how full the store is. */
    progress {
      grid-column: 1 / -1;
      width: 100%;
      height: 2px;
      margin-top: -0.375rem;
    }
    progress.full {
      color: var(--warning);
    }
  `,
  template: `
    @let rate = game.rate(resource().id);
    <span>{{ resource().name }}</span>
    @let have = game.amounts()[resource().id];
    @let cap = game.caps()[resource().id];
    @let full = have >= cap;
    <span>
      {{ floor(have) | amount }}
      @if (!resource().isKept) {
        <span class="cap">/ {{ cap | amount }}</span>
      }
    </span>
    <span class="rate" [class.risky]="full">
      {{ full ? 'Full' : rate > 0 ? '+' + (rate | amount) + '/s' : '' }}
    </span>
    @if (!resource().isKept) {
      <progress
        [class.full]="have >= cap * nearlyFull"
        [attr.aria-label]="'Storage for ' + resource().name"
        [value]="have"
        [max]="cap"
      ></progress>
    }
  `,
})
export class ResourceLine {
  protected readonly game = inject(GameService);
  readonly resource = input.required<Resource>();
  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
  protected readonly nearlyFull = NEARLY_FULL;
}
