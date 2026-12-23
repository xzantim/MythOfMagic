import { Component, inject, signal } from '@angular/core';
import { ChallengeService } from './challenge.service';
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
      Every {{ levels }} mastery levels, in any materials, earn you a point of wisdom. The next one
      is {{ perks.levelsToNext() }} levels away. The harder ranks of challenges give wisdom too.
      Perks last through every rewrite, and once after each one you can take your wisdom back and
      choose again.
      @if (challenges.wisdom() % 1 > 0) {
        You also have half a point from a challenge. One more rank makes it whole.
      }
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
  protected readonly challenges = inject(ChallengeService);
  protected readonly all = PERKS;
  protected readonly levels = LEVELS_PER_WISDOM;
  /** True after the first tap, because choosing again works only once in each telling. */
  protected readonly confirming = signal(false);

  protected forget(): void {
    this.perks.forget();
    this.confirming.set(false);
  }
}
