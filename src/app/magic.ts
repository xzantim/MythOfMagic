import { Component, inject } from '@angular/core';
import { ActionCards } from './action-cards';
import { GameService } from './game.service';
import { PotionCards } from './potion-cards';
import { SpellBook } from './spell-book';
import { Switch } from './switch';
import { UpgradeCards } from './upgrade-cards';
import { MagicArea, ViewState } from './view-state';

/** The Magic tab: upgrades that make mana, things to turn into mana, potions and spells. */
@Component({
  imports: [ActionCards, PotionCards, SpellBook, Switch, UpgradeCards],
  selector: 'app-magic',
  template: `
    <app-switch
      areas
      label="Make mana, upgrades, potions or spells"
      [options]="areas"
      [(value)]="view.magicArea"
    />
    @if (view.magicArea() === 'upgrades') {
      <app-upgrade-cards [upgrades]="game.upgrades" />
    } @else if (view.magicArea() === 'potions') {
      @defer (on immediate) {
        <app-potion-cards />
      } @placeholder {
        <p class="hint">You rinse out the bottles.</p>
      } @error {
        <p class="hint">The bottles are still drying. Reload the page and try again.</p>
      }
    } @else if (view.magicArea() === 'spells') {
      <!-- The browser fetches the spellbook the first time that the player opens it. -->
      @defer (on immediate) {
        <app-spell-book />
      } @placeholder {
        <p class="hint">You blow the dust off the spellbook.</p>
      } @error {
        <p class="hint">The spellbook won’t open. Reload the page and try again.</p>
      }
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
    { id: 'spells', name: 'Spells' },
  ];
}
