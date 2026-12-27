import { Component, inject } from '@angular/core';
import { About } from './about';
import { GameService } from './game.service';
import { UNLOCKS } from './index.data';
import { countOf, PrestigeService } from './prestige.service';
import { PictureComponent } from './picture';
import { Price } from './price';

/** The Index: the unlocks that the player buys with folios, where deeds earn more. */
@Component({
  imports: [About, PictureComponent, Price],
  selector: 'app-folio-index',
  template: `
    <h2>The Index: {{ countOf(prestige.folios(), 'folio') }}</h2>
    @if (prestige.rewrites() === 0) {
      <p class="hint">
        {{
          prestige.folios() > 0
            ? 'You can spend these on upgrades that you keep, once you have rewritten the myth for the first time.'
            : 'Rewrite the myth to earn your first folios.'
        }}
      </p>
    } @else {
      <app-about topic="index">
        Folios buy upgrades that work straight away, and that you keep when you rewrite. When you
        do, your skill XP turns into words. The first
        {{ prestige.foliosKept() }} become folios, and the rest are footnotes for your studies. Some
        deeds give folios too.
      </app-about>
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
            <span class="card-top">
              <app-picture class="well" [of]="unlock.picture" />
              <span class="card-name">
                {{ unlock.name }} ({{ prestige.unlocks()[unlock.id] }}/{{ unlock.costs.length }})
              </span>
            </span>
            <span class="gives">
              <span class="caption">You get</span>
              <span>{{ unlock.description }}</span>
            </span>
            @if (cost === null) {
              <span>Complete</span>
            } @else {
              <app-price [amount]="cost" [have]="prestige.folios()" one="folio" />
            }
          </button>
        }
      </div>
    }
  `,
})
export class FolioIndex {
  protected readonly countOf = countOf;
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly unlocks = UNLOCKS;
}
