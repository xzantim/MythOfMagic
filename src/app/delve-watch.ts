import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
  effect,
  untracked,
} from '@angular/core';
import { About } from './about';
import { AttributeService } from './attribute.service';
import {
  CombatSpell,
  Move,
  QUIRKS,
  TYPE_NAMES,
  floorStrength,
  placeOf,
  twistOn,
  variantOf,
} from './delve-fight.data';
import { DelveFighter } from './delve-fighter.service';
import { FIRST_PRICE, trophyText } from './delve-margins.data';
import { FLOORS_PER_BOSS, FLOORS_PER_START, FLOORS_PER_TIER, TROPHIES, Trophy } from './delve.data';
import { DelveBestiary } from './delve-bestiary';
import { DelveMargins } from './delve-margins';
import { DelveTrophies } from './delve-trophies';
import { DelveTrophy } from './delve-trophy';
import { DelveWriting } from './delve-writing';
import { Switch } from './switch';
import { DelveService, Descent, Happening, StairFight } from './delve.service';
import { DelveStage } from './delve-stage';
import { LAST_PAGE_FLOOR, STAIR_NOTES } from './delve-texts.data';
import type { FamilyId } from './game.data';
import { OutfitService } from './outfit.service';
import { PictureComponent } from './picture';
import { PictureId } from './pictures.data';
import { ViewState } from './view-state';

/** What the player reads while a monster shows its next move. */
const SIGNS: Record<Move, string> = {
  heavy: 'It’s lifting itself up for a heavy blow. Ward stops it.',
  quick: 'It’s about to dart at you. Snare stops it.',
  fear: 'It’s going to frighten you. Steady stops it.',
  mending: 'It’s pulling itself together. Hit it with any spell!',
};
const HAPPENINGS: Record<NonNullable<Happening>, string> = {
  stopped: 'You stopped it.',
  hurt: 'It hit you.',
  dodged: 'You stepped aside just in time.',
  scared: 'It frightened you, and that took some of your stamina.',
  mended: 'It has mended itself a little.',
  interrupted: 'You interrupted it.',
  weak: 'That worked very well! It’s off balance.',
  resisted: 'It hardly felt that.',
  twin: 'That was only one of them. Here comes the other!',
};
const BOTTLES: { family: FamilyId; name: string; text: string; picture: PictureId }[] = [
  { family: 'plants', name: 'Tonic', text: 'Health', picture: 'tonic1' },
  { family: 'metals', name: 'Tincture', text: 'Stamina', picture: 'tincture1' },
  { family: 'wood', name: 'Oil', text: 'Stronger', picture: 'oil1' },
];

