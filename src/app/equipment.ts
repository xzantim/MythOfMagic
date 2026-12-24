import { PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Crafting } from './crafting';
import { FamiliarList } from './familiar-list';
import { FamiliarService } from './familiar.service';
import { BONUS_NAMES, Item, RING_FINGERS } from './game.data';
import { GameService } from './game.service';
import { WayfaringService } from './wayfaring.service';
import { Switch } from './switch';
import { EquipmentArea, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** Some items under one heading, or a hint if there are none. */
interface ItemGroup {
  title: string;
  items: Item[];
  hint: string;
}

/** The Equipment tab. It has three areas: what the player wears, the Crafting bench and the familiars. */
@Component({
  imports: [Crafting, FamiliarList, PercentPipe, PictureComponent, Switch],
  selector: 'app-equipment',
  templateUrl: './equipment.html',
})
export class Equipment {
  protected readonly game = inject(GameService);
  protected readonly bonusNames = BONUS_NAMES;
  protected readonly view = inject(ViewState);
  private readonly familiars = inject(FamiliarService);
  private readonly wayfaring = inject(WayfaringService);
  /** A dot marks the familiars when there is a new one, or one waits at the door. */
  protected readonly areas = computed<{ id: EquipmentArea; name: string }[]>(() => [
    { id: 'equipment', name: 'Equipment' },
    { id: 'crafting', name: 'Crafting' },
    { id: 'familiars', name: this.hasNews() ? 'Familiars •' : 'Familiars' },
  ]);

  private hasNews(): boolean {
    return this.familiars.hasNew() || this.wayfaring.waiting().length > 0;
  }

  /** One group for each slot, and then the rings: the ones on the player's fingers, and the rest. */
  protected readonly groups = computed<ItemGroup[]>(() => {
    const useful = this.game.usefulItems();
    const slots = this.game.slots.map((slot) => {
      const items = useful.filter((item) => item.slot === slot.id);
      const equipped = items.find((item) => this.game.isEquipped(item));
      const worn = equipped ? this.game.itemName(equipped) : 'empty';
      return {
        title: `${slot.name}: ${worn}`,
        items,
        hint: 'Nothing for this slot yet. You can make something under Crafting.',
      };
    });
    const worn = this.game.wornRings();
    // The newest first, because the player is most likely to want those.
    const spare = this.game.items
      .filter((item) => item.slot === 'finger' && this.game.isCrafted(item))
      .filter((item) => !this.game.isEquipped(item))
      .sort((a, b) => b.tier - a.tier);
    const rings = {
      title: `Rings: ${worn.length} of ${RING_FINGERS}`,
      items: worn,
      hint:
        spare.length > 0
          ? 'Your fingers are bare.'
          : 'No rings yet. You can make some under Crafting.',
    };
    const box = { title: 'Rings in the box', items: spare, hint: '' };
    return [...slots, rings, ...(spare.length > 0 ? [box] : [])];
  });

  /** A ring can't go on while every finger has one. */
  protected isStuck(item: Item): boolean {
    return item.slot === 'finger' && !this.game.isEquipped(item) && !this.game.hasRoomFor(item);
  }

  protected wearText(item: Item): string {
    if (this.isStuck(item)) return 'Take a ring off first';
    return this.game.isEquipped(item) ? 'Tap to take off' : 'Tap to equip';
  }
}
