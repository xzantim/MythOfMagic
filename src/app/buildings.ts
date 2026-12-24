import { Component, computed, inject } from '@angular/core';
import { GameService } from './game.service';
import { Switch } from './switch';
import { UpgradeCards } from './upgrade-cards';
import { ViewState } from './view-state';

/** The Buildings tab. It shows one line of buildings at a time. */
@Component({
  imports: [Switch, UpgradeCards],
  selector: 'app-buildings',
  template: `
    <app-switch
      areas
      label="Kind of building"
      [options]="game.buildingLines"
      [(value)]="view.buildingLine"
    />
    <app-upgrade-cards [upgrades]="tiers()" />
  `,
})
export class Buildings {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly tiers = computed(
    () => this.game.buildingLines.find(({ id }) => id === this.view.buildingLine())?.tiers ?? [],
  );
}