/** The Stair area of the Explore tab: getting ready, the way down, and what the player has met there. */
@Component({
  imports: [
    About,
    DecimalPipe,
    DelveBestiary,
    DelveMargins,
    DelveStage,
    DelveTrophies,
    DelveTrophy,
    DelveWriting,
    NgTemplateOutlet,
    PictureComponent,
    Switch,
  ],
  selector: 'app-delve-watch',
  styles: `
    :host {
      display: block;
      max-width: var(--game-width);
      margin-bottom: 1.5rem;
    }
    @media (min-width: 1921px) {
      .halves .panel {
        max-width: var(--page-width);
      }
    }
    .panel {
      max-width: 34.5rem;
      display: grid;
      gap: 0.75rem;
      margin-bottom: 1rem;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
      font-variant-numeric: tabular-nums;
    }
    p,
    h3 {
      margin: 0;
    }
    h3 {
      font-family: var(--story-font);
      font-size: 1.375rem;
      line-height: 1.2;
    }
    .arena {
      scroll-margin-top: 1rem;
    }
    .title {
      display: flex;
      justify-content: space-between;
      gap: 0.5rem;
      align-items: baseline;
    }
    .muted {
      color: var(--muted);
    }
    .bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.25rem 0.5rem;
    }
    .bar progress {
      grid-column: 1 / -1;
      width: 100%;
      height: 0.75rem;
    }
    .two {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.75rem;
    }
    .life {
      width: 100%;
      color: var(--accent);
    }
    .health {
      color: var(--warning);
    }
    .stamina {
      color: var(--bonus);
    }
    /* Two lines, so that the buttons under it never move. */
    .now {
      display: grid;
      align-content: center;
      min-height: 3rem;
      text-align: center;
    }
    .casts {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.5rem;
    }
    .bottles {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .casts button {
      display: grid;
      justify-items: center;
      align-content: start;
      gap: 0.125rem;
      min-width: 0;
      padding: 0.5rem 0.25rem;
      line-height: 1.15;
    }
    .bottles button {
      grid-template-columns: auto auto;
      justify-content: center;
      align-items: center;
      gap: 0.5rem;
    }
    .bottles app-picture {
      width: 1.5rem;
      height: 1.5rem;
    }
    small {
      color: var(--muted);
      font-size: 0.8125rem;
    }
    small.bonus {
      color: var(--bonus);
    }
    small.risky {
      color: var(--warning);
    }
    .casts .good {
      border-color: var(--accent);
      box-shadow: 0 0 0 2px var(--accent);
    }
    .casts [aria-disabled='true'] {
      border-color: var(--line);
      background: none;
      box-shadow: none;
      color: var(--muted);
      cursor: not-allowed;
    }
    .casts .lesson {
      animation: beckon 0.9s ease-in-out infinite alternate;
    }
    @keyframes beckon {
      to {
        scale: 1.06;
        box-shadow: 0 0 0 4px var(--accent);
      }
    }
    .won {
      display: grid;
      grid-template-columns: minmax(0, 11rem) minmax(0, 1fr);
      gap: 1rem;
      align-items: center;
      padding: 1.5rem 1rem 1.25rem;
      border-radius: 8px;
      background: radial-gradient(ellipse at 25% 40%, #5a3f2c, #17131a 75%);
      overflow: hidden;
    }
    .won app-delve-trophy {
      animation: arrive 0.9s cubic-bezier(0.2, 1.4, 0.4, 1);
    }
    .won strong {
      font-family: var(--story-font);
      font-size: 1.375rem;
    }
    @keyframes arrive {
      from {
        scale: 0.3;
        opacity: 0;
      }
    }
    .advice {
      margin: 0;
      padding-left: 1.25rem;
      list-style: disc;
    }
    .advice li {
      display: list-item;
      padding: 0;
      border: 0;
      background: none;
      box-shadow: none;
    }
    .helper {
      display: grid;
      grid-template-columns: 2rem minmax(0, 1fr);
      gap: 0.5rem;
      align-items: center;
    }
    .helper app-picture {
      width: 2rem;
      height: 2rem;
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      align-items: center;
    }
    .check {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      min-height: 44px;
    }
    .note p,
    .looks {
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.5;
    }
    .note p + p {
      margin-top: 0.5rem;
    }
    ul {
      display: grid;
      gap: 0.5rem;
      margin: 0 0 1rem;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 0.125rem 0.75rem;
      padding: 0.625rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    li .well {
      grid-row: 1 / 5;
    }
    li > :not(.well) {
      grid-column: 2;
    }
    li strong {
      font-family: var(--story-font);
      font-size: 1.25rem;
      line-height: 1.2;
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
    @media (max-width: 900px) {
      /* Below the bars that stay at the top of a phone. */
      .arena {
        scroll-margin-top: 8rem;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .casts .lesson,
      .won app-delve-trophy {
        animation: none;
      }
    }
    @media (max-width: 640px) {
      .won {
        grid-template-columns: minmax(0, 1fr);
        justify-items: center;
        text-align: center;
        background: radial-gradient(ellipse at 50% 35%, #5a3f2c, #17131a 75%);
      }
      .won app-delve-trophy {
        max-width: 11rem;
      }
    }
    @media (max-height: 760px) {
      .arena {
        gap: 0.375rem;
        padding-block: 0.5rem;
      }
    }
  `,
  template: `
    @if (delve.descent(); as descent) {
      <div class="panel arena" #arena>
        @if (descent.phase === 'fight' && descent.fight; as fight) {
          @let sign = fighter.signOf(fight);
          <div class="title">
            <h3>{{ nameOf(fight, descent.floor) }}</h3>
            <span class="muted">Floor {{ descent.floor }}, {{ leftText(descent) }}</span>
          </div>
          @if (twist(descent.floor); as twist) {
            <p class="muted">
              <strong>{{ twist.name }}.</strong> {{ twist.text }}
            </p>
          }
          <app-delve-stage
            [of]="fight.monster"
            [rank]="fight.rank"
            [floor]="descent.floor"
            [mood]="sign ? 'coming' : fight.open > 0 ? 'open' : ''"
            [isWarded]="fight.ward > 0"
          />
          <progress
            class="life"
            aria-label="Its strength"
            [value]="fight.life / fight.mostLife"
          ></progress>
          <ng-container [ngTemplateOutlet]="vitals" />
          <p class="now" role="status">
            @if (fight.isScared) {
              <strong class="bonus">It has seen you, and it would much rather go home.</strong>
            } @else if (sign) {
              @if (sign === 'heavy' && fight.ward > 0) {
                <span class="bonus">Your ward is up.</span>
              } @else {
                <strong class="risky">{{ signs[sign] }}</strong>
                @if (fighter.lesson(); as spell) {
                  <span class="bonus"
                    >Everything waits for you this once. Tap {{ spell.name }}.</span
                  >
                }
              }
            } @else if (fight.happened) {
              <span [class.bonus]="isGoodNews(fight.happened)">{{
                happenings[fight.happened]
              }}</span>
            } @else {
              <span class="muted">{{
                fight.quirk
                  ? quirks[fight.quirk].text
                  : 'You’re fighting it. Cast spells to win faster.'
              }}</span>
            }
          </p>
          @if (fight.isScared) {
            <div class="buttons">
              <button type="button" class="special" (click)="fighter.letGo()">Let it go</button>
              <button type="button" (click)="fighter.fightAnyway()">Fight it anyway</button>
            </div>
          }
          <!-- These aren't disabled, or whoever plays with the keyboard would lose their place each time. -->
          <div class="casts" role="group" aria-label="Cast">
            @for (spell of fighter.prepared(); track spell.id) {
              <button
                type="button"
                [class.good]="fighter.canCast(spell) && isGood(spell, fight)"
                [class.lesson]="fighter.lesson() === spell"
                [attr.aria-disabled]="fighter.canCast(spell) ? null : true"
                (click)="fighter.cast(spell)"
              >
                <app-picture [of]="spell.picture" />
                {{ spell.name }}
                @if (waitText(spell, fight); as wait) {
                  <small>{{ wait }}</small>
                } @else if (spell.type) {
                  @switch (fighter.verdict(fight.monster, spell.type)) {
                    @case ('weak') {
                      <small class="bonus">Works well</small>
                    }
                    @case ('resists') {
                      <small class="risky">Works badly</small>
                    }
                    @default {
                      <small>{{ spell.text }}</small>
                    }
                  }
                } @else {
                  <small>{{ spell.text }}</small>
                }
              </button>
            }
          </div>
          <div class="casts bottles" role="group" aria-label="Drink">
            @for (bottle of bottles; track bottle.family) {
              <button
                type="button"
                [attr.aria-disabled]="fighter.canDrink(bottle.family) ? null : true"
                (click)="fighter.drink(bottle.family)"
              >
                <app-picture [of]="bottle.picture" />
                <span>
                  {{ bottle.name }}<br /><small>{{ bottle.text }}</small>
                </span>
              </button>
            }
          </div>
        } @else if (descent.phase === 'stairs') {
          <h3>{{ place(descent.floor) }}: floor {{ descent.floor }} is clear</h3>
          @if (wonOn(descent); as trophy) {
            <div class="won">
              <app-delve-trophy [of]="trophy" [isBig]="true" />
              <p>
                <strong>{{ trophy.name }}</strong><br />
                <span class="bonus">{{ trophyLine(trophy) }}, permanently</span>
              </p>
            </div>
          } @else {
            <app-delve-stage [floor]="descent.floor" />
          }
          @if (descent.drops) {
            <p>
              You found <span class="bonus">{{ descent.drops }}</span>.
            </p>
          }
          @if (descent.praise) {
            <p class="bonus">{{ descent.praise }}</p>
          }
          @if (descent.learned; as spell) {
            <p>
              There’s a spell chalked on the wall:
              <span class="bonus">{{ spell.name }}. {{ spell.text }}.</span>
            </p>
          }
          @if (descent.floor === lastFloor && !delve.ending()) {
            <div class="note">
              <p>
                There’s one page on this wall, and it isn’t finished. Somebody has left the chalk
                beside it.
              </p>
              <button type="button" class="special" (click)="readPage()">Read the last page</button>
            </div>
          }
          @if (noteOn(descent.floor); as note) {
            <div class="note">
              @for (line of note.lines; track $index) {
                <p>{{ line }}</p>
              }
            </div>
          }
          @if (twist(descent.floor + 1); as twist) {
            <p>
              Next, floor {{ descent.floor + 1 }}: <strong>{{ twist.name }}.</strong>
              {{ twist.text }}
              <span class="bonus">{{ twist.worth }} times as much lampblack.</span>
            </p>
          }
          <p class="muted">You get some of your health and stamina back on the stairs.</p>
        } @else {
          <h3>That was too much for you</h3>
          <app-delve-stage [floor]="descent.floor" />
          <p>
            You come round at the top of the stairs. You still have everything that you found, and
            every floor that you’ve cleared.
          </p>
          <ul class="advice">
            @for (line of advice(descent); track line) {
              <li>{{ line }}</li>
            }
          </ul>
          <button type="button" (click)="openTraining()">Go to training</button>
        }

        @if (descent.phase !== 'fight') {
          <ng-container [ngTemplateOutlet]="vitals" />
        }
        <div class="buttons">
          @if (descent.phase === 'stairs') {
            <button type="button" class="special" (click)="fighter.goDown()">
              Down to floor {{ descent.floor + 1 }}
            </button>
          }
          <button type="button" (click)="delve.leave()">Go home</button>
          @if (descent.phase !== 'lost') {
            <label
              class="check"
              title="Good for floors that you know. Your spells are weaker, and there’s no extra lampblack."
            >
              <input
                #auto
                type="checkbox"
                [checked]="delve.isAuto()"
                (change)="delve.isAuto.set(auto.checked)"
              />
              Fight by itself
            </label>
            <label class="check">
              <input
                #slow
                type="checkbox"
                [checked]="delve.isSlow()"
                (change)="delve.isSlow.set(slow.checked)"
              />
              Show moves for longer
            </label>
          }
        </div>
        @if (descent.phase === 'stairs' && delve.isAuto()) {
          <p class="muted">
            When it fights by itself, your spells are weaker and you get no extra lampblack for
            playing well.
          </p>
        }
      </div>
      @if (descent.phase === 'stairs') {
        <h2>Spells to bring</h2>
        <ng-container [ngTemplateOutlet]="spellList" />
      }
    } @else {
      <h2>The Long Stair{{ delve.best() > 0 ? ': you’ve cleared floor ' + delve.best() : '' }}</h2>
      <app-about topic="stair">
        Something waits on every floor. You hit it by yourself, and the spells that you cast do the
        rest. Each monster is weak to one type of spell, and shows what it’s about to do. You lose
        nothing if it beats you.
      </app-about>
      @if (parts().length > 1) {
        <app-switch
          data-tour="stair-parts"
          label="What to look at on the Stair"
          [options]="parts()"
          [(value)]="part"
        />
      }
      @switch (part()) {
        @case ('monsters') {
          <app-delve-bestiary />
        }
        @case ('margins') {
          <app-delve-margins />
        }
        @case ('trophies') {
          <app-delve-trophies />
        }
        @case ('writing') {
          <app-delve-writing />
        }
        @default {
          <ng-container [ngTemplateOutlet]="ready" />
        }
      }
    }

    <ng-template #ready>
      <div class="halves">
        <div>
          <div class="panel">
            <app-delve-stage [floor]="start()" />
            <div class="two">
              <div class="bar">
                <span>Health</span>
                <span>{{ attributes.health() * 100 | number: '1.0-0' }}%</span>
                <progress
                  class="health"
                  aria-label="Health"
                  [value]="attributes.health()"
                ></progress>
              </div>
              <div class="bar">
                <span>Stamina</span>
                <span>{{ attributes.stamina() * 100 | number: '1.0-0' }}%</span>
                <progress
                  class="stamina"
                  aria-label="Stamina"
                  [value]="attributes.stamina()"
                ></progress>
              </div>
            </div>
            @if (delve.starts().length > 1) {
              <label>
                Start on
                <select #which (change)="picked.set(+which.value)">
                  @for (floor of delve.starts(); track floor) {
                    <option [value]="floor" [selected]="floor === start()">
                      floor {{ floor }}
                    </option>
                  }
                </select>
              </label>
            }
            <p>
              <strong>{{ place(start()) }}.</strong> {{ outlook() }}
            </p>
            @if (start() < delve.best() / 2 && delve.best() > 20) {
              <p class="muted">
                You’ve been here so often that there isn’t much left to find. There’s more nearer to
                floor {{ delve.best() }}.
              </p>
            }
            @if (twistAhead(); as ahead) {
              <p>
                On floor {{ ahead.floor }}: <strong>{{ ahead.twist.name }}.</strong>
                {{ ahead.twist.text }}
                <span class="bonus">{{ ahead.twist.worth }} times as much lampblack.</span>
              </p>
            }
            @for (news of fighter.scouted(); track $index) {
              <p class="bonus">Your familiar found out: {{ news }}</p>
            }
            @if (fighter.helper(); as helper) {
              <p class="helper">
                <app-picture [of]="helper.familiar.id" />
                <span>{{ helper.familiar.name }} comes along. {{ helper.text }}</span>
              </p>
            }
            @if (fighter.hasTea()) {
              <p class="helper">
                <app-picture of="herbalism" />
                <span>
                  There’s a flask of nettle tea from your garden. You get more of your health back
                  after each floor.
                </span>
              </p>
            }
            @if (fighter.seesAll()) {
              <p class="helper">
                <app-picture of="thirdEye" />
                <span>Your Third eye shows you what every monster is weak to.</span>
              </p>
            }
            @if (delve.best() >= 10) {
              <label class="check">
                <input
                  #bare
                  type="checkbox"
                  [checked]="delve.isBare()"
                  (change)="delve.isBare.set(bare.checked)"
                />
                Go with empty hands
              </label>
              @if (delve.isBare()) {
                <p class="muted">
                  You leave your equipment, your bottles and your familiar at home, so only your
                  training counts. Clear the floor of a trophy like this, and it gets a laurel.
                </p>
              }
            }
            @if (outfits.outfits().length > 0 && !delve.isBare()) {
              <label>
                What to wear on the Stair
                <select #outfit (change)="outfits.wearOnStair(+outfit.value || null)">
                  <option value="" [selected]="!outfits.forStair()">What you’re wearing now</option>
                  @for (each of outfits.outfits(); track each.id) {
                    <option [value]="each.id" [selected]="each === outfits.forStair()">
                      {{ each.name }}
                    </option>
                  }
                </select>
              </label>
            }
            <button type="button" class="special" data-tour="stair-start" (click)="goIn()">
              Go down to floor {{ start() }}
            </button>
            <p class="muted">
              Your attributes and your equipment decide how strong you are.
              <button type="button" (click)="openTraining()">Go to training</button>
            </p>
          </div>
        </div>
        <div>
          <h2 data-tour="stair-spells">Spells to bring</h2>
          <ng-container [ngTemplateOutlet]="spellList" />
        </div>
      </div>
    </ng-template>

    <ng-template #vitals>
      <div class="two">
        <div class="bar">
          <span>Health</span>
          <span>
            {{ attributes.health() * attributes.mostHealth() | number: '1.0-0' }}/{{
              attributes.mostHealth()
            }}
          </span>
          <progress class="health" aria-label="Health" [value]="attributes.health()"></progress>
        </div>
        <div class="bar">
          <span>Stamina</span>
          <span>
            {{ fighter.staminaPoints() | number: '1.0-0' }}/{{ attributes.mostStamina() }}
          </span>
          <progress class="stamina" aria-label="Stamina" [value]="attributes.stamina()"></progress>
        </div>
      </div>
    </ng-template>

    <ng-template #spellList>
      <div class="panel">
        <p class="muted">
          You can bring {{ places() }}. You have {{ fighter.prepared().length }} with you.
        </p>
        <div class="casts">
          @for (spell of fighter.spells(); track spell.id) {
            @let isChosen = fighter.prepared().includes(spell);
            <button
              type="button"
              [class.active]="isChosen"
              [attr.aria-pressed]="isChosen"
              [disabled]="!isChosen && fighter.prepared().length >= places()"
              (click)="fighter.togglePrepared(spell)"
            >
              <app-picture [of]="spell.picture" />
              {{ spell.name }}
              <small>{{ spell.text }}</small>
            </button>
          }
        </div>
        @if (fighter.unknown().length > 0 && delve.best() >= 5) {
          <details>
            <summary>Strong spells that you don’t know yet: {{ fighter.unknown().length }}</summary>
            @for (spell of fighter.unknown(); track spell.id) {
              <p class="muted">{{ spell.text }}. {{ spell.clue }}</p>
            }
          </details>
        }
      </div>
    </ng-template>
  `,
})
export class DelveWatch {
  protected readonly delve = inject(DelveService);
  protected readonly attributes = inject(AttributeService);
  protected readonly fighter = inject(DelveFighter);
  private readonly view = inject(ViewState);
  private readonly injector = inject(Injector);
  private readonly arena = viewChild<ElementRef<HTMLElement>>('arena');

