import { PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  CROSSES,
  FAMILY_FACTOR,
  GARDEN_PLANTS,
  PLANT_BY_ID,
  Plant,
  PlantId,
  SEEDS,
  WIDEST,
  effectText,
  plantText,
} from './garden.data';
import { About } from './about';
import { PLANT_TEXTS, SPROUT, plantDrawing } from './garden-texts.data';
import { GardenService } from './garden.service';
import { combineEffects } from './paths.data';
import { PictureComponent } from './picture';
import { TimePipe, formatTime } from './time.pipe';

/** The Garden area of the Gather tab: the plots, what stands on them and the seed book. */
@Component({
  imports: [About, PercentPipe, PictureComponent, TimePipe],
  selector: 'app-garden-bed',
  styles: `
    .plots {
      display: grid;
      grid-template-columns: repeat(var(--size), minmax(0, 1fr));
      gap: 0.375rem;
      box-sizing: border-box;
      max-width: calc(var(--size) * 5rem);
      margin-bottom: 1rem;
    }
    .plot {
      position: relative;
      display: grid;
      place-items: center;
      aspect-ratio: 1;
      padding: 0;
      border-radius: 10px;
      background: radial-gradient(circle at 50% 35%, #4a382b, #2d231d);
      box-shadow: var(--sunk);
      /* A long press moves nothing here, and shouldn't open a menu. */
      touch-action: manipulation;
    }
    .plot app-picture {
      width: 80%;
      height: 80%;
    }
    .plot .young {
      width: 50%;
      height: 50%;
    }
    .plot.active {
      outline: 2px solid var(--accent);
      outline-offset: 1px;
    }
    .plot.family {
      border-color: var(--bonus);
    }
    .plot .maybe {
      color: var(--accent);
      font-size: 1.25rem;
      font-weight: 650;
    }
    .plot progress {
      position: absolute;
      right: 12%;
      bottom: 8%;
      left: 12%;
      width: auto;
      height: 4px;
      margin: 0;
    }
    .panel {
      display: grid;
      gap: 0.5rem;
      max-width: 40rem;
      margin-bottom: 1rem;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    .panel p,
    .panel h3,
    li p {
      margin: 0;
    }
    .who {
      display: flex;
      gap: 0.75rem;
      align-items: center;
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    label {
      display: grid;
      gap: 0.25rem;
      max-width: 30rem;
      margin-bottom: 0.75rem;
    }
    select {
      width: 100%;
    }
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
      gap: 0.5rem;
      max-width: 76rem;
      margin: 0 0 1rem;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 0.25rem 0.75rem;
      align-content: start;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      font-size: 0.875rem;
    }
    li .well {
      grid-row: span 4;
    }
    .muted {
      color: var(--muted);
    }
    .unknown {
      display: grid;
      place-items: center;
      color: var(--muted);
      font-size: 1.25rem;
    }
  `,
  template: `
    <h2>Your garden: {{ garden.crosses() }} of {{ all }} crosses</h2>
    <app-about topic="garden">
      Every plant gives a bonus once it’s fully grown. Two different plants next to an empty plot
      can cross, and then something new comes up there. Corners count as next to each other.
    </app-about>
    <div class="halves">
      <div>
        <label>
          Tap an empty plot to plant
          <select #seeds (change)="choose(seeds.value)">
            @for (plant of garden.known(); track plant.id) {
              <option [value]="plant.id" [selected]="plant.id === seed()">
                {{ plant.name }}{{ standing(plant.id) }}
              </option>
            }
          </select>
        </label>
        @if (seed(); as id) {
          <p class="hint">{{ gives(id) }}</p>
        }

        <div class="plots" [style.--size]="garden.size()">
          @for (plot of garden.open(); track plot) {
            @let content = garden.plots()[plot];
            @let isRipe = garden.isRipe(plot);
            <button
              type="button"
              class="plot"
              [class.active]="plot === chosen()"
              [class.family]="isRipe && garden.factorAt(plot) > 1"
              [attr.aria-label]="label(plot)"
              (click)="tap(plot)"
            >
              @if (content && isRipe) {
                <app-picture [of]="draw(content.plant)" />
              } @else if (content) {
                <app-picture class="young" [of]="sprout" />
                <progress [value]="grown(plot)"></progress>
              } @else if (garden.promising().includes(plot)) {
                <span class="maybe">?</span>
              }
            </button>
          }
        </div>
      </div>
      <div>
        @if (chosen() !== null) {
          @let plot = chosen()!;
          @let plant = plantOn(plot);
          <div class="panel" aria-live="polite">
            @if (moving()) {
              <p>
                Tap the plot to move it to. If something is growing there, the two change places.
              </p>
              <div class="buttons">
                <button type="button" (click)="moving.set(false)">Leave it here</button>
              </div>
            } @else {
              <div class="who">
                <app-picture class="well" [of]="garden.isRipe(plot) ? draw(plant.id) : sprout" />
                <div>
                  <h3>{{ garden.isKnown(plant.id) ? plant.name : 'Something new' }}</h3>
                  @if (garden.isRipe(plot)) {
                    <p class="bonus">{{ worth(plot) }}</p>
                  } @else {
                    <p>Fully grown in {{ garden.secondsLeft(plot) | time }}</p>
                  }
                </div>
              </div>
              @if (!garden.isKnown(plant.id)) {
                <p>You didn’t plant this. You’ll see what it is when it’s fully grown.</p>
              }
              <div class="buttons">
                <button type="button" (click)="moving.set(true)">Move</button>
                <button type="button" class="risky" (click)="digUp(plot)">Dig up</button>
              </div>
            }
          </div>
        } @else if (garden.promising().length > 0) {
          <p class="hint">
            Something new could come up where you see a question mark. Give it time.
          </p>
        }

        @if (garden.working().length > 0) {
          <div class="panel">
            <p class="gives">
              <span class="caption">Your garden gives</span>
              @for (total of totals(); track total) {
                <span>{{ total }}</span>
              }
            </p>
          </div>
        }
        <p class="hint">
          Nothing withers, and your garden stays when you rewrite the myth. Only one of each kind of
          plant gives its bonus. You get {{ more | percent }} more from a plant next to one of its
          parents, or next to one that came from it.
        </p>
        @if (garden.nextSize(); as next) {
          <p class="hint">
            With {{ next.crosses }} crosses, your garden grows to {{ next.size }} by
            {{ next.size }} plots.
          </p>
        }
      </div>
    </div>

    <h2>Seed book: {{ garden.known().length }} of {{ total }} plants</h2>
    @if (garden.known().length - garden.crosses() < seedCount) {
      <p class="hint">You find new seeds now and then while you’re foraging.</p>
    }
    <ul>
      @for (plant of listed(); track plant.id) {
        <li>
          @if (garden.isKnown(plant.id)) {
            <app-picture class="well" [of]="draw(plant.id)" />
            <strong>{{ plant.name }}</strong>
            <span class="bonus">{{ text(plant) }}</span>
            <span class="muted">
              {{ parentsOf(plant) }} Takes {{ plant.minutes * 60 | time }} to grow.
            </span>
            <p>{{ texts[plant.id].looks }}</p>
          } @else {
            <span class="well unknown" aria-hidden="true">?</span>
            <strong>Not found yet</strong>
            <p>{{ texts[plant.id].clue }}</p>
          }
        </li>
      }
    </ul>
    @if (hidden() > 0) {
      <p class="hint">
        There {{ hidden() === 1 ? 'is 1 more cross' : 'are ' + hidden() + ' more crosses' }} to
        find. You get a clue for each one once you’ve found the first of its parents.
      </p>
    }
  `,
})
export class GardenBed {
  protected readonly garden = inject(GardenService);
  protected readonly all = CROSSES.length;
  protected readonly total = GARDEN_PLANTS.length;
  protected readonly seedCount = SEEDS.length;
  protected readonly more = FAMILY_FACTOR - 1;
  protected readonly texts = PLANT_TEXTS;
  protected readonly sprout = SPROUT;
  protected readonly draw = plantDrawing;
  protected readonly text = plantText;

