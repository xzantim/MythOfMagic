import { Component, computed, inject } from '@angular/core';
import { GameService } from './game.service';
import { PerkService } from './perk.service';
import { PERKS } from './perks.data';
import { PictureComponent } from './picture';

/** Early in some tellings, the player takes one of three new perks here for free. */
@Component({
  imports: [PictureComponent],
  selector: 'app-perk-choice',
  template: `
    @if (cards(); as cards) {
      <h3>A new perk for you</h3>
      <p class="hint">
        Choose one. It’s free, and it stays through every rewrite. The others then join your perks
        on the Gather tab, where you can learn them with wisdom.
      </p>
      <div class="cards">
        @for (perk of cards; track perk.id) {
          <button type="button" class="card" (click)="game.choosePerk(perk.id)">
            <span class="card-top">
              <app-picture class="well" [of]="perk.picture" />
              <span class="card-name">{{ perk.name }}</span>
            </span>
            <span class="bonus">{{ perk.description }}</span>
          </button>
        }
      </div>
    }
  `,
})
export class PerkChoiceCards {
  protected readonly game = inject(GameService);
  private readonly perks = inject(PerkService);
  protected readonly cards = computed(() => {
    const choice = this.perks.choice();
    return choice && PERKS.filter(({ id }) => choice.perks.includes(id));
  });
}
