import { Component, computed, inject, signal } from '@angular/core';
import { AnimationService } from './animation.service';
import { AttributeService } from './attribute.service';
import { About } from './about';
import { ChallengeService } from './challenge.service';
import { PerkService } from './perk.service';
import { LEVELS_PER_WISDOM, PERKS } from './perks.data';
import { PictureComponent } from './picture';
import { Price } from './price';

/** The perks, and the wisdom to learn them with. */
@Component({
  imports: [About, PictureComponent, Price],
  selector: 'app-perk-list',
  styles: `
    h2 {
      margin-bottom: 0.25rem;
    }
    .cards {
      margin-top: 0.75rem;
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
    <app-about topic="perks">
      You earn a point of wisdom for every {{ levels }} mastery levels, with
      {{ perks.levelsToNext() }} to go until the next. Challenges give wisdom too. Perks are
      permanent. After each rewrite you can take your wisdom back once and choose again. A perk that
      you got for free then goes back on the table too, on the Story tab under Rewrite.
      @if (challenges.wisdom() % 1 > 0) {
        You also have half a point from a challenge. One more rank makes it whole.
      }
    </app-about>
    <div class="cards">
      @for (perk of all(); track perk.id) {
        @let learned = perks.has(perk.id);
        <button
          type="button"
          class="card"
          [class.active]="learned"
          [disabled]="!perks.canLearn(perk)"
          (click)="perks.learn(perk)"
        >
          <span class="card-top">
            <app-picture class="well" [of]="perk.picture" />
            <span class="card-name">{{ perk.name }}</span>
          </span>
          <span class="gives">
            <span class="caption">You get</span>
            <span>{{ perk.description }}</span>
          </span>
          @if (learned) {
            <span>Learned</span>
          } @else {
            <app-price [amount]="perk.cost" [have]="perks.wisdom()" one="wisdom" many="wisdom" />
          }
        </button>
      }
    </div>
    @if (perks.canForget() && perks.all().length > 0) {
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
  private readonly attributes = inject(AttributeService);
  private readonly animation = inject(AnimationService);
  /** The ones for the Long Stair and for the tools wait until the player has those. */
  protected readonly all = computed(() =>
    PERKS.filter(
      ({ id }) =>
        this.perks.isListed(id) &&
        (id !== 'fifthSpell' || this.attributes.isOpen()) &&
        (id !== 'lightTouch' || this.animation.isOpen()),
    ),
  );
  protected readonly levels = LEVELS_PER_WISDOM;
  /** True after the first tap, because choosing again works only once in each telling. */
  protected readonly confirming = signal(false);

  protected forget(): void {
    this.perks.forget();
    this.confirming.set(false);
  }
}
