import { Component, inject, signal } from '@angular/core';
import { PerkService } from './perk.service';
import { LEVELS_PER_WISDOM, PERKS } from './perks.data';

/** The perks, and the wisdom to learn them with. */
@Component({
  selector: 'app-perk-list',
  styles: `
    h2 {
      margin-bottom: 0.25rem;
    }
    .cards {
      margin-top: 0.75rem;
      color: #f4edde;
    }
    .learned {
      opacity: 1;
      cursor: default;
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
  `,
  template: `
    <h2>Perks: {{ perks.wisdom() }} wisdom to spend</h2>
    <p class="hint">
      Every {{ levels }} mastery levels, of any materials, make you 1 wiser. The next is
      {{ perks.levelsToNext() }} away. The harder ranks of challenges give wisdom too. Perks stay
      when you rewrite the myth, and each rewrite lets you choose again once.
    </p>
    <div class="cards">
      @for (perk of all; track perk.id) {
        @let learned = perks.has(perk.id);
        <button
          type="button"
          class="card"
          [class.active]="learned"
          [class.learned]="learned"
          [disabled]="!perks.canLearn(perk)"
          (click)="perks.learn(perk)"
        >
          <span class="card-name">{{ perk.name }}</span>
          <span>{{ perk.description }}</span>
          <span class="bonus">{{ learned ? 'Learned' : perk.cost + ' wisdom' }}</span>
        </button>
      }
    </div>
    @if (perks.canForget() && perks.learned().length > 0) {
      <div class="buttons">
        @if (confirming()) {
          <button type="button" (click)="confirming.set(false)">Keep my perks</button>
          <button type="button" class="special" (click)="forget()">Take the wisdom back</button>
        } @else {
          <button type="button" (click)="confirming.set(true)">Choose again…</button>
        }
      </div>
    }
  `,
})
export class PerkList {
  protected readonly perks = inject(PerkService);
  protected readonly all = PERKS;
  protected readonly levels = LEVELS_PER_WISDOM;
  /** True after the first tap, because choosing again works only once in each telling. */
  protected readonly confirming = signal(false);

  protected forget(): void {
    this.perks.forget();
    this.confirming.set(false);
  }
}
