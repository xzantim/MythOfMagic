import { PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { AreaService } from './area.service';
import { EggService } from './egg.service';
import { FamiliarList } from './familiar-list';
import { FamiliarService } from './familiar.service';
import { BONUS_NAMES, Item, RING_FINGERS } from './game.data';
import { GameService } from './game.service';
import { ItemQuality } from './item-quality';
import { OutfitList } from './outfit-list';
import { OutfitService } from './outfit.service';
import { QuietPlaceComponent } from './quiet-place';
import { Switch } from './switch';
import { EquipmentArea, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** How many items the player has made before they see the outfits. */
const ITEMS_FOR_OUTFITS = 4;

/** For sorting: the lowest tier first. */
const byTier = (a: Item, b: Item): number => a.tier - b.tier;

/** Some items under one heading, or a hint if there are none. */
interface ItemGroup {
  title: string;
  items: Item[];
  hint: string;
  /** Where the button goes that takes the player to the Crafting tab, if there's nothing here. */
  make?: { slot: Item['slot']; label: string };
}

/**
 * The Equipment tab. It has three areas: what the player wears, the outfits and the familiars. They
 * make it all on the Crafting tab.
 */
@Component({
  imports: [
    FamiliarList,
    ItemQuality,
    OutfitList,
    PercentPipe,
    PictureComponent,
    QuietPlaceComponent,
    Switch,
  ],
  selector: 'app-equipment',
  templateUrl: './equipment.html',
})
export class Equipment {
  protected readonly game = inject(GameService);
  protected readonly bonusNames = BONUS_NAMES;
  protected readonly view = inject(ViewState);
  private readonly familiars = inject(FamiliarService);
  private readonly outfits = inject(OutfitService);
  private readonly eggs = inject(EggService);
  private readonly later = inject(AreaService);
  /** With only a few items there is nothing to choose between yet. */
  protected readonly hasOutfits = computed(
    () => this.game.crafted().length >= ITEMS_FOR_OUTFITS || this.outfits.outfits().length > 0,
  );
  /** A dot marks the familiars when there is a new one, or an egg to open. */
  protected readonly areas = computed(() =>
    this.later.shown<EquipmentArea>(
      [
        { id: 'wearing', name: 'Wearing' },
        ...(this.hasOutfits() ? [{ id: 'outfits' as const, name: 'Outfits' }] : []),
        {
          id: 'familiars',
          name: this.familiars.hasNew() || this.eggs.ready() > 0 ? 'Familiars •' : 'Familiars',
        },
      ],
      this.view.equipmentArea(),
    ),
  );

  /** One group for each slot, and then the rings: the ones on the player's fingers, and the rest. */
  protected readonly groups = computed<ItemGroup[]>(() => {
    const useful = this.game.usefulItems();
    const slots = this.game.slots.map((slot) => {
      const items = useful.filter((item) => item.slot === slot.id).sort(byTier);
      const equipped = items.find((item) => this.game.isEquipped(item));
      const worn = equipped ? this.game.itemName(equipped) : 'empty';
      return {
        title: `${slot.name}: ${worn}`,
        items,
        hint: 'Nothing for this slot yet.',
        make: { slot: slot.id, label: 'Make something for this slot' },
      };
    });
    const worn = [...this.game.wornRings()].sort(byTier);
    const spare = this.game.items
      .filter((item) => item.slot === 'finger' && this.game.isCrafted(item))
      .filter((item) => !this.game.isEquipped(item))
      .sort(byTier);
    const rings = {
      title: `Rings: ${worn.length} of ${RING_FINGERS}`,
      items: worn,
      hint: spare.length > 0 ? 'Your fingers are bare.' : 'No rings yet.',
      make: spare.length > 0 ? undefined : { slot: 'finger', label: 'Make a ring' },
    };
    const box = { title: 'Rings in the box', items: spare, hint: '' };
    return [...slots, rings, ...(spare.length > 0 ? [box] : [])];
  });

  /** Before the first item, a picture of the empty pegs shows what this tab is for. */
  protected readonly hasNothing = computed(() => !this.groups().some(({ items }) => items.length));

  /** A ring can't go on while every finger has one. */
  protected isStuck(item: Item): boolean {
    return item.slot === 'finger' && !this.game.isEquipped(item) && !this.game.hasRoomFor(item);
  }

  /** Goes to what the player can make for a slot. */
  protected openBench(slot: Item['slot']): void {
    this.view.makeFor.set(slot);
    this.view.craftingArea.set('equipment');
    this.view.benchArea.set('make');
    this.view.activeTab.set('Crafting');
  }

  protected wearText(item: Item): string {
    if (this.isStuck(item)) return 'Take a ring off first';
    return this.game.isEquipped(item) ? 'Tap to take off' : 'Tap to equip';
  }
}
