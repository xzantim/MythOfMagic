import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { FairSwap } from './fair-swap';
import { GameService } from './game.service';
import { STORES, WARD_SECONDS } from './storage.data';
import { StorageService } from './storage.service';
import { TimePipe } from './time.pipe';
import { PictureComponent } from './picture';

/** The Stores area of the Buildings tab: a card for each store, and the ward. */
@Component({
  imports: [AmountPipe, Cost, FairSwap, PictureComponent, TimePipe],
  selector: 'app-store-cards',
  template: `
    <p class="hint">
      When a store is full, tasks that make something for it wait. They use nothing and teach you
      nothing until there’s room. Use some up, make the store bigger, or send some to the valley.
      What your gardens, camps and mines can’t store goes there by itself. Anything else that you
      find or are given is lost when it doesn’t fit.
    </p>
    <div class="cards">
      @for (store of stores; track store.id) {
        @let cost = game.storeCost(store);
        <button
          type="button"
          class="card"
          [disabled]="!game.canAfford(cost)"
          (click)="game.expand(store)"
        >
          <span class="card-top">
            <app-picture class="well" [of]="store.id" />
            <span class="card-name">{{ store.name }} ({{ storage.levels()[store.id] }})</span>
          </span>
          <span>Holds {{ floor(game.space(store)) | amount }} {{ store.holds }}</span>
          <span class="gives">
            <span class="caption">You get</span>
            <span>Room for {{ floor(game.space(store, game.storeStep())) | amount }}</span>
          </span>
          <app-cost [cost]="cost" />
        </button>
      }
    </div>

    <app-fair-swap />

    <h2>Ward</h2>
    <p class="hint">
      @if (storage.wardSeconds() > 0) {
        Your stores hold twice as much for another {{ storage.wardSeconds() | time }}.
      } @else {
        A ward is handy before a long time away.
      }
      What you have when it ends is still yours, even if it’s more than fits.
    </p>
    <div class="cards">
      <button
        type="button"
        class="card"
        [class.active]="storage.wardSeconds() > 0"
        [disabled]="!storage.canWard() || !game.canAfford(game.wardCost())"
        (click)="game.wardStores()"
      >
        <span class="card-top">
          <app-picture class="well" [of]="'storage'" />
          <span class="card-name">Ward the stores</span>
        </span>
        <span class="gives">
          <span class="caption">You get</span>
          <span>Everything holds twice as much for {{ hours }} hours</span>
        </span>
        @if (storage.canWard()) {
          <app-cost [cost]="game.wardCost()" />
        } @else {
          <span>A ward can’t last more than a day</span>
        }
      </button>
    </div>
    <h2>More space</h2>
    <p class="hint">{{ others() }}</p>
  `,
})
export class StoreCards {
  protected readonly game = inject(GameService);
  protected readonly storage = inject(StorageService);
  protected readonly stores = STORES;
  protected readonly hours = WARD_SECONDS / 3_600;
  protected readonly floor = Math.floor;

  /** The other ways to fit more in, and what they add up to now. */
  protected readonly others = computed(() => {
    const percent = Math.round((this.game.spaceBonus() - 1) * 100);
    return (
      `Storekeeping research, the Holding enchantment and the Full shelves perk make every store ` +
      `hold more. Together they come to ${percent < 0 ? '−' : '+'}${Math.abs(percent)}% at the moment. Mastery adds 2% a level for that material ` +
      `and what you make from it.`
    );
  });
}
