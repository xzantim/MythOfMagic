import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { RESOURCE_NAMES, TASKS } from './game.data';
import { GameService, QueuedTask, isEndless } from './game.service';
import { PictureComponent } from './picture';
import { QueueLoops, ViewState } from './view-state';

/** How many times to do a task in the queue, for the buttons and the list. */
export const LOOP_CHOICES: { id: QueueLoops; name: string }[] = [
  { id: '10', name: '×10' },
  { id: '100', name: '×100' },
  { id: '1000', name: '×1,000' },
  { id: 'full', name: 'until full' },
];

/** Turns a choice into what the game service wants to know. */
export function readChoice(choice: QueueLoops): { loops: number | null; untilFull: boolean } {
  return choice === 'full'
    ? { loops: null, untilFull: true }
    : { loops: Number(choice), untilFull: false };
}

/**
 * The queue, as a line under the active task that says what comes next. A tap opens the whole list.
 * It's on every tab, like the active task, and only there if something is waiting.
 */
@Component({
  imports: [AmountPipe, PictureComponent],
  selector: 'app-task-queue',
  styles: `
    section {
      border-top: 1px solid var(--line);
      font-size: 0.875rem;
    }
    .line {
      display: flex;
      align-items: center;
    }
    /* The whole line opens the list, so it doesn't have to look like a button. */
    .open {
      display: flex;
      flex: 1;
      gap: 0.75rem;
      align-items: center;
      min-width: 0;
      padding: 0 1rem;
      border: none;
      border-radius: 0;
      background: none;
      box-shadow: none;
      color: var(--muted);
      text-align: left;
    }
    .summary {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .carry-on {
      flex: none;
      margin-right: 1rem;
    }
    app-picture {
      flex: none;
      width: 1.5rem;
      height: 1.5rem;
    }
    /* With a long queue on a low screen, the list scrolls, so that it never covers the game. */
    .list {
      max-width: 40rem;
      max-height: 50dvh;
      padding: 0 1rem 0.75rem;
      overflow-y: auto;
    }
    ol {
      display: grid;
      gap: 0.375rem;
      margin: 0 0 0.625rem;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto 44px;
      gap: 0.5rem;
      align-items: center;
    }
    .name {
      line-height: 1.25;
    }
    small {
      display: block;
      color: var(--muted);
      font-size: 0.8125rem;
    }
    small.risky {
      color: var(--warning);
    }
    .remove {
      grid-column: 4;
      padding: 0;
      border: none;
      background: none;
      box-shadow: none;
      color: var(--muted);
    }
    .hint {
      margin: 0.625rem 0 0;
    }
    .repeat.active {
      border-color: var(--accent);
      background: var(--chosen);
    }
    @media (max-width: 600px) {
      .open {
        gap: 0.625rem;
        padding: 0 0.75rem;
      }
      .carry-on {
        margin-right: 0.75rem;
      }
      .list {
        padding: 0 0.75rem 0.75rem;
      }
    }
  `,
  template: `
    @if (isShown()) {
      <section aria-label="Queue">
        <div class="line" data-tour="queue">
          <button
            type="button"
            class="open"
            [attr.aria-expanded]="view.queueOpen()"
            (click)="view.queueOpen.set(!view.queueOpen())"
          >
            @if (first(); as entry) {
              <app-picture [of]="entry.task.produces" />
            }
            <span class="summary">{{ summary() }}</span>
            <span aria-hidden="true">{{ view.queueOpen() ? '▴' : '▾' }}</span>
          </button>
          @if (isPaused()) {
            <button type="button" class="carry-on" (click)="game.startQueue()">Carry on</button>
          }
        </div>
        @if (view.queueOpen()) {
          <div class="list">
            <ol>
              @for (entry of entries(); track $index) {
                <li>
                  <app-picture [of]="entry.task.produces" />
                  <span class="name">
                    {{ entry.task.name }}
                    @if (entry.isEndless) {
                      <small>{{
                        game.repeatQueue() ? 'if nothing else can start' : 'after the queue'
                      }}</small>
                    } @else if (entry.problem) {
                      <small class="risky">{{ entry.problem }}</small>
                    }
                  </span>
                  @if (!entry.isEndless) {
                    <select
                      [attr.aria-label]="'How many times: ' + entry.task.name"
                      (change)="change($index, $any($event.target).value)"
                    >
                      @if (entry.choice === null) {
                        <option selected>×{{ entry.loops ?? 0 | amount }}</option>
                      }
                      @for (choice of choices; track choice.id) {
                        <option [value]="choice.id" [selected]="choice.id === entry.choice">
                          {{ choice.name }}
                        </option>
                      }
                    </select>
                  }
                  <button
                    type="button"
                    class="remove"
                    [attr.aria-label]="'Remove ' + entry.task.name + ' from the queue'"
                    (click)="game.removeFromQueue($index)"
                  >
                    ✕
                  </button>
                </li>
              }
            </ol>
            <button
              type="button"
              class="repeat"
              [class.active]="game.repeatQueue()"
              [attr.aria-pressed]="game.repeatQueue()"
              (click)="game.repeatQueue.set(!game.repeatQueue())"
            >
              Repeat the queue: {{ game.repeatQueue() ? 'on' : 'off' }}
            </button>
            <p class="hint">
              {{ game.linedUp().length }} of {{ game.queuePlaces() }} places used. If you run out of
              materials for a task, the rest of it waits here and the next one starts.
            </p>
          </div>
        }
      </section>
    }
  `,
})
export class TaskQueue {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly choices = LOOP_CHOICES;

