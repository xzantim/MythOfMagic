import { Component, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { GameService } from './game.service';
import { UNLOCKS } from './index.data';
import { PrestigeService } from './prestige.service';

/** The Index: the unlocks that the player buys with folios, where deeds earn more. */
@Component({
  imports: [AmountPipe],
  selector: 'app-folio-index',
  template: `
    <h2>The Index: {{ prestige.folios() | amount }} folios</h2>
    @if (prestige.rewrites() === 0) {
      <p class="hint">Rewrite the myth to earn your first folios.</p>
    } @else {
      <p class="hint">
        Everything here lasts for ever, and works from the moment you buy it. Each telling is worth
        words, from the skill XP you earn in it. It keeps up to {{ prestige.foliosKept() }} of them
        as folios. The rest become footnotes, for the studies. Some deeds give folios too.
      </p>
      <div class="cards">
        @for (unlock of unlocks; track unlock.id) {
          @let cost = prestige.unlockCost(unlock);
          <button
            type="button"
            class="card"
            [class.active]="cost === null"
            [disabled]="!prestige.canUnlock(unlock)"
            (click)="game.unlock(unlock)"
          >
            <span class="card-name">
              {{ unlock.name }} ({{ prestige.unlocks()[unlock.id] }}/{{ unlock.costs.length }})
            </span>
            <span>{{ unlock.description }}</span>
            <span>{{ cost === null ? 'Finished' : cost + ' folios' }}</span>
          </button>
        }
      </div>
    }
  `,
})
export class FolioIndex {
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly unlocks = UNLOCKS;
}
