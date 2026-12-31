import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { FamiliarService } from './familiar.service';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { PrestigeService } from './prestige.service';
import { QuestPlanner } from './quest-planner.service';
import {
  FIRST_PATTERN,
  SHAPINGS,
  SHAPING_REST,
  Shaping,
  shapingSeconds,
  shapingText,
} from './shaping.data';
import { SHAPING_CARDS, paceOf } from './shaping-cards.data';
import { AnimationService } from './animation.service';
import { AttributeService } from './attribute.service';
import { ShapingService } from './shaping.service';
import { SoundService, StarSound } from './sound.service';
import { Burst, StarWheel, WheelPhase } from './star-wheel';
import { WHEEL } from './star-wheel.data';
import { TimePipe, formatTime } from './time.pipe';
import { ViewState } from './view-state';

/** How long the chart waits before the first pattern, after a round, and after a mistake, in ms. */
const BEFORE_FIRST = 900;
const AFTER_ROUND = 1_150;
const AFTER_MISTAKE = 1_900;
/** How long a section stays lit after the player has pressed it. */
const PRESS_LIT = 230;
/** A burst is over after this. */
const BURST_MS = 850;

/** How the last game went. */
interface Result {
  shaping: Shaping;
  rounds: number;
  isBest: boolean;
}

