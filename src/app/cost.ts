import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Amounts, listAmounts } from './game.data';
import { GameService } from './game.service';

/** Shows a cost, one resource per line, and marks the ones the player is short of. */
@Component({
  imports: [DecimalPipe],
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
      color: #ffb3a7;
    }
  `,
  template: `
    @for (line of lines(); track line.id) {
      <span [class.short]="game.amounts()[line.id] < line.amount">
        {{ line.amount | number }} {{ line.name }}
      </span>
    }
  `,
})
export class Cost {
  protected readonly game = inject(GameService);
  /** Set by the parent's template: <app-cost [cost]="..." />. */
  readonly cost = input.required<Amounts>();
  protected readonly lines = computed(() => listAmounts(this.cost()));
}