  protected readonly entries = computed(() => this.game.queue().map((entry) => this.read(entry)));

  /** A task that repeats on its own isn't in the list, but it's good to know that it will go on. */
  private readonly isRepeating = computed(
    () => this.game.repeatQueue() && !!this.game.activeTask() && !this.game.isActiveEndless(),
  );
  protected readonly isShown = computed(() => this.game.queue().length > 0 || this.isRepeating());
  protected readonly isPaused = computed(
    () => this.game.queuePaused() && this.game.queue().length > 0,
  );

  /** What comes next. If nothing can start yet, it's what the player lined up first. */
  protected readonly first = computed(() => {
    const entry = this.game.nextInQueue() ?? this.game.queue().at(0);
    return entry ? this.read(entry) : null;
  });

  /** The queue in one line. */
  protected readonly summary = computed(() => {
    const first = this.first();
    if (!first) return `Repeating: ${this.game.activeTask()?.name}`;
    const { task, amount, problem } = first;
    if (this.isPaused()) return 'Queue paused';
    // Only the endless task can start, but something else is still waiting for its turn.
    const stuck = first.isEndless && this.entries().find((entry) => !entry.isEndless);
    if (stuck) return `${stuck.task.name}: ${stuck.problem}`;
    if (first.isEndless) return `Then back to: ${task.name}`;
    if (problem) return `${task.name}: ${problem}`;
    const more = this.game.linedUp().length - 1;
    return `Next: ${task.name} ${amount}${more > 0 ? `, and ${more} more` : ''}`;
  });

  protected change(index: number, choice: QueueLoops): void {
    // The next task that the player adds starts with the same choice.
    this.view.queueLoops.set(choice);
    const { loops, untilFull } = readChoice(choice);
    this.game.changeQueued(index, loops, untilFull);
  }

  /** Everything that the page shows about a task in the queue. */
  private read(entry: QueuedTask) {
    const task = TASKS.find(({ id }) => id === entry.taskId)!;
    const id = entry.untilFull ? 'full' : String(entry.loops);
    const choice = LOOP_CHOICES.find((each) => each.id === id);
    const short = this.game.shortOf(task);
    const problems = {
      level: `needs level ${task.level}`,
      materials: `waiting for ${short ? RESOURCE_NAMES[short].toLowerCase() : 'materials'}`,
      full: 'waiting for room in the store',
    };
    const problem = this.game.queueProblem(entry);
    return {
      task,
      loops: entry.loops,
      isEndless: isEndless(entry),
      choice: choice?.id ?? null,
      amount: choice?.name ?? `×${entry.loops}`,
      problem: problem && problems[problem],
    };
  }
}
