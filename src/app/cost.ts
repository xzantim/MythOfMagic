import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Amounts, listAmounts, nameFor } from './game.data';
import { GameService } from './game.service';
import { TimePipe } from './time.pipe';
import { PictureComponent } from './picture';
import { Stock } from './stock';

/** Longer lists than this are cut short. */
const LINES_SHOWN = 5;
/** A longer wait than ten days says nothing useful. The player will be faster long before. */
const LONGEST_WAIT = 10 * 24 * 3_600;

/**
 * Shows a cost under a label, one resource per line, with how much the player has and how much fits:
 * 20 Oak planks (3/500). A resource that they are short of is marked. It also says so when the price
 * doesn't fit in their store. A long list keeps only the first few and what is short.
 */
@Component({
  imports: [AmountPipe, PictureComponent, Stock, TimePipe],
  selector: 'app-cost',
  styles: `
    :host {
      position: relative;
      display: grid;
      gap: 0.1875rem;
      box-sizing: border-box;
      padding: 0.5rem 0.625rem;
      border-top: 1px solid var(--line);
      background: #0a131c80;
      color: var(--text);
    }
    /* What the player can pay for has a warm light under it. */
    :host(.ready) {
      border-top-color: #f4bd5880;
      background: linear-gradient(#f4bd5817, transparent), #0a131c99;
    }
    .line {
      display: grid;
      grid-template-columns: 1.125rem minmax(0, 1fr);
      gap: 0.375rem;
      align-items: start;
    }
    app-picture {
      width: 1.125rem;
      height: 1.125rem;
    }
    small {
      display: block;
      font-size: 0.8125rem;
    }
    .wait {
      color: var(--muted);
    }
    /* A full store is no problem here, so only a shortage is marked. */
    .line app-stock {
      color: var(--muted);
    }
    .short,
    .short app-stock {
      color: var(--warning);
    }
    /* Along the bottom edge: how close the player is to paying. */
    progress {
      position: absolute;
      inset: auto 0 0;
      width: 100%;
      height: 3px;
      border-radius: 0;
      color: var(--warning);
    }
  `,
  template: `
    <span class="caption">{{ label() }}</span>
    @for (line of lines(); track line.id) {
      @let have = floor(game.amounts()[line.id]);
      <span class="line" [class.short]="have < line.amount">
        <app-picture [of]="line.id" />
        <span>
          {{ line.amount | amount: 'round' }} {{ nameFor(line.name, line.amount) }}
          <app-stock [of]="line.id" />
          @if (have < line.amount && line.amount > game.caps()[line.id]) {
            <small>Needs a bigger store</small>
          }
        </span>
      </span>
    } @empty {
      <span>Nothing</span>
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
    @if (share() < 1) {
      <progress aria-hidden="true" [value]="share()"></progress>
    }
  `,
  host: { '[class.ready]': 'share() === 1' },
})
export class Cost {
  protected readonly game = inject(GameService);
  /** Set by the parent's template: <app-cost [cost]="..." />. */
  readonly cost = input.required<Amounts>();
  readonly label = input('Cost');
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
  /** How much of the price the player has, from 0 to 1. What they are shortest of decides. */
  protected readonly share = computed(() =>
    Math.min(
      1,
      ...this.all().map(({ id, amount }) => Math.floor(this.game.amounts()[id]) / amount),
    ),
  );
  /**
   * How long until the player can pay, or null if something is missing that isn't being made now,
   * or would never fit.
   */
  protected readonly secondsLeft = computed(() => {
    let longest = 0;
    for (const { id, amount } of this.all()) {
      const missing = amount - this.game.amounts()[id];
      if (missing <= 0) continue;
      const balance = this.game.balance(id);
      if (balance <= 0 || amount > this.game.caps()[id]) return null;
      longest = Math.max(longest, missing / balance);
    }
    return longest > 0 && longest < LONGEST_WAIT ? longest : null;
  });
  protected readonly nameFor = nameFor;
  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}