  protected readonly signs = SIGNS;
  protected readonly happenings = HAPPENINGS;
  protected readonly bottles = BOTTLES;
  protected readonly quirks = QUIRKS;
  protected readonly places = this.fighter.places;
  protected readonly outfits = inject(OutfitService);
  protected readonly lastFloor = LAST_PAGE_FLOOR;

  /** The parts of this screen, while the player is at home. */
  protected readonly part = signal<'down' | 'margins' | 'trophies' | 'monsters' | 'writing'>(
    'down',
  );
  protected readonly parts = computed(() => [
    { id: 'down' as const, name: 'Going down' },
    // Each comes once there's something in it, so that a new player isn't shown everything at once.
    ...(this.delve.best() >= 2 || this.delve.lampblack() >= FIRST_PRICE
      ? [{ id: 'margins' as const, name: 'Margins' }]
      : []),
    ...(this.delve.best() >= FLOORS_PER_BOSS
      ? [{ id: 'trophies' as const, name: 'Trophies' }]
      : []),
    ...(this.delve.best() > 0
      ? [
          { id: 'monsters' as const, name: 'What you’ve met' },
          { id: 'writing' as const, name: 'Her writing' },
        ]
      : []),
  ]);

  constructor() {
    this.fighter.learnStrong();
    // At home, because that is where the player reads it. A familiar can also come back while they look.
    effect(() => {
      if (!this.delve.descent() && this.delve.scouts() > 0)
        untracked(() => this.fighter.hearScouts());
    });
    this.delve.isAtDoor.set(true);
    this.delve.hasSeen.set(true);
    inject(DestroyRef).onDestroy(() => {
      this.delve.isAtDoor.set(false);
      this.fighter.scouted.set([]);
    });
  }

