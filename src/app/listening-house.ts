import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { RUINS } from './archaeology.data';
import { ArchaeologyService, inText } from './archaeology.service';
import { GainText } from './gain-text';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import { AlmanacPage, WallToHear } from './listening-jobs';
import { ListeningPlanner } from './listening-planner.service';
import { ROOM_NAMES } from './listening-rooms.data';
import { roomScene } from './listening-scenes.data';
import { ListeningSite, bonusText } from './listening-site.service';
import { ROOMS, STAGES } from './listening-stages.data';
import {
  ALL_DONE,
  EL_IS_AWAY,
  BEFORE_THE_WAKING,
  FIND_TEXTS,
  NEXT_BOOK,
  PAGE_TEXTS,
  PLACE_TEXTS,
  STAGE_TEXTS,
  elLooks,
} from './listening-texts.data';
import { EL_SECONDS, STAGE_COUNT, placeOf, sealsForStage } from './listening.data';
import { PrestigeService } from './prestige.service';
import { ListeningService } from './listening.service';
import { NightScene } from './night-scene';
import { describe } from './quest-needs';
import { NgTemplateOutlet } from '@angular/common';
import { TimePipe } from './time.pipe';
import { WakingService } from './waking.service';

const JOB_NAMES = {
  listen: 'Listen at the wall',
  decode: 'Fill the gaps in the writing',
  light: 'Light all three lamps',
} as const;

/**
 * The Listening Temple, on the Buildings tab: what stands so far, what El has to say, and the stage to
 * work on. The stages and the texts are big, so the tab only loads this inside @defer.
 */
