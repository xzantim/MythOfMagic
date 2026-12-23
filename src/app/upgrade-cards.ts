import { DecimalPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Cost } from './cost';
import { RESOURCE_NAMES, Upgrade } from './game.data';
import { GameService } from './game.service';

/** A card for each upgrade in a list. The Magic and Buildings tabs both use it. */
@Component({
  imports: [Cost, DecimalPipe],
  selector: 'app-upgrade-cards',
  template: `
    <div class="cards">
      @for (upgrade of upgrades(); track upgrade.id) {
        <button
          type="button"
          class="card"
          [disabled]="!game.canAfford(game.cost(upgrade))"
          (click)="game.buy(upgrade)"
        >
          <span class="card-name">{{ upgrade.name }} ({{ game.owned()[upgrade.id] }})</span>
          <span>+{{ game.output(upgrade) | number: '1.0-3' }} {{ names[upgrade.produces] }}/s</span>
          <app-cost [cost]="game.cost(upgrade)" />
        </button>
      }
    </div>
  `,
})
export class UpgradeCards {
  protected readonly game = inject(GameService);
  protected readonly names = RESOURCE_NAMES;
  readonly upgrades = input.required<Upgrade[]>();
}