  /** Goes home from the last floor to read what is written there. */
  protected readPage(): void {
    this.delve.leave();
    this.part.set('writing');
  }

  /** The floor that the player picked, or else the deepest one where they can start. */
  protected readonly picked = signal<number | null>(null);
  protected readonly start = computed(() => {
    const starts = this.delve.starts();
    return starts.find((floor) => floor === this.picked()) ?? starts.at(-1)!;
  });
  /** What the player can expect of the next few floors. */
  protected readonly outlook = computed(() => {
    const { hands, spells } = this.fighter.power();
    const last = this.start() + FLOORS_PER_START - 1;
    const ratio = (hands + spells) / 2 / floorStrength(last);
    if (this.attributes.health() < 0.5) return 'You’re still hurt. It’s better to rest first.';
    if (ratio >= 1.4) return `You’re much stronger than anything up to floor ${last}.`;
    if (ratio >= 0.95) return `You should be able to clear floor ${last} if you cast well.`;
    if (ratio >= 0.7)
      return `Floor ${last} will be hard. Bring spells that work, and some bottles.`;
    return `You aren’t strong enough for floor ${last} yet, but you may get some of the way.`;
  });

  protected readonly twist = twistOn;
  /** The next floor with a rule of its own, if it's one of those before the player can stop. */
  protected readonly twistAhead = computed(() => {
    for (let floor = this.start(); floor < this.start() + FLOORS_PER_START; floor++) {
      const twist = twistOn(floor);
      if (twist) return { floor, twist };
    }
    return null;
  });