@Component({
  imports: [AlmanacPage, AmountPipe, GainText, NgTemplateOutlet, NightScene, TimePipe, WallToHear],
  selector: 'app-listening-house',
  styles: `
    :host {
      display: grid;
      gap: 0.75rem;
      max-width: 44rem;
    }
    .view {
      --scene-height: 9rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      overflow: hidden;
    }
    article {
      display: grid;
      gap: 0.75rem;
      box-sizing: border-box;
      padding: 0.875rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    article.ready {
      border-color: var(--accent);
      background: linear-gradient(160deg, #f4bd581f, transparent 60%), var(--surface);
    }
    h2,
    h3,
    p {
      margin: 0;
    }
    .story {
      color: var(--paper);
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.5;
    }
    .who {
      color: var(--muted);
      font-size: 0.875rem;
    }
    progress {
      width: 100%;
    }
    ul {
      display: grid;
      gap: 0.75rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      gap: 0.375rem;
    }
    .line {
      display: flex;
      justify-content: space-between;
      gap: 0.75rem;
      font-variant-numeric: tabular-nums;
    }
    .rooms {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
    }
    .rooms button {
      flex: 1 1 auto;
      padding-inline: 0.5rem;
    }
    .rooms .active {
      border-color: var(--accent);
      color: var(--accent);
    }
    .text {
      display: grid;
      gap: 0.75rem;
    }
    /* What a member of the Society wrote down. */
    .paper {
      margin-block: 0.25rem;
      padding: 0.75rem;
      border-left: 3px solid var(--edge);
      background: var(--well);
    }
    .options {
      display: grid;
      gap: 0.375rem;
    }
    .options .active {
      border-color: var(--accent);
      color: var(--accent);
    }
    .two {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .two button {
      flex: 1;
    }
    summary {
      min-height: 2.75rem;
      align-content: center;
      cursor: pointer;
    }
    details .story + .story {
      margin-top: 0.75rem;
    }
  `,
  template: `
    <ng-template #reading let-scene>
      <div class="text" [class.paper]="scene.isPaper">
        @for (paragraph of scene.text; track $index) {
          <p class="story">{{ paragraph }}</p>
        }
      </div>
      @if (scene.note) {
        <p>{{ scene.note }}</p>
      }
    </ng-template>
    <h2>The Listening Temple</h2>
    <app-night-scene class="view" [scene]="picture()" sky="#5b4a78" />
    @if (!planner.isOpen()) {
      <p class="hint">
        There’s a heap of stones on the hill behind your workshop. The sheep like to sit there.
      </p>
    } @else {
      <div data-tour="temple-progress">
        <div class="line">
          <span>{{ roomName() }}</span>
          <span>{{ house.finished() }} of {{ total }} stages</span>
        </div>
        <progress
          aria-label="How much of the Temple is standing"
          [value]="house.finished()"
          [max]="total"
        ></progress>
      </div>
      @if (roomsSeen().length > 1) {
        <div class="rooms" role="group" aria-label="Look at a room" data-tour="temple-rooms">
          @for (name of roomsSeen(); track $index) {
            <button
              type="button"
              [class.active]="$index === shown()"
              [attr.aria-pressed]="$index === shown()"
              (click)="looking.set($index)"
            >
              {{ name }}
            </button>
          }
        </div>
      }
      @if (last(); as done) {
        <article class="ready" role="status">
          <h3>{{ done.title }}</h3>
          <p class="story">{{ done.text }}</p>
          <p class="bonus">{{ done.gained }}</p>
          <button type="button" (click)="last.set(null)">Go on</button>
        </article>
      } @else if (site.scene(); as scene) {
        <article>
          <h3>{{ scene.title }}</h3>
          <ng-container
            [ngTemplateOutlet]="reading"
            [ngTemplateOutletContext]="{ $implicit: scene }"
          />
          <button type="button" class="special" (click)="site.close(scene)">
            {{ scene.close }}
          </button>
        </article>
      } @else if (stage(); as now) {
        <article [class.ready]="site.canFinish()">
          <div>
            <h3>{{ now.title }}</h3>
            <p class="who">Stage {{ now.number }}. {{ look() }}</p>
          </div>
          <p class="story">“{{ now.ask }}”</p>
          <ul data-tour="temple-jobs">
            @for (job of jobs(); track $index) {
              <li tabindex="-1">
                <div class="line" [class.bonus]="job.isDone">
                  <app-gain-text [text]="job.text" />
                  @if (job.isDone) {
                    <span>Done</span>
                  } @else if (job.kind === 'clear') {
                    <span>{{ job.goal.amount - job.goal.done | time }}</span>
                  } @else if (job.kind === 'count' || job.kind === 'give') {
                    <span
                      >{{ job.goal.done | amount }} / {{ job.goal.amount | amount: 'round' }}</span
                    >
                  }
                </div>
                @if (job.note) {
                  <p [class.story]="job.isDone" [class.who]="!job.isDone">{{ job.note }}</p>
                }
                @if (!job.isDone) {
                  @if (job.kind === 'give' || job.kind === 'clear' || job.kind === 'count') {
                    <progress
                      aria-hidden="true"
                      [value]="job.goal.done"
                      [max]="job.goal.amount"
                    ></progress>
                  }
                  @switch (job.kind) {
                    @case ('give') {
                      <button
                        type="button"
                        [disabled]="job.have < 1"
                        (click)="site.bring(job.index)"
                      >
                        @if (job.have < 1) {
                          You don’t have any yet
                        } @else {
                          Hand over {{ job.have | amount }}
                        }
                      </button>
                    }
                    @case ('clear') {
                      <button
                        type="button"
                        [disabled]="job.isClearing"
                        (click)="site.clear(job.index)"
                      >
                        {{ job.isClearing ? 'You’re clearing it' : 'Start clearing' }}
                      </button>
                    }
                    @case ('listen') {
                      <app-wall-to-hear [stage]="now.number" (heard)="attend(job.index)" />
                    }
                    @case ('decode') {
                      <app-almanac-page [page]="job.page" (read)="attend(job.index)" />
                    }
                    @case ('light') {
                      <button type="button" (click)="attend(job.index)">
                        {{ now.number === total ? 'Hold the match with her' : 'Light the lamps' }}
                      </button>
                    }
                    @case ('place') {
                      <div class="options">
                        @for (option of job.options; track option.id) {
                          <button
                            type="button"
                            [class.active]="trying() === option.id"
                            [attr.aria-pressed]="trying() === option.id"
                            (click)="tryOut(option.id)"
                          >
                            {{ option.name }}
                          </button>
                        }
                      </div>
                      <div class="two">
                        <button
                          type="button"
                          class="special"
                          [disabled]="!trying()"
                          (click)="place(job.index, trying()!)"
                        >
                          {{ job.putButton }}
                        </button>
                        @if (job.els; as els) {
                          <button type="button" (click)="place(job.index, els)">
                            Let El choose
                          </button>
                        }
                      </div>
                    }
                  }
                  @if (job.kind === 'listen' || job.kind === 'find') {
                    @if (job.helpLeft; as left) {
                      <p class="who">El is on it. She needs {{ left | time }}.</p>
                    } @else {
                      <button type="button" [disabled]="isElBusy()" (click)="site.ask(job.index)">
                        {{ job.kind === 'listen' ? 'Let El listen' : 'Let El look for it' }} ({{
                          job.elSeconds | time
                        }})
                      </button>
                    }
                  }
                }
              </li>
            }
          </ul>
          <p>
            <span class="caption">You get</span>&ngsp;<span class="bonus">{{ now.gives }}</span>
          </p>
          <button type="button" class="special" [disabled]="!site.canFinish()" (click)="finish()">
            Finish it
          </button>
        </article>
      } @else if (house.isWhole()) {
        <p class="hint">{{ allDone() }}</p>
      } @else {
        <p class="hint">{{ waitText() }}</p>
      }
      @if (site.past().length) {
        <details>
          <summary>What happened here</summary>
          @for (scene of site.past(); track scene.id) {
            <details>
              <summary>{{ scene.title }}</summary>
              <ng-container
                [ngTemplateOutlet]="reading"
                [ngTemplateOutletContext]="{ $implicit: scene }"
              />
            </details>
          }
        </details>
      }
    }
  `,
})
export class ListeningHouse {
  protected readonly house = inject(ListeningService);
  protected readonly planner = inject(ListeningPlanner);
  protected readonly site = inject(ListeningSite);
  private readonly element = inject(ElementRef);
  private readonly injector = inject(Injector);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly divinity = inject(DivinityService);
  private readonly game = inject(GameService);
  private readonly prestige = inject(PrestigeService);
  private readonly waking = inject(WakingService);
  protected readonly total = STAGE_COUNT;
  protected readonly allDone = computed(() =>
    this.waking.settled() && this.waking.bestEnding() === 'good' ? EL_IS_AWAY : ALL_DONE,
  );

