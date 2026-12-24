import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { TaskId } from './game.data';
import { GameService } from './game.service';

/** The tasks that wait for their turn, with buttons to remove, repeat and restart them. */
@Component({
  imports: [AmountPipe],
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
          {{ entry.name }}
          {{ entry.untilFull ? 'until full' : entry.loops ? '×' + (entry.loops | amount) : '' }} ✕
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
    this.game.queue().map((entry) => ({ ...entry, name: this.nameOf(entry.taskId) })),
  );

  private nameOf(id: TaskId): string {
    return this.game.tasks.find((task) => task.id === id)?.name ?? '';
  }
}
