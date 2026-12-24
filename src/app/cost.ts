import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Amounts, listAmounts } from './game.data';
import { GameService } from './game.service';

/** Longer lists than this are cut short. */
const LINES_SHOWN = 5;

/**
 * Shows a cost, one resource per line. A resource that the player is short of is marked, and shows
 * how much they have: 3 / 20 Oak planks. It also says so when the price doesn't fit in their store. A long list keeps only the first few and what is short.
 */
@Component({
  imports: [AmountPipe],
  selector: 'app-cost',
  styles: `
    :host {
      display: block;
      /* At the bottom of the card, so the prices of two cards side by side line up. */
      margin-top: auto;
      padding-top: 0.375rem;
      border-top: 1px solid var(--line);
      color: var(--text);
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
        @if (have < line.amount && line.amount > game.caps()[line.id]) {
          <span>Needs a bigger store (holds {{ game.caps()[line.id] | amount }})</span>
        }
      </span>
    }
    @if (hidden() > 0) {
      <span>and {{ hidden() }} more</span>
    }
  `,
})
export class Cost {
  protected readonly game = inject(GameService);
  /** Set by the parent's template: <app-cost [cost]="..." />. */
  readonly cost = input.required<Amounts>();
  private readonly all = computed(() => listAmounts(this.cost()));
  /** Several enchantment levels at once can cost a dozen things. */
  protected readonly lines = computed(() =>
    this.all().filter(
      ({ id, amount }, index) =>
        this.all().length <= LINES_SHOWN ||
        index < LINES_SHOWN - 1 ||
        this.game.amounts()[id] < amount,
    ),
  );
  protected readonly hidden = computed(() => this.all().length - this.lines().length);
  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}
