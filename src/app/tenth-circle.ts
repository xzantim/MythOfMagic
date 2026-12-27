import { Component, computed, inject } from '@angular/core';
import { Cost } from './cost';
import { GODS_TO_READ, STRENGTH_NEEDED } from './divinity.data';
import { DivinityService } from './divinity.service';
import { DreamService } from './dream.service';
import { FIRST_DREAM } from './dreams.data';
import { GameService } from './game.service';
import { gatePainting } from './gate-painting.data';
import { Need, Needs } from './needs';
import { PaintingComponent } from './painting';
import { ViewState } from './view-state';
import { CIRCLES, TENTH_CIRCLE } from './waking.data';
import { WakingService } from './waking.service';

/** The circle outside the nine, for a player who has performed the Waking at least once. */
@Component({
  imports: [Cost, Needs, PaintingComponent],
  selector: 'app-tenth-circle',
  styles: `
    section {
      display: grid;
      gap: 0.5rem;
    }
    h2 {
      margin-bottom: 0;
    }
    p {
      margin: 0;
    }
    app-painting {
      border-radius: 8px;
      box-shadow: 0 4px 14px #00000066;
    }
    .quote {
      font-family: var(--story-font);
      font-size: 1.125rem;
      font-style: italic;
    }
    app-cost {
      border-radius: 8px;
      overflow: hidden;
    }
  `,
  template: `
    <section class="note" aria-labelledby="tenth-circle">
      <h2 id="tenth-circle">The Tenth Circle</h2>
      <app-painting [of]="painting()" />
      @if (isBeaten()) {
        <p>The gate is open, and nothing is leaning on it any more.</p>
      } @else if (waking.tenth()) {
        <p>{{ circle.sign }}</p>
      } @else if (isStrong()) {
        <p>Together you’re strong enough, and now you can see what the circle is for.</p>
        <p class="quote">“{{ circle.page }}”</p>
      } @else if (canRead()) {
        <p>
          There’s one more circle outside the nine, and every god in the lodge has hung a lantern on
          it. It’s too heavy for you to draw yet. It will take the strength of a whole pantheon.
        </p>
      } @else {
        <p>
          There’s one more circle outside the nine, so faint that you only see it when you look
          away. You didn’t draw it, and you can’t make out what it’s for.
        </p>
      }
      @if (!waking.tenth() && (canRead() || isStrong())) {
        <app-needs [needs]="needs()" />
      }
      @if (waking.tenth() && !isBeaten()) {
        <p class="gives">
          <span class="caption">You get</span>
          <span>{{ prize() }}, if you see off the First Dream</span>
        </p>
        <button type="button" [class.special]="waking.woken()" (click)="goOut()">
          Go out to the First Dream
        </button>
      } @else if (!waking.tenth() && isStrong()) {
        <app-cost [cost]="circle.cost" />
        <p class="gives">
          <span class="caption">You get</span>
          <span>{{ circle.rewardText }}</span>
        </p>
        <button
          type="button"
          [class.special]="waking.woken()"
          [disabled]="!waking.circlesDone() || !game.canDraw()"
          (click)="waking.drawing.set(true)"
        >
          Draw the Tenth Circle
        </button>
      }
      @if (!waking.tenth() && canRead() && !isStrong()) {
        <button type="button" (click)="view.storyArea.set('lodge')">See your pantheon</button>
      }
      @if (dreams.isFirstBeaten()) {
        <button type="button" (click)="waking.endingOpen.set(true)">
          Read the last ending again
        </button>
      }
    </section>
  `,
})
export class TenthCircle {
  protected readonly waking = inject(WakingService);
  protected readonly dreams = inject(DreamService);
  protected readonly game = inject(GameService);
  private readonly divinity = inject(DivinityService);
  protected readonly view = inject(ViewState);
  protected readonly circle = TENTH_CIRCLE;

  protected readonly isStrong = computed(() =>
    this.divinity.isStrongEnough(this.game.ownStrength()),
  );
  /** What it needs is a secret until there are a few gods. */
  protected readonly canRead = computed(() => this.divinity.gods().length >= GODS_TO_READ);
  /** What it asks for besides its price. */
  protected readonly needs = computed<Need[]>(() => [
    {
      name: this.waking.woken()
        ? 'Strength of your pantheon, with you'
        : 'Strength of your pantheon',
      picture: 'lantern',
      // Whoever lit the lamps that used to open it is strong enough already.
      have: this.divinity.lampsLit()
        ? STRENGTH_NEEDED
        : this.divinity.strengthWith(this.game.ownStrength()),
      need: STRENGTH_NEEDED,
    },
    {
      name: 'Circles drawn in this book',
      picture: 'runeCircle',
      have: this.waking.drawn(),
      need: CIRCLES.length,
    },
  ]);
  /** Whether the player has seen it off in this book. */
  protected readonly isBeaten = computed(() => this.dreams.isBeatenNow(FIRST_DREAM));
  protected readonly painting = computed(() =>
    gatePainting({
      lit: this.divinity.gods().length,
      isDrawn: this.waking.tenth(),
      isBeaten: this.isBeaten(),
    }),
  );
  protected readonly prize = computed(() =>
    this.dreams.isFirstBeaten() ? 'The last ending again' : 'One last ending, and a title',
  );

  /** Opens the dreams on the Explore tab, with this one chosen. */
  protected goOut(): void {
    this.view.dream.set(FIRST_DREAM.id);
    this.view.exploreArea.set('dreams');
    this.view.activeTab.set('Explore');
  }
}