  private readonly wanted = signal<PlantId | null>(null);
  /** What the player plants when they tap an empty plot. */
  protected readonly seed = computed(() => this.wanted() ?? this.garden.known()[0]?.id ?? null);
  private readonly tapped = signal<number | null>(null);
  /** The plot that the player looks at, as long as something stands on it. */
  protected readonly chosen = computed(() => {
    const plot = this.tapped();
    return plot !== null && this.garden.plots()[plot] ? plot : null;
  });
  protected readonly moving = signal(false);

  /** The known plants, and those that the player has a clue for. The newest kinds come first. */
  protected readonly listed = computed(() => {
    const hasClue = ({ id, parents }: Plant) =>
      !this.garden.isKnown(id) && !!parents && this.garden.isKnown(parents[0]);
    return [...GARDEN_PLANTS.filter(hasClue), ...[...this.garden.known()].reverse()];
  });
  protected readonly hidden = computed(
    () => CROSSES.length - this.listed().filter(({ parents }) => parents).length,
  );

  /** What the whole garden gives, with one line for each effect. */
  protected readonly totals = computed(() => {
    const factors = combineEffects(this.garden.effectSources().map(({ effects }) => effects));
    const effects = new Set(this.garden.working().map(({ plant }) => plant.effect));
    return [...effects].map((effect) => effectText(effect, Math.abs(factors[effect] - 1)));
  });