  /** The trophy that the player has just won on a floor, for the first time or again. */
  protected wonOn({ floor, isWon }: Descent): Trophy | null {
    if (!isWon) return null;
    return TROPHIES.find((each) => (floor - each.floor) % FLOORS_PER_TIER === 0) ?? null;
  }
  protected trophyLine(trophy: Trophy): string {
    return trophyText(trophy, this.delve.trophyValue(trophy));
  }

  /** What would have helped, the most important first. */
  protected advice({ floor, fight, drunk, power, stopped }: Descent): string[] {
    const { fighter } = this;
    const lines: string[] = [];
    const taken = fighter.prepared();
    if (fight) {
      const { name, weak } = fight.monster;
      const knows = fighter.verdict(fight.monster, weak) === 'weak';
      const answer = fighter.spells().find(({ type }) => type === weak);
      if (!knows) {
        lines.push(
          `You don’t know yet what ${name} can’t stand. Try a type of spell on it that you haven’t used.`,
        );
      } else if (answer && !taken.some(({ type }) => type === weak)) {
        lines.push(`${name} can’t stand ${TYPE_NAMES[weak]}. Bring ${answer.name} next time.`);
      }
    }
    if (taken.length < Math.min(fighter.places(), fighter.spells().length)) {
      lines.push('You had room for another spell.');
    }
    if (stopped === 0) {
      lines.push(
        'When a monster shows a move, the spell that stops it lights up. That also leaves it open to your next one.',
      );
    }
    if ((power.hands + power.spells) / 2 < floorStrength(floor) * 0.9) {
      lines.push('It was a good deal stronger than you. Training and better equipment both help.');
    }
    if (drunk.length === 0 && !this.delve.isBare() && twistOn(floor)?.id !== 'dry') {
      lines.push('You can drink one tonic, one tincture and one oil each time that you go down.');
    }
    return [...lines.slice(0, 2), 'Your health comes back in a few minutes.'];
  }

