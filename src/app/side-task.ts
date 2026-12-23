import { Component, inject } from '@angular/core';
import { GameService } from './game.service';

/** One thin line under the active task, for the side task that the Side work perk allows. */
@Component({
  selector: 'app-side-task',
  styles: `
    section {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      padding-left: 1rem;
      border-top: 1px solid var(--line);
      color: var(--muted);
      font-size: 0.8125rem;
    }
    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    progress {
      flex: 1;
      min-width: 3rem;
      height: 0.375rem;
      accent-color: #cfa8ff;
    }
    button {
      flex: none;
      width: 44px;
      margin-right: 1rem;
      padding: 0;
      border: none;
      background: none;
    }
  `,
  template: `
    @if (game.sideTask(); as task) {
      <section aria-label="Side task">
        <span>{{ game.canStart(task) ? 'Also' : 'Waiting' }}: {{ task.name }}</span>
        <progress
          aria-label="Side task progress"
          [value]="game.sideElapsed()"
          [max]="task.seconds"
        ></progress>
        <button type="button" aria-label="Stop the side task" (click)="game.toggleSideTask(task)">
          ✕
        </button>
      </section>
    }
  `,
})
export class SideTask {
  protected readonly game = inject(GameService);
}
