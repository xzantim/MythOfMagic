import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Task, TaskId } from './game.data';
import { GameService } from './game.service';
import { PictureComponent } from './picture';

/** The tasks that wait for their turn, with buttons to remove, repeat and restart them. */
@Component({
  imports: [AmountPipe, PictureComponent],
  selector: 'app-task-queue',
  styles: `
    h2 {
      margin-bottom: 0.5rem;
    }
    div {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
    }
    button {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      padding-inline: 0.75rem;
    }
    app-picture {
      width: 1.5rem;
      height: 1.5rem;
    }
    .cross {
      margin-left: auto;
      color: var(--muted);
    }
    @media (max-width: 600px) {
      div {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      button {
        gap: 0.375rem;
        padding: 0.25rem 0.5rem;
        font-size: 0.8125rem;
        text-align: left;
      }
      button:last-child {
        justify-content: center;
      }
    }
    .active {
      border-color: var(--accent);
      background: var(--chosen);
    }
  `,
  template: `
    <h2>Queue ({{ game.queue().length }}/{{ game.queuePlaces() }})</h2>
    <div>
      @for (entry of entries(); track $index) {
        <button
          type="button"
          [attr.aria-label]="'Remove ' + entry.name + ' from the queue'"
          (click)="game.removeFromQueue($index)"
        >
          @if (entry.produces; as produces) {
            <app-picture [of]="produces" />
          }
          <span>
            {{ entry.name }}
            {{ entry.untilFull ? 'until full' : entry.loops ? '×' + (entry.loops | amount) : '' }}
          </span>
          <span class="cross">✕</span>
        </button>
      }
      @if (game.queue().length > 0 && !game.activeTask()) {
        <button type="button" (click)="game.startQueue()">Start the queue</button>
      }
      <button
        type="button"
        [class.active]="game.repeatQueue()"
        [attr.aria-pressed]="game.repeatQueue()"
        (click)="game.repeatQueue.set(!game.repeatQueue())"
      >
        Repeat: {{ game.repeatQueue() ? 'on' : 'off' }}
      </button>
    </div>
  `,
})
export class TaskQueue {
  protected readonly game = inject(GameService);
  protected readonly entries = computed(() =>
    this.game.queue().map((entry) => {
      const task = this.taskOf(entry.taskId);
      return { ...entry, name: task?.name ?? '', produces: task?.produces };
    }),
  );

  private taskOf(id: TaskId): Task | undefined {
    return this.game.tasks.find((task) => task.id === id);
  }
}
