import { Component, computed, inject, input, signal } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { RESOURCE_NAMES, ResourceId } from './game.data';
import { GameService } from './game.service';
import { PerkService } from './perk.service';
import { PictureComponent } from './picture';
import { StorageService } from './storage.service';
import { TimePipe } from './time.pipe';

/** Swaps part of a store that's nearly full, with the perk A fair swap. Shows nothing without it. */
@Component({
  imports: [AmountPipe, PictureComponent, TimePipe],
  selector: 'app-fair-swap',
  styles: `
    label {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      align-items: center;
      margin-bottom: 0.5rem;
    }
    select {
      max-width: 100%;
    }
    p {
      margin: 0 0 0.5rem;
    }
  `,
  template: `
    @if (perks.has('fairSwap') && (!of() || game.swapsOf(of()!).length > 0)) {
      @if (!of()) {
        <h2>A fair swap</h2>
      }
      @if (!storage.isSwapReady()) {
        <p class="hint">You can swap again in {{ storage.swapSeconds() | time }}.</p>
      } @else if (from(); as from) {
        @if (!of()) {
          <label>
            Swap some of your
            <select #select [value]="from" (change)="picked.set($any(select.value))">
              @for (id of full(); track id) {
                <option [value]="id" [selected]="id === from">{{ names[id] }}</option>
              }
            </select>
          </label>
        } @else {
          <p>Or swap some for something else:</p>
        }
        <div class="cards">
          @for (id of game.swapsOf(from); track id) {
            @let offer = game.swapOffer(from, id);
            <button
              type="button"
              class="card"
              [disabled]="offer.get < 1"
              (click)="game.swap(from, id)"
            >
              <span class="card-top">
                <app-picture class="well" [of]="id" />
                <span class="card-name">{{ names[id] }}</span>
              </span>
              @if (offer.get < 1) {
                <span>No room for more</span>
              } @else {
                <span class="bonus">{{ offer.get | amount }} for {{ offer.give | amount }}</span>
              }
            </button>
          }
        </div>
      } @else if (!of()) {
        <p class="hint">
          Once an hour, you can swap half of something for a third as much of something else of the
          same kind and tier. Nothing of yours is three quarters full at the moment.
        </p>
      }
    }
  `,
})
export class FairSwap {
  protected readonly game = inject(GameService);
  protected readonly perks = inject(PerkService);
  protected readonly storage = inject(StorageService);
  /** What to swap, or nothing to let the player pick from everything that's nearly full. */
  readonly of = input<ResourceId>();
  protected readonly names = RESOURCE_NAMES;
  protected readonly picked = signal<ResourceId | null>(null);
  /** The newest tiers first. */
  protected readonly full = computed(() =>
    this.perks.has('fairSwap')
      ? this.game.resources
          .filter(({ id }) => this.game.canSwap(id))
          .sort((a, b) => (b.tier ?? 0) - (a.tier ?? 0))
          .map(({ id }) => id)
      : [],
  );
  protected readonly from = computed(() => {
    const of = this.of();
    if (of) return this.game.canSwap(of) ? of : null;
    const picked = this.picked();
    return picked && this.full().includes(picked) ? picked : (this.full().at(0) ?? null);
  });
}
