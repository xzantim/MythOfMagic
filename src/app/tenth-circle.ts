import { Component, computed, inject, signal } from '@angular/core';
import { Cost } from './cost';
import { GODS_TO_READ, STRENGTH_NEEDED } from './divinity.data';
import { DivinityService } from './divinity.service';
import { DreamService } from './dream.service';
import { FIRST_DREAM } from './dreams.data';
import { GameService } from './game.service';
import { gatePainting } from './gate-painting.data';
import { JOURNAL_PAGES } from './journal.data';
import { JournalService } from './journal.service';
import { Need, Needs } from './needs';
import { PaintingComponent } from './painting';
import { ENDING_IDS } from './endings.data';
import { ENDING_NAMES, MOST_STRENGTH, READY_FOR_GOOD, READY_FOR_UTOPIAN } from './readiness.data';
import { ReadinessService } from './readiness.service';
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
    .facts {
      display: grid;
      gap: 0.375rem;
      font-variant-numeric: tabular-nums;
    }
    .fact {
      display: flex;
      gap: 0.75rem;
      justify-content: space-between;
    }
    progress {
      width: 100%;
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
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
      @if (isBeaten() && !waking.settled()) {
        <p>The First Dream has stopped pushing. It’s waiting outside the gate.</p>
      } @else if (isBeaten()) {
        <p>The gate is open, and nothing is leaning on it any more.</p>
      } @else if (waking.tenth()) {
        <p>{{ circle.sign }}</p>
      } @else if (isStrong()) {
        <p>Together you’re strong enough, and now you can see what the circle is for.</p>
        <p class="quote">“{{ circle.page }}”</p>
        <p>You’ll draw it with the burnt end of your keepsake, just as you drew the first one.</p>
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
      @if ((canRead() || isStrong()) && !waking.settled()) {
        <div class="facts">
          <p class="fact">
            <strong>How ready you are</strong>
            <strong>{{ readiness.ready() }}%</strong>
          </p>
          <progress aria-label="How ready you are" [value]="readiness.ready()" max="100"></progress>
          <p class="fact">
            <span>Strength: {{ readiness.strength() }} of {{ mostStrength }}</span>
            <span>{{ readiness.strengthPercent() }}%</span>
          </p>
          <p class="fact">
            <span>Everything you keep permanently</span>
            <span>{{ readiness.lastingPercent() }}%</span>
          </p>
          <p class="fact">
            <span>Pages in your research journal</span>
            <span [class.bonus]="journal.isWhole()"
              >{{ journal.pages().length }} of {{ journalPages }}</span
            >
          </p>
          <p class="hint">{{ outlook() }}</p>
          <details>
            <summary>What you keep permanently</summary>
            @for (thing of readiness.lasting(); track thing.name) {
              <p class="fact">
                <span>{{ thing.name }}</span>
                <span [class.bonus]="thing.have === thing.goal"
                  >{{ thing.have }} of {{ thing.goal }}</span
                >
              </p>
            }
          </details>
        </div>
      }
      @if (isBeaten() && !waking.settled()) {
        <button type="button" class="special" (click)="readiness.openGate()">Open the gate</button>
      } @else if (waking.tenth() && !isBeaten()) {
        <p class="gives">
          <span class="caption">You get</span>
          <span>An ending and a title, if you see off the First Dream</span>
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
          [disabled]="!game.canDraw()"
          (click)="waking.drawing.set(true)"
        >
          Draw the Tenth Circle
        </button>
      }
      @if (!waking.tenth() && canRead() && !isStrong()) {
        <button type="button" (click)="view.storyArea.set('lodge')">See your pantheon</button>
      }
      @if (canRead() && readiness.canFail()) {
        @if (confirming()) {
          <p class="risky">
            It will break, and this will end in disaster. You’ll see how, and then everything will
            be as it is now. You won’t lose anything.
          </p>
          <button type="button" (click)="confirming.set(false)">Better not</button>
          <button type="button" (click)="drawAlone()">Draw it all the same</button>
        } @else {
          <button type="button" (click)="confirming.set(true)">
            {{
              isStrong() ? 'Draw it without the others…' : 'Draw it now, although it’s too soon…'
            }}
          </button>
        }
      }
      @if (seen().length > 0) {
        <p>Endings you’ve seen: {{ seen().length }} of {{ endings }}</p>
        @for (ending of seen(); track ending.id) {
          <button type="button" (click)="waking.showEnding(ending.id)">
            Read “{{ ending.name }}” again
          </button>
        }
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
      name: 'The Waking performed in this book',
      picture: 'lantern',
      have: this.waking.woken() ? 1 : 0,
      need: 1,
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
  protected readonly readiness = inject(ReadinessService);
  protected readonly journal = inject(JournalService);
  protected readonly journalPages = JOURNAL_PAGES.length;
  protected readonly mostStrength = MOST_STRENGTH;
  protected readonly endings = ENDING_IDS.length;
  /** The ones that the player has seen, with what they're called. */
  protected readonly seen = computed(() =>
    this.waking.endings().map((id) => ({ id, name: ENDING_NAMES[id] })),
  );
  /** What the player would have to do for a better ending. */
  protected readonly outlook = computed(() => {
    const ready = this.readiness.ready();
    const depends = 'How ready you are when you open the gate decides how the story ends.';
    if (ready >= READY_FOR_UTOPIAN) {
      return this.readiness.knowsEnough()
        ? `${depends} It couldn’t be better than this.`
        : `${depends} You’re ready for the best one, but you don’t know enough about the dark yet. Finish your research journal before you open the gate.`;
    }
    const next = ready >= READY_FOR_GOOD ? READY_FOR_UTOPIAN : READY_FOR_GOOD;
    const more =
      next === READY_FOR_UTOPIAN && !this.readiness.knowsEnough()
        ? ', if your research journal is finished as well'
        : '';
    return `${depends} From ${next}% on, it ends better than it would now${more}.`;
  });
  /** True after the first tap, so that nobody breaks the circle by accident. */
  protected readonly confirming = signal(false);

  protected drawAlone(): void {
    this.confirming.set(false);
    this.readiness.drawAlone();
  }

  /** Opens the dreams on the Explore tab, with this one chosen. */
  protected goOut(): void {
    this.view.dream.set(FIRST_DREAM.id);
    this.view.exploreArea.set('dreams');
    this.view.activeTab.set('Explore');
  }
}
