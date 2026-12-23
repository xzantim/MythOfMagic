import { PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActionCards } from './action-cards';
import { Cost } from './cost';
import { BONUS_NAMES, ItemId } from './game.data';
import { GameService } from './game.service';

/** The Crafting area: refine materials, then make, improve and enchant items. */
@Component({
  imports: [ActionCards, Cost, PercentPipe],
  selector: 'app-crafting',
  templateUrl: './crafting.html',
})
export class Crafting {
  protected readonly game = inject(GameService);
  protected readonly bonusNames = BONUS_NAMES;

  protected readonly unmade = computed(() =>
    this.game.items.filter((item) => !this.game.isCrafted(item)),
  );
  protected readonly made = computed(() =>
    this.game.items.filter((item) => this.game.isCrafted(item)),
  );

  private readonly chosenId = signal<ItemId | null>(null);
  /** The item to enchant: the one the player chose, or else the first one they made. */
  protected readonly chosen = computed(
    () => this.made().find((item) => item.id === this.chosenId()) ?? this.made().at(0),
  );

  protected choose(id: string): void {
    this.chosenId.set(id as ItemId);
  }
}
