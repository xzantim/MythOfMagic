import { Component, computed, inject } from '@angular/core';
import { GameService } from './game.service';
import { StoreCards } from './store-cards';
import { Switch } from './switch';
import { UpgradeCards } from './upgrade-cards';
import { ValleyView } from './valley-view';
import { BuildingArea, ViewState } from './view-state';

/** The Buildings tab. It shows one line of buildings at a time, or the stores. */
@Component({
  imports: [StoreCards, Switch, UpgradeCards, ValleyView],
  selector: 'app-buildings',
  styles: `
    /* It keeps its height while the picture loads, so that the cards don't jump. */
    .valley {
      max-width: 76rem;
      min-height: 6.25rem;
      margin-bottom: 0.75rem;
      box-sizing: border-box;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--well);
      overflow: hidden;
    }
  `,
  template: `
    <app-switch areas label="Kind of building" [options]="areas" [(value)]="view.buildingLine" />
    <div class="valley">
      @defer (on immediate) {
        <app-valley-view />
      }
    </div>
    @if (view.buildingLine() === 'stores') {
      <app-store-cards />
    } @else {
      <app-upgrade-cards [upgrades]="tiers()" />
    }
  `,
})
export class Buildings {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  // The three dots copy the lines of buildings into a new list, with the stores after them.
  protected readonly areas: { id: BuildingArea; name: string }[] = [
    ...this.game.buildingLines,
    { id: 'stores', name: 'Stores' },
  ];
  protected readonly tiers = computed(
    () => this.game.buildingLines.find(({ id }) => id === this.view.buildingLine())?.tiers ?? [],
  );
}
