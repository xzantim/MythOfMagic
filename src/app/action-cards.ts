import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { Action, RESOURCE_NAMES, ResourceId } from './game.data';
import { GameService } from './game.service';
import { OlderButton, foldOlder } from './older-button';
import { Stock } from './stock';
import { Switch } from './switch';
import { Batch, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** A card for each action in a list. The Magic tab uses it. */
@Component({
  imports: [AmountPipe, Cost, OlderButton, PictureComponent, Stock, Switch],
  selector: 'app-action-cards',
  template: `
    <app-switch label="How many at once" [options]="batches" [(value)]="view.batch" />
    @for (group of groups(); track group.name) {
      <h2>{{ group.name }}</h2>
      <p class="hint">{{ group.hint }}</p>
      <app-older-button [count]="group.older.length" [ready]="readyIn(group.older)" />
      <div class="cards">
        @for (action of group.shown; track action.id) {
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
  /**
   * The actions for plants that the player can forage, and for whatever they got in another way,
   * such as from a dig or the garden. A card stays until the player leaves this screen, even if they
   * use up the last plant, so that the other cards don't move under their finger. That's why this is
   * a linkedSignal: it works like computed(), but it also knows its previous answer.
   */
  protected readonly unlocked = linkedSignal<Action[], Action[]>({
    source: () =>
      this.actions().filter(
        (action) => this.game.isMet(action.raw) || this.game.isShown({ id: this.used(action) }),
      ),
    computation: (now, previous) =>
      this.actions().filter((action) => now.includes(action) || previous?.value.includes(action)),
    // The amounts change all the time, but this list seldom does. Then the page can stay as it is.
    equal: (a, b) => a.length === b.length && a.every((action, index) => action === b[index]),
  });
  protected readyIn(actions: Action[]): number {
    return actions.filter(({ cost }) => this.game.canAfford(cost)).length;
  }

  /** Plants to eat, and then essence. In each group the lowest tier comes first. */
  protected readonly groups = computed(() => {
    const unlocked = this.unlocked();
    const fold = (kind: string) =>
      foldOlder(
        unlocked.filter(({ id }) => id.startsWith(kind)),
        this.view.seesOlder(),
      );
    return [
      {
        name: 'Consume plants',
        hint: 'Eat your plants. This is the quickest way to get mana.',
        ...fold('consume.'),
      },
      {
        name: 'Channel essence',
        hint: 'Essence gives far more mana than the plants it came from. You make it under Processing on the Crafting tab.',
        ...fold('channel.'),
      },
    ];
  });
}
