import { Component, computed, inject } from '@angular/core';
import { Cost } from './cost';
import { ResourceId, TIERS } from './game.data';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import {
  AWAKE,
  CIRCLES,
  DOORS,
  GIFT_SEALS,
  GIFTS,
  GIFT_REWARD_TEXT,
  Gift,
  OMENS,
  WAKING_COST,
  WAKING_LEVEL,
} from './waking.data';
import { SEAT_IDS } from './divinity.data';
import { Need, Needs } from './needs';
import { sealsForLevel } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { TenthCircle } from './tenth-circle';
import { ViewState } from './view-state';
import { WakingCircles } from './waking-circles';
import { WakingService } from './waking.service';
import { PictureComponent } from './picture';

/** The Waking area of the Story tab: the great ritual, step by step. */
@Component({
  imports: [Cost, Needs, PictureComponent, TenthCircle, WakingCircles],
  selector: 'app-waking-panel',
  styles: `
    .top {
      display: grid;
      grid-template-columns: 11rem minmax(0, 1fr);
      gap: 1rem;
      align-items: center;
      max-width: var(--page-width);
      margin-bottom: 1rem;
    }
    .top p:last-child {
      margin-bottom: 0;
    }
    h3 {
      margin: 0;
    }
    .step {
      display: grid;
      gap: 0.5rem;
      border-color: var(--accent);
      background: linear-gradient(160deg, #f4bd5824, transparent 60%), var(--surface);
    }
    .step app-cost {
      border-radius: 8px;
      overflow: hidden;
    }
    .step small {
      color: var(--muted);
      font-size: 0.8125rem;
    }
    .step p {
      margin: 0;
    }
    .quote,
    ul,
    ol {
      font-family: var(--story-font);
      font-size: 1.125rem;
    }
    .quote {
      font-style: italic;
    }
    ul,
    ol {
      display: grid;
      gap: 0.75rem;
      max-width: var(--page-width);
      margin: 0 0 1.5rem;
      padding: 0;
      line-height: 1.5;
      list-style: none;
    }
    /* Each circle that is drawn has a small one of its own. */
    ol li:not(.unread) {
      padding-left: 1.75rem;
      background: radial-gradient(
          circle,
          var(--accent) 0 2px,
          transparent 3px 5px,
          var(--accent) 6px 7px,
          transparent 8px
        )
        0 0.125rem / 1.125rem 1.125rem no-repeat;
    }
    li strong,
    li .bonus {
      display: block;
      font-family: system-ui, sans-serif;
      font-size: 0.9375rem;
    }
    li .bonus {
      font-size: 0.875rem;
    }
    /* A button, but only for whoever tries it. */
    .sign {
      display: block;
      min-height: 0;
      padding: 0;
      border: none;
      background: none;
      box-shadow: none;
      color: inherit;
      font: inherit;
      text-align: left;
    }
    .unread {
      color: var(--muted);
    }
    @media (max-width: 600px) {
      .top {
        grid-template-columns: 7.5rem minmax(0, 1fr);
      }
    }
  `,
  template: `
    <div class="halves">
      <div>
        <div class="top">
          <app-waking-circles [showsTenth]="waking.hasWoken()" />
          <div>
            <h2>The Waking</h2>
            <p>This is the ritual in your book. You need nine circles, nine gifts and one word.</p>
            <p class="hint">Whatever you finish here stays when you rewrite the myth.</p>
          </div>
        </div>

        @if (waking.nextCircle(); as circle) {
          <section class="note step" aria-label="The next circle">
            <h3>Next: the {{ circle.name }}</h3>
            <p class="quote">“{{ circle.page }}”</p>
            <app-needs [needs]="needs()">
              <small>Your Crafting and Archaeology levels don’t count here.</small>
            </app-needs>
            @if (game.godDraws()) {
              <p class="hint">
                Everything that it takes is there already. {{ helper() }} has left it for you.
              </p>
            } @else {
              <app-cost [cost]="circle.cost" />
            }
            <p class="gives">
              <span class="caption">You get</span>
              <span>{{ circle.rewardText }}, kept through every rewrite</span>
            </p>
            <button
              type="button"
              class="special"
              [disabled]="!game.canDraw()"
              (click)="waking.drawing.set(true)"
            >
              Draw the circle
            </button>
          </section>
        } @else if (!waking.giftsDone()) {
          <h2>Nine gifts: {{ waking.given().length }} given</h2>
          <p class="hint">
            Give them in any order. They come from the materials of tiers {{ firstTier }} to
            {{ lastTier }}.
            @if (prestige.seals() < giftSeals) {
              The valleys ask for them once all {{ giftSeals }} seals are open, and you have opened
              {{ prestige.seals() }}.
            }
          </p>
          <div class="cards">
            @for (gift of gifts; track gift.id) {
              @let given = waking.given().includes(gift.id);
              <button
                type="button"
                class="card"
                [class.active]="given"
                [disabled]="!game.canGive(gift)"
                (click)="game.give(gift)"
              >
                <span class="card-top">
                  <app-picture class="well" [of]="giftPicture(gift)" />
                  <span class="card-name">{{ gift.name }}</span>
                </span>
                @if (given) {
                  <span>{{ gift.text }}</span>
                  <span class="bonus">{{ giftReward }}</span>
                } @else {
                  <span class="gives">
                    <span class="caption">You get</span>
                    <span>{{ giftReward }}, kept through every rewrite</span>
                  </span>
                  @if (isFromGod(gift)) {
                    <span class="hint">One of your gods has left this for you.</span>
                  } @else {
                    <app-cost [cost]="gift.cost" />
                  }
                }
              </button>
            }
          </div>
        } @else if (!waking.woken()) {
          <section class="note step" aria-label="The last word">
            <h3>One word</h3>
            <p class="quote">“Stand in the middle. You know what to say.”</p>
            <app-needs [needs]="needs()">
              <small>Your Crafting and Archaeology levels don’t count here.</small>
            </app-needs>
            <app-cost [cost]="wakingCost" />
            <p class="gives">
              <span class="caption">You get</span>
              <span>{{ awake.rewardText }}, kept through every rewrite</span>
            </p>
            <button
              type="button"
              class="special"
              [disabled]="!game.canWake()"
              (click)="game.wake()"
            >
              Perform the Waking
            </button>
          </section>
        } @else {
          <section class="note step" aria-label="The Waking is done">
            <h3>{{ name() || 'You' }} {{ name() ? 'is' : 'are' }} awake</h3>
            @if (!waking.isHolding()) {
              <p>You and the other gods have let go of the world, and it stays up by itself.</p>
            } @else if (divinity.joined().length) {
              <p>You and the other gods look after the whole world, and it’s in good hands.</p>
            } @else {
              <p>You look after the whole world now, and it’s in good hands.</p>
            }
            <p class="bonus">{{ awake.rewardText }}</p>
            <button type="button" (click)="waking.sceneOpen.set(true)">
              Remember that morning
            </button>
            <button type="button" (click)="view.storyArea.set('lodge')">Go up to the lodge</button>
          </section>
        }
        @if (waking.hasWoken()) {
          <app-tenth-circle />
        }
      </div>
      <div>
        <h2>Circles: {{ waking.drawn() }} of {{ circles.length }}</h2>
        <ol>
          @for (circle of circles; track circle.name) {
            @if ($index < waking.drawn()) {
              <li>
                <strong>{{ circle.name }}</strong>
                @if ($index === doors && game.hasDraught()) {
                  <!-- It looks like the others. Whoever has read the page closely may try it. -->
                  <button type="button" class="sign" (click)="game.leaveByThirdSide()">
                    {{ circle.sign }}
                  </button>
                } @else {
                  {{ circle.sign }}
                }
                @if ($index === doors && waking.thirdSide()) {
                  <span class="bonus"
                    >One of you stays behind to work: you can run a third task</span
                  >
                }
                <span class="bonus">{{ circle.rewardText }}</span>
              </li>
            }
          }
          @if (circlesHidden() > 0) {
            <li class="unread">
              {{
                circlesHidden() === 1
                  ? 'The last one is still too small to read.'
                  : 'The other ' + circlesHidden() + ' are still too small to read.'
              }}
            </li>
          }
        </ol>

        <h2>Things you’ve noticed</h2>
        <ul>
          @for (omen of omens(); track omen.level) {
            <li>{{ omen.text }}</li>
          } @empty {
            <li class="unread">Nothing out of the ordinary, so far.</li>
          }
        </ul>
      </div>
    </div>
  `,
})
export class WakingPanel {
  protected readonly game = inject(GameService);
  protected readonly waking = inject(WakingService);
  protected readonly view = inject(ViewState);
  protected readonly divinity = inject(DivinityService);
  protected readonly prestige = inject(PrestigeService);
  /** The name in the last circle, without spaces around it. */
  protected readonly name = computed(() => this.waking.name().trim());
  protected readonly circles = CIRCLES;
  protected readonly doors = DOORS;
  protected readonly gifts = GIFTS;
  protected readonly giftReward = GIFT_REWARD_TEXT;
  protected readonly awake = AWAKE;
  protected readonly giftSeals = GIFT_SEALS;
  /** The first tier that a gift is made of. */
  protected readonly firstTier = Math.min(
    ...GIFTS.map(({ cost }) => Number(/\d+$/.exec(Object.keys(cost)[0])![0])),
  );
  protected readonly lastTier = TIERS.length;
  protected readonly wakingCost = WAKING_COST;

