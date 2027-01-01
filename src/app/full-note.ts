import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { FairSwap } from './fair-swap';
import { RESOURCE_NAMES, ResourceId } from './game.data';
import { GameService } from './game.service';
import { PerkService } from './perk.service';
import { STORES, storeOf } from './storage.data';

/** What the player can do about something that there's no more room for. */
@Component({
  imports: [AmountPipe, Cost, FairSwap],
  selector: 'app-full-note',
  styles: `
    .note {
      display: grid;
      gap: 0.5rem;
    }
    p {
      margin: 0;
    }
    .ways {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    button {
      display: grid;
      gap: 0.125rem;
      justify-items: start;
      text-align: start;
    }
  `,
  template: `
    <div class="note">
      <p class="risky">
        ⏸ <ng-content>{{ text() }}</ng-content>
      </p>
      @if (waiting()) {
        <p>
          {{ waiting() | amount }} more {{ name() }} from the void: waiting at the step, until
          there’s room.
        </p>
      }
      <div class="ways">
        @if (game.valleyWorkFor(of()); as work) {
          <button type="button" [disabled]="gift() < 1" (click)="game.sendToValley(of())">
            Send half{{ waiting() ? ' and what’s waiting' : '' }} to the valley
            <small>{{ gift() | amount }} {{ name() }}, for the {{ work.name }}</small>
          </button>
        }
        <button
          type="button"
          [disabled]="!game.canAfford(game.storeCost(store()))"
          (click)="game.expand(store())"
        >
          Bigger {{ store().name.toLowerCase() }}
          <app-cost [cost]="game.storeCost(store())" />
        </button>
      </div>
      <!-- Only for some players, so it isn't in the first download. -->
      @defer (when perks.has('fairSwap')) {
        <app-fair-swap [of]="of()" />
      }
    </div>
  `,
})
export class FullNote {
  protected readonly game = inject(GameService);
  protected readonly perks = inject(PerkService);
  /** What is full. */
  readonly of = input.required<ResourceId>();
  protected readonly name = computed(() => RESOURCE_NAMES[this.of()].toLowerCase());
  protected readonly gift = computed(() => this.game.valleyGift(this.of()));
  protected readonly waiting = computed(() => this.game.waitingAtStep(this.of()));
  protected readonly store = computed(() => {
    const resource = this.game.resources.find(({ id }) => id === this.of())!;
    return STORES.find(({ id }) => id === storeOf(resource))!;
  });
  protected readonly text = computed(
    () =>
      `You have no room for more ${this.name()}. Your task waits, and you get no XP until there’s room.`,
  );
}