  constructor() {
    this.garden.hasLooked.set(true);
  }

  protected choose(id: string): void {
    this.wanted.set(this.garden.known().find((plant) => plant.id === id)?.id ?? null);
  }

  protected tap(plot: number): void {
    const from = this.chosen();
    const isMove = this.moving() && from !== null;
    this.moving.set(false);
    if (isMove) {
      this.garden.move(from, plot);
      this.tapped.set(plot);
    } else if (this.garden.plots()[plot]) {
      this.tapped.set(plot === from ? null : plot);
    } else {
      this.tapped.set(null);
      this.garden.sow(plot, this.seed()!);
    }
  }

  protected digUp(plot: number): void {
    this.garden.digUp(plot);
    this.tapped.set(null);
  }

  protected plantOn(plot: number): Plant {
    return PLANT_BY_ID.get(this.garden.plots()[plot]!.plant)!;
  }

  /** How much of the time that a plant needs has passed, from 0 to 1. */
  protected grown(plot: number): number {
    return 1 - this.garden.secondsLeft(plot) / (this.plantOn(plot).minutes * 60);
  }

  /** What a kind of plant does, and how long it takes. */
  protected gives(id: PlantId): string {
    const plant = PLANT_BY_ID.get(id)!;
    return `${plantText(plant)}, fully grown after ${formatTime(plant.minutes * 60)}`;
  }

  /** What the seed list says about a plant that is in the garden already. */
  protected standing(id: PlantId): string {
    return this.garden.plots().some((plot) => plot?.plant === id) ? ' – planted' : '';
  }

  /** What a grown plant does where it stands. */
  protected worth(plot: number): string {
    const plant = this.plantOn(plot);
    const counted = this.garden.working().find((each) => each.plant === plant)!;
    if (counted.plot !== plot) return 'Another one of these gives the bonus already';
    if (counted.factor === 1) return plantText(plant);
    return `${plantText(plant, counted.factor)}, with one of its family next to it`;
  }

  protected parentsOf({ parents }: Plant): string {
    if (!parents) return 'Found while foraging.';
    const [first, second] = parents.map((id) => PLANT_BY_ID.get(id)!.name.toLowerCase());
    return `A cross of ${first} and ${second}.`;
  }

  protected label(plot: number): string {
    const place = `Row ${Math.floor(plot / WIDEST) + 1}, plot ${(plot % WIDEST) + 1}`;
    const content = this.garden.plots()[plot];
    if (!content) {
      return `${place}: empty${this.garden.promising().includes(plot) ? ', something new could come up' : ''}`;
    }
    const { id, name } = this.plantOn(plot);
    const known = this.garden.isKnown(id) ? name : 'something new';
    return `${place}: ${known}${this.garden.isRipe(plot) ? '' : ', still growing'}`;
  }
}
