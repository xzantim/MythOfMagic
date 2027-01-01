import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { LOOP_CHOICES, readChoice, readEntry } from './queue-entries';
import { TapGuard } from './tap-guard';
import { QueueLoops, ViewState } from './view-state';

/**
 * The whole queue, where the player can change it. It starts with the active task, so that they can
 * drop that too.
 */
@Component({
  imports: [AmountPipe, PictureComponent],
  selector: 'app-queue-list',
  styles: `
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
    small.going {
      color: var(--bonus);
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
      .list {
        padding: 0 0.75rem 0.75rem;
      }
    }
  `,
  template: `
    <div class="list">
      <ol>
        @if (game.activeTask(); as task) {
          <li>
            <app-picture [of]="task.produces" />
            <span class="name">
              {{ task.name }}
              <small class="going">
                {{ game.isWaiting() ? 'waiting for room in the store,' : 'doing now,' }}
                @if (game.loopsLeft(); as left) {
                  {{ left | amount }} left
                } @else {
                  {{ game.untilFull() ? 'until full' : 'no limit' }}
                }
              </small>
            </span>
            <button
              type="button"
              class="remove"
              [attr.aria-label]="'Stop ' + task.name + ' and remove it'"
              (click)="drop($event)"
            >
              ✕
            </button>
          </li>
        }
        @for (entry of entries(); track $index) {
          <li>
            <app-picture [of]="entry.task.produces" />
            <span class="name">
              {{ entry.task.name }}
              @if (entry.isEndless) {
                <small>{{
                  game.repeatQueue() ? 'if nothing else can start' : 'after the queue, no limit'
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
  `,
})
export class QueueList {
  protected readonly game = inject(GameService);
  private readonly view = inject(ViewState);
  protected readonly choices = LOOP_CHOICES;
  protected readonly entries = computed(() =>
    this.game.queue().map((entry) => readEntry(this.game, entry)),
  );

  // The next task moves up to the same place, so a double tap would drop that one as well.
  private readonly guard = new TapGuard();

  protected drop(event: Event): void {
    if (!this.guard.isDouble(event)) this.game.dropActive();
  }

  protected change(index: number, choice: QueueLoops): void {
    // The next task that the player adds starts with the same choice.
    this.view.queueLoops.set(choice);
    const { loops, untilFull } = readChoice(choice);
    this.game.changeQueued(index, loops, untilFull);
  }
}
