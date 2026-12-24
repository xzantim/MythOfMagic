import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { RESOURCE_NAMES, Upgrade } from './game.data';
import { GameService } from './game.service';
import { Switch } from './switch';
import { BuyAmount, ViewState } from './view-state';

/** A card for each upgrade in a list, and for each one that is ready to empower. The Magic and Buildings tabs both use it. */
@Component({
  imports: [AmountPipe, Cost, Switch],
  selector: 'app-upgrade-cards',
  template: `
    <app-switch label="How many to buy" [options]="buyAmounts" [(value)]="view.buyAmount" />
    <div class="cards">
      @for (upgrade of visible(); track upgrade.id) {
        @let plan = game.planUpgrade(upgrade, wanted(upgrade));
        <button
          type="button"
          class="card"
          [attr.data-tour]="upgrade.id"
          [disabled]="!game.canAfford(plan.cost)"
          (click)="game.buy(upgrade, wanted(upgrade))"
        >
          <span class="card-name">{{ upgrade.name }} ({{ game.owned()[upgrade.id] }})</span>
          <span>+{{ game.output(upgrade) | amount }} {{ names[upgrade.produces] }}/s each</span>
          @if (view.buyAmount() !== '1') {
            <span class="bonus">
              Buy {{ plan.count }}
              @if (view.buyAmount() === 'double' && game.untilEmpowerment(upgrade); as needed) {
                of the {{ needed }} to double
              }
            </span>
          }
          <app-cost [cost]="plan.cost" />
        </button>
      }
    </div>

    <h2>Empower</h2>
    <p class="hint">
      Once you own 10 of something, you can double the output of them all. The same goes for 25 and
      50.
    </p>
    <div class="cards">
      @for (upgrade of ready(); track upgrade.id) {
        @let next = game.nextEmpowerment(upgrade)!;
        <button
          type="button"
          class="card special"
          [disabled]="!game.canAfford(next.cost)"
          (click)="game.empower(upgrade)"
        >
          <span class="card-name">{{ upgrade.name }}</span>
          <span>Doubles their output</span>
          <app-cost [cost]="next.cost" />
        </button>
      }
    </div>
  `,
})
export class UpgradeCards {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly names = RESOURCE_NAMES;
  protected readonly buyAmounts: { id: BuyAmount; name: string }[] = [
    { id: '1', name: '×1' },
    { id: '10', name: '×10' },
    { id: 'double', name: 'To ×2' },
    { id: 'max', name: 'Max' },
  ];
  readonly upgrades = input.required<Upgrade[]>();

  /** How many one tap asks for. The service buys fewer if the player can't pay for them all. */
  protected wanted(upgrade: Upgrade): number {
    const amount = this.view.buyAmount();
    if (amount === 'max') return Infinity;
    // After the last empowerment there is nothing to aim for, so then it buys one.
    if (amount === 'double') return this.game.untilEmpowerment(upgrade) ?? 1;
    return Number(amount);
  }

  /** The tiers that the player has, and the next one if the seals allow it. */
  protected readonly visible = computed(() => {
    const owned = this.game.owned();
    // lastIndexOf gives -1 if the player has none, so then only the first tier shows.
    const highest = this.upgrades()
      .map(({ id }) => owned[id] > 0)
      .lastIndexOf(true);
    return this.upgrades()
      .slice(0, highest + 2)
      .filter(({ tier }) => tier <= this.game.maxTier());
  });

  /** The upgrades that the player owns enough of to empower. */
  protected readonly ready = computed(() =>
    this.upgrades().filter((upgrade) => {
      const next = this.game.nextEmpowerment(upgrade);
      return next && this.game.owned()[upgrade.id] >= next.owned;
    }),
  );
}
