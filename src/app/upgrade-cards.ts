import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { RESOURCE_NAMES, Upgrade } from './game.data';
import { GameService, describeAmounts } from './game.service';
import { JumpDown } from './jump-down';
import { Stock } from './stock';
import { Switch } from './switch';
import { BuyAmount, ViewState } from './view-state';
import { PictureComponent } from './picture';
import { UpgradeNote } from './upgrade-note';

/** How many show that are ready to empower, the highest ones. The button above them does the rest as well. */
const READY_SHOWN = 4;

/** A card for each upgrade in a list, and for each one that is ready to empower. The Magic and Buildings tabs both use it. */
@Component({
  imports: [AmountPipe, Cost, JumpDown, PictureComponent, Stock, Switch, UpgradeNote],
  selector: 'app-upgrade-cards',
  styles: `
    /* It keeps room for the words while they load, so that the cards don't jump. */
    .newest {
      max-width: 42rem;
      min-height: 3rem;
      margin-bottom: 0.75rem;
    }
    /* The same words take three lines on a phone. */
    @media (max-width: 40rem) {
      .newest {
        min-height: 4.5rem;
      }
    }
  `,
  template: `
    @if (newest(); as newest) {
      <div class="newest">
        <!-- The browser fetches these words the first time that the player has something to visit. -->
        @defer (on immediate) {
          <app-upgrade-note [upgrade]="newest" />
        }
      </div>
    }
    @if (ready().length > 0) {
      <h2>Ready to double ({{ ready().length }})</h2>
      @if (ready().length > 1) {
        <button
          type="button"
          class="all"
          [disabled]="!canEmpowerAny()"
          (click)="game.empowerAll(upgrades())"
        >
          Empower all you can
        </button>
      }
      <div class="cards">
        @for (upgrade of ready().slice(-READY_SHOWN); track upgrade.id) {
          @let next = game.nextEmpowerment(upgrade)!;
          <button
            type="button"
            class="card special"
            [attr.data-tour]="'empower.' + upgrade.id"
            [disabled]="!game.canAfford(next.cost)"
            (click)="game.empower(upgrade)"
          >
            <span class="card-top">
              <app-picture class="well" [of]="upgrade.id" />
              <span class="card-name">Empower {{ upgrade.name }}</span>
            </span>
            <span class="gives">
              <span class="caption">You get</span>
              <span>
                +{{ game.output(upgrade) * game.owned()[upgrade.id] | amount }}
                {{ names[upgrade.produces] }}/s
                <app-stock [of]="upgrade.produces" />
              </span>
            </span>
            <span>All {{ game.owned()[upgrade.id] }} make twice as much</span>
            <app-cost [cost]="next.cost" />
          </button>
        }
      </div>
    }

    <div class="amounts">
      <app-switch label="How many to buy" [options]="buyAmounts" [(value)]="view.buyAmount" />
      @if (game.knowsShortcuts()) {
        <button
          type="button"
          class="all"
          [disabled]="!canBuyAny()"
          (click)="game.buyAll(upgrades())"
        >
          Buy all you can
        </button>
      }
      <app-jump-down [to]="newest()?.id" [name]="newest()?.name" [count]="newest()?.tier ?? 0" />
    </div>
    <div class="cards">
      @for (upgrade of visible(); track upgrade.id) {
        @let asked = wanted(upgrade);
        @let plan = game.planUpgrade(upgrade, asked);
        @let isPart = view.buyAmount() !== 'max' && plan.count < asked;
        <button
          type="button"
          class="card"
          [attr.data-tour]="upgrade.id"
          [disabled]="!game.canAfford(plan.cost)"
          (click)="game.buy(upgrade, asked)"
        >
          <span class="card-top">
            <app-picture class="well" [of]="upgrade.id" />
            <span class="card-name">{{ upgrade.name }} ({{ game.owned()[upgrade.id] }})</span>
          </span>
          <span class="gives">
            <span class="caption">You get</span>
            <span>
              +{{ game.output(upgrade) * plan.count | amount }} {{ names[upgrade.produces] }}/s
              <app-stock [of]="upgrade.produces" />
            </span>
          </span>
          @if (view.buyAmount() !== '1') {
            <span>
              Buy {{ plan.count }}
              @if (view.buyAmount() === 'double' && game.untilEmpowerment(upgrade); as needed) {
                of the {{ needed }} to double
              } @else if (isPart) {
                of {{ asked }}
              }
            </span>
            @if (isPart) {
              <!-- A tap buys what the player can pay for, but they also want to know what to save up for. -->
              <span>All {{ asked }} cost {{ total(upgrade, asked) }}</span>
            }
          }
          <app-cost
            [cost]="plan.cost"
            [label]="view.buyAmount() === '1' ? 'Cost' : 'Cost for ' + plan.count"
          />
        </button>
      }
    </div>
    @if (ready().length === 0) {
      <p class="hint">
        When you own 10 of the same thing, you can empower it, and then all of them make twice as
        much. You can do it again at 25 and at 50.
      </p>
    }
  `,
})
export class UpgradeCards {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly names = RESOURCE_NAMES;
  protected readonly READY_SHOWN = READY_SHOWN;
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

  /** What that many cost together, also if the player can't pay for them all yet. */
  protected total(upgrade: Upgrade, count: number): string {
    return describeAmounts(this.game.costOfSeveral(upgrade, count));
  }

  /** The best one that the player has, or undefined before they have any. */
  protected readonly newest = computed(() => {
    const owned = this.game.owned();
    return [...this.upgrades()].reverse().find(({ id }) => owned[id] > 0);
  });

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
  /** The upgrades that the player owns enough of to empower, the lowest tier first. */
  protected readonly ready = computed(() =>
    this.upgrades().filter((upgrade) => this.game.canEmpower(upgrade)),
  );
  protected readonly canEmpowerAny = computed(() =>
    this.ready().some((upgrade) => this.game.canAfford(this.game.nextEmpowerment(upgrade)!.cost)),
  );
  protected readonly canBuyAny = computed(() =>
    this.visible().some((upgrade) => this.game.canAfford(this.game.cost(upgrade))),
  );
}
