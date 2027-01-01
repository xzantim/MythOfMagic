import { Component, computed, inject } from '@angular/core';
import { formatAmount } from './amount.pipe';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { ViewState } from './view-state';
import { CIRCLES, GIFT_SEALS, GIFTS, WAKING_COST, WAKING_LEVEL } from './waking.data';
import { WakingCircles } from './waking-circles';
import { WakingService } from './waking.service';

/** How far the player is with the great ritual, at the top of the Story tab. */
@Component({
  imports: [WakingCircles],
  selector: 'app-waking-summary',
  styles: `
    :host {
      display: block;
      max-width: 38rem;
      margin-bottom: 1.25rem;
    }
    section {
      display: grid;
      grid-template-columns: 7rem minmax(0, 1fr);
      gap: 1rem;
      align-items: center;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background:
        radial-gradient(circle at 4.25rem 50%, #f4bd5826, transparent 9rem), var(--surface);
      box-shadow: var(--lift);
    }
    h2,
    p {
      margin: 0;
    }
    div {
      display: grid;
      gap: 0.375rem;
      font-variant-numeric: tabular-nums;
    }
    p {
      font-size: 0.9375rem;
    }
    progress {
      width: 100%;
    }
    button {
      justify-self: start;
    }
  `,
  template: `
    <section class="plain" aria-label="The Waking">
      <app-waking-circles />
      <div>
        <h2>{{ heading() }}</h2>
        <p>{{ step().text }}</p>
        @if (step().need) {
          <progress
            aria-label="Progress to the next step of the Waking"
            [value]="step().have"
            [max]="step().need"
          ></progress>
        }
        <button type="button" [class.special]="isReady()" (click)="view.storyArea.set('waking')">
          {{ isReady() ? 'Go to the Waking' : 'Look at the Waking' }}
        </button>
      </div>
    </section>
  `,
})
export class WakingSummary {
  private readonly game = inject(GameService);
  private readonly waking = inject(WakingService);
  private readonly prestige = inject(PrestigeService);
  protected readonly view = inject(ViewState);

  protected readonly heading = computed(() => {
    if (this.waking.woken()) return 'You are awake';
    if (this.waking.circlesDone()) {
      return `The Waking: ${this.waking.given().length} of ${GIFTS.length} gifts given`;
    }
    return `The Waking: ${this.waking.drawn()} of ${CIRCLES.length} circles drawn`;
  });
  protected readonly isReady = computed(() => this.game.canDraw() || this.game.canWake());

  /** What the ritual needs now, with how far the player is if that can be counted. */
  protected readonly step = computed<{ text: string; have: number; need: number }>(() => {
    const lowest = this.game.lowestLevel();
    const circle = this.waking.nextCircle();
    if (circle) {
      const seals = this.prestige.seals();
      if (seals < circle.seals) {
        const text = `The ${circle.name} belongs to your next telling. Rewrite the myth to open seal ${circle.seals}.`;
        return { text, have: seals, need: circle.seals };
      }
      const text =
        lowest < circle.level
          ? `You aren’t strong enough for the ${circle.name} yet. It takes level ${circle.level} in every skill, and your lowest is ${lowest}.`
          : this.game.canDraw()
            ? `You can draw the ${circle.name} now.`
            : `You’re strong enough for the ${circle.name}. Now it needs its materials.`;
      return { text, have: Math.min(lowest, circle.level), need: circle.level };
    }
    if (!this.waking.giftsDone()) {
      const given = this.waking.given().length;
      return {
        text:
          this.prestige.seals() < GIFT_SEALS
            ? `The circles are ready. Their nine gifts belong to your last telling, with all ${GIFT_SEALS} seals open.`
            : 'The circles are ready. Now they need nine gifts.',
        have: given,
        need: GIFTS.length,
      };
    }
    if (this.waking.woken()) {
      const hasPages = this.prestige.tellingsDone().length > 0;
      const text = hasPages
        ? 'All nine valleys are awake, and the story goes on if you’d like to keep playing.'
        : 'All nine valleys are awake. Linnet has begun to tell the Myth in her own way: see Linnet, above.';
      return { text, have: 0, need: 0 };
    }
    return {
      text: this.game.canWake()
        ? 'Everything is ready. You can perform the Waking.'
        : `The gifts are ready, and only the word is left. It takes level ${WAKING_LEVEL} in every skill and ${formatAmount(WAKING_COST.mana!, 'round')} mana.`,
      have: Math.min(lowest, WAKING_LEVEL),
      need: WAKING_LEVEL,
    };
  });
}
