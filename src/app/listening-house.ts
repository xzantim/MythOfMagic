import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { RUINS } from './archaeology.data';
import { ArchaeologyService, inText } from './archaeology.service';
import { GainText } from './gain-text';
import { GameService } from './game.service';
import { gateScene } from './listening-drawings.data';
import { ListeningPlanner } from './listening-planner.service';
import { ListeningSite, bonusText } from './listening-site.service';
import { ROOMS, STAGES } from './listening-stages.data';
import { PLACE_TEXTS, ROOM_WAITS, STAGE_TEXTS, elLooks } from './listening-texts.data';
import { STAGES_READY, STAGE_COUNT, placeOf, sealsForStage } from './listening.data';
import { ListeningService } from './listening.service';
import { NightScene } from './night-scene';
import { describe } from './quest-needs';
import { TimePipe } from './time.pipe';

/** What the button for a job says. */
const BUTTONS = {
  listen: 'Put your ear to the wall',
  decode: 'Read what it says',
  light: 'Light the lamps',
} as const;
const JOB_NAMES = {
  listen: 'Listen at the wall',
  decode: 'Read what’s written there',
  light: 'Light all three lamps',
} as const;

/** The things that the player looks for in the ruins. */
const FINDS: Record<string, string> = {
  umbrella: 'the umbrella',
  tongue: 'the tongue of the bell',
};

/**
 * The Listening House, on the Buildings tab: what stands so far, what El has to say, and the stage to
 * work on. The stages and the texts are big, so the tab only loads this inside @defer.
 */
@Component({
  imports: [AmountPipe, GainText, NightScene, TimePipe],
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
    .options {
      display: grid;
      gap: 0.375rem;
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
    <h2>The Listening House</h2>
    <app-night-scene class="view" [scene]="picture()" sky="#5b4a78" />
    @if (!planner.isOpen()) {
      <p class="hint">
        There’s a heap of stones on the hill behind your workshop. The sheep like to sit there.
      </p>
    } @else {
      <div>
        <div class="line">
          <span>{{ room().name }}</span>
          <span>{{ house.finished() }} of {{ total }} stages</span>
        </div>
        <progress
          aria-label="How much of the House is standing"
          [value]="house.finished()"
          [max]="total"
        ></progress>
      </div>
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
          @for (paragraph of scene.text; track $index) {
            <p class="story">{{ paragraph }}</p>
          }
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
          <ul>
            @for (job of jobs(); track $index) {
              <li>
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
                  @if (job.kind !== 'site' && job.kind !== 'place') {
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
                    @case ('site') {
                      <button type="button" (click)="site.attend(job.index)">
                        {{ job.button }}
                      </button>
                    }
                    @case ('place') {
                      <div class="options">
                        @for (option of job.options; track option.id) {
                          <button type="button" (click)="site.place(job.index, option.id)">
                            {{ option.name }}
                          </button>
                        }
                      </div>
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
      } @else if (house.finished() >= ready) {
        <p class="hint">{{ waits }}</p>
      } @else {
        <p class="hint">{{ waitText() }}</p>
      }
      @if (site.past().length) {
        <details>
          <summary>What happened here</summary>
          @for (scene of site.past(); track scene.id) {
            <details>
              <summary>{{ scene.title }}</summary>
              @for (paragraph of scene.text; track $index) {
                <p class="story">{{ paragraph }}</p>
              }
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
  private readonly archaeology = inject(ArchaeologyService);
  private readonly game = inject(GameService);
  protected readonly total = STAGE_COUNT;
  protected readonly ready = STAGES_READY;
  protected readonly waits = ROOM_WAITS;

  /** The stage that the player has just finished, until they've read about it. */
  protected readonly last = signal<{ title: string; text: string; gained: string } | null>(null);
  protected readonly picture = computed(() =>
    gateScene(this.house.finished(), this.house.choices()),
  );
  protected readonly look = computed(() => elLooks(this.house.finished()));
  /** The room that the player is in. It only changes once they can go into the next one. */
  protected readonly room = computed(
    () => ROOMS[placeOf(Math.min(this.house.finished(), STAGES_READY - 1)).room],
  );
  protected readonly stage = computed(() => {
    const stage = this.planner.stage();
    if (stage === null || !this.house.work()) return null;
    const { title } = STAGES[stage];
    return { title, number: stage + 1, ask: STAGE_TEXTS[stage].ask, gives: bonusText(stage) };
  });

  protected readonly jobs = computed(() => {
    const work = this.house.work();
    if (!work) return [];
    const found = STAGE_TEXTS[work.stage]?.found;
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
        button: '',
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
            const isKnown = this.archaeology.ruins().includes(ruin);
            const where = isKnown
              ? `Dig in ${inText(ruin.name)} until it turns up. It never takes more than three digs.`
              : 'It’s in a ruin that you haven’t found yet. Leads will take you there.';
            return {
              ...base,
              // How many digs it takes is a surprise.
              kind: 'find' as const,
              text: `Find ${FINDS[job.thing]}`,
              note: base.isDone ? '' : where,
            };
          }
          case 'place': {
            const { question, options } = PLACE_TEXTS[job.thing];
            const chosen = options.find(({ id }) => id === this.house.choices()[job.thing]);
            return {
              ...base,
              kind: 'place' as const,
              text: question,
              note: base.isDone ? (chosen?.text ?? '') : '',
              options,
            };
          }
          default:
            return {
              ...base,
              kind: 'site' as const,
              text: JOB_NAMES[job.site],
              button: BUTTONS[job.site],
              note: base.isDone ? (found ?? '') : '',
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
    const seals = sealsForStage(this.house.finished());
    return `There’s nothing to do here until ${
      seals === 1 ? 'one seal is' : `${seals} seals are`
    } open. “Go and rewrite something,” says El. “I’ll be here.”`;
  });

  constructor() {
    // Whoever looks at the House gets the next stage as soon as it's open.
    effect(() => {
      if (this.planner.hasNews()) untracked(() => this.site.update());
    });
  }

  protected finish(): void {
    const stage = this.site.finish();
    if (stage === null) return;
    this.last.set({
      title: STAGES[stage].title,
      text: STAGE_TEXTS[stage].done,
      gained: bonusText(stage),
    });
  }
}
