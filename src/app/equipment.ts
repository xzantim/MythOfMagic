import { PercentPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Crafting } from './crafting';
import { BONUS_NAMES, Item, SlotId } from './game.data';
import { GameService } from './game.service';
import { Switch } from './switch';
import { EquipmentArea, ViewState } from './view-state';

/** The Equipment tab. It has two areas: what the player wears, and the Crafting bench. */
@Component({
  imports: [Crafting, PercentPipe, Switch],
  selector: 'app-equipment',
  templateUrl: './equipment.html',
})
export class Equipment {
  protected readonly game = inject(GameService);
  protected readonly bonusNames = BONUS_NAMES;
  protected readonly view = inject(ViewState);
  protected readonly areas: { id: EquipmentArea; name: string }[] = [
    { id: 'equipment', name: 'Equipment' },
    { id: 'crafting', name: 'Crafting' },
  ];

  protected craftedFor(slot: SlotId): Item[] {
    return this.game.usefulItems().filter((item) => item.slot === slot);
  }

  protected equippedIn(slot: SlotId): Item | undefined {
    return this.game.items.find((item) => item.id === this.game.equipped()[slot]);
  }
}
