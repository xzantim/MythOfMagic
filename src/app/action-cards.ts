import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { Action, RESOURCE_NAMES, ResourceId } from './game.data';
import { GameService } from './game.service';
import { JumpDown } from './jump-down';
import { Stock } from './stock';
import { Switch } from './switch';
import { Batch, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** A card for each action in a list. The Magic tab uses it. */
@Component({
  imports: [AmountPipe, Cost, JumpDown, PictureComponent, Stock, Switch],
  selector: 'app-action-cards',
  template: `
    <app-switch label="How many at once" [options]="batches" [(value)]="view.batch" />
    @for (group of groups(); track group.name) {
      <h2>{{ group.name }}</h2>
      <p class="hint">{{ group.hint }}</p>
      @let newest = group.actions.at(-1);
      <app-jump-down [to]="newest?.id" [name]="newest?.name" [count]="group.actions.length" />
      <div class="cards">
        @for (action of group.actions; track action.id) {
          @let plan = game.planAction(action, times());
          <button
            type="button"
            class="card"
            [attr.data-tour]="action.id"
            [disabled]="!game.canAfford(action.cost) || game.isFull(action.produces)"
            (click)="game.do(action, times())"
          >
            <span class="card-top">
              <app-picture class="well" [of]="used(action)" />
              <span class="card-name">{{ action.name }}</span>
            </span>
            <span class="gives">
              <span class="caption">You get</span>
              <span>
                +{{ plan.output | amount }} {{ names[action.produces] }}
                <app-stock [of]="action.produces" />
              </span>
            </span>
            @if (game.isFull(action.produces)) {
              <span class="risky"
                >Your {{ names[action.produces].toLowerCase() }} store is full</span
              >
            }
            <app-cost [cost]="plan.cost" />
          </button>
        }
      </div>
    }
  `,
})
export class ActionCards {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly names = RESOURCE_NAMES;
  protected readonly batches: { id: Batch; name: string }[] = [
    { id: '1', name: '×1' },
    { id: '10', name: '×10' },
    { id: 'max', name: 'Max' },
  ];
  readonly actions = input.required<Action[]>();

  /** The herb or essence that an action uses up. An action's cost is always one thing. */
  protected used(action: Action): ResourceId {
    return Object.keys(action.cost)[0] as ResourceId;
  }

  /** The service stops when the resources run out or the store is full, so Max can ask for any number. */
  protected readonly times = computed(() =>
    this.view.batch() === 'max' ? Infinity : Number(this.view.batch()),
  );
  /** Leaves out actions for materials that the player can't gather yet. */
  protected readonly unlocked = computed(() =>
    this.actions().filter((action) => this.game.isMet(action.raw)),
  );
  /** Plants to eat, and then essence. In each group the lowest tier comes first. */
  protected readonly groups = computed(() => {
    const unlocked = this.unlocked();
    return [
      {
        name: 'Consume plants',
        hint: 'Eat the plants you’ve foraged. This is the quickest way to get mana.',
        actions: unlocked.filter(({ id }) => id.startsWith('consume.')),
      },
      {
        name: 'Channel essence',
        hint: 'Essence gives far more mana than the plants it came from. You make it under Processing on the Crafting tab.',
        actions: unlocked.filter(({ id }) => id.startsWith('channel.')),
      },
    ];
  });
}
