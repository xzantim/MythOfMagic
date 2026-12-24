import { Component, inject } from '@angular/core';
import { ActionCards } from './action-cards';
import { GameService } from './game.service';
import { PotionCards } from './potion-cards';
import { Switch } from './switch';
import { UpgradeCards } from './upgrade-cards';
import { MagicArea, ViewState } from './view-state';

/** The Magic tab: upgrades that make mana, and things to turn into mana. */
@Component({
  imports: [ActionCards, PotionCards, Switch, UpgradeCards],
  selector: 'app-magic',
  template: `
    <app-switch
      areas
      label="Make mana, upgrades or potions"
      [options]="areas"
      [(value)]="view.magicArea"
    />
    @if (view.magicArea() === 'upgrades') {
      <app-upgrade-cards [upgrades]="game.upgrades" />
    } @else if (view.magicArea() === 'potions') {
      <app-potion-cards />
    } @else {
      <app-action-cards [actions]="game.actions" />
    }
  `,
})
export class Magic {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly areas: { id: MagicArea; name: string }[] = [
    { id: 'actions', name: 'Make mana' },
    { id: 'upgrades', name: 'Upgrades' },
    { id: 'potions', name: 'Potions' },
  ];
}
