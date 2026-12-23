import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { RESOURCE_NAMES, Upgrade } from './game.data';
import { GameService } from './game.service';

/** A card for each upgrade in a list, and for each one that is ready to empower. The Magic and Buildings tabs both use it. */
@Component({
  imports: [AmountPipe, Cost],
  selector: 'app-upgrade-cards',
  template: `
    <div class="cards">
      @for (upgrade of visible(); track upgrade.id) {
        <button
          type="button"
          class="card"
          [disabled]="!game.canAfford(game.cost(upgrade))"
          (click)="game.buy(upgrade)"
        >
          <span class="card-name">{{ upgrade.name }} ({{ game.owned()[upgrade.id] }})</span>
          <span>+{{ game.output(upgrade) | amount }} {{ names[upgrade.produces] }}/s</span>
          <app-cost [cost]="game.cost(upgrade)" />
        </button>
      }
    </div>

    <h2>Empower</h2>
    <p class="hint">Own 10, 25 and 50 of something to double what all of them make.</p>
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
          <span>Makes twice as much</span>
          <app-cost [cost]="next.cost" />
        </button>
      }
    </div>
  `,
})
export class UpgradeCards {
  protected readonly game = inject(GameService);
  protected readonly names = RESOURCE_NAMES;
  readonly upgrades = input.required<Upgrade[]>();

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