  protected goIn(): void {
    if (!this.fighter.start(this.start())) return;
    // Brings the fight onto a phone's screen, once Angular has drawn it. The tests have no real screen.
    afterNextRender(
      () => this.arena()?.nativeElement.scrollIntoView?.({ block: 'start', behavior: 'smooth' }),
      { injector: this.injector },
    );
  }

  protected openTraining(): void {
    this.view.characterArea.set('training');
    this.view.activeTab.set('Character');
  }

  protected leftText({ coming }: Descent): string {
    return coming.length === 0 ? 'the last one' : `${coming.length} more after this`;
  }

  protected noteOn(floor: number) {
    // Only when the player has just got there, and not each time that they pass it.
    return floor === this.delve.best() ? STAIR_NOTES.find((note) => note.floor === floor) : null;
  }

  protected isGood(spell: CombatSpell, fight: StairFight): boolean {
    if (this.fighter.signOf(fight)) return this.fighter.answers(spell, fight);
    return !!spell.type && this.fighter.verdict(fight.monster, spell.type) === 'weak';
  }

  protected isGoodNews(happened: NonNullable<Happening>): boolean {
    return ['stopped', 'dodged', 'interrupted', 'weak'].includes(happened);
  }

  /** Why the player can't cast a spell yet, or null. */
  protected waitText(spell: CombatSpell, fight: StairFight): string | null {
    const wait = fight.waits[spell.id] ?? 0;
    if (wait > 0) return `${Math.ceil(wait)} s`;
    return this.fighter.staminaPoints() < spell.stamina ? 'Too tired' : null;
  }

  protected place(floor: number): string {
    return placeOf(floor).name;
  }

  /** Its whole name, such as "Old Bucket Crab, hasty". */
  protected nameOf({ monster, rank, quirk }: StairFight, floor: number): string {
    const name = [variantOf(floor).name, rank === 'large' ? 'Large' : '', monster.name]
      .filter(Boolean)
      .join(' ');
    return quirk ? `${name}, ${QUIRKS[quirk].name}` : name;
  }
}