/** The Mana shaping area of the Magic tab: repeat what the star chart shows, and get a bonus for it. */
@Component({
  imports: [PictureComponent, StarWheel, TimePipe],
  selector: 'app-mana-shaping',
  styles: `
    .ground {
      display: grid;
      gap: 1rem 2rem;
      max-width: calc(var(--game-width) - 4rem);
      margin-bottom: 1.5rem;
    }
    .chart {
      scroll-margin-top: 1rem;
    }
    /* There, the stores and the active task stay at the top of the screen. */
    @media (max-width: 900px) {
      .chart {
        scroll-margin-top: 7.25rem;
      }
    }
    app-star-wheel {
      width: min(100%, 38rem, 78dvh);
      margin: 0.5rem auto 0;
    }
    .status {
      min-height: 1.75rem;
      margin: 1.25rem 0 0;
      font-family: var(--story-font);
      font-size: 1.25rem;
      line-height: 1.4;
      text-align: center;
    }
    @media (min-width: 1100px) {
      .ground {
        grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
        align-items: start;
      }
    }
    .goals {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }
    .goals button {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 0.125rem 0.5rem;
      align-items: center;
      padding: 0.5rem;
      text-align: left;
    }
    .goals app-picture {
      width: 2rem;
      height: 2rem;
    }
    .goals strong {
      font-family: var(--story-font);
      font-size: 1rem;
      line-height: 1.15;
    }
    .goals small {
      grid-column: 1 / -1;
      color: var(--muted);
      font-size: 0.8125rem;
    }
    .goals .active {
      border-color: var(--goal);
      background:
        linear-gradient(color-mix(in srgb, var(--goal) 22%, transparent), transparent),
        var(--chosen);
      box-shadow: 0 0 16px color-mix(in srgb, var(--goal) 32%, transparent);
    }
    .goals .active small {
      color: var(--text);
    }
    .wide {
      width: 100%;
      min-height: 3rem;
      font-size: 1.0625rem;
    }
    .panel {
      --glow: color-mix(in srgb, var(--goal) 45%, var(--line));
      display: grid;
      gap: 0.5rem;
      max-width: none;
      border-color: var(--glow);
      background:
        radial-gradient(
          ellipse at 50% 0,
          color-mix(in srgb, var(--goal) 18%, transparent),
          transparent 70%
        ),
        var(--surface);
    }
    .panel :is(h3, p) {
      margin: 0;
    }
    .big {
      font-family: var(--story-font);
      font-size: 1.5rem;
      font-weight: 700;
      line-height: 1.2;
    }
    .result {
      animation: arrive 0.6s ease-out;
    }
    @keyframes arrive {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
    }
    progress {
      width: 100%;
    }
    .unseen {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    @media (prefers-reduced-motion: reduce) {
      .result {
        animation: none;
      }
    }
  `,
  template: `
    <h2>Mana shaping</h2>
    <div class="ground" [style.--goal]="light()">
      <div class="chart" #chart data-tour="shaping-chart">
        <app-star-wheel
          [phase]="phase()"
          [light]="light()"
          [lit]="lit()"
          [wrong]="wrong()"
          [answer]="shaping.run()?.missed ?? null"
          [round]="round()"
          [length]="shaping.run()?.pattern?.length ?? 0"
          [filled]="filled()"
          [bursts]="bursts()"
          [calm]="view.effects() === 'off'"
          (pressed)="press($event)"
        />
        <p class="status" role="status">{{ status() }}</p>
        <!-- For a player who can't see the chart: the name of each section as it lights up. -->
        <p class="unseen" aria-live="assertive">{{ spoken() }}</p>
      </div>

      <div>
        @if (shaping.run(); as run) {
          <section class="note panel" aria-label="This shaping">
            <h3>{{ run.shaping.name }}</h3>
            @if (run.rounds > 0) {
              <span class="caption">What you have so far</span>
              <p class="big bonus">{{ describe(run.shaping, run.rounds) }}</p>
              <p>for {{ secondsOf(run.rounds) | time }}</p>
            } @else {
              <p>Finish one round to get a bonus.</p>
            }
            <p class="hint">
              {{ run.rounds > 0 ? 'One more round makes that' : 'One round gives you' }}
              {{ describe(run.shaping, run.rounds + 1) }} for
              {{ secondsOf(run.rounds + 1) | time }}.
            </p>
            <button type="button" [disabled]="phase() === 'over'" (click)="settle()">
              {{ run.rounds > 0 ? 'Stop here and take the bonus' : 'Stop' }}
            </button>
          </section>
        } @else {
          @if (result(); as last) {
            <section class="note panel result" aria-label="How it went" role="status">
              @if (last.rounds > 0) {
                <span class="caption">
                  {{ last.rounds }} {{ last.rounds === 1 ? 'round' : 'rounds' }}
                  @if (last.isBest) {
                    <span class="bonus">– your best so far</span>
                  }
                </span>
                <p class="big">Your mana takes shape</p>
              } @else {
                <p class="big">The light slips away</p>
                <p>You didn’t finish a round, so nothing has changed. You can try again now.</p>
              }
            </section>
          }
          @if (shaping.active(); as active) {
            <section
              class="note panel"
              aria-label="Your bonus"
              data-tour="shaping-bonus"
              [style.--goal]="active.shaping.light"
            >
              <span class="caption">{{ active.shaping.name }}</span>
              <p class="big bonus">{{ describe(active.shaping, active.rounds) }}</p>
              <progress
                aria-label="Time left"
                [max]="secondsOf(active.rounds)"
                [value]="shaping.secondsLeft()"
              ></progress>
              <p>{{ shaping.secondsLeft() | time }} left</p>
            </section>
          }
          @if (shaping.isRested()) {
            <h3>Choose a path for your mana</h3>
            <p class="hint">
              Your runes have brought this star chart back into your book, and mana follows its
              stars. Watch the sections light up, then tap them in the same order. Each round adds
              one more. One mistake ends it, and the further you got, the stronger and longer your
              bonus.
            </p>
            <div
              class="goals"
              role="group"
              aria-label="Path for your mana"
              data-tour="shaping-goals"
            >
              @for (each of goals(); track each.id) {
                <button
                  type="button"
                  [class.active]="each === goal()"
                  [attr.aria-pressed]="each === goal()"
                  [style.--goal]="each.light"
                  (click)="chosen.set(each)"
                >
                  <app-picture [of]="cards[each.id].picture" />
                  <strong>{{ each.name }}</strong>
                  <small>{{ cards[each.id].about }}</small>
                </button>
              }
            </div>
            @if (goal().id === 'wick' && prestige.secondsToCandle() === null) {
              <p class="hint">Your candles are full, so this does nothing until you use one.</p>
            }
            @if (shaping.active(); as active) {
              <p class="hint">
                One finished round is enough to replace {{ active.shaping.name }}, even if the new
                bonus is weaker.
              </p>
            }
            <button type="button" class="special wide" data-tour="shaping-start" (click)="begin()">
              Shape {{ goal().name }}
            </button>
          } @else {
            <section class="note panel" aria-label="Rest">
              <h3>Your mana needs to settle</h3>
              <progress
                aria-label="Rest"
                [max]="restLength"
                [value]="restLength - shaping.rest()"
              ></progress>
              <p>You can shape again in {{ shaping.rest() | time }}.</p>
            </section>
          }
          @if (shaping.best() > 0) {
            <p class="hint">
              Your best: {{ shaping.best() }} {{ shaping.best() === 1 ? 'round' : 'rounds' }}
            </p>
          }
        }
      </div>
    </div>
  `,
})
export class ManaShaping {
  protected readonly game = inject(GameService);
  protected readonly shaping = inject(ShapingService);
  private readonly attributes = inject(AttributeService);
  private readonly animation = inject(AnimationService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly view = inject(ViewState);
  private readonly familiars = inject(FamiliarService);
  private readonly planner = inject(QuestPlanner);
  private readonly sounds = inject(SoundService);
  private readonly chart = viewChild.required<ElementRef<HTMLElement>>('chart');

  protected readonly cards = SHAPING_CARDS;
  protected describe(shaping: Shaping, rounds: number): string {
    return shapingText(shaping, rounds, this.shaping.strength());
  }
  protected readonly secondsOf = shapingSeconds;
  protected readonly restLength = SHAPING_REST;

  /** The paths that are any use to the player yet. The others would only raise questions. */
  protected readonly goals = computed(() =>
    SHAPINGS.filter(({ id }) => {
      if (id === 'wick') return this.prestige.hasRituals();
      if (id === 'road') return this.familiars.found().length > 0;
      if (id === 'back') return this.attributes.isOpen();
      if (id === 'valley') return this.planner.isOpen();
      if (id === 'helper') return this.animation.isOpen();
      return true;
    }),
  );
  protected readonly chosen = signal<Shaping | null>(this.shaping.active()?.shaping ?? null);
  protected readonly goal = computed(() => {
    const chosen = this.chosen();
    return chosen && this.goals().includes(chosen) ? chosen : this.goals()[0];
  });
  /** While a bonus works and there is nothing to choose, the chart keeps its colour. */
  protected readonly light = computed(() => {
    const active = this.shaping.isRested() ? null : this.shaping.active()?.shaping;
    return (this.shaping.run()?.shaping ?? active ?? this.goal()).light;
  });

  protected readonly phase = signal<WheelPhase>('choose');
  protected readonly lit = signal<number | null>(null);
  protected readonly wrong = signal<number | null>(null);
  protected readonly bursts = signal<Burst[]>([]);
  protected readonly result = signal<Result | null>(null);
  protected readonly spoken = signal('');
  /** How much of the pattern the chart has shown so far. */
  private readonly shown = signal(0);
  protected readonly filled = computed(() =>
    this.phase() === 'showing' ? this.shown() : (this.shaping.run()?.at ?? 0),
  );
  protected readonly round = computed(() => {
    const { pattern } = this.shaping.run() ?? {};
    return pattern ? pattern.length - FIRST_PATTERN + 1 : 1;
  });

  private readonly resultText = computed(() => {
    const result = this.result();
    if (!result) return '';
    const { shaping, rounds } = result;
    if (rounds === 0) return 'The light slips away';
    return `${this.describe(shaping, rounds)} for ${formatTime(shapingSeconds(rounds))}`;
  });

  protected readonly status = computed(() => {
    const run = this.shaping.run();
    switch (run ? this.phase() : 'choose') {
      case 'showing':
        return 'Watch the pattern';
      case 'yours':
        return `Your turn: ${run!.at} of ${run!.pattern.length}`;
      case 'cleared':
        return `Round ${this.round()} done`;
      case 'over':
        return run!.missed === null ? '' : `It was ${inSentence(WHEEL[run!.missed].name)}`;
      default:
        // On a phone, the rest of what came of it is further down.
        return this.resultText();
    }
  });

  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private lastBurst = 0;

  constructor() {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
      if (event.target instanceof Element && event.target.closest('input, select, textarea'))
        return;
      if (/^[1-9]$/.test(event.key)) this.press(Number(event.key) - 1);
    };
    document.addEventListener('keydown', onKey);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('keydown', onKey);
      this.stopTimers();
      // Whoever leaves in the middle keeps what they have reached.
      if (this.shaping.run()) this.game.settleShaping();
    });
    // Another tab or a backup can put a different game in the place of this one.
    effect(() => {
      if (this.shaping.run()) return;
      untracked(() => this.rest());
    });
  }

  protected begin(): void {
    if (!this.shaping.start(this.goal())) return;
    this.result.set(null);
    this.shown.set(0);
    this.phase.set('showing');
    // On a phone the button is far below the chart. The tests have no page to scroll.
    const calm = this.view.effects() === 'off';
    this.chart().nativeElement.scrollIntoView?.({
      behavior: calm ? 'auto' : 'smooth',
      block: 'nearest',
    });
    this.later(BEFORE_FIRST, () => this.show(0));
  }

  /** Lights up one section of the pattern, and then the next. */
  private show(place: number): void {
    const { pattern } = this.shaping.run()!;
    this.phase.set('showing');
    if (place === pattern.length) {
      this.phase.set('yours');
      this.spoken.set('');
      return;
    }
    const { lit, dark } = paceOf(this.round());
    const section = pattern[place];
    this.shown.set(place + 1);
    this.lightUp(section);
    this.spoken.set(WHEEL[section].name);
    this.later(lit, () => {
      this.lit.set(null);
      this.later(dark, () => this.show(place + 1));
    });
  }

  protected press(section: number): void {
    if (this.phase() !== 'yours') return;
    const press = this.shaping.press(section);
    if (!press) return;
    if (press === 'wrong') {
      this.lit.set(null);
      this.wrong.set(section);
      this.phase.set('over');
      this.sounds.play('faded');
      this.later(AFTER_MISTAKE, () => this.finish());
      return;
    }
    this.lightUp(section);
    this.burst(section);
    if (this.view.effects() === 'on') navigator.vibrate?.(12);
    const key = this.lastBurst;
    this.later(PRESS_LIT, () => {
      // A quick player has pressed the next one by now.
      if (key === this.lastBurst) this.lit.set(null);
    });
    if (press === 'right') return;
    this.phase.set('cleared');
    this.later(PRESS_LIT, () => this.sounds.play('aligned'));
    this.later(AFTER_ROUND, () => {
      this.shown.set(0);
      this.shaping.nextRound();
      this.phase.set('showing');
      this.later(350, () => this.show(0));
    });
  }

  protected settle(): void {
    this.finish();
  }

  /** Ends the game and shows what the player got for it. */
  private finish(): void {
    const best = this.shaping.best();
    const run = this.game.settleShaping();
    this.rest();
    if (!run) return;
    const { shaping, rounds } = run;
    this.result.set({ shaping, rounds, isBest: rounds > best });
    if (rounds > 0) this.sounds.play('cast');
  }

  /** Puts the chart back to how it is when nobody plays. */
  private rest(): void {
    this.stopTimers();
    this.phase.set('choose');
    this.lit.set(null);
    this.wrong.set(null);
    this.bursts.set([]);
    this.spoken.set('');
  }

  private lightUp(section: number): void {
    this.lit.set(section);
    this.sounds.play(`star${section + 1}` as StarSound);
  }

  private burst(section: number): void {
    const key = ++this.lastBurst;
    this.bursts.update((bursts) => [...bursts, { key, section }]);
    this.later(BURST_MS, () =>
      this.bursts.update((bursts) => bursts.filter((each) => each.key !== key)),
    );
  }

  /** Does something after a while, unless the game has ended by then. */
  private later(ms: number, work: () => void): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      work();
    }, ms);
    this.timers.add(timer);
  }

  private stopTimers(): void {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }
}

/** "The Fox" in the middle of a sentence. */
const inSentence = (name: string): string => name.replace(/^The/, 'the');
