import { Component, inject } from '@angular/core';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';

/** Halfway through a telling on a path, the player chooses one of its two turns here. */
@Component({
  selector: 'app-path-turn',
  template: `
    @if (prestige.currentPath(); as path) {
      @if (prestige.canTurn(game.lowestLevel())) {
        <h3>Your path splits here</h3>
        <p class="hint">Choose how it goes on until the end of this telling.</p>
        <div class="cards">
          @for (turn of path.turns; track turn.name) {
            <button type="button" class="card" (click)="game.takeTurn($index === 0 ? 0 : 1)">
              <span class="card-name">{{ turn.name }}</span>
              <span class="bonus">{{ turn.text }}</span>
            </button>
          }
        </div>
      }
    }
  `,
})
export class PathTurn {
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
}
