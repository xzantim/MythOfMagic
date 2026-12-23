import { PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Cost } from './cost';
import { BONUS_NAMES, ItemId } from './game.data';
import { GameService } from './game.service';
import { Switch } from './switch';
import { CraftingArea, LevelAmount, ViewState } from './view-state';

/** The Crafting area: make, improve and enchant items. */
@Component({
  imports: [Cost, PercentPipe, Switch],
  selector: 'app-crafting',
  templateUrl: './crafting.html',
})
export class Crafting {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly bonusNames = BONUS_NAMES;
  protected readonly areas: { id: CraftingArea; name: string }[] = [
    { id: 'make', name: 'Make' },
    { id: 'improve', name: 'Improve' },
    { id: 'enchant', name: 'Enchant' },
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

  protected choose(id: string): void {
    this.chosenId.set(id as ItemId);
  }
}
