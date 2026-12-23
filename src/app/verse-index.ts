import { Component, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { GameService } from './game.service';
import { UNLOCKS } from './index.data';
import { PrestigeService } from './prestige.service';

/** The Index: the unlocks that the player buys with verses. */
@Component({
  imports: [AmountPipe],
  selector: 'app-verse-index',
  template: `
    <h2>The Index: {{ prestige.verses() | amount }} verses</h2>
    @if (prestige.rewrites() === 0) {
      <p class="hint">Rewrite the myth to earn your first verses.</p>
    } @else {
      <p class="hint">
        Everything here lasts for ever, and works from the moment you buy it. Each telling is worth
        words, from the skill XP you earn in it. It keeps up to {{ prestige.versesKept() }} of them
        as verses. The rest become echoes, which wait for the refrains. You have
        {{ prestige.echoesEarned() | amount }} of them.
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
            <span>{{ cost === null ? 'Finished' : cost + ' verses' }}</span>
          </button>
        }
      </div>
    }
  `,
})
export class VerseIndex {
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly unlocks = UNLOCKS;
}
