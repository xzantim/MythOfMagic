import { Component, computed, inject } from '@angular/core';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { readEntry } from './queue-entries';
import { QueueList } from './queue-list';
import { ViewState } from './view-state';

/**
 * The queue, as a line under the active task that says what comes next. A tap opens the whole list.
 * It's on every tab, like the active task, and only there if something is waiting or the active task
 * came from the queue.
 */
@Component({
  imports: [PictureComponent, QueueList],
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
    @media (max-width: 600px) {
      .open {
        gap: 0.625rem;
        padding: 0 0.75rem;
      }
      .carry-on {
        margin-right: 0.75rem;
      }
    }
  `,
  template: `
    @if (isShown()) {
      <section aria-label="Queue" data-tour="queue-open">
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
          <!-- The browser fetches the list the first time that it opens, so that the game starts quicker. -->
          @defer (on immediate) {
            <app-queue-list />
          }
        }
      </section>
    }
  `,
})
export class TaskQueue {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);

  protected readonly entries = computed(() =>
    this.game.queue().map((entry) => readEntry(this.game, entry)),
  );

  /** A task that repeats on its own isn't in the list, but it's good to know that it will go on. */
  private readonly isRepeating = computed(() => this.game.repeatQueue() && this.isActiveQueued());
  /** A task with a limit comes from the queue. One that the player starts by hand has none. */
  private readonly isActiveQueued = computed(
    () => !!this.game.activeTask() && !this.game.isActiveEndless(),
  );
  protected readonly isShown = computed(
    () => this.game.queue().length > 0 || this.isActiveQueued(),
  );
  protected readonly isPaused = computed(
    () => this.game.queuePaused() && this.game.queue().length > 0,
  );

  /** What comes next. If nothing can start yet, it's what the player lined up first. */
  protected readonly first = computed(() => {
    const entry = this.game.nextInQueue() ?? this.game.queue().at(0);
    return entry ? readEntry(this.game, entry) : null;
  });

  /** The queue in one line. */
  protected readonly summary = computed(() => {
    const first = this.first();
    if (!first) {
      return this.isRepeating()
        ? `Repeating: ${this.game.activeTask()?.name}`
        : 'Nothing lined up after this';
    }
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
}