  /** The god who has left the materials for the next circle, at the start of a sentence. */
  protected readonly helper = computed(() => {
    const seat = SEAT_IDS[this.waking.drawn()];
    const name = seat ? this.divinity.nameOf(seat) : '';
    return name.charAt(0).toUpperCase() + name.slice(1);
  });
  /** Whether the player gets a gift from a god, and only has to hand it over. */
  protected isFromGod(gift: Gift): boolean {
    return Object.keys(this.game.giftCost(gift)).length === 0;
  }

  /** What a gift is mostly made of. */
  protected giftPicture({ cost }: Gift): ResourceId {
    return Object.keys(cost)[0] as ResourceId;
  }

  /** What the next circle asks for besides its price, or the last word once the circles are drawn. */
  protected readonly needs = computed<Need[]>(() => {
    const level = this.waking.nextCircle()?.level ?? WAKING_LEVEL;
    const needs: Need[] = this.game.skills.map(({ id, name }) => ({
      name,
      picture: id,
      unit: 'Level',
      have: this.game.levels()[id].level,
      need: level,
    }));
    const seals = Math.max(sealsForLevel(level), this.waking.nextCircle()?.seals ?? 0);
    if (seals > 0) {
      needs.push({
        name: 'Seals open',
        picture: 'researchDiscount',
        have: this.prestige.seals(),
        need: seals,
        help:
          level > this.prestige.levelCap()
            ? `Your skills can’t go past level ${this.prestige.levelCap()} until you open the next seal. You open seals by rewriting the myth.`
            : 'This circle belongs to a later telling. You open seals by rewriting the myth.',
      });
    }
    return needs;
  });
  /** The circles after the next one. */
  protected readonly circlesHidden = computed(() =>
    Math.max(0, CIRCLES.length - this.waking.drawn() - 1),
  );
  /** The newest first. */
  protected readonly omens = computed(() => OMENS.slice(0, this.waking.omens()).reverse());
}
