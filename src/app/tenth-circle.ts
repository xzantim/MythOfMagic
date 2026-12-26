import { Component, computed, inject } from '@angular/core';
import { Cost } from './cost';
import { DivinityService } from './divinity.service';
import { DreamService } from './dream.service';
import { FIRST_DREAM, LAMP_STRENGTH } from './dreams.data';
import { GameService } from './game.service';
import { gatePainting } from './gate-painting.data';
import { Need, Needs } from './needs';
import { PaintingComponent } from './painting';
import { ViewState } from './view-state';
import { CIRCLES, LAMPS, TENTH_CIRCLE } from './waking.data';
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
      } @else if (missing() > 0) {
        <p>
          There’s one more circle outside the nine, so faint that you only see it when you look
          away. It has five lamps on it, which you can light in the lodge. Once all five are lit,
          you can draw it. They go out again when you pass the book on.
        </p>
      } @else {
        <p>All five lamps are lit, and now you can see what the circle is for.</p>
        <p class="quote">“{{ circle.page }}”</p>
      }
      @if (waking.tenth()) {
        <p class="fact">
          <span>Lamps lit in this book</span>
          <span>{{ lit() }} of {{ lamps }}</span>
        </p>
      } @else {
        <app-needs [needs]="needs()" />
      }
      <p class="bonus">
        +{{ each }}% strength for each lamp, against
        {{ missing() > 0 ? 'whatever is outside the circle' : 'the First Dream' }}
      </p>
      @if (waking.tenth() && !isBeaten()) {
        <p class="gives">
          <span class="caption">You get</span>
          <span>{{ prize() }}, if you see off the First Dream</span>
        </p>
        <button type="button" [class.special]="waking.woken()" (click)="goOut()">
          Go out to the First Dream
        </button>
      } @else if (!waking.tenth() && missing() === 0) {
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
      @if (missing() > 0) {
        <button type="button" (click)="view.storyArea.set('lodge')">
          See the lamps in the lodge
        </button>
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
  protected readonly lamps = LAMPS;
  protected readonly each = Math.round(100 * LAMP_STRENGTH);

  protected readonly lit = computed(() => this.divinity.lodge().lamps);
  protected readonly missing = computed(() => LAMPS - this.lit());
  /** What it asks for besides its price. */
  protected readonly needs = computed<Need[]>(() => [
    { name: 'Lamps lit in this book', picture: 'lantern', have: this.lit(), need: LAMPS },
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
    gatePainting({ lit: this.lit(), isDrawn: this.waking.tenth(), isBeaten: this.isBeaten() }),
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
