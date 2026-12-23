import { Component, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { TOTALS, TotalsService } from './totals.service';

/** A list of everything the player has ever made. */
@Component({
  imports: [AmountPipe],
  selector: 'app-totals-list',
  styles: `
    dl {
      display: grid;
      grid-template-columns: auto auto;
      gap: 0.375rem 1.5rem;
      justify-content: start;
      margin: 0 0 0.75rem;
      font-variant-numeric: tabular-nums;
    }
    dt {
      color: var(--muted);
    }
    dd {
      margin: 0;
      text-align: right;
    }
  `,
  template: `
    <dl>
      @for (total of list; track total.id) {
        <dt>{{ total.name }}</dt>
        <dd>{{ floor(totals()[total.id]) | amount }}</dd>
      }
    </dl>
  `,
})
export class TotalsList {
  protected readonly list = TOTALS;
  protected readonly totals = inject(TotalsService).totals;
  protected readonly floor = Math.floor;
}
