import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Cost } from './cost';
import { Action, RESOURCE_NAMES, listAmounts } from './game.data';
import { GameService } from './game.service';

/** A card for each action in one area. The Magic tab and Crafting both use it. */
@Component({
  imports: [Cost, DecimalPipe],
  selector: 'app-action-cards',
  template: `
    <div class="cards">
      @for (action of actions(); track action.id) {
        <button
          type="button"
          class="card"
          [disabled]="!game.canAfford(action.cost)"
          (click)="game.do(action)"
        >
          <span class="card-name">{{ action.name }}</span>
          <span
            >+{{ game.actionOutput(action) | number: '1.0-1' }} {{ names[action.produces] }}</span
          >
          <app-cost [cost]="action.cost" />
        </button>
      }
    </div>
  `,
})
export class ActionCards {
  protected readonly game = inject(GameService);
  protected readonly names = RESOURCE_NAMES;
  readonly area = input.required<Action['area']>();

  /** Leaves out actions that need a resource the player hasn't met yet. */
  protected readonly actions = computed(() => {
    const hidden = this.game.resources.filter((resource) => !this.game.isRevealed(resource));
    return this.game.actions.filter(
      (action) =>
        action.area === this.area() &&
        !listAmounts(action.cost).some(({ id }) => hidden.some((resource) => resource.id === id)),
    );
  });
}
