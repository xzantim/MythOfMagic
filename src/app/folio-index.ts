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
      <p class="hint">Folios buy permanent upgrades, which work straight away.</p>
      <p class="hint">
        The skill XP you earn in a telling is worth words. The first
        {{ prestige.foliosKept() }} become folios, and the rest are footnotes for your studies. Some
        deeds give folios too.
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
            <span>{{ cost === null ? 'Complete' : cost + ' folios' }}</span>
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
