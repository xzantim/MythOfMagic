import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { RESOURCE_NAMES, Upgrade } from './game.data';
import { GameService } from './game.service';
import { OlderTiers, newestFirst } from './older-tiers';
import { Switch } from './switch';
import { BuyAmount, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** How many upgrades show before the older ones are folded away. */
const UPGRADES_SHOWN = 6;
/** How many show that are ready to empower. The button above them does the rest as well. */
const READY_SHOWN = 4;

/** A card for each upgrade in a list, and for each one that is ready to empower. The Magic and Buildings tabs both use it. */
@Component({
  imports: [AmountPipe, Cost, OlderTiers, PictureComponent, Switch],
  selector: 'app-upgrade-cards',
  template: `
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
        @for (upgrade of ready().slice(0, READY_SHOWN); track upgrade.id) {
          @let next = game.nextEmpowerment(upgrade)!;
          <button
            type="button"
            class="card special"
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
              </span>
            </span>
            <span>All {{ game.owned()[upgrade.id] }} make twice as much</span>
            <app-cost [cost]="next.cost" />
          </button>
        }
      </div>
    }

    <app-switch label="How many to buy" [options]="buyAmounts" [(value)]="view.buyAmount" />
    @if (game.knowsShortcuts()) {
      <button type="button" class="all" [disabled]="!canBuyAny()" (click)="game.buyAll(upgrades())">
        Buy all you can
      </button>
    }
    <div class="cards">
      @for (upgrade of shown(); track upgrade.id) {
        @let plan = game.planUpgrade(upgrade, wanted(upgrade));
        <button
          type="button"
          class="card"
          [attr.data-tour]="upgrade.id"
          [disabled]="!game.canAfford(plan.cost)"
          (click)="game.buy(upgrade, wanted(upgrade))"
        >
          <span class="card-top">
            <app-picture class="well" [of]="upgrade.id" />
            <span class="card-name">{{ upgrade.name }} ({{ game.owned()[upgrade.id] }})</span>
          </span>
          <span class="gives">
            <span class="caption">You get</span>
            <span>
              +{{ game.output(upgrade) * plan.count | amount }} {{ names[upgrade.produces] }}/s
            </span>
          </span>
          @if (view.buyAmount() !== '1') {
            <span>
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
    <app-older-tiers [count]="visible().length - UPGRADES_SHOWN" />
    @if (ready().length === 0) {
      <p class="hint">
        At 10, 25 and 50 of the same thing you can empower it, and then all of them make twice as
        much.
      </p>
    }
  `,
})
export class UpgradeCards {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly names = RESOURCE_NAMES;
  protected readonly UPGRADES_SHOWN = UPGRADES_SHOWN;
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
  /** The newest first, because those matter most. */
  protected readonly shown = computed(() =>
    newestFirst(this.visible(), UPGRADES_SHOWN, this.view.showOlder()),
  );

  /** The upgrades that the player owns enough of to empower, the newest first. */
  protected readonly ready = computed(() =>
    this.upgrades()
      .filter((upgrade) => this.game.canEmpower(upgrade))
      .reverse(),
  );
  protected readonly canEmpowerAny = computed(() =>
    this.ready().some((upgrade) => this.game.canAfford(this.game.nextEmpowerment(upgrade)!.cost)),
  );
  protected readonly canBuyAny = computed(() =>
    this.visible().some((upgrade) => this.game.canAfford(this.game.cost(upgrade))),
  );
}
