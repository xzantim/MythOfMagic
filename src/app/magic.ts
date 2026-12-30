import { Component, computed, inject } from '@angular/core';
import { ActionCards } from './action-cards';
import { AreaService } from './area.service';
import { GameService } from './game.service';
import { ManaShaping } from './mana-shaping';
import { PotionCards } from './potion-cards';
import { SpellBook } from './spell-book';
import { Switch } from './switch';
import { UpgradeCards } from './upgrade-cards';
import { MagicArea, ViewState } from './view-state';
import { VoidCall } from './void-call';

/** The Magic tab: upgrades that make mana, things to turn into mana, potions, spells, shaping and the void. */
@Component({
  imports: [ActionCards, ManaShaping, PotionCards, SpellBook, Switch, UpgradeCards, VoidCall],
  selector: 'app-magic',
  template: `
    <app-switch
      areas
      label="Make mana, upgrades, potions, spells, mana shaping or the void"
      [options]="areas()"
      [(value)]="view.magicArea"
    />
    @if (view.magicArea() === 'upgrades') {
      <app-upgrade-cards [upgrades]="game.upgrades" />
    } @else if (view.magicArea() === 'potions') {
      @defer (on immediate) {
        <app-potion-cards />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.magicArea() === 'spells') {
      <!-- The browser fetches the spellbook the first time that the player opens it. -->
      @defer (on immediate) {
        <app-spell-book />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.magicArea() === 'shaping') {
      @defer (on immediate) {
        <app-mana-shaping />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.magicArea() === 'void') {
      @defer (on immediate) {
        <app-void-call />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else {
      <app-action-cards [actions]="game.actions" />
    }
  `,
})
export class Magic {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  private readonly later = inject(AreaService);
  protected readonly areas = computed(() =>
    this.later.shown<MagicArea>(
      [
        { id: 'actions', name: 'Make mana' },
        { id: 'upgrades', name: 'Upgrades' },
        { id: 'potions', name: 'Potions' },
        { id: 'spells', name: 'Spells' },
        { id: 'shaping', name: 'Mana shaping' },
        { id: 'void', name: 'The void' },
      ],
      this.view.magicArea(),
    ),
  );
}
