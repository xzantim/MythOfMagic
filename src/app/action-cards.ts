import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { Action, RESOURCE_NAMES, ResourceId } from './game.data';
import { GameService } from './game.service';
import { OlderTiers, newestFirst } from './older-tiers';
import { Switch } from './switch';
import { Batch, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** How many actions show before the older ones are folded away. */
const ACTIONS_SHOWN = 6;

/** A card for each action in a list. The Magic tab uses it. */
@Component({
  imports: [AmountPipe, Cost, OlderTiers, PictureComponent, Switch],
  selector: 'app-action-cards',
  template: `
    <app-switch label="How many at once" [options]="batches" [(value)]="view.batch" />
    <div class="cards">
      @for (action of shown(); track action.id) {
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
            <span>+{{ plan.output | amount }} {{ names[action.produces] }}</span>
          </span>
          @if (game.isFull(action.produces)) {
            <span class="risky">Your {{ names[action.produces].toLowerCase() }} store is full</span>
          }
          <app-cost [cost]="plan.cost" />
        </button>
      }
    </div>
    <app-older-tiers [count]="unlocked().length - ACTIONS_SHOWN" />
  `,
})
export class ActionCards {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly ACTIONS_SHOWN = ACTIONS_SHOWN;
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
  /** The newest first, because those give the most. */
  protected readonly shown = computed(() =>
    newestFirst(this.unlocked(), ACTIONS_SHOWN, this.view.showOlder()),
  );
}