  /** The stage that the player has just finished, until they've read about it. */
  protected readonly last = signal<{ title: string; text: string; gained: string } | null>(null);
  /** The place that the player is looking at, before they put something there for good. */
  protected readonly trying = signal<string | null>(null);
  protected readonly picture = computed(() => {
    const place = this.jobs().find(({ kind, isDone }) => kind === 'place' && !isDone);
    const trying = this.trying();
    const choices = this.house.choices();
    return roomScene(
      this.shown(),
      this.house.finished(),
      place && trying ? { ...choices, [place.thing]: trying } : choices,
    );
  });
  protected readonly isElBusy = computed(() => !!this.house.work()?.helper);
  protected readonly look = computed(() => elLooks(this.house.finished()));
  /**
   * The room that the player is in, counted from 0. They only go on to the next one when there is
   * something to do in it and they've read what happened in the last one.
   */
  protected readonly room = computed(() => {
    const isBusy = this.stage() !== null && !this.last() && !this.site.scene();
    return placeOf(Math.max(0, this.house.finished() - (isBusy ? 0 : 1))).room;
  });
  /** The room that they want to look at again, or null for the one that they are in. */
  protected readonly looking = signal<number | null>(null);
  protected readonly shown = computed(() => this.looking() ?? this.room());
  protected readonly roomName = computed(() => ROOMS[this.shown()].name);
  protected readonly roomsSeen = computed(() => ROOM_NAMES.slice(0, this.room() + 1));
  protected readonly stage = computed(() => {
    const stage = this.planner.stage();
    if (stage === null || !this.house.work()) return null;
    const { title } = STAGES[stage];
    return { title, number: stage + 1, ask: STAGE_TEXTS[stage].ask, gives: bonusText(stage) };
  });

