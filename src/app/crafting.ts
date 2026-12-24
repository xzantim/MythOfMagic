import { PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Cost } from './cost';
import { BONUS_NAMES, Item, ItemId, TIERS, wordCost } from './game.data';
import { GameService } from './game.service';
import { PerkService } from './perk.service';
import { Switch } from './switch';
import { CraftingArea, LevelAmount, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** The Crafting area: make, improve and enchant items, and write words on them. */
@Component({
  imports: [Cost, PercentPipe, PictureComponent, Switch],
  selector: 'app-crafting',
  templateUrl: './crafting.html',
})
export class Crafting {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly perks = inject(PerkService);
  protected readonly bonusNames = BONUS_NAMES;
  protected readonly areas: { id: CraftingArea; name: string }[] = [
    { id: 'make', name: 'Make' },
    { id: 'improve', name: 'Improve' },
    { id: 'enchant', name: 'Enchant' },
    { id: 'write', name: 'Write' },
  ];

  protected readonly levelAmounts: { id: LevelAmount; name: string }[] = [
    { id: '1', name: '×1' },
    { id: 'max', name: 'Max' },
  ];
  /** The service stops at the last level that the player can pay for, so Max can ask for any number. */
  protected readonly wantedLevels = computed(() =>
    this.view.levelAmount() === 'max' ? Infinity : 1,
  );

  private readonly chosenId = signal<ItemId | null>(null);
  /** The item to enchant: the one the player chose, or else their first item. */
  protected readonly chosen = computed(
    () =>
      this.game.usefulItems().find((item) => item.id === this.chosenId()) ??
      this.game.usefulItems().at(0),
  );

  /** Rings are too small to write on. */
  protected readonly writable = computed(() =>
    this.game.usefulItems().filter(({ slot }) => slot !== 'finger'),
  );
  /** The item to write on. The Enchant area can have a ring chosen, and then this is another one. */
  protected readonly page = computed(
    () => this.writable().find(({ id }) => id === this.chosenId()) ?? this.writable().at(0),
  );
  protected readonly wordCost = wordCost;
  protected readonly tiers = TIERS.length;

  /** Whether the item's word does nothing, because another item has the same one. */
  protected isWasted(item: Item): boolean {
    return (
      this.game.isEquipped(item) &&
      !!this.game.wordOn(item) &&
      !this.game.workingWords().some((each) => each.item === item)
    );
  }

  protected readonly canMakeAny = computed(() =>
    this.game.nextItems().some((item) => this.game.canAfford(this.game.craftCost(item))),
  );

  protected choose(id: string): void {
    this.chosenId.set(id as ItemId);
  }
}
