import { PercentPipe } from '@angular/common';
import { Component, inject, model } from '@angular/core';
import { Crafting } from './crafting';
import { BONUS_NAMES, Item, SlotId } from './game.data';
import { GameService } from './game.service';

export type EquipmentArea = 'Equipment' | 'Crafting';

/** The Equipment tab. It has two areas: what the player wears, and the Crafting bench. */
@Component({
  imports: [Crafting, PercentPipe],
  selector: 'app-equipment',
  templateUrl: './equipment.html',
})
export class Equipment {
  protected readonly game = inject(GameService);
  protected readonly bonusNames = BONUS_NAMES;
  protected readonly areas: EquipmentArea[] = ['Equipment', 'Crafting'];

  /** A model is an input that can also be changed here. The parent uses [(area)] to share it. */
  readonly area = model.required<EquipmentArea>();

  protected craftedFor(slot: SlotId): Item[] {
    return this.game.items.filter((item) => item.slot === slot && this.game.isCrafted(item));
  }

  protected equippedIn(slot: SlotId): Item | undefined {
    return this.game.items.find((item) => item.id === this.game.equipped()[slot]);
  }
}