  protected readonly jobs = computed(() => {
    const work = this.house.work();
    if (!work || !this.site.fits(work)) return [];
    const { found, heard } = STAGE_TEXTS[work.stage] ?? {};
    return STAGES[work.stage].jobs.map((job, index) => {
      const goal = work.goals[index];
      const need = work.needs[index];
      const base = {
        index,
        goal,
        isDone: goal.done >= goal.amount,
        isClearing: work.clearing === index,
        have: 0,
        note: '',
        /** How long El still needs for it, if she does it now, and how long she needs in all. */
        helpLeft: work.helper?.index === index ? work.helper.left : 0,
        elSeconds: 0,
        page: [] as (typeof PAGE_TEXTS)[number],
        thing: '',
        els: undefined as string | undefined,
        putButton: 'Put it there',
        options: [] as { id: string; name: string }[],
      };
      if ('site' in job) {
        switch (job.site) {
          case 'clear':
            return {
              ...base,
              kind: 'clear' as const,
              text: 'Clear away the rubble',
              note: base.isDone ? '' : 'It goes on beside everything else that you do.',
            };
          case 'find': {
            const ruin = RUINS.find(({ id }) => id === job.ruin)!;
            const { name, signs, found: whenFound } = FIND_TEXTS[job.thing];
            const isKnown = this.archaeology.ruins().includes(ruin);
            const where = isKnown
              ? `${goal.done > 0 ? `${signs[goal.done - 1]} ` : ''}Dig in ${inText(ruin.name)} until it turns up. It never takes more than three digs.`
              : 'It’s in a ruin that you haven’t found yet. Leads will take you there, or El can go.';
            return {
              ...base,
              // How many digs it takes is a surprise.
              kind: 'find' as const,
              text: `Find ${name}`,
              note: base.isDone ? whenFound : where,
              elSeconds: EL_SECONDS.find,
            };
          }
          case 'place': {
            const { question, options, els, button } = PLACE_TEXTS[job.thing];
            const chosen = options.find(({ id }) => id === this.house.choices()[job.thing]);
            return {
              ...base,
              kind: 'place' as const,
              text: question,
              note: base.isDone ? (chosen?.text ?? '') : '',
              options,
              els,
              putButton: button ?? base.putButton,
              thing: job.thing,
            };
          }
          default:
            return {
              ...base,
              kind: job.site,
              text:
                job.site === 'light' && work.stage === STAGE_COUNT - 1
                  ? 'Light the great lamp'
                  : JOB_NAMES[job.site],
              page: PAGE_TEXTS[work.stage] ?? [],
              elSeconds: EL_SECONDS.listen,
              note: base.isDone ? (job.site === 'listen' && heard) || found || '' : '',
            };
        }
      }
      const text = describe(need!, goal);
      if (need!.kind !== 'give') return { ...base, kind: 'count' as const, text };
      const have = Math.floor(this.game.amounts()[goal.resource!]);
      return {
        ...base,
        kind: 'give' as const,
        text,
        have: Math.min(have, goal.amount - goal.done),
      };
    });
  });

  protected readonly waitText = computed(() => {
    const next = this.house.finished();
    if (placeOf(next).room > this.divinity.past().length) return NEXT_BOOK;
    const seals = sealsForStage(next);
    if (next === STAGE_COUNT - 1 && this.prestige.seals() >= seals) return BEFORE_THE_WAKING;
    return `There’s nothing to do here until ${
      seals === 1 ? 'one seal is' : `${seals} seals are`
    } open. “Go and rewrite something,” says El. “I’ll be here.”`;
  });

  constructor() {
    // Whoever looks at the Temple gets the next stage as soon as it's open. A stage also starts again
    // if its jobs have changed since the game was saved.
    effect(() => {
      const work = this.house.work();
      const isOld = !!work && !this.site.fits(work);
      if (this.planner.hasNews() || isOld) untracked(() => this.site.update());
    });
  }

  /** Shows in the picture what it would look like there, so the picture has to be of this room. */
  protected tryOut(option: string): void {
    this.looking.set(null);
    this.trying.set(option);
  }

  protected attend(index: number): void {
    this.site.attend(index);
    this.focus(index);
  }

  protected place(index: number, option: string): void {
    this.site.place(index, option);
    this.trying.set(null);
    this.looking.set(null);
    this.focus(index);
  }

  /** What the player used is gone now, so whoever plays by keyboard goes on from the job itself. */
  private focus(index: number): void {
    const page = this.element.nativeElement as HTMLElement;
    afterNextRender(() => page.querySelectorAll('li')[index]?.focus(), { injector: this.injector });
  }

  protected finish(): void {
    const stage = this.site.finish();
    if (stage === null) return;
    this.looking.set(null);
    this.last.set({
      title: STAGES[stage].title,
      text: STAGE_TEXTS[stage].done,
      gained: bonusText(stage),
    });
  }
}
