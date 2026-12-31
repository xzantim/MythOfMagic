import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FESTIVAL_TEXTS, FIND_TEXTS } from './festival-texts.data';
import { FestivalPlanner } from './festival-planner.service';
import { FestivalScene } from './festival-scene';
import { FestivalService } from './festival.service';
import { FESTIVALS, Festival, nextStart } from './festivals.data';
import { GainText } from './gain-text';
import { PictureComponent } from './picture';
import { PrestigeService } from './prestige.service';
import { QuestNeeds } from './quest-needs';
import { QuietPlaceComponent } from './quiet-place';
import { TimePipe } from './time.pipe';

/**
 * The Festival area of the Explore tab: the festival that is on, with its quests and what turns up,
 * and the whole year. Explore only loads this, with all the words, when the player opens it.
 */
@Component({
  imports: [
    DatePipe,
    FestivalScene,
    GainText,
    PictureComponent,
    QuestNeeds,
    QuietPlaceComponent,
    TimePipe,
  ],
  selector: 'app-festival-ground',
  styles: `
    :host {
      display: block;
      margin-bottom: 1.5rem;
    }
    h3,
    h4,
    p,
    blockquote {
      margin: 0;
    }
    h3 {
      margin: 1.25rem 0 0.5rem;
    }
    h4 {
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.25;
    }
    article,
    .on {
      display: grid;
      gap: 0.625rem;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    .on {
      max-width: 42rem;
      border-color: #f4bd5859;
      background: linear-gradient(120deg, #f4bd5829, transparent 65%), var(--surface);
    }
    /* From edge to edge, at the top of the card. */
    app-festival-scene {
      margin: -0.75rem -0.75rem 0.125rem;
      border-radius: calc(var(--radius) - 1px) calc(var(--radius) - 1px) 0 0;
      overflow: hidden;
    }
    .on h2 {
      margin: 0;
    }
    .about,
    blockquote {
      color: var(--paper);
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.45;
    }
    .muted {
      color: var(--muted);
      font-size: 0.875rem;
    }
    .cards {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr));
      align-items: start;
    }
    .ready {
      border-color: var(--accent);
      background: linear-gradient(160deg, #f4bd581f, transparent 60%), var(--surface);
    }
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
      gap: 0.5rem;
      margin: 0.5rem 0 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: 3rem minmax(0, 1fr);
      gap: 0.75rem;
      align-items: center;
      padding: 0.5rem 0.625rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
    }
    li.missing {
      border-style: dashed;
      background: none;
      color: var(--muted);
    }
    li .well,
    .gap {
      width: 3rem;
      height: 3rem;
    }
    .gap {
      display: grid;
      place-items: center;
      font-family: var(--story-font);
      font-size: 1.5rem;
    }
    .year li {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.125rem 0.75rem;
    }
    .year .bonus,
    .year .muted {
      grid-column: 1 / -1;
    }
    .year button {
      grid-column: 1 / -1;
      margin-top: 0.375rem;
    }
  `,
  template: `
    @if (!planner.isOpen()) {
      <app-quiet-place of="festival" />
      <h2>Festival</h2>
      <p class="hint">
        The valley celebrates five times a year. You’ll be invited once people know you, so put up a
        building, craft your first item on the Crafting tab, or finish a dig.
      </p>
    } @else {
      @if (festivals.current(); as current) {
        @let festival = current.festival;
        @let words = texts[festival.id];
        <section class="on">
          <app-festival-scene [of]="festival.id" />
          <h2>{{ festival.name }}</h2>
          <p class="about">{{ words.about }}</p>
          <p class="muted">
            {{ current.isLit ? 'Your candle burns until' : 'Until' }}
            {{ lastDay(current.to) | date: 'EEEE d MMMM' }}. What you haven’t finished by then waits
            for the next time.
          </p>
          @if (current.isLit) {
            @if (isLeaving()) {
              <div class="buttons">
                <button type="button" (click)="putOut()">Blow it out</button>
                <button type="button" (click)="isLeaving.set(false)">Let it burn</button>
              </div>
            } @else {
              <button type="button" (click)="isLeaving.set(true)">Blow the candle out early</button>
            }
          }
        </section>

        <h3>Quests ({{ doneCount() }} of {{ festival.quests.length }})</h3>
        <div class="cards">
          @for (quest of festival.quests; track quest.title) {
            @let state = festivals.round()?.quests?.[$index];
            @let isReady = planner.ready()[$index];
            <article [class.ready]="isReady">
              <div class="card-top">
                <app-picture class="well" [of]="words.quests[$index].picture" />
                <div>
                  <h4>{{ quest.title }}</h4>
                  <p class="muted">{{ words.quests[$index].who }}</p>
                </div>
              </div>
              @if (state?.isDone) {
                <blockquote>“{{ words.quests[$index].thanks }}”</blockquote>
                <p class="bonus"><app-gain-text [text]="gained()[quest.title] ?? 'Done'" /></p>
              } @else if (state) {
                <blockquote>“{{ words.quests[$index].ask }}”</blockquote>
                <app-quest-needs active [quest]="quest" [goals]="state.goals" />
                <div class="gives">
                  <span class="caption">You get</span>
                  <app-gain-text [text]="planner.rewardText(quest, isReady)" />
                </div>
                <button
                  type="button"
                  class="special"
                  [disabled]="!isReady"
                  (click)="finish($index, quest.title)"
                >
                  Hand it in
                </button>
              }
            </article>
          }
        </div>

        <h3>What you’ve collected ({{ countOf(festival) }} of {{ festival.finds.length }})</h3>
        @if (festivals.hasAll(festival)) {
          <p class="bonus">{{ festival.rewardText }}, permanently</p>
        } @else {
          <p>
            Something turns up every 40 minutes, even while you’re away. The next one comes in about
            {{ festivals.secondsToFind() | time }}. All of them together give you
            {{ inside(festival.rewardText) }}, permanently.
          </p>
        }
        <ul>
          @for (find of festival.finds; track find.id) {
            @if (has(find.id)) {
              <li>
                <app-picture class="well" [of]="finds[find.id]" />
                <div>
                  <h4>{{ find.name }}</h4>
                  <p class="muted">{{ finds[find.id].note }}</p>
                </div>
              </li>
            } @else {
              <li class="missing">
                <span class="gap" aria-hidden="true">?</span>
                <span>Not found yet</span>
              </li>
            }
          }
        </ul>
      } @else {
        <h2>Festival</h2>
        <p class="hint">
          It’s an ordinary day in the valley. The next festival is {{ next().name }}, on
          {{ next().from | date: 'd MMMM' }}.
        </p>
      }

      <h3>The year</h3>
      <p class="hint">
        @if (prestige.rewrites() === 0) {
          Once you’ve rewritten the myth, one candle can start any of them for ten days, so you
          don’t have to wait for the date.
        } @else if (festivals.current()) {
          One candle can start any of these for ten days, once the festival that’s on now is over.
        } @else {
          You don’t have to wait for the date. Put a candle in your window, and the valley
          celebrates any of these with you for ten days.
        }
      </p>
      <ul class="year">
        @for (each of year(); track each.festival.id) {
          <li>
            <h4>{{ each.festival.name }}</h4>
            <span>{{ countOf(each.festival) }} of {{ each.festival.finds.length }}</span>
            <span class="muted">{{ each.from | date: 'd MMMM y' }}</span>
            @if (festivals.hasAll(each.festival)) {
              <span class="bonus">{{ each.festival.rewardText }}</span>
            } @else {
              <span class="muted">For all of its things: {{ each.festival.rewardText }}</span>
            }
            @if (prestige.rewrites() > 0 && !festivals.current()) {
              <button
                type="button"
                [disabled]="!planner.canLight()"
                (click)="planner.light(each.festival)"
              >
                {{ planner.canLight() ? 'Light a candle for it' : 'You need a whole candle' }}
              </button>
            }
          </li>
        }
      </ul>
    }
  `,
})
export class FestivalGround {
  protected readonly planner = inject(FestivalPlanner);
  protected readonly festivals = inject(FestivalService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly texts = FESTIVAL_TEXTS;
  protected readonly finds = FIND_TEXTS;

  /** What the player got for each quest that they have just handed in, by its title. */
  protected readonly gained = signal<Record<string, string>>({});
  protected readonly isLeaving = signal(false);
  protected readonly doneCount = computed(
    () => this.festivals.round()?.quests.filter(({ isDone }) => isDone).length ?? 0,
  );
  /** Every festival, the next one first. The dates only change from one day to the next. */
  private readonly today = computed(() => new Date(this.festivals.now()).setHours(0, 0, 0, 0));
  protected readonly year = computed(() =>
    FESTIVALS.map((festival) => ({ festival, from: nextStart(festival, this.today()) })).sort(
      (a, b) => a.from.getTime() - b.from.getTime(),
    ),
  );
  protected readonly next = computed(() => {
    const [{ festival, from }] = this.year();
    return { name: festival.name, from };
  });

  constructor() {
    // The player has seen what turned up once they leave this page.
    inject(DestroyRef).onDestroy(() => this.festivals.fresh.set([]));
  }

  protected has(id: string): boolean {
    return this.festivals.finds().includes(id);
  }

  protected countOf({ finds }: Festival): number {
    return finds.filter(({ id }) => this.has(id)).length;
  }

  /** A festival is over at midnight, so its last day is the one before. */
  protected lastDay(to: number): number {
    return to - 1;
  }

  /** A bonus in the middle of a sentence. */
  protected inside(text: string): string {
    return text.replace(/^Candles/, 'candles that');
  }

  protected finish(index: number, title: string): void {
    const text = this.planner.finish(index);
    if (text) this.gained.update((all) => ({ ...all, [title]: text }));
  }

  protected putOut(): void {
    this.isLeaving.set(false);
    this.planner.putOut();
  }
}
