import { PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Crafting } from './crafting';
import { FamiliarList } from './familiar-list';
import { FamiliarService } from './familiar.service';
import { BONUS_NAMES, Item, SlotId } from './game.data';
import { GameService } from './game.service';
import { WayfaringService } from './wayfaring.service';
import { Switch } from './switch';
import { EquipmentArea, ViewState } from './view-state';

/** The Equipment tab. It has three areas: what the player wears, the Crafting bench and the familiars. */
@Component({
  imports: [Crafting, FamiliarList, PercentPipe, Switch],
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

  protected craftedFor(slot: SlotId): Item[] {
    return this.game.usefulItems().filter((item) => item.slot === slot);
  }

  protected equippedIn(slot: SlotId): Item | undefined {
    return this.game.items.find((item) => item.id === this.game.equipped()[slot]);
  }
}
