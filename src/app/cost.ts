import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Amounts, listAmounts, nameFor } from './game.data';
import { GameService } from './game.service';
import { TimePipe } from './time.pipe';

/** Longer lists than this are cut short. */
const LINES_SHOWN = 5;
/** A longer wait than ten days says nothing useful. The player will be faster long before. */
const LONGEST_WAIT = 10 * 24 * 3_600;

/**
 * Shows a cost, one resource per line. A resource that the player is short of is marked, and shows
 * how much they have: 3 / 20 Oak planks. It also says so when the price doesn't fit in their store. A long list keeps only the first few and what is short.
 */
@Component({
  imports: [AmountPipe, TimePipe],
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
    .wait {
      color: var(--muted);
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
        {{ nameFor(line.name, line.amount) }}
        @if (have < line.amount && line.amount > game.caps()[line.id]) {
          <span>Needs a bigger store (holds {{ game.caps()[line.id] | amount }})</span>
        }
      </span>
    }
    @if (hidden() > 0) {
      <span>and {{ hidden() }} more</span>
    }
    @if (secondsLeft(); as seconds) {
      <span class="wait">
        @if (seconds < 60) {
          In under a minute
        } @else {
          In about {{ seconds | time }}
        }
      </span>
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
  /**
   * How long until the player can pay, or null if something is missing that isn't being made now,
   * or would never fit.
   */
  protected readonly secondsLeft = computed(() => {
    let longest = 0;
    for (const { id, amount } of this.all()) {
      const missing = amount - this.game.amounts()[id];
      if (missing <= 0) continue;
      if (this.game.rate(id) <= 0 || amount > this.game.caps()[id]) return null;
      longest = Math.max(longest, missing / this.game.rate(id));
    }
    return longest > 0 && longest < LONGEST_WAIT ? longest : null;
  });
  protected readonly nameFor = nameFor;
  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}
