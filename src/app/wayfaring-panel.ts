import { PercentPipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { EggService } from './egg.service';
import { FAMILIARS, FamiliarId } from './familiars.data';
import { FamiliarService } from './familiar.service';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { GainText } from './gain-text';
import { Amounts, PotionId, RESOURCE_NAMES } from './game.data';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { POTIONS, Potion, tonicBottles, tonicSaves } from './potions.data';
import { PrestigeService } from './prestige.service';
import { TimePipe } from './time.pipe';
import { TripScene } from './trip-scene';
import {
  ALL_NOTES,
  MAX_WAYFARING,
  PLACES,
  Place,
  PlaceId,
  TRIP_HOURS,
  describeHours,
} from './wayfaring.data';
import { Trip, WayfaringService } from './wayfaring.service';

/** The trips of the familiars that stay at home, and a small form to send the next one. */
@Component({
  imports: [AmountPipe, Cost, GainText, PercentPipe, PictureComponent, TimePipe, TripScene],
  selector: 'app-wayfaring-panel',
  styles: `
    :host {
      display: block;
      max-width: var(--game-width);
      margin-bottom: 1.5rem;
    }
    /* The bar under it is line enough. */
    h2 {
      margin-bottom: 0.375rem;
      padding: 0;
      background: none;
    }
    .level {
      width: 100%;
      margin-bottom: 0.75rem;
    }
    .trip,
    .form {
      display: grid;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
      font-variant-numeric: tabular-nums;
    }
    /* Where the familiar goes, from edge to edge at the top. It keeps its height while it loads. */
    .view {
      position: relative;
      height: 6.25rem;
      margin: -0.75rem -0.75rem 0.125rem;
      border-radius: calc(var(--radius) - 1px) calc(var(--radius) - 1px) 0 0;
      background: var(--well);
      overflow: hidden;
    }
    app-trip-scene {
      animation: arrive 0.3s;
    }
    @keyframes arrive {
      from {
        opacity: 0;
      }
    }
    /* The familiar walks across the picture and back. */
    .walker {
      position: absolute;
      bottom: 0.25rem;
      width: 2.5rem;
      height: 2.5rem;
      border-width: 2px;
      border-radius: 50%;
      box-shadow: 0 3px 8px #000000a6;
      transition: left 0.6s linear;
    }
    .home .walker {
      border-color: var(--accent);
    }
    @media (prefers-reduced-motion: reduce) {
      app-trip-scene {
        animation: none;
      }
      .walker {
        transition: none;
      }
    }
    .home {
      border-color: var(--accent);
      background: linear-gradient(160deg, #f4bd581f, transparent 60%), var(--surface);
    }
    .trip p,
    .form p {
      margin: 0;
    }
    .trip progress {
      width: 100%;
      color: var(--bonus);
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    label {
      display: grid;
      grid-template-columns: 3.5rem minmax(0, 1fr);
      gap: 0.5rem;
      align-items: center;
    }
    select {
      width: 100%;
    }
    blockquote {
      margin: 0 0 0.75rem;
      padding-left: 0.75rem;
      border-left: 3px solid var(--accent-deep);
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.5;
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
  `,
  template: `
    <h2>Wayfaring: level {{ wayfaring.level() }}</h2>
    @if (wayfaring.level() < maxLevel) {
      <progress
        class="level"
        aria-label="Wayfaring progress to the next level"
        [value]="wayfaring.progress()"
      ></progress>
    }

    <div class="halves">
      <div>
        @if (game.lastTrip(); as last) {
          <div class="trip home" role="status">
            <p>
              {{ last.name }} brought
              <strong class="bonus"><app-gain-text [text]="last.finds" /></strong>.
            </p>
            @if (last.extra) {
              <p class="bonus"><app-gain-text [text]="last.extra" /></p>
            }
            @if (last.note) {
              <blockquote>{{ last.note }}</blockquote>
            }
          </div>
        }

        @for (trip of wayfaring.trips(); track trip.familiar) {
          <div class="trip" [class.home]="trip.secondsLeft === 0">
            <div class="view">
              @defer (on immediate) {
                <app-trip-scene [place]="where(trip.place)" />
              }
              <app-picture
                class="well walker"
                [of]="eggs.look(trip.familiar)"
                [style.left.%]="walked(trip)"
              />
            </div>
            <p>
              <strong>{{ who(trip.familiar).name }}</strong>
              @if (trip.secondsLeft === 0) {
                is back from {{ inText(where(trip.place)) }}.
              } @else {
                has gone to {{ inText(where(trip.place)) }}. Back in
                @let left = trip.secondsLeft / game.tripSpeed();
                {{ left | time }}.
              }
            </p>
            @if (trip.secondsLeft === 0) {
              <div class="buttons">
                <button type="button" class="special" (click)="game.welcomeHome(trip)">
                  See what it found
                </button>
                <!-- In Nan Aldery's telling a familiar that comes home stays there. -->
                @if (!familiars.resting()) {
                  <button type="button" (click)="again(trip)">Collect and resend</button>
                }
              </div>
            } @else {
              <progress
                aria-label="How far the trip is"
                [value]="trip.length - trip.secondsLeft"
                [max]="trip.length"
              ></progress>
              <div class="buttons">
                @if (leaving() === trip.familiar) {
                  <button type="button" (click)="callBack(trip)">Come home with nothing</button>
                  <button type="button" (click)="leaving.set(null)">Carry on</button>
                } @else {
                  <button type="button" (click)="leaving.set(trip.familiar)">Call back</button>
                }
              </div>
            }
          </div>
        }

        @if (wayfaring.trips().length < wayfaring.most()) {
          @if (familiars.resting()) {
            <p class="hint">
              Your familiars are staying at home in this telling, so nobody can go on a trip.
            </p>
          } @else if (wayfaring.atHome().length === 0) {
            <p class="hint">
              Any familiar you leave at home can go on trips for you. Find another one, or leave the
              one travelling with you behind, under Familiars on the Equipment tab.
            </p>
          } @else {
            <div class="form">
              <div class="view">
                @defer (on immediate) {
                  <app-trip-scene [place]="place()" />
                }
              </div>
              <label>
                Send
                <select
                  [value]="familiar()?.id"
                  (change)="chosenFamiliar.set($any($event.target).value)"
                >
                  @for (each of wayfaring.atHome(); track each.id) {
                    <option [value]="each.id" [selected]="each.id === familiar()?.id">
                      {{ each.name }}, level {{ familiars.level(each.id) }}
                    </option>
                  }
                </select>
              </label>
              <label>
                to
                <select [value]="place().id" (change)="chosenPlace.set($any($event.target).value)">
                  @for (each of open(); track each.id) {
                    <option [value]="each.id" [selected]="each.id === place().id">
                      {{ each.name }}{{ likes(each) ? ' ♥' : '' }}
                    </option>
                  }
                </select>
              </label>
              <label>
                for
                <select [value]="hours()" (change)="hours.set(+$any($event.target).value)">
                  @for (each of lengths; track each) {
                    <option [value]="each" [selected]="each === hours()">
                      {{ describeHours(each) }}
                    </option>
                  }
                </select>
              </label>
              @if (tonics().length > 0) {
                <label>
                  with
                  <select
                    [value]="tonic()?.id ?? 'none'"
                    (change)="chooseTonic($any($event.target).value)"
                  >
                    <option value="none" [selected]="!tonic()">no tonic</option>
                    @for (each of tonics(); track each.id) {
                      <option [value]="each.id" [selected]="each === tonic()">
                        {{ names[each.id] }} ({{ floor(game.amounts()[each.id]) | amount }})
                      </option>
                    }
                  </select>
                </label>
              }
              <div class="gives">
                <span class="caption">You get</span>
                <span>{{ place().brings }}, now about <app-gain-text [text]="expected()" /></span>
                <span
                  >{{ leadChance() | percent }} chance of a lead or a scrap of map for your
                  digs</span
                >
                @if (likes(place())) {
                  <span>{{ familiar()?.name }} knows the way: +50%</span>
                }
                @if (tonic(); as chosen) {
                  <span>
                    Back {{ tonicSaves(chosen.tier) | percent }} sooner, in
                    {{ (hours() * 3600 * (1 - tonicSaves(chosen.tier))) / game.tripSpeed() | time }}
                  </span>
                } @else if (game.tripSpeed() > 1) {
                  <span>Back in {{ (hours() * 3600) / game.tripSpeed() | time }}</span>
                }
              </div>
              @if (tonic(); as chosen) {
                <app-cost [cost]="tonicCost(chosen)" />
              } @else {
                <p class="hint">Costs nothing.</p>
              }
              <button type="button" [disabled]="!canPay()" (click)="send()">Send</button>
            </div>
          }
        }
      </div>
      <div>
        @if (wayfaring.trips().length > 0 && prestige.hasRituals()) {
          <p class="hint">
            @if (prestige.ritualSeconds().moonwell > 0) {
              <span class="bonus">
                Your Moonwell lights the way home: trips go twice as fast.
              </span>
            } @else {
              While a Moonwell ritual is on, trips go twice as fast.
            }
          </p>
        }
        @if (nextUp(); as text) {
          <p class="hint">{{ text }}</p>
        }
        <p class="hint">
          Familiars wait at the door until you let them in. Trips carry on when you rewrite the
          myth.
        </p>
        @if (wayfaring.noteCount() > 0) {
          <details>
            <summary>Notes from the road: {{ wayfaring.noteCount() }} of {{ allNotes }}</summary>
            @for (each of noted(); track each.name) {
              <h3>{{ each.name }}</h3>
              @for (note of each.notes; track note) {
                <blockquote>{{ note }}</blockquote>
              }
            }
          </details>
        }
      </div>
    </div>
  `,
})
export class WayfaringPanel {
  protected readonly game = inject(GameService);
  protected readonly wayfaring = inject(WayfaringService);
  protected readonly eggs = inject(EggService);
  protected readonly familiars = inject(FamiliarService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly maxLevel = MAX_WAYFARING;
  protected readonly allNotes = ALL_NOTES;

  protected readonly chosenFamiliar = signal<FamiliarId | null>(null);
  protected readonly chosenPlace = signal<PlaceId | null>(null);
  protected readonly hours = signal(2);
  protected readonly lengths = TRIP_HOURS;
  protected readonly describeHours = describeHours;
  protected readonly names = RESOURCE_NAMES;
  protected readonly floor = Math.floor;
  protected readonly tonicSaves = tonicSaves;

  private readonly chosenTonic = signal<PotionId | null>(null);
  protected readonly tonics = computed(() =>
    POTIONS.filter(({ id, family }) => family.id === 'plants' && this.game.amounts()[id] >= 1),
  );
  /** The tonic for the next trip. It goes back to none for the one after, because it costs a lot. */
  protected readonly tonic = computed<Potion | null>(
    () => this.tonics().find(({ id }) => id === this.chosenTonic()) ?? null,
  );
  protected readonly canPay = computed(() => {
    const tonic = this.tonic();
    return !tonic || this.game.canAfford(this.tonicCost(tonic));
  });
  protected readonly leadChance = computed(() => {
    const familiar = this.familiar();
    return familiar ? this.game.leadChance(familiar, this.place(), this.hours()) : 0;
  });

  /** The familiar that the player may want to call back. They have to say so twice. */
  protected readonly leaving = signal<FamiliarId | null>(null);

  protected callBack(trip: Trip): void {
    this.leaving.set(null);
    this.game.callBack(trip);
  }

  constructor() {
    // The finds are old news once the player has looked at something else.
    inject(DestroyRef).onDestroy(() => this.game.lastTrip.set(null));
  }

  /** The one that would go. The choice can have left since, and then it is the first one at home. */
  protected readonly familiar = computed(() => {
    const atHome = this.wayfaring.atHome();
    return atHome.find(({ id }) => id === this.chosenFamiliar()) ?? atHome.at(0);
  });
  protected readonly open = computed(() => PLACES.filter((place) => this.game.canVisit(place)));
  protected readonly place = computed(
    () =>
      this.open().find(({ id }) => id === this.chosenPlace()) ??
      this.open().find((place) => this.likes(place)) ??
      this.open()[0],
  );
  protected readonly expected = computed(() => {
    const familiar = this.familiar();
    return familiar ? this.game.expectedFinds(familiar, this.place(), this.hours()) : '';
  });
  /** What the next levels bring. */
  protected readonly nextUp = computed(() => {
    const place = PLACES.find(({ level }) => level > this.wayfaring.level());
    const trips = this.wayfaring.nextTripLevel();
    const parts = [
      place ? `${place.name} opens at level ${place.level}.` : '',
      trips ? `At level ${trips} you can send one more at the same time.` : '',
    ];
    return parts.filter(Boolean).join(' ');
  });
  protected readonly noted = computed(() =>
    PLACES.map(({ id, name, notes }) => ({
      name,
      notes: notes.slice(0, this.wayfaring.notes()[id] ?? 0),
    })).filter(({ notes }) => notes.length > 0),
  );

  protected who(id: FamiliarId) {
    return FAMILIARS.find((each) => each.id === id)!;
  }

  protected where(id: PlaceId): Place {
    return PLACES.find((each) => each.id === id)!;
  }

  /**
   * Where the familiar is in the picture, in percent from the left. It is at the far end when half of
   * the time is over. In whole steps, so that the browser doesn't paint it ten times a second.
   */
  protected walked({ length, secondsLeft }: Trip): number {
    const part = length > 0 ? secondsLeft / length : 0;
    return 4 + Math.round(76 * (1 - Math.abs(2 * part - 1)));
  }

  /** The place's name in the middle of a sentence. */
  protected inText({ name }: Place): string {
    return name.replace('The', 'the');
  }

  protected likes({ likedBy }: Place): boolean {
    const familiar = this.familiar();
    return !!familiar && likedBy.includes(familiar.id);
  }

  protected chooseTonic(id: string): void {
    this.chosenTonic.set(id === 'none' ? null : (id as PotionId));
  }

  protected tonicCost({ id }: Potion): Amounts {
    return { [id]: tonicBottles(this.hours()) };
  }

  protected send(): void {
    const familiar = this.familiar();
    if (familiar) this.game.sendOnTrip(familiar, this.place(), this.hours(), this.tonic());
    this.chosenTonic.set(null);
  }

  protected again(trip: Trip): void {
    this.game.welcomeHome(trip);
    // A trip from an older save can have a length that isn't on the list any more.
    const hours = TRIP_HOURS.filter((each) => each <= trip.hours).at(-1) ?? TRIP_HOURS[0];
    this.game.sendOnTrip(this.who(trip.familiar), this.where(trip.place), hours);
  }
}
