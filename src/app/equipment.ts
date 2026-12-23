import { PercentPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Cost } from './cost';
import { BONUS_NAMES, Item, SlotId } from './game.data';
import { GameService } from './game.service';

/** The Equipment tab: what is in each slot, and the items that can go there. */
@Component({
  imports: [Cost, PercentPipe],
  selector: 'app-equipment',
  templateUrl: './equipment.html',
})
export class Equipment {
  protected readonly game = inject(GameService);
  protected readonly bonusNames = BONUS_NAMES;

  protected itemsFor(slot: SlotId): Item[] {
    return this.game.items.filter((item) => item.slot === slot);
  }

  protected equippedIn(slot: SlotId): Item | undefined {
    return this.game.items.find((item) => item.id === this.game.equipped()[slot]);
  }

  /** The first click makes the item. After that, clicks put it on and take it off. */
  protected use(item: Item): void {
    if (this.game.isCrafted(item)) this.game.toggleEquipped(item);
    else this.game.craft(item);
  }
}
